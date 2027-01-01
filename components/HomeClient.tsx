"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { WORKSPACE_DATA, WORKSPACE_KEYS, type WorkspaceKey } from "@/lib/workspace";
import TerminalSimulator from "./TerminalSimulator";
import InstallBox from "./InstallBox";
import ArchFlow from "./ArchFlow";
import Providers from "./Providers";
import LogoBrand from "./LogoBrand";
import { SiteHeader, SiteFooter, SectionHead } from "./SiteChrome";
import { QA_COUNT, qaFeatured } from "@/lib/qa";

// Code-split: modal JS excluded from initial bundle, loaded on first open.
const SupModal = dynamic(() => import("./SupModal"), { ssr: false });

const BTN_CLASS: Record<WorkspaceKey, string> = {
  ASK: "pixel-btn-ask",
  FUZZ: "pixel-btn-fuzz",
  BUILD: "pixel-btn-build",
};

export default function HomeClient() {
  const [workspace, setWorkspace] = useState<WorkspaceKey>("ASK");
  const [supOpen, setSupOpen] = useState(false);
  const [supQuery, setSupQuery] = useState("");
  // Manual motion override (hero MOTION toggle). Initialized to the SSR value
  // (ON) to avoid a hydration mismatch, then synced post-hydration from the
  // pre-paint html[data-motion] value set in layout (stored pref, else OS
  // prefers-reduced-motion). Lets users force motion on/off regardless of OS.
  const [motionOn, setMotionOn] = useState(true);
  useEffect(() => {
    setMotionOn(document.documentElement.dataset.motion !== "off");
  }, []);
  const data = WORKSPACE_DATA[workspace];

  // Pause the hero's CSS loops while it is off-screen. Toggling the class on
  // the DOM (instead of state) avoids re-rendering the whole page mid-scroll.
  const heroMotionRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = heroMotionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => {
      el.classList.toggle("brand-hold", !entry.isIntersecting);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const switchWorkspace = useCallback((ws: WorkspaceKey) => setWorkspace(ws), []);
  const openSup = useCallback((q = "") => {
    setSupQuery(q);
    setSupOpen(true);
  }, []);
  const closeSup = useCallback(() => setSupOpen(false), []);
  const toggleMotion = useCallback(() => {
    setMotionOn((prev) => {
      const next = !prev;
      try {
        document.documentElement.dataset.motion = next ? "on" : "off";
        localStorage.setItem("ohgo-motion", next ? "on" : "off");
      } catch {
        /* storage unavailable (private mode) — attr still applies */
      }
      return next;
    });
  }, []);
  const onSupQuery = useCallback(
    (q: string) => {
      openSup(q);
    },
    [openSup],
  );

  return (
    <div
      className="min-h-screen flex flex-col pixel-grid-bg text-sm"
      style={{ "--active-accent": data.color } as CSSProperties}
    >
      <div className="scanlines" aria-hidden />

      <SiteHeader
        accent={data.color}
        nav={[
          { label: "Install", href: "#install", external: true },
          { label: "Workspaces", href: "#workspaces", external: true },
          { label: "Simulator", href: "#simulator", external: true },
          { label: "Architecture", href: "#architecture", external: true },
          { label: "Invariants", href: "#invariants", external: true },
        ]}
      >
        <button
          onClick={() => openSup()}
          className="pixel-btn h-9 !px-2.5 !border-pixel-amber !text-pixel-amber hover:!bg-pixel-amber/15"
          aria-label="$sup query"
        >
          <span className="sm:hidden">$sup</span>
          <span className="hidden sm:inline">$sup query</span>
        </button>
        <Link href="/docs" className="pixel-btn pixel-btn-ask h-9 !px-2.5">
          Docs
        </Link>
        <Link href="/qa" className="pixel-btn h-9 !px-2.5" aria-label="Q&A — questions we think are worth answering">
          Q&A
        </Link>
      </SiteHeader>

      {/* Hero — dedicated full-width stage that owns the entire first screen.
          Height = viewport minus the 75px sticky header (so the stage's bottom
          border sits exactly on the fold and no content section shares it). */}
      <div
        id="hero"
        className="relative w-full border-b border-[var(--app-border)] bg-[var(--app-panel)]/40 lg:flex lg:min-h-[calc(100svh-4.35rem)] lg:items-center"
      >
        <section aria-label="ohgo introduction" className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:py-16 lg:grid-cols-12 lg:py-20">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 border border-[var(--app-border)] bg-[var(--app-panel)] px-3 py-1.5 font-mono text-[10px] font-bold tracking-[0.14em] text-[var(--app-muted)] uppercase shadow-[2px_2px_0_var(--app-shadow)]">
              <span className="px-dot" aria-hidden />
              <span>Human-controlled agent runtime · Apache-2.0</span>
            </div>

            <h1 className="font-pixel text-5xl leading-[0.95] tracking-wide text-[var(--app-ink)] min-[380px]:text-6xl sm:text-7xl">
              Dynamic path.
              <br />
              <span className="transition-colors duration-300" style={{ color: data.color }}>
                {data.name} authority.
              </span>
              <br />
              Truthful state.
            </h1>

            <p className="max-w-2xl text-[15px] leading-[1.8] text-[var(--app-muted)] sm:text-base">
              ohgo enforces structural execution boundaries across your codebase. Models are untrusted
              proposal engines — the runtime controls tool admission, capability policy, and state
              verification, so what a run claims is what it actually did.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <a href="#install" className="pixel-btn pixel-btn-ask h-10 !px-4">Install ohgo →</a>
              <Link href="/docs" className="pixel-btn h-10 !px-4">Read the docs</Link>
            </div>

            <div className="space-y-3 pt-2">
              <div className="text-xs font-mono text-[var(--app-faint)] uppercase tracking-wider">
                Select Runtime Authority Boundary:
              </div>
              <div className="flex flex-wrap gap-3" role="group" aria-label="Workspace selector">
                {WORKSPACE_KEYS.map((k) => (
                  <button
                    key={k}
                    onClick={() => switchWorkspace(k)}
                    aria-pressed={workspace === k}
                    className={`pixel-btn ${BTN_CLASS[k]}${workspace === k ? " active" : ""} w-full sm:w-auto`}
                  >
                    {WORKSPACE_DATA[k].title}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 pt-2 text-xs font-mono text-[var(--app-muted)] border-t border-border-pixel/60">
              <div>
                <span className="text-[var(--app-faint)] block">AUTHORITY:</span>
                <span className="font-semibold" style={{ color: data.color }}>{data.title}</span>
              </div>
              <div>
                <span className="text-[var(--app-faint)] block">MUTATION:</span>
                <span className="text-red-400 font-semibold">{data.mutation}</span>
              </div>
              <div>
                <span className="text-[var(--app-faint)] block">COLOR IDENTITY:</span>
                <span className="font-semibold" style={{ color: data.color }}>{data.colorName}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="pixel-box pixel-corners pixel-dither relative flex w-full max-w-md flex-col items-center overflow-hidden bg-[var(--app-panel)] p-6 text-center">
              <div className="absolute top-2 left-3 text-[10px] font-mono text-[var(--app-faint)]">BRAND // UNIFORM</div>
              <div
                className="absolute top-2 right-3 text-[10px] font-mono px-1.5 bg-bg-dark border border-border-pixel"
                style={{ color: data.color }}
              >
                ohgo_{workspace}
              </div>

              <div ref={heroMotionRef} className="my-6 relative flex justify-center items-center w-full">
                <div className="brand-water" aria-hidden>
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
                <LogoBrand variant="hero" accent={data.color} />
              </div>

              <div className="space-y-1">
                <div className="font-pixel text-2xl text-[var(--app-ink)] tracking-wider">{data.statusTitle}</div>
                <p className="text-xs text-[var(--app-muted)]">{data.statusDesc}</p>
              </div>

              <div className="mt-4 w-full flex flex-wrap gap-2 justify-between items-center text-[10px] font-mono text-[var(--app-faint)] pt-3 border-t border-border-pixel/50">
                <span>LOGO: <span className="text-[var(--app-muted)]">BOUNCE // WATER // SWIM</span></span>
                <span className="flex items-center gap-2">
                  <span>AUTHORITY: <span style={{ color: data.color }}>{workspace}</span></span>
                  <button
                    onClick={toggleMotion}
                    aria-pressed={motionOn}
                    title="Toggle brand motion (overrides OS reduced-motion)"
                    className="px-1.5 py-0.5 bg-bg-dark border border-border-pixel text-[var(--app-muted)] hover:text-[var(--app-ink)]"
                  >
                    MOTION: {motionOn ? "ON" : "OFF"}
                  </button>
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 pt-12 sm:pt-16 pb-10 space-y-12">
        {/* 00 Install — copyable command box sourced from the upstream README */}
        <section id="install" className="space-y-5 pt-2 scroll-mt-20">
          <SectionHead
            index="00"
            title="Install"
            description="Pick a method and copy the exact command. The release script is SHA-256 verified before it installs."
            meta="Single binary · Linux/macOS amd64/arm64"
          />

          <InstallBox />
        </section>

        {/* 01 Workspaces (static — no JS) */}
        <section id="workspaces" className="space-y-6 pt-6 scroll-mt-20">
          <SectionHead
            index="01"
            title="The three workspaces"
            description="Workspaces are runtime authority boundaries, not UI themes. Exactly three — plan, review and debug are activities inside one, never a fourth."
            meta="ask / fuzz / build"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="pixel-box pixel-box-interactive p-5 flex flex-col justify-between space-y-4 border-l-4 border-l-ask-teal">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-pixel text-2xl text-ask-teal tracking-wider">ASK</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 bg-ask-teal/10 text-ask-teal border border-ask-teal/30">TEAL</span>
                </div>
                <div className="text-xs font-mono font-semibold text-[var(--app-ink)]">Understand &amp; Reason</div>
                <p className="text-xs text-[var(--app-muted)] leading-relaxed">
                  Read-only workspace for understanding intent, searching codebases, dependency analysis, and architectural planning.
                </p>
              </div>
              <div className="space-y-2 pt-3 border-t border-border-pixel">
                <div className="text-[10px] font-mono text-[var(--app-faint)] uppercase">Mutation Authority:</div>
                <div className="text-xs font-mono text-red-400 bg-red-950/20 px-2 py-1 border border-red-900/40">NONE (Read Only)</div>
                <div className="text-[10px] font-mono text-[var(--app-faint)] uppercase pt-1">Allowed Tools:</div>
                <div className="flex flex-wrap gap-1">
                  {["read", "grep", "glob", "ls", "retrieve", "web_fetch", "browser_live (observe)"].map((t) => (
                    <span key={t} className="text-[10px] font-mono bg-bg-dark text-[var(--app-muted)] px-1.5 py-0.5 border border-border-pixel">{t}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="pixel-box pixel-box-interactive p-5 flex flex-col justify-between space-y-4 border-l-4 border-l-fuzz-purple">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-pixel text-2xl text-fuzz-purple tracking-wider">FUZZ</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 bg-fuzz-purple/10 text-fuzz-purple border border-fuzz-purple/30">PURPLE</span>
                </div>
                <div className="text-xs font-mono font-semibold text-[var(--app-ink)]">Discover &amp; Probe</div>
                <p className="text-xs text-[var(--app-muted)] leading-relaxed">
                  Adversarial and exploratory investigation. Executes commands, stress tests, benchmarks, and reproduces bugs without mutating repository source files.
                </p>
              </div>
              <div className="space-y-2 pt-3 border-t border-border-pixel">
                <div className="text-[10px] font-mono text-[var(--app-faint)] uppercase">Mutation Authority:</div>
                <div className="text-xs font-mono text-pixel-amber bg-amber-950/20 px-2 py-1 border border-amber-900/40">EXECUTE YES / MUTATE NO</div>
                <div className="text-[10px] font-mono text-[var(--app-faint)] uppercase pt-1">Allowed Tools:</div>
                <div className="flex flex-wrap gap-1">
                  <span className="text-[10px] font-mono bg-bg-dark text-[var(--app-muted)] px-1.5 py-0.5 border border-border-pixel">read</span>
                  <span className="text-[10px] font-mono bg-bg-dark text-fuzz-purple px-1.5 py-0.5 border border-fuzz-purple/40">bash*</span>
                  <span className="text-[10px] font-mono bg-bg-dark text-fuzz-purple px-1.5 py-0.5 border border-fuzz-purple/40">wait</span>
                  <span className="text-[10px] font-mono bg-bg-dark text-fuzz-purple px-1.5 py-0.5 border border-fuzz-purple/40">verify / check</span>
                  <span className="text-[10px] font-mono bg-bg-dark text-fuzz-purple px-1.5 py-0.5 border border-fuzz-purple/40">browser_live*</span>
                  <span className="text-[10px] font-mono bg-bg-dark text-[var(--app-muted)] px-1.5 py-0.5 border border-border-pixel">grep</span>
                </div>
              </div>
            </div>

            <div className="pixel-box pixel-box-interactive p-5 flex flex-col justify-between space-y-4 border-l-4 border-l-build-blue">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-pixel text-2xl text-build-blue tracking-wider">BUILD</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 bg-build-blue/10 text-build-blue border border-build-blue/30">BLUE</span>
                </div>
                <div className="text-xs font-mono font-semibold text-[var(--app-ink)]">Change &amp; Implement</div>
                <p className="text-xs text-[var(--app-muted)] leading-relaxed">
                  Sole repository mutation authority. Performs patches, creates files, refactors code, runs builds, and executes verification steps.
                </p>
              </div>
              <div className="space-y-2 pt-3 border-t border-border-pixel">
                <div className="text-[10px] font-mono text-[var(--app-faint)] uppercase">Mutation Authority:</div>
                <div className="text-xs font-mono text-pixel-green bg-green-950/20 px-2 py-1 border border-green-900/40">FULL REPOSITORY MUTATION</div>
                <div className="text-[10px] font-mono text-[var(--app-faint)] uppercase pt-1">Allowed Tools:</div>
                <div className="flex flex-wrap gap-1">
                  {["write", "edit", "bash", "verify", "check", "browser_live*"].map((t) => (
                    <span key={t} className="text-[10px] font-mono bg-bg-dark text-build-blue px-1.5 py-0.5 border border-build-blue/40">{t}</span>
                  ))}
                  <span className="text-[10px] font-mono bg-bg-dark text-[var(--app-muted)] px-1.5 py-0.5 border border-border-pixel">read</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 02 Simulator */}
        <section id="simulator" className="space-y-6 pt-4 scroll-mt-20">
          <SectionHead
            index="02"
            title="Runtime simulator & tool admission"
            description="Try how ohgo admits or denies tools below the UI, per capability policy — switch the workspace above and retry the same call."
            meta={
              <span className="inline-flex items-center gap-2 normal-case">
                Active
                <span className="border px-2 py-0.5 font-mono text-[11px] font-bold" style={{ color: data.color, borderColor: data.color, backgroundColor: `${data.color}20` }}>
                  {workspace}
                </span>
              </span>
            }
          />

          <TerminalSimulator workspace={workspace} onSupQuery={onSupQuery} />
        </section>

        {/* 03 Architecture */}
        <section id="architecture" className="space-y-6 pt-4 scroll-mt-20">
          <SectionHead
            index="03"
            title="Architecture & artifact handoffs"
            description="Cross-workspace workflows communicate using structured artifacts — plan, finding, change, verification — never implicit write authority."
            meta="Audit → change → verify"
          />
          <ArchFlow />
        </section>

        {/* 04 Invariants (continuous horizontal marquee) */}
        <section id="invariants" className="space-y-6 pt-4 pb-8 scroll-mt-20">
          <SectionHead
            index="04"
            title="Core invariants"
            description="Non-negotiable rules governing runtime authority, sessions and persistence. The runtime enforces these below the model, every call."
            meta="7 invariants"
          />

          <div className="invariant-marquee" aria-label="Core architectural invariants">
            <div className="invariant-marquee-track">
              {[0, 1].map((dup) => (
                <div key={dup} className="invariant-marquee-group" aria-hidden={dup === 1 ? "true" : undefined}>
                  {[
                    { t: "THREE AUTHORITIES", tag: "RUNTIME", cls: "text-ask-teal", b: "Exactly three workspaces (ask, fuzz, build). BUILD is the sole mutation authority; ask and fuzz can never mutate. Plan, review, debug, test, and research are activities inside one, never a fourth workspace." },
                    { t: "MODEL INPUT, NOT AUTHORITY", tag: "POLICY", cls: "text-fuzz-purple", b: "Model output is untrusted input. The per-call capability gate enforces boundaries below the UI regardless of model intent or prompts; delegation only narrows authority." },
                    { t: "EPHEMERAL $SUP", tag: "SUPPORT", cls: "text-build-blue", b: "$sup runs on the SUP role with no tools, no repository context, and no agent loop. It is never persisted, never enters main history, and is never an automatic escalation path." },
                    { t: "SESSION TRUTH", tag: "PERSISTENCE", cls: "text-pixel-green", b: "Transcripts live in pure-Go SQLite at ~/.ohgo/sessions.db. A resumed session restores its own workspace, project, and effective model snapshot; unknown stays unknown." },
                    { t: "PROJECT IDENTITY", tag: "METADATA", cls: "text-pixel-amber", b: "<root>/.ohgo/project.yml is the stable project identity. Session storage stays machine-global and authoritative; project metadata never duplicates it." },
                    { t: "DETERMINISTIC ROUTING", tag: "AUTHORITY", cls: "text-fuzz-purple", b: "Each turn is classified READ / EXECUTE / INVESTIGATE by a deterministic, model-free classifier plus intent grounding. Ambiguity resolves downward; crossing ASK is always a human decision." },
                    { t: "AUDIT-FIRST SEAMS", tag: "ENGINE", cls: "text-[var(--app-muted)]", b: "Changes occur only at defined seams through audit, minimal change, and verification. Completion is decided from observed evidence, never from the model stopping." },
                  ].map((c) => (
                    <div key={`${dup}-${c.t}`} className="pixel-box p-4 bg-panel-dark space-y-2 invariant-marquee-item font-mono text-xs">
                      <div className={`${c.cls} font-bold flex items-center justify-between`}>
                        <span>{c.t}</span>
                        <span className="text-[10px] text-[var(--app-faint)]">{c.tag}</span>
                      </div>
                      <p className="text-[var(--app-muted)]">{c.b}</p>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 05 Intent-aware turns & completion (compact) */}
        <section id="intent" className="space-y-6 pt-4 pb-8 scroll-mt-20">
          <SectionHead
            index="05"
            title="Intent-aware turns & completion"
            description="Authority is derived per turn; completion is a state transition decided from evidence, not a stop reason."
            meta="Exit 0 · 2 · 3 · 1 · 130"
          />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="pixel-box p-5 bg-panel-dark space-y-2">
              <div className="text-xs font-mono text-[var(--app-faint)] uppercase tracking-wider">Transition matrix</div>
              <div className="font-mono text-[11px] space-y-1 text-[var(--app-muted)]">
                <div className="grid grid-cols-3 gap-2 font-bold text-[var(--app-ink)] border-b border-border-pixel pb-1">
                  <span>ACTIVE</span><span>INTENT</span><span>RESULT</span>
                </div>
                {[
                  ["ASK", "READ", "ASK stays"],
                  ["ASK", "EXECUTE / MUTATE", "CONFIRM → BUILD"],
                  ["ASK", "INVESTIGATE", "CONFIRM → FUZZ"],
                  ["BUILD", "READ", "READ semantics, BUILD stays"],
                  ["BUILD", "EXECUTE / MUTATE", "BUILD stays"],
                  ["BUILD", "INVESTIGATE (strong)", "AUTO → FUZZ"],
                  ["FUZZ", "READ / EXECUTE", "FUZZ stays"],
                  ["FUZZ", "INVESTIGATE", "FUZZ stays"],
                  ["FUZZ", "MUTATE", "AUTO → BUILD if granted; else CONFIRM"],
                ].map(([a, i, r]) => (
                  <div key={`${a}-${i}`} className="grid grid-cols-3 gap-2">
                    <span className="text-ask-teal">{a}</span>
                    <span className="text-pixel-amber">{i}</span>
                    <span className="text-[var(--app-muted)]">{r}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="pixel-box p-5 bg-panel-dark space-y-2">
              <div className="text-xs font-mono text-[var(--app-faint)] uppercase tracking-wider">Completion verdicts</div>
              <div className="font-mono text-[11px] space-y-1 text-[var(--app-muted)]">
                {[
                  { v: "COMPLETED", c: "text-pixel-green" },
                  { v: "NEEDS_REVIEW", c: "text-pixel-amber" },
                  { v: "PAUSED", c: "text-build-blue" },
                  { v: "FAILED", c: "text-red-400" },
                  { v: "CANCELLED", c: "text-[var(--app-faint)]" },
                ].map((x) => (
                  <div key={x.v}><span className={`${x.c} font-bold`}>{x.v}</span></div>
                ))}
              </div>
              <p className="text-[10px] font-mono text-[var(--app-faint)] pt-2 border-t border-border-pixel">
                ohgo run exits 0 / 2 / 3 / 1 / 130. BUILD ↔ FUZZ moves are automatic only when the task's persisted contract already authorizes the capability; crossing ASK always needs a human confirmation.
              </p>
            </div>
          </div>
        </section>

        {/* 06 Providers — subtle by design: registry breadth, not a pitch */}
        <Providers />

        {/* 07 Q&A — quiet by design: the questions themselves are the pitch */}
        <section id="qa" className="space-y-5 pt-4 pb-8 scroll-mt-20">
          <SectionHead
            index="07"
            title="Q&A"
            description="Questions we think are worth answering. No chat box, no model-generated answers — a short categorized list, static since the day it shipped."
            meta={`${QA_COUNT} questions · static`}
          />
          <ul className="qa-featured" aria-label="Featured questions">
            {qaFeatured().map((q) => (
              <li key={q.id}>
                <Link href={`/qa#${q.id}`}>{q.question}</Link>
              </li>
            ))}
          </ul>
          <p className="font-mono text-[11px] font-bold tracking-[0.12em] text-[var(--app-faint)] uppercase">
            <Link href="/qa" className="transition-colors hover:text-[var(--active-accent)]">All {QA_COUNT} questions →</Link>
          </p>
        </section>
      </main>

      <SiteFooter />

      {supOpen && <SupModal open={supOpen} initialQuery={supQuery} onClose={closeSup} />}
    </div>
  );
}
