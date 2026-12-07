import type { Metadata } from "next";
import localFont from "next/font/local";
import { AuthGate } from "@/components/organisms/AuthGate";
import { AppHeader } from "@/components/organisms/AppHeader";
import "./globals.css";

// Self-hosted variable fonts (see src/fonts/README.md) - no build-time fetch
// from Google, so a network or next/font/google issue can't break the build.
// `weight` is each file's full variable axis range.
const spaceGrotesk = localFont({
  src: "../fonts/space-grotesk-latin-wght-normal.woff2",
  variable: "--font-space-grotesk",
  weight: "300 700",
  display: "swap",
});

const jakarta = localFont({
  src: "../fonts/plus-jakarta-sans-latin-wght-normal.woff2",
  variable: "--font-jakarta",
  weight: "200 800",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "../fonts/jetbrains-mono-latin-wght-normal.woff2",
  variable: "--font-jetbrains-mono",
  weight: "100 800",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "SRS Agent",
    template: "%s · SRS Agent",
  },
  description: "Import Azure DevOps backlogs and generate SRS documents",
};

// Runs before paint so the saved theme (light/dark + accent) applies with
// zero flash-of-wrong-theme.
const themeInitScript = `
(function() {
  try {
    // Light mode is the default — only an explicit prior choice
    // ('srs-agent-theme' in localStorage, set by ThemeToggle) switches to
    // dark. Deliberately NOT following prefers-color-scheme, so a fresh
    // visitor always lands on light regardless of their OS setting.
    var stored = localStorage.getItem('srs-agent-theme');
    var isDark = stored === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    var accent = localStorage.getItem('srs-agent-accent');
    if (accent) document.documentElement.dataset.accent = accent;
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${jakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-surface text-ink">
        <AppHeader />
        <main className="flex-1">
          <div className="mx-auto w-full max-w-4xl px-6 py-10 sm:py-14">
            <AuthGate>{children}</AuthGate>
          </div>
        </main>
      </body>
    </html>
  );
}
