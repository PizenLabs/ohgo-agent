"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SiteHeader, SiteFooter, SectionHead } from "./SiteChrome";
import { QA_CATEGORIES, QA_COUNT, qaFeatured, type QaItem } from "@/lib/qa";
import { RUNTIME_VERSION } from "@/lib/docs";

/** Render `code` spans inside prose as styled <code> (same rule as InfoClient). */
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

function QaEntry({ item, num }: { item: QaItem; num: string }) {
  return (
    <details id={item.id} className="qa-item">
      <summary className="qa-summary">
        <span className="qa-num" aria-hidden>{num}</span>
        <span className="qa-question">{item.question}</span>
        <span className="qa-toggle" aria-hidden>+</span>
      </summary>
      <div className="qa-answer">
        {item.answer.map((p, i) => (
          <p key={i}><Rich text={p} /></p>
        ))}
        {item.docRef && (
          <p className="qa-docref">
            <Link href={item.docRef.href}>{item.docRef.label} →</Link>
          </p>
        )}
      </div>
    </details>
  );
}

export default function QaClient() {
  const [motionOn, setMotionOn] = useState(true);
  useEffect(() => {
    setMotionOn(document.documentElement.dataset.motion !== "off");
  }, []);

  /* Deep links (#what-is-ohgo) open their entry — native <details> cannot
     do this alone. Runs on mount and on later hash changes; no other JS. */
  useEffect(() => {
    const openFromHash = () => {
      const id = window.location.hash.slice(1);
      if (!id) return;
      const el = document.getElementById(id);
      if (el instanceof HTMLDetailsElement) el.open = true;
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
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
          { label: "Q&A", href: "/qa", active: true },
          { label: "Changelog", href: "/changelog" },
        ]}
        motionToggle={{ on: motionOn, onToggle: toggleMotion }}
      />

      <main className="flex-grow w-full max-w-7xl mx-auto px-4 pt-12 sm:pt-16 pb-16">
        {/* Quiet hero — the questions are the pitch; no chat box. */}
        <section className="space-y-5 pb-4" aria-labelledby="qa-title">
          <div className="inline-flex items-center gap-2 border border-[var(--app-border)] bg-[var(--app-panel)] px-3 py-1.5 font-mono text-[10px] font-bold tracking-[0.14em] text-[var(--app-muted)] uppercase shadow-[2px_2px_0_var(--app-shadow)]">
            <span className="px-dot" aria-hidden />
            <span>Q&A · ohgo v{RUNTIME_VERSION}</span>
          </div>
          <h1 id="qa-title" className="font-pixel text-5xl leading-[0.95] tracking-wide text-[var(--app-ink)] sm:text-6xl">
            Q&A
          </h1>
          <p className="max-w-2xl text-[15px] leading-relaxed text-[var(--app-muted)]">
            Questions we think are worth answering. Not an open prompt — a short,
            categorized list we stand behind, in the order a newcomer usually asks
            them. Read the questions alone and you already know what ohgo is.
          </p>

          <ul className="qa-featured" aria-label="Start with these questions">
            {qaFeatured().map((q) => (
              <li key={q.id}>
                <a href={`#${q.id}`}>{q.question}</a>
              </li>
            ))}
          </ul>

          <nav aria-label="Q&A categories">
            <ol className="qa-catindex">
              {QA_CATEGORIES.map((c, i) => (
                <li key={c.id}>
                  <a href={`#${c.id}`}>
                    <span className="qa-catnum" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
                    <span>{c.label}</span>
                    <span className="qa-catcount">{c.items.length} questions</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </section>

        {/* Categorized entries — never one flat list. */}
        {QA_CATEGORIES.map((cat, ci) => (
          <section key={cat.id} id={cat.id} className="qa-category space-y-4 pt-10 scroll-mt-24">
            <SectionHead
              index={String(ci + 1).padStart(2, "0")}
              title={cat.label}
              description={cat.blurb}
              meta={`${cat.items.length} questions`}
            />
            <div className="qa-list">
              {cat.items.map((item, ii) => (
                <QaEntry
                  key={item.id}
                  item={item}
                  num={`${String(ci + 1).padStart(2, "0")}.${String(ii + 1).padStart(2, "0")}`}
                />
              ))}
            </div>
          </section>
        ))}

        {/* The point, stated once. */}
        <aside className="qa-quiet pixel-corners" aria-label="Quiet by design">
          <p className="qa-quiet-title">Quiet by design.</p>
          <ul>
            <li>No chat bubbles. No AI avatars. No &ldquo;Powered by GPT&rdquo; labels.</li>
            <li>No streaming text. No databases. No API keys. No vector databases. No backend.</li>
            <li>Static questions, static answers — the same discipline as the runtime.</li>
          </ul>
          <p className="qa-quiet-foot">
            {QA_COUNT} questions · Runtime v{RUNTIME_VERSION} ·{" "}
            <Link href="/docs">Read the documentation →</Link>
          </p>
        </aside>
      </main>

      <SiteFooter />
    </div>
  );
}
