from datetime import datetime, timezone
from unittest.mock import MagicMock

from srs_core.storage.minio_client import MinioClient, MinioSettings, build_document_filename


def test_presigned_urls_use_public_endpoint_not_internal_one():
    """A presigned URL signed with the internal Docker-network address
    (e.g. minio:9000) is unusable by a real browser — this was a real bug
    where every download link was broken outside the compose network.
    """
    client = MinioClient(
        MinioSettings(
            endpoint="minio:9000",
            access_key="test-access",
            secret_key="test-secret",
            public_endpoint="localhost:9020",
        )
    )

    url = client.presigned_get_url("some-bucket", "some/key.docx", original_filename="doc.docx")

    assert url.startswith("http://localhost:9020/")
    assert "minio:9000" not in url


def test_presigned_urls_fall_back_to_endpoint_when_no_public_endpoint_set():
    client = MinioClient(
        MinioSettings(
            endpoint="localhost:9020",
            access_key="test-access",
            secret_key="test-secret",
        )
    )

    url = client.presigned_get_url("some-bucket", "some/key.docx", original_filename="doc.docx")

    assert url.startswith("http://localhost:9020/")


def test_build_document_filename_sanitizes_title_and_appends_timestamp():
    generated_at = datetime(2026, 8, 17, 14, 32, 5, tzinfo=timezone.utc)

    filename = build_document_filename("Acme Inventory! v2", generated_at, "docx")

    assert filename == "Acme_Inventory_v2_20260817_143205.docx"


def test_build_document_filename_uses_the_given_extension():
    generated_at = datetime(2026, 1, 2, 3, 4, 5, tzinfo=timezone.utc)

    assert build_document_filename("Title", generated_at, "pdf").endswith(".pdf")
    assert build_document_filename("Title", generated_at, "docx").endswith(".docx")


def _single_bucket_client() -> MinioClient:
    return MinioClient(
        MinioSettings(endpoint="minio.local:9000", access_key="a", secret_key="s", bucket="srs-agent-doc")
    )


def test_single_bucket_mode_presigns_logical_bucket_as_a_folder():
    url = _single_bucket_client().presigned_get_url("srs-generated-documents", "t/p/g/doc.docx", original_filename="d.docx")

    assert url.startswith("http://minio.local:9000/srs-agent-doc/srs-generated-documents/t/p/g/doc.docx?")


def test_single_bucket_mode_maps_every_operation_into_the_one_bucket():
    client = _single_bucket_client()
    s3 = MagicMock()
    client._client = s3

    client.upload_bytes("srs-source-assets", "k1", b"x", "image/png")
    client.download_bytes("srs-source-assets", "k1")
    client.object_exists("srs-templates", "k2")
    client.copy_object(src_bucket="srs-source-assets", src_key="a", dst_bucket="srs-source-assets", dst_key="b")

    s3.put_object.assert_called_once_with(
        Bucket="srs-agent-doc", Key="srs-source-assets/k1", Body=b"x", ContentType="image/png"
    )
    s3.get_object.assert_called_once_with(Bucket="srs-agent-doc", Key="srs-source-assets/k1")
    s3.head_object.assert_called_once_with(Bucket="srs-agent-doc", Key="srs-templates/k2")
    s3.copy_object.assert_called_once_with(
        Bucket="srs-agent-doc",
        Key="srs-source-assets/b",
        CopySource={"Bucket": "srs-agent-doc", "Key": "srs-source-assets/a"},
    )


def test_single_bucket_mode_only_checks_the_bucket_exists_never_creates():
    client = _single_bucket_client()
    s3 = MagicMock()
    client._client = s3

    client.ensure_buckets()

    s3.head_bucket.assert_called_once_with(Bucket="srs-agent-doc")
    s3.create_bucket.assert_not_called()


def test_without_bucket_setting_logical_buckets_are_used_directly():
    client = MinioClient(MinioSettings(endpoint="minio:9000", access_key="a", secret_key="s"))
    s3 = MagicMock()
    client._client = s3

    client.upload_bytes("srs-source-assets", "k1", b"x", "image/png")

    s3.put_object.assert_called_once_with(Bucket="srs-source-assets", Key="k1", Body=b"x", ContentType="image/png")
