# Self-hosted UI fonts

Loaded by `src/app/layout.tsx` via `next/font/local`, so dev and production
builds never fetch fonts from Google at build time. That removes the network
dependency and the `next/font/google` + Turbopack failures this app hit
("next/font/google queries have exactly one entry").

| File | Family | Weight axis | Source |
|---|---|---|---|
| `space-grotesk-latin-wght-normal.woff2` | Space Grotesk | 300–700 | `@fontsource-variable/space-grotesk@5.3.1` |
| `plus-jakarta-sans-latin-wght-normal.woff2` | Plus Jakarta Sans | 200–800 | `@fontsource-variable/plus-jakarta-sans@5.3.1` |
| `jetbrains-mono-latin-wght-normal.woff2` | JetBrains Mono | 100–800 | `@fontsource-variable/jetbrains-mono@5.3.1` |

Each is the variable font's Latin subset (the same subset the app previously
requested from Google). Characters outside it fall back to the system font.

All three are licensed under the SIL Open Font License 1.1, which permits
bundling and redistribution; each font's license is in its `LICENSE-*.txt`
file here.

To update a font, download the same file from a newer Fontsource version, e.g.
`https://cdn.jsdelivr.net/npm/@fontsource-variable/space-grotesk@<version>/files/space-grotesk-latin-wght-normal.woff2`,
and update the weight range in `layout.tsx` if it changed.
