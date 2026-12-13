import type { Metadata } from "next";
import { VT323, JetBrains_Mono, Inter } from "next/font/google";
import "./globals.css";

// next/font: self-hosted, zero render-blocking Google Fonts requests.
// `display: swap` avoids FOIT; subsets trimmed to latin.
// VT323 is display-only (wordmark, headings, numerals); Inter carries prose
// and UI text; JetBrains Mono is for code and labels. Keeping each fontpack
// to its one job is what makes the pixel-art styling feel refined rather
// than noisy — the brand pixels stay in the marks, not in body copy.
const vt323 = VT323({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-pixel",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  variable: "--font-mono2",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ohgo — Human-controlled agent runtime",
    template: "%s · ohgo",
  },
  // Website/directory metadata, not the OpenRouter request identity. OpenRouter
  // attribution travels in HTTP headers from the runtime
  // (HTTP-Referer, X-OpenRouter-Title, X-OpenRouter-Categories: cli-agent);
  // "agent-runtime" is not a recognized OpenRouter category.
  category: "agent-runtime",
  description:
    "ohgo is an Apache-2.0, single-binary agent runtime for real codebases: ask/fuzz/build workspaces gate every tool call below the model, and completion is decided from evidence, not from a model stopping.",
  metadataBase: new URL("https://ohgo.pizenlabs.dev"),
  icons: {
    icon: [
      { url: "https://ohgo.pizenlabs.dev/favicon.ico", sizes: "any" },
      { url: "https://ohgo.pizenlabs.dev/favicon-48x48.png", type: "image/png", sizes: "48x48" },
      { url: "https://ohgo.pizenlabs.dev/favicon-192x192.png", type: "image/png", sizes: "192x192" },
      { url: "https://ohgo.pizenlabs.dev/icon.svg", type: "image/svg+xml", sizes: "any" },
    ],
    apple: [{ url: "https://ohgo.pizenlabs.dev/apple-touch-icon.png", type: "image/png", sizes: "180x180" }],
    shortcut: "https://ohgo.pizenlabs.dev/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // suppressHydrationWarning: browser extensions (dark-mode, grammar,
    // accessibility tools) commonly append classes to <html> before React
    // hydrates. Server output is byte-deterministic (verified); any residual
    // diff here is third-party DOM mutation, not app content.
    // data-theme defaults to dark; the inline script corrects it pre-paint
    // from localStorage / prefers-color-scheme to avoid a theme flash.
    // suppressHydrationWarning on <html> also covers that pre-paint rewrite.
    <html lang="en" data-theme="dark" className={`${vt323.variable} ${jetbrainsMono.variable} ${inter.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('ohgo-theme');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme='dark';}})();`,
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var m=localStorage.getItem('ohgo-motion');if(m!=='on'&&m!=='off'){m=window.matchMedia('(prefers-reduced-motion: reduce)').matches?'off':'on';}document.documentElement.dataset.motion=m;}catch(e){document.documentElement.dataset.motion='on';}})();`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
