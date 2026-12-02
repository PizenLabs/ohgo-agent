"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import LogoBrand from "./LogoBrand";
import ThemeToggle from "./ThemeToggle";
import { DOC_SECTIONS } from "@/lib/docs";

export default function InfoClient() {
  const [motionOn, setMotionOn] = useState(true);
  const [activeDoc, setActiveDoc] = useState(DOC_SECTIONS[0].id);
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

      <header className="border-b-2 border-border-pixel bg-panel-dark/90 sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-x-2 sm:gap-x-3 gap-y-1.5">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <LogoBrand variant="mini" accent="#2dd4bf" />
            <div className="min-w-0">
              <Link href="/" className="font-pixel text-xl sm:text-2xl tracking-wider text-[var(--app-ink)] flex items-center gap-1.5 sm:gap-2 whitespace-nowrap">
                <span className="brand-word" aria-label="OHGO">
                  <span>O</span><span>H</span><span>G</span><span>O</span>
                </span>{" "}
                <span className="hidden sm:inline text-xs font-mono px-1.5 py-0.5 bg-border-pixel/50 text-[var(--app-faint)] rounded-none border border-gray-600">
                  v1.0
                </span>
              </Link>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-4 xl:gap-6 text-xs font-mono" aria-label="Sections">
            <Link href="/" className="text-[var(--app-muted)] hover:text-ask-teal transition-colors">HOME</Link>
            <a href="#documentation" className="text-[var(--app-muted)] hover:text-ask-teal transition-colors">DOCUMENTATION</a>
            <Link href="/changelog" className="text-[var(--app-muted)] hover:text-ask-teal transition-colors">CHANGELOG</Link>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto">
            <ThemeToggle />
            <button
              onClick={toggleMotion}
              aria-pressed={motionOn}
              title="Toggle brand motion"
              className="pixel-btn h-9 text-xs !px-2.5"
            >
              MOTION<span className="hidden sm:inline">: {motionOn ? "ON" : "OFF"}</span>
            </button>
            <a href="https://github.com/PizenLabs/ohgo" target="_blank" rel="noreferrer" aria-label="OHGO on GitHub" className="pixel-btn h-9 text-xs !px-2.5">
              <span className="sm:hidden">GH</span>
              <span className="hidden sm:inline">GITHUB</span>
            </a>
          </div>
        </div>
      </header>

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 py-8 space-y-12">
        {/* Title */}
        <section className="space-y-3 pt-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-panel-dark border border-border-pixel text-xs font-mono">
            <span className="w-2 h-2 rounded-full bg-pixel-green animate-pulse" />
            <span className="text-[var(--app-muted)]">DOCUMENTATION · TUTORIAL GUIDE</span>
          </div>
          <h1 className="font-pixel text-5xl sm:text-6xl text-[var(--app-ink)] tracking-wide leading-tight">
            DOCUMENTATION
          </h1>
          <p className="text-[var(--app-muted)] leading-relaxed max-w-2xl text-sm sm:text-base">
            Guidance on how to use ohgo — install, workspaces and authority, tools, providers, sessions, completion, and the security model.
          </p>
        </section>

        {/* Documentation */}
        <section id="documentation" className="space-y-6 py-4 scroll-mt-20">
          <div className="border-b-2 border-border-pixel pb-3 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="font-pixel text-3xl text-[var(--app-ink)] tracking-wide">DOCUMENTATION</h2>
              <p className="text-xs font-mono text-[var(--app-muted)]">Install, authority, tools, providers, completion, and the security model.</p>
            </div>
            <div className="text-xs font-mono text-[var(--app-faint)]">GUIDES</div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            {/* Table of contents */}
            <aside className="md:col-span-4 lg:col-span-3 self-start">
              <div className="pixel-box p-4 bg-panel-dark space-y-1">
                <div className="text-[10px] font-mono text-[var(--app-faint)] uppercase tracking-wider pb-2 border-b border-border-pixel">
                  Contents
                </div>
                <nav className="flex flex-col" aria-label="Documentation contents">
                  {DOC_SECTIONS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setActiveDoc(s.id)}
                      aria-current={activeDoc === s.id ? "true" : undefined}
                      className={`text-left text-xs font-mono px-2 py-2 border-l-2 transition-colors ${
                        activeDoc === s.id
                          ? "border-ask-teal text-ask-teal bg-ask-teal/10"
                          : "border-transparent text-[var(--app-muted)] hover:text-[var(--app-ink)] hover:border-border-pixel"
                      }`}
                    >
                      {s.title}
                    </button>
                  ))}
                </nav>
              </div>
            </aside>

            {/* Content */}
            <div className="md:col-span-8 lg:col-span-9">
              {DOC_SECTIONS.filter((s) => s.id === activeDoc).map((s) => (
                <div key={s.id} className="pixel-box p-6 bg-panel-dark space-y-4">
                  <div className="font-pixel text-3xl text-ask-teal tracking-wider border-b border-border-pixel pb-3">
                    {s.title}
                  </div>
                  <div className="space-y-4 text-sm text-[var(--app-muted)] leading-relaxed">
                    {s.body.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}

                    {s.bullets && (
                      <ul className="space-y-1.5 list-disc pl-5">
                        {s.bullets.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    )}

                    {s.table && (
                      <div className="overflow-x-auto border border-border-pixel">
                        <table className="w-full text-left text-xs font-mono">
                          <thead className="bg-[var(--app-panel-2)] text-[var(--app-ink)]">
                            <tr>
                              {s.table.head.map((h) => (
                                <th key={h} className="px-3 py-2 border-b border-border-pixel whitespace-nowrap">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {s.table.rows.map((row, ri) => (
                              <tr key={ri} className="border-b border-border-pixel/60 last:border-0">
                                {row.map((cell, ci) => (
                                  <td key={ci} className="px-3 py-2 align-top">
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {s.code && (
                      <pre className="overflow-x-auto border border-border-pixel bg-[var(--app-bg)] p-3 text-xs font-mono leading-relaxed text-[var(--app-ink)] whitespace-pre">
                        {s.code}
                      </pre>
                    )}
                  </div>
                  <div className="flex justify-between pt-4 border-t border-border-pixel text-xs font-mono">
                    <button
                      type="button"
                      onClick={() => {
                        const idx = DOC_SECTIONS.findIndex((x) => x.id === activeDoc);
                        if (idx > 0) setActiveDoc(DOC_SECTIONS[idx - 1].id);
                      }}
                      disabled={DOC_SECTIONS.findIndex((x) => x.id === activeDoc) === 0}
                      className="pixel-btn text-xs !py-1 !px-2.5 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      ← Prev
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const idx = DOC_SECTIONS.findIndex((x) => x.id === activeDoc);
                        if (idx < DOC_SECTIONS.length - 1) setActiveDoc(DOC_SECTIONS[idx + 1].id);
                      }}
                      disabled={DOC_SECTIONS.findIndex((x) => x.id === activeDoc) === DOC_SECTIONS.length - 1}
                      className="pixel-btn text-xs !py-1 !px-2.5 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Next →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

      </main>

      <footer className="border-t-2 border-border-pixel bg-panel-dark py-6 text-xs font-mono text-[var(--app-faint)]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-2">
            <Link href="/" className="hover:text-[var(--app-ink)] transition-colors">© PizenLabs</Link>
            <span className="hidden sm:inline">·</span>
            <span>LICENSE: Apache-2.0</span>
            <span className="hidden sm:inline">·</span>
            <Link href="/" className="hover:text-[var(--app-ink)] transition-colors">Back to home</Link>
            <span className="hidden sm:inline">·</span>
            <Link href="/changelog" className="hover:text-[var(--app-ink)] transition-colors">Changelog</Link>
          </div>
          <div className="flex space-x-4">
            <span>ASK: Teal</span>
            <span>FUZZ: Magenta</span>
            <span>BUILD: Blue</span>          </div>
        </div>
      </footer>
    </div>
  );
}
