import type { Metadata } from "next";
import { VT323, JetBrains_Mono } from "next/font/google";
import "./globals.css";

// next/font: self-hosted, zero render-blocking Google Fonts requests.
// `display: swap` avoids FOIT; subsets trimmed to latin.
const vt323 = VT323({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-pixel",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  weight: ["300", "400", "600", "800"],
  subsets: ["latin"],
  variable: "--font-mono2",
  display: "swap",
});

export const metadata: Metadata = {
  title: "OHGO — Human-Controlled Agent Runtime",
  // Website/directory metadata, not the OpenRouter request identity. OpenRouter
  // attribution travels in HTTP headers from the runtime
  // (HTTP-Referer, X-OpenRouter-Title, X-OpenRouter-Categories: cli-agent);
  // "agent-runtime" is not a recognized OpenRouter category.
  category: "agent-runtime",
  description:
    "Human-controlled agent runtime for real codebases. A coding agent with explicit approval, workspace authority, and a controlled runtime.",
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
    <html lang="en" data-theme="dark" className={`${vt323.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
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
