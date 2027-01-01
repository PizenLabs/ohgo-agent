"use client";

import { useState, useEffect } from "react";
import { SiteHeader, SiteFooter, SectionHead } from "./SiteChrome";

const CHANGELOG = [
  {
    version: "v0.1.13",
    date: "2027-01-01",
    tag: "RUNTIME",
    items: [
      "`verify` gains a `script` check: a deterministic Playwright/Node/shell command where `assertion: \"interaction\"` carries labeled scripted interaction evidence when the live browser cannot complete within its bounded window.",
      "`browser_live act` adds `press` and `release` for hold-to-charge and drag controls; a release without a pending press is refused and navigation clears a pending press.",
      "Paused turns emit a structured 3-tuple handoff — `verified_artifacts`, `missing_proof_reason`, and `minimal_resume_selector` — and a timing-flake stall enters a scoped quarantine that keeps observation and pure-probe tools while withholding side effects.",
      "Session state becomes an append-only hash-chained `session_facts` log plus a materialized view; resume reconciles cached rows against the log and rebuilds stale or divergent rows.",
      "Verification tiers split into invariant, bounded temporal, and adversarial/negative evidence; completion runs a parser-backed final source check on changed Go, JSON, and JS/TS files.",
      "agent-tx staged diffs render as a `[tx-preview]` child block, `/settings` cycles the Agent-TX policy, and pending staged transactions warn before a new run detaches them; tool calls run inside a bounded argument-JSON execution envelope with idempotency keys.",
      "Background jobs are owned by the durable task that started them; `/restore` lists verified mutation-failure snapshots; `check` reports `INCOMPLETE` when passing checks sit beside NOT_RUN, UNAVAILABLE, or SKIPPED_PRECONDITION entries.",
    ],
  },
  {
    version: "v0.1.12",
    date: "2026-12-28",
    tag: "RUNTIME",
    items: [
      "Every session opens with a bounded Project Card orientation — purpose, languages, manifests, entry points, areas, and build/test signals with per-field provenance — cached under `.ohgo/cache/` with fingerprint invalidation and never creating `.ohgo/`.",
      "Opt-in `agentTx` integration routes bash, background jobs, and shell escapes through `agent-tx` (`tx run --json`) with schema_version 1 receipts, `mode: auto|strict`, and `autoApply: false` by default; `.agent-tx` state is excluded from discovery, recovery, targets, and scans.",
      "`FAILED_INFRASTRUCTURE` is a distinct run classification for provider environment failures before model work; it pauses a durable task instead of failing the checkpoint.",
      "A read or explanation request stays in the current capable workspace instead of forcing an ASK transition; plain REPL `/task` reports the durable task and `/new` detaches it.",
      "Live browser verification evidence, browser session retirement on dead servers, check fallback to static/build without tests, and broader answer-grounding fixes land across BUILD and FUZZ workflows.",
    ],
  },
  {
    version: "v0.1.11",
    date: "2026-12-23",
    tag: "RUNTIME",
    items: [
      "`prepare_answer` advertises its claim and limitation schema bounds so a model sees the limit before its first call.",
      "`structure` states its overview/selector contract in the tool description and schemas, and reports the repository total when a `tests` page is cut.",
    ],
  },
  {
    version: "v0.1.10",
    date: "2026-12-23",
    tag: "RUNTIME",
    items: [
      "`check` reports a missing or non-executable runner as UNAVAILABLE instead of a failing project check and preserves real non-zero exit codes.",
      "Signed function-call metadata (Gemini `thought_signature`) round-trips through OpenAI-compatible gateways so multi-turn tool conversations remain valid.",
      "Answer grounding ignores anaphoric references, deduplicates repeated missing-path probes, and does not treat generated build artifacts as source.",
    ],
  },
  {
    version: "v0.1.9",
    date: "2026-12-23",
    tag: "RUNTIME",
    items: [
      "Interactive live browser capability (`browser_live`) registers in every session: persistent Chromium page with `open`, `observe`, `act`, `assert`, `capture`, and `close`; acting is execution authority (FUZZ/BUILD after approval, never ASK) and a passing assert is the post-change check.",
      "Browser interaction evidence is distinct from rendering evidence, and the TUI footer names the live session (`BROWSER ● LIVE host:port`) with `/browser` focusing the window.",
      "A persisted dynamic-provider model removed from the live roster falls back with a notice instead of blocking startup; stale/unknown models still fail loudly.",
      "A failed `browser_live open` retires the session, the live browser disables HTTP caching, and broad review/issue-list requests use the answer conclusion vocabulary.",
    ],
  },
  {
    version: "v0.1.8",
    date: "2026-12-10",
    tag: "RUNTIME",
    items: [
      "A model-authored todo list no longer gates publication or completion — the durable task completes from its objective, observed evidence, and verification.",
      "prepare_answer accepts the common provider wire shape where claims and limitations arrive as a JSON-encoded array string.",
      "The correction action allowance is a fixed evidence-repair window, so plan size no longer changes how much repair a run may perform.",
      "An interface method selector (refs symbol=Saver.Save) resolves to its interface type instead of reporting an absent symbol, and an honest UNKNOWN facet completes after evidence elision, compaction, or a bounded projection.",
      "A relationship facet becomes UNRESOLVED rather than MISSING when refs and a structural view both find the target but cannot bind an edge.",
      "A tool batch that contains a mutation diff opens by default, and expanding or collapsing it keeps the diff's add/delete tints and syntax colours.",
      "A refused prepare_answer plan counts toward its own bounded attempts and then withdraws the plan tool, so the run reaches publication review instead of stalling.",
      "Line-count audits recognize html, css, scss, sass, less, svg, and xml coordinates, and an unscoped total is reported as unscoped instead of borrowing the next file.",
      "OpenCode Go models whose native API is OpenAI Responses stream through the native Responses endpoint, so tool results no longer arrive empty.",
    ],
  },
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
          { label: "Q&A", href: "/qa" },
          { label: "Changelog", href: "/changelog", active: true },
        ]}
        motionToggle={{ on: motionOn, onToggle: toggleMotion }}
      />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 py-8 space-y-12">
        <section className="space-y-3 pt-4">
          <div className="inline-flex items-center gap-2 border border-[var(--app-border)] bg-[var(--app-panel)] px-3 py-1.5 font-mono text-[10px] font-bold tracking-[0.14em] text-[var(--app-muted)] uppercase shadow-[2px_2px_0_var(--app-shadow)]">
            <span className="px-dot" aria-hidden />
            <span>Changelog · site + runtime</span>
          </div>
          <h1 className="font-pixel text-5xl leading-none tracking-wide text-[var(--app-ink)] sm:text-6xl">
            Changelog
          </h1>
          <p className="max-w-2xl text-[15px] leading-[1.8] text-[var(--app-muted)]">
            Latest changes to this site and to the runtime release it documents, newest first. The complete runtime
            history is tracked in the{" "}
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
          <SectionHead index="01" title="Releases" description="Newest first: the runtime release and this site's own releases. Full runtime versioning lives upstream." meta={`${CHANGELOG.length} entries`} />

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