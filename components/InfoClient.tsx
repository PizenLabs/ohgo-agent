"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { SiteHeader, SiteFooter } from "./SiteChrome";
import { DOC_SECTIONS, RUNTIME_VERSION, type DocSection } from "@/lib/docs";
import { copyText } from "@/lib/clipboard";

/* ------------------------------------------------------------------ */
/* Editorial metadata: grouping + one-line summaries for navigation.   */
/* Content itself stays canonical in lib/docs.ts.                      */
/* ------------------------------------------------------------------ */
const GROUPS: { label: string; ids: string[] }[] = [
  { label: "Getting started", ids: ["overview", "install"] },
  { label: "Core concepts", ids: ["workspaces", "intelligence", "completion", "invariants"] },
  { label: "Reference", ids: ["tools", "browser", "commands", "terminal", "configuration"] },
  { label: "Advanced", ids: ["sessions", "models", "agenttx", "security", "sup"] },
];

const GROUP_OF: Record<string, string> = Object.fromEntries(
  GROUPS.flatMap((g) => g.ids.map((id) => [id, g.label])),
);

const SUMMARY: Record<string, string> = {
  overview: "What ohgo is, and the three promises it makes on every run.",
  install: "Single-binary install, first run, and the common first failure.",
  workspaces: "ask / fuzz / build — authority enforced below the model.",
  tools: "The deliberately small default tool set, grouped by function.",
  browser: "Live Chromium verification — open, act, assert, capture — inside BUILD/FUZZ authority.",
  intelligence: "One structural snapshot across Go and ten other languages.",
  sessions: "Fact-log SQLite sessions, durable tasks, Project Card, and explicit budgets.",
  models: "354 bundled model facts, live discovery, explicit-unknown errors, and warned fallbacks.",
  completion: "Evidence-based verdicts, tiered verification, and what each exit code means.",
  terminal: "The full-screen workspace, the REPL, pointer behaviour, and keyboard chords.",
  configuration: "Machine settings, credentials, project metadata, and every path ohgo writes to.",
  agenttx: "Optional agent-tx shadow transactions, receipts, and host-verification rules.",
  security: "Credential resolution, containment limits, and what external data never becomes.",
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
        <span className="docs-code-squares" aria-hidden><i /><i /><i /></span>
        <span>shell</span><span aria-hidden>·</span><span>{lines} line{lines === 1 ? "" : "s"}</span>
        <button type="button" onClick={onCopy} className="docs-copy-btn" aria-live="polite">
          {copied ? "Copied ✓" : "Copy"}
        </button>
      </figcaption>
      <pre tabIndex={0} aria-label="Code block"><code>{code}</code></pre>
    </figure>
  );
}

function SectionArticle({ s, index }: { s: DocSection; index: number }) {
  const summary = SUMMARY[s.id];
  return (
    <article id={s.id} className="docs-section" aria-labelledby={`${s.id}-title`}>
      <header className="docs-section-head">
        <div className="docs-section-meta">
          <span className="docs-section-num" aria-hidden>{String(index + 1).padStart(2, "0")}</span>
          <span className="docs-section-kicker">{GROUP_OF[s.id] ?? "Reference"} · §{String(index + 1).padStart(2, "0")}</span>
        </div>
        <h2 id={`${s.id}-title`} tabIndex={-1}>
          <a href={`#${s.id}`} className="docs-anchor" aria-label={`Link to ${s.title}`}>#</a>
          {s.title}
        </h2>
        {summary && <p className="docs-section-summary">{summary}</p>}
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
      <a href="#documentation" className="docs-backtop">↑ Contents</a>
    </article>
  );
}

