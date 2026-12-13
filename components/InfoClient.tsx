"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import LogoBrand from "./LogoBrand";
import ThemeToggle from "./ThemeToggle";
import { DOC_SECTIONS, RUNTIME_VERSION, type DocSection } from "@/lib/docs";
import { copyText } from "@/lib/clipboard";

/* ------------------------------------------------------------------ */
/* Editorial metadata: grouping + one-line summaries for navigation.   */
/* Content itself stays canonical in lib/docs.ts.                      */
/* ------------------------------------------------------------------ */
const GROUPS: { label: string; ids: string[] }[] = [
  { label: "Getting started", ids: ["overview", "install"] },
  { label: "Core concepts", ids: ["workspaces", "intelligence", "completion", "invariants"] },
  { label: "Reference", ids: ["tools", "commands", "terminal", "configuration"] },
  { label: "Advanced", ids: ["sessions", "models", "security", "sup"] },
];

const SUMMARY: Record<string, string> = {
  overview: "What ohgo is, and the three promises it makes on every run.",
  install: "Single-binary install, first run, and the common first failure.",
  workspaces: "ask / fuzz / build — authority enforced below the model.",
  tools: "The deliberately small default tool set, grouped by function.",
  intelligence: "One structural snapshot across Go and twelve other languages.",
  sessions: "SQLite sessions, durable tasks, and explicit budgets.",
  models: "354 bundled model facts, live discovery, no silent fallback.",
  completion: "Evidence-based verdicts and what each exit code means.",
  terminal: "The full-screen workspace, the REPL, and keyboard behaviour.",
  configuration: "Settings, credentials, and every path ohgo writes to.",
  security: "Credential resolution and what containment does — and doesn't — promise.",
  sup: "Ephemeral, tool-free queries that never enter your history.",
  commands: "Every in-session slash command, in both interfaces.",
  invariants: "The behavioural rules the runtime enforces, stated plainly.",
};

