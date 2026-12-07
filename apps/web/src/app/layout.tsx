import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import { AuthGate } from "@/components/organisms/AuthGate";
import { AppHeader } from "@/components/organisms/AppHeader";
import "./globals.css";

// No explicit `weight` on any of these: all three are variable fonts, and
// listing weights makes Google return many @font-face rules that share the
// same few files (e.g. Space Grotesk 500/600/700 -> 9 rules, 3 files), which
// Next 16.3.0's Turbopack rejects ("next/font/google queries have exactly
// one entry"). Requested as variable fonts, every rule has its own file, and
// every weight is still available.
const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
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