export default function InfoClient() {
  const [motionOn, setMotionOn] = useState(true);
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState(DOC_SECTIONS[0].id);
  const [progress, setProgress] = useState(0);
  const searchRef = useRef<HTMLInputElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = toolbarRef.current;
    if (!el) return;
    const root = document.documentElement;
    const setH = () => root.style.setProperty("--docs-toolbar-height", `${Math.ceil(el.getBoundingClientRect().height)}px`);
    setH();
    const ro = new ResizeObserver(setH);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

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

      <SiteHeader
        nav={[
          { label: "Home", href: "/" },
          { label: "Documentation", href: "#documentation", external: true, active: true },
          { label: "Q&A", href: "/qa" },
          { label: "Changelog", href: "/changelog" },
        ]}
        motionToggle={{ on: motionOn, onToggle: toggleMotion }}
      />

      <main className="flex-grow w-full max-w-7xl mx-auto px-3 sm:px-4 pb-16">
        {/* Hero */}
        <section className="docs-hero">
          <div className="docs-hero-grid">
            <div>
              <p className="docs-eyebrow"><span className="px-dot" aria-hidden /> Documentation · ohgo v{RUNTIME_VERSION}</p>
              <h1 className="docs-hero-title">Documentation</h1>
              <p className="docs-hero-lede">
                Everything you need to run ohgo well: install the single binary, understand its{" "}
                <strong>ask / fuzz / build</strong> authority model, choose a model, and know exactly
                what a finished run is allowed to claim. Every section is deep-linkable — press{" "}
                <span className="kbd">/</span> to search.
              </p>
              <ul className="docs-quicklinks">
                <li><a href="#install">Install ohgo →</a></li>
                <li><a href="#workspaces">Authority model</a></li>
                <li><a href="#commands">Slash commands</a></li>
                <li><a href="#security">Security model</a></li>
              </ul>
            </div>
            <aside className="docs-start pixel-corners" aria-label="Start here">
              <div className="docs-start-head">
                <span>Start here — 3 steps</span>
                <span className="docs-code-squares" aria-hidden><i /><i /><i /></span>
              </div>
              <ol className="docs-steps">
                <li>
                  <span className="docs-step-num" aria-hidden>1</span>
                  <div><strong>Install</strong><span>One static binary, SHA-256 verified before it lands.</span></div>
                </li>
                <li>
                  <span className="docs-step-num" aria-hidden>2</span>
                  <div><strong>Connect a provider</strong><span><code className="docs-code-inline">ohgo doctor</code> shows which credential source won — values never printed.</span></div>
                </li>
                <li>
                  <span className="docs-step-num" aria-hidden>3</span>
                  <div><strong>Pick a workspace</strong><span>ask → fuzz → build. Authority only grows by your hand.</span></div>
                </li>
              </ol>
              <div className="pixel-strip" aria-hidden />
            </aside>
          </div>
          <dl className="docs-specs">
            <div><dt>Runtime</dt><dd>v{RUNTIME_VERSION} · single binary</dd></div>
            <div><dt>Sections</dt><dd>{DOC_SECTIONS.length} · 4 groups</dd></div>
            <div><dt>Workspaces</dt><dd className="font-mono text-[12px]">ask / fuzz / build</dd></div>
            <div><dt>Licence</dt><dd>Apache-2.0</dd></div>
          </dl>
        </section>

        {/* Toolbar: search + mobile contents */}
        <div className="docs-toolbar" id="documentation" ref={toolbarRef}>
          <label className="docs-search">
            <span aria-hidden>⌕</span>
            <input ref={searchRef} type="search" value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="Search documentation…" aria-label="Search documentation" />
            {!query && <span className="kbd" aria-hidden>/</span>}
            {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search">✕</button>}
          </label>
          <span className="docs-search-status" role="status">
            {q ? `${matches.size} of ${DOC_SECTIONS.length} sections match “${query.trim()}”` : `§${String(idx + 1).padStart(2, "0")} of ${DOC_SECTIONS.length} — ${DOC_SECTIONS[idx]?.title ?? ""}`}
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
              <p><span className="font-mono text-[10px] font-bold tracking-[0.13em] text-[var(--app-faint)] uppercase">Source of truth</span><br />
              PizenLabs/ohgo at v{RUNTIME_VERSION} — <a href="https://github.com/PizenLabs/ohgo" target="_blank" rel="noreferrer">github.com/PizenLabs/ohgo</a></p>
              <p><Link href="/changelog">Release history →</Link></p>
              <p>Community — <a href="https://discord.gg/U3ne6GqR4R" target="_blank" rel="noreferrer">Join Discord</a></p>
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
                  ? <a href={`#${prev.id}`} className="docs-pager-card"><span>← Previous section</span><strong>{prev.title}</strong></a>
                  : <span className="docs-pager-card is-empty" aria-hidden />}
                {next
                  ? <a href={`#${next.id}`} className="docs-pager-card is-next"><span>Next section →</span><strong>{next.title}</strong></a>
                  : <span className="docs-pager-card is-empty" aria-hidden />}
              </nav>
            )}
          </div>
        </div>
      </main>

      <SiteFooter showWorkspaces={false} />
    </div>
  );
}