/** Render `code` spans inside prose as styled <code>. */
function Rich({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("`") && p.endsWith("`") ? (
          <code key={i} className="docs-code-inline">{p.slice(1, -1)}</code>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

function CopyBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const onCopy = async () => {
    if (await copyText(code)) {
      setCopied(true);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    }
  };
  const lines = code.split("\n").length;
  return (
    <figure className="docs-codeblock">
      <figcaption className="docs-codeblock-head">
        <span aria-hidden>⌘</span> shell · {lines} line{lines === 1 ? "" : "s"}
        <button type="button" onClick={onCopy} className="docs-copy-btn" aria-live="polite">
          {copied ? "✓ copied" : "copy"}
        </button>
      </figcaption>
      <pre tabIndex={0} aria-label="Code block"><code>{code}</code></pre>
    </figure>
  );
}

function SectionArticle({ s, index }: { s: DocSection; index: number }) {
  return (
    <article id={s.id} className="docs-section" aria-labelledby={`${s.id}-title`}>
      <header className="docs-section-head">
        <div className="docs-section-meta">
          <span className="docs-section-num">{String(index + 1).padStart(2, "0")}</span>
          <span className="docs-section-kicker">{SUMMARY[s.id] ?? ""}</span>
        </div>
        <h2 id={`${s.id}-title`} tabIndex={-1}>
          <a href={`#${s.id}`} className="docs-anchor" aria-label={`Link to ${s.title}`}>#</a>
          {s.title}
        </h2>
      </header>
      <ol className="docs-prose" style={{ listStyle: "none" }}>
        {s.body.map((p, i) => <li key={i}><p><Rich text={p} /></p></li>)}
      </ol>
      {s.bullets && (
        <ul className="docs-bullets">
          {s.bullets.map((b, i) => <li key={i}><Rich text={b} /></li>)}
        </ul>
      )}
      {s.table && (
        <div className="docs-table-wrap" tabIndex={0} role="region" aria-label={`${s.title} table`}>
          <table className="docs-table">
            <thead><tr>{s.table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
            <tbody>
              {s.table.rows.map((row, ri) => (
                <tr key={ri}>{row.map((cell, ci) => ci === 0
                  ? <th key={ci} scope="row"><Rich text={cell} /></th>
                  : <td key={ci}><Rich text={cell} /></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {s.code && <CopyBlock code={s.code} />}
      <a href="#documentation" className="docs-backtop">↑ back to contents</a>
    </article>
  );
}

export default function InfoClient() {
  const [motionOn, setMotionOn] = useState(true);
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState(DOC_SECTIONS[0].id);
  const [progress, setProgress] = useState(0);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setMotionOn(document.documentElement.dataset.motion !== "off"); }, []);

  const toggleMotion = () => setMotionOn((prev) => {
    const next = !prev;
    try { document.documentElement.dataset.motion = next ? "on" : "off"; localStorage.setItem("ohgo-motion", next ? "on" : "off"); } catch { /* ignore */ }
    return next;
  });

  /* Scroll-spy + reading progress (rAF-throttled, render-light). */
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = document.documentElement;
        const max = el.scrollHeight - el.clientHeight;
        setProgress(max > 0 ? Math.min(1, el.scrollTop / max) : 0);
        const marker = el.scrollTop + 180;
        let current = DOC_SECTIONS[0].id;
        for (const s of DOC_SECTIONS) {
          const node = document.getElementById(s.id);
          if (node && node.offsetTop <= marker) current = s.id;
        }
        setActiveId((prev) => (prev === current ? prev : current));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, []);

  /* `/` focuses search, Esc clears — the docs-site convention. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable;
      if (e.key === "/" && !typing) { e.preventDefault(); searchRef.current?.focus(); }
      if (e.key === "Escape" && typing) { setQuery(""); searchRef.current?.blur(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const q = query.trim().toLowerCase();
  const matches = useMemo(() => {
    if (!q) return new Set(DOC_SECTIONS.map((s) => s.id));
    return new Set(DOC_SECTIONS.filter((s) =>
      [s.title, SUMMARY[s.id] ?? "", ...s.body, ...(s.bullets ?? []), s.code ?? "",
       ...(s.table?.rows.flat() ?? [])].join(" ").toLowerCase().includes(q)).map((s) => s.id));
  }, [q]);

  const visibleGroups = GROUPS.map((g) => ({
    label: g.label,
    sections: g.ids.map((id) => DOC_SECTIONS.find((s) => s.id === id)!).filter((s) => s && matches.has(s.id)),
  })).filter((g) => g.sections.length > 0);

  const idx = DOC_SECTIONS.findIndex((s) => s.id === activeId);
  const prev = idx > 0 ? DOC_SECTIONS[idx - 1] : null;
  const next = idx < DOC_SECTIONS.length - 1 ? DOC_SECTIONS[idx + 1] : null;

  const navLink = (s: DocSection, i: number) => (
    <li key={s.id}>
      <a href={`#${s.id}`} aria-current={activeId === s.id ? "true" : undefined}
         className={`docs-navlink${activeId === s.id ? " is-active" : ""}`}>
        <span className="docs-navnum">{String(i + 1).padStart(2, "0")}</span>
        <span>{s.title}</span>
      </a>
    </li>
  );

  return (
    <div className="min-h-screen flex flex-col text-sm">
      <div className="scanlines" aria-hidden />
      <div className="docs-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden />

      <header className="border-b-2 border-border-pixel bg-panel-dark/90 sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-x-2 sm:gap-x-3 gap-y-1.5">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <LogoBrand variant="mini" accent="#2dd4bf" />
            <Link href="/" className="font-pixel text-xl sm:text-2xl tracking-wider text-[var(--app-ink)] flex items-center gap-1.5 sm:gap-2 whitespace-nowrap" aria-label="ohgo home">
              <span className="brand-word" aria-hidden><span>o</span><span>h</span><span>g</span><span>o</span></span>
              <span className="hidden sm:inline text-xs font-mono px-1.5 py-0.5 bg-border-pixel/50 text-[var(--app-faint)] border border-gray-600">v{RUNTIME_VERSION}</span>
            </Link>
          </div>
          <nav className="hidden lg:flex items-center gap-4 xl:gap-6 text-xs font-mono" aria-label="Sections">
            <Link href="/" className="docs-topnav">HOME</Link>
            <a href="#documentation" className="docs-topnav" aria-current="page">DOCUMENTATION</a>
            <Link href="/changelog" className="docs-topnav">CHANGELOG</Link>
          </nav>
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto">
            <ThemeToggle />
            <button onClick={toggleMotion} aria-pressed={motionOn} title="Toggle brand motion" className="pixel-btn h-9 text-xs !px-2.5">
              MOTION<span className="hidden sm:inline">: {motionOn ? "ON" : "OFF"}</span>
            </button>
            <a href="https://github.com/PizenLabs/ohgo" target="_blank" rel="noreferrer" aria-label="ohgo on GitHub" className="pixel-btn h-9 text-xs !px-2.5">
              <span className="sm:hidden">GH</span><span className="hidden sm:inline">GITHUB</span>
            </a>
          </div>
        </div>
      </header>

      <main className="flex-grow w-full max-w-7xl mx-auto px-3 sm:px-4 pb-16">
        {/* Hero */}
        <section className="docs-hero">
          <p className="docs-eyebrow"><span className="docs-dot" aria-hidden /> DOCUMENTATION · OHGO v{RUNTIME_VERSION} · PRE-1.0</p>
          <h1 className="font-pixel docs-hero-title">Documentation</h1>
          <p className="docs-hero-lede">
            Everything you need to run ohgo well: install it, understand its authority model,
            choose models, and know exactly what a finished run is allowed to claim.
            Browse top to bottom, or search — every section is deep-linkable.
          </p>
          <ul className="docs-quicklinks">
            <li><a href="#install">Install ohgo →</a></li>
            <li><a href="#workspaces">Authority model →</a></li>
            <li><a href="#commands">Slash commands →</a></li>
            <li><a href="#security">Security model →</a></li>
          </ul>
          <ol className="docs-steps" aria-label="Start here">
            <li><strong>1 · Install</strong><span>One binary, verified checksum.</span></li>
            <li><strong>2 · Connect a provider</strong><span><code className="docs-code-inline">ohgo doctor</code> checks credentials.</span></li>
            <li><strong>3 · Pick a workspace</strong><span>ask → fuzz → build, authority only grows by hand.</span></li>
          </ol>
        </section>

        {/* Toolbar: search + mobile contents */}
        <div className="docs-toolbar" id="documentation">
          <label className="docs-search">
            <span aria-hidden>⌕</span>
            <input ref={searchRef} type="search" value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="Search the docs…  ( / )" aria-label="Search documentation" />
            {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search">✕</button>}
          </label>
          <span className="docs-search-status" role="status">
            {q ? `${matches.size} of ${DOC_SECTIONS.length} sections match “${query.trim()}”` : `${DOC_SECTIONS.length} sections · reading ${DOC_SECTIONS[idx]?.title ?? ""}`}
          </span>
          <details className="docs-mobile-toc">
            <summary>Contents ▾</summary>
            <nav aria-label="Documentation contents (mobile)"><ol>{DOC_SECTIONS.filter((s) => matches.has(s.id)).map(navLink)}</ol></nav>
          </details>
        </div>

        <div className="docs-layout">
          {/* Sidebar */}
          <aside className="docs-sidebar">
            <nav aria-label="Documentation contents" className="docs-sidenav">
              {visibleGroups.map((g, gi) => (
                <div key={g.label} className="docs-navgroup">
                  <h3>{g.label}</h3>
                  <ol>{g.sections.map((s) => navLink(s, DOC_SECTIONS.indexOf(s)))}</ol>
                </div>
              ))}
              {visibleGroups.length === 0 && (
                <p className="docs-empty">Nothing matches “{query.trim()}”.<br />
                  <button type="button" onClick={() => setQuery("")}>Clear search</button></p>
              )}
            </nav>
            <div className="docs-side-foot">
              <p>Source of truth: <a href="https://github.com/PizenLabs/ohgo" target="_blank" rel="noreferrer">PizenLabs/ohgo</a> at v{RUNTIME_VERSION}.</p>
              <p><Link href="/changelog">Release history →</Link></p>
            </div>
          </aside>

          {/* Article column */}
          <div className="docs-article">
            {DOC_SECTIONS.map((s, i) => matches.has(s.id) ? <SectionArticle key={s.id} s={s} index={i} /> : null)}
            {matches.size === 0 && (
              <div className="docs-section docs-empty-state">
                <h2>No sections match “{query.trim()}”</h2>
                <p>Try a tool name (<code className="docs-code-inline">verify</code>), a workspace (<code className="docs-code-inline">build</code>), or a path (<code className="docs-code-inline">settings.json</code>).</p>
                <button type="button" className="pixel-btn text-xs" onClick={() => setQuery("")}>Clear search</button>
              </div>
            )}

            {q === "" && (
              <nav className="docs-pager" aria-label="Previous and next section">
                {prev
                  ? <a href={`#${prev.id}`} className="docs-pager-card"><span>← Previous</span><strong>{prev.title}</strong></a>
                  : <span className="docs-pager-card is-empty" aria-hidden />}
                {next
                  ? <a href={`#${next.id}`} className="docs-pager-card is-next"><span>Next →</span><strong>{next.title}</strong></a>
                  : <span className="docs-pager-card is-empty" aria-hidden />}
              </nav>
            )}
          </div>
        </div>
      </main>

      <footer className="docs-footer">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p>© PizenLabs · License: Apache-2.0 · Runtime v{RUNTIME_VERSION}</p>
          <nav aria-label="Footer" className="flex gap-4">
            <Link href="/">Home</Link><Link href="/changelog">Changelog</Link>
            <a href="https://github.com/PizenLabs/ohgo" target="_blank" rel="noreferrer">GitHub ↗</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
