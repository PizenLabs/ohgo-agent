"use client";

import { useState, useEffect } from "react";
import { SiteHeader, SiteFooter, SectionHead } from "./SiteChrome";

const CHANGELOG = [
  {
    version: "v1.0.0",
    date: "2026-10-22",
    tag: "INITIAL",
    items: [
      "Initial public release of the ohgo human-controlled agent runtime landing site.",
      "Three workspaces (ASK, FUZZ, BUILD) with distinct mutation authority boundaries.",
      "Runtime simulator demonstrating capability-policy tool admission.",
      "Architecture & artifact handoff explorer.",
      "Core architectural invariants and intent-aware turn matrix.",
      "$sup ephemeral query layer modal.",
      "Dark/light theme toggle with reduced-motion support.",
    ],
  },
  {
    version: "v0.9.0",
    date: "2026-09-30",
    tag: "PREVIEW",
    items: [
      "Static export build for GitHub Pages with basePath support.",
      "Self-hosted VT323 + JetBrains Mono via next/font.",
      "Tailwind v4 theme tokens replacing CDN JIT.",
    ],
  },
];

export default function ChangelogClient() {
  const [motionOn, setMotionOn] = useState(true);
  useEffect(() => {
    setMotionOn(document.documentElement.dataset.motion !== "off");
  }, []);

  const toggleMotion = () => {
    setMotionOn((prev) => {
      const next = !prev;
      try {
        document.documentElement.dataset.motion = next ? "on" : "off";
        localStorage.setItem("ohgo-motion", next ? "on" : "off");
      } catch {
        /* storage unavailable */
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen flex flex-col pixel-grid-bg text-sm">
      <div className="scanlines" aria-hidden />

      <SiteHeader
        nav={[
          { label: "Home", href: "/" },
          { label: "Documentation", href: "/docs" },
          { label: "Changelog", href: "/changelog", active: true },
        ]}
        motionToggle={{ on: motionOn, onToggle: toggleMotion }}
      />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 py-8 space-y-12">
        <section className="space-y-3 pt-4">
          <div className="inline-flex items-center gap-2 border border-[var(--app-border)] bg-[var(--app-panel)] px-3 py-1.5 font-mono text-[10px] font-bold tracking-[0.14em] text-[var(--app-muted)] uppercase shadow-[2px_2px_0_var(--app-shadow)]">
            <span className="px-dot" aria-hidden />
            <span>Changelog · this site</span>
          </div>
          <h1 className="font-pixel text-5xl leading-none tracking-wide text-[var(--app-ink)] sm:text-6xl">
            Changelog
          </h1>
          <p className="max-w-2xl text-[15px] leading-[1.8] text-[var(--app-muted)]">
            Latest changes to this site, newest first. Runtime releases themselves are tracked in the{" "}
            <a
              href="https://github.com/PizenLabs/ohgo/blob/main/CHANGELOG.md"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[var(--active-accent)] underline underline-offset-[3px] hover:brightness-110"
            >
              upstream changelog
            </a>
            .
          </p>
        </section>

        <section className="space-y-6 pt-4">
          <SectionHead index="01" title="Releases" description="Site releases, newest first. Runtime versioning lives upstream." meta={`${CHANGELOG.length} entries`} />

          <div className="relative space-y-5 border-l border-dashed border-[var(--app-border-strong)] pl-5 sm:pl-8">
            {CHANGELOG.map((entry) => (
              <article key={entry.version} className="pixel-box space-y-3 p-5">
                <span className="absolute top-6 -left-5 h-2.5 w-2.5 -translate-x-[5px] bg-build-blue shadow-[2px_2px_0_var(--app-shadow)] sm:-left-8" aria-hidden />
                <div className="flex flex-wrap items-center gap-3 border-b border-[var(--app-border)] pb-3">
                  <span className="font-pixel text-[1.6rem] leading-none tracking-wider text-build-blue">{entry.version}</span>
                  <span className="border border-build-blue/40 bg-build-blue/10 px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.1em] text-build-blue uppercase">{entry.tag}</span>
                  <time className="ml-auto font-mono text-[11px] text-[var(--app-faint)]" dateTime={entry.date}>{entry.date}</time>
                </div>
                <ul className="list-none space-y-2 p-0 text-[13.5px] leading-relaxed text-[var(--app-muted)]">
                  {entry.items.map((it, i) => (
                    <li key={i} className="relative pl-4">
                      <span className="absolute top-[0.55em] left-0 h-1.5 w-1.5 bg-[var(--active-accent)]" aria-hidden />
                      {it}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}