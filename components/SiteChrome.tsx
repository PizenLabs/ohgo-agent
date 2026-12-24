"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import LogoBrand from "./LogoBrand";
import ThemeToggle from "./ThemeToggle";
import { RUNTIME_VERSION } from "@/lib/docs";

export interface NavItem {
  label: string;
  href: string;
  /** Anchor links stay on the current page; routes use <Link>. */
  external?: boolean;
  active?: boolean;
}

interface SiteHeaderProps {
  /** Workspace accent for the mini mark glow. Defaults to ask-teal. */
  accent?: string;
  nav?: NavItem[];
  /** Page-specific actions rendered before ThemeToggle (e.g. $sup on home). */
  children?: ReactNode;
  /** Opt out of the motion toggle (pages without brand motion). */
  motionToggle?: { on: boolean; onToggle: () => void };
}

/**
 * Shared site chrome — one header/footer for home, docs and changelog.
 * Previously each client hand-rolled its own copy and they had already
 * drifted (docs said v0.1.4, home/changelog said v1.0). Version now comes
 * from a single source (RUNTIME_VERSION in lib/docs.ts).
 */
export function SiteHeader({ accent = "#2dd4bf", nav = [], children, motionToggle }: SiteHeaderProps) {
  const headerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const root = document.documentElement;
    const setH = () => root.style.setProperty("--site-header-height", `${Math.ceil(el.getBoundingClientRect().height)}px`);
    setH();
    const ro = new ResizeObserver(setH);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  /* Mobile / iPad (<lg): nav + actions collapse into one disclosure button
     instead of squeezing the bar. Panel is absolute so the measured
     --site-header-height (scroll margins) never changes when it opens. */
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);
  return (
    <header ref={headerRef} className="sticky top-0 z-40 border-b border-[var(--app-border)] bg-[color-mix(in_srgb,var(--app-bg)_88%,transparent)] backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center gap-x-3 px-3 py-2.5 sm:px-4">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <LogoBrand variant="mini" accent={accent} />
          <Link
            href="/"
            className="flex items-center gap-2 whitespace-nowrap font-pixel text-[1.45rem] leading-none tracking-wider text-[var(--app-ink)]"
            aria-label="ohgo home"
          >
            <span className="brand-word" aria-hidden>
              <span>o</span><span>h</span><span>g</span><span>o</span>
            </span>
            <span className="hidden border border-[var(--app-border)] bg-[var(--app-panel-2)] px-1.5 py-0.5 font-mono text-[10px] tracking-widest text-[var(--app-faint)] sm:inline">
              v{RUNTIME_VERSION}
            </span>
          </Link>
        </div>

        <nav className="ml-2 hidden items-center gap-5 font-mono text-[11px] font-bold tracking-[0.08em] lg:flex" aria-label="Sections">
          {nav.map((item) =>
            item.external ? (
              <a
                key={item.label}
                href={item.href}
                aria-current={item.active ? "page" : undefined}
                className={`transition-colors hover:text-[var(--active-accent)] ${item.active ? "text-[var(--active-accent)]" : "text-[var(--app-muted)]"}`}
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.label}
                href={item.href}
                aria-current={item.active ? "page" : undefined}
                className={`transition-colors hover:text-[var(--active-accent)] ${item.active ? "text-[var(--active-accent)]" : "text-[var(--app-muted)]"}`}
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="ml-auto hidden shrink-0 items-center gap-1.5 sm:gap-2 lg:flex">
          {children}
          <ThemeToggle />
          {motionToggle && (
            <button
              type="button"
              onClick={motionToggle.onToggle}
              aria-pressed={motionToggle.on}
              title="Toggle brand motion (overrides OS reduced-motion)"
              className="pixel-btn h-9 !px-2.5"
            >
              Motion<span className="hidden sm:inline">: {motionToggle.on ? "On" : "Off"}</span>
            </button>
          )}
          <a
            href="https://github.com/PizenLabs/ohgo"
            target="_blank"
            rel="noreferrer"
            aria-label="ohgo on GitHub"
            className="pixel-btn h-9 !px-2.5"
          >
            <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden className="hidden sm:block">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-3.53-.54-3.53-.54-.48-.61-1.16-.78-1.16-.78-.95-.65.07-.64.07-.64 1.05.07 1.6 1.08 1.6 1.08.93 1.59 2.44 1.13 3.03.87.1-.68.37-1.14.67-1.4-2.38-.27-4.87-1.19-4.87-5.3 0-1.17.42-2.13 1.1-2.88-.11-.27-.48-1.36.11-2.83 0 0 .9-.29 2.95 1.1a10.3 10.3 0 0 1 2.68-.36c.91.01 1.83.12 2.68.36 2.05-1.39 2.95-1.1 2.95-1.1.59 1.47.22 2.56.11 2.83.69.75 1.1 1.71 1.1 2.88 0 4.12-2.5 5.03-4.88 1.3.38.33.72 1 .72 2.04 0 1.47-.01 2.65-.01 3.01 0 .21.15.46.55.38A8 8 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
            </svg>
            <span className="sm:hidden">GH</span>
            <span className="hidden sm:inline">GitHub</span>
          </a>
          <a
            href="https://discord.gg/U3ne6GqR4R"
            target="_blank"
            rel="noreferrer"
            aria-label="ohgo on Discord"
            className="pixel-btn h-9 !px-2.5"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden className="hidden sm:block">
              <path d="M20.317 4.369a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.099.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.418 2.157-2.418 1.21 0 2.176 1.095 2.157 2.418 0 1.334-.956 2.419-2.157 2.419Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.418 2.157-2.418 1.21 0 2.176 1.095 2.157 2.418 0 1.334-.946 2.419-2.157 2.419Z" />
            </svg>
            <span className="sm:hidden">DC</span>
            <span className="hidden sm:inline">Discord</span>
          </a>
        </div>
        <button
          ref={menuButtonRef}
          type="button"
          className="pixel-btn ml-auto h-9 shrink-0 !px-2.5 lg:hidden"
          aria-expanded={menuOpen}
          aria-controls={menuId}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span aria-hidden>{menuOpen ? "✕" : "≡"}</span>
          <span aria-hidden>Menu</span>
        </button>
      </div>
      <div className="pixel-strip" aria-hidden />
      {menuOpen && (
        <div
          id={menuId}
          className="absolute inset-x-0 top-full border-b border-[var(--app-border-strong)] bg-[color-mix(in_srgb,var(--app-panel)_97%,transparent)] shadow-[0_10px_24px_var(--app-shadow)] backdrop-blur-md lg:hidden"
          onClickCapture={(e) => {
            const t = (e.target as HTMLElement).closest("a, button");
            /* Toggles (aria-pressed: theme/motion) keep the menu open;
               navigation and page actions close it. */
            if (t && !t.hasAttribute("aria-pressed")) setMenuOpen(false);
          }}
        >
          <div className="mx-auto max-w-7xl px-3 py-3 sm:px-4">
            <nav aria-label="Sections">
              <ul className="flex flex-col">
                {nav.map((item) => (
                  <li key={item.label} className="border-b border-dashed border-[var(--app-border)] last:border-b-0">
                    {item.external ? (
                      <a
                        href={item.href}
                        aria-current={item.active ? "page" : undefined}
                        className={`block py-2.5 font-mono text-[12px] font-bold tracking-[0.08em] uppercase transition-colors hover:text-[var(--active-accent)] ${item.active ? "text-[var(--active-accent)]" : "text-[var(--app-muted)]"}`}
                      >
                        {item.label}
                      </a>
                    ) : (
                      <Link
                        href={item.href}
                        aria-current={item.active ? "page" : undefined}
                        className={`block py-2.5 font-mono text-[12px] font-bold tracking-[0.08em] uppercase transition-colors hover:text-[var(--active-accent)] ${item.active ? "text-[var(--active-accent)]" : "text-[var(--app-muted)]"}`}
                      >
                        {item.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[var(--app-border)] pt-3 sm:gap-2">
              {children}
              <ThemeToggle />
              {motionToggle && (
                <button
                  type="button"
                  onClick={motionToggle.onToggle}
                  aria-pressed={motionToggle.on}
                  title="Toggle brand motion (overrides OS reduced-motion)"
                  className="pixel-btn h-9 !px-2.5"
                >
                  Motion<span className="hidden sm:inline">: {motionToggle.on ? "On" : "Off"}</span>
                </button>
              )}
              <a href="https://github.com/PizenLabs/ohgo" target="_blank" rel="noreferrer" aria-label="ohgo on GitHub" className="pixel-btn h-9 !px-2.5">
                GitHub ↗
              </a>
              <a href="https://discord.gg/U3ne6GqR4R" target="_blank" rel="noreferrer" aria-label="ohgo on Discord" className="pixel-btn h-9 !px-2.5">
                Discord ↗
              </a>
            </div>
          </div>
          <div className="pixel-strip" aria-hidden />
        </div>
      )}
    </header>
  );
}

export function SiteFooter({ showWorkspaces = true }: { showWorkspaces?: boolean }) {
  return (
    <footer className="border-t border-[var(--app-border)] bg-[var(--app-panel)] py-5 font-mono text-[11px] text-[var(--app-faint)]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 sm:flex-row">
        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
          <a href="https://pizenlabs.dev" target="_blank" rel="noreferrer" className="transition-colors hover:text-[var(--app-ink)]">
            © PizenLabs
          </a>
          <span aria-hidden>·</span>
          <span>Apache-2.0</span>
          <span aria-hidden>·</span>
          <span>Runtime v{RUNTIME_VERSION}</span>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <Link href="/" className="transition-colors hover:text-[var(--app-ink)]">Home</Link>
          <Link href="/docs" className="transition-colors hover:text-[var(--app-ink)]">Documentation</Link>
          <Link href="/qa" className="transition-colors hover:text-[var(--app-ink)]">Q&A</Link>
          <Link href="/changelog" className="transition-colors hover:text-[var(--app-ink)]">Changelog</Link>
          <a href="https://github.com/PizenLabs/ohgo" target="_blank" rel="noreferrer" className="transition-colors hover:text-[var(--app-ink)]">
            GitHub ↗
          </a>
          <a href="https://discord.gg/U3ne6GqR4R" target="_blank" rel="noreferrer" className="transition-colors hover:text-[var(--app-ink)]">
            Discord ↗
          </a>
        </nav>
        {showWorkspaces && (
          <div className="hidden items-center gap-3 md:flex" aria-label="Workspace colours">
            <span><i className="mr-1.5 inline-block h-2 w-2 bg-ask-teal" aria-hidden />ask</span>
            <span><i className="mr-1.5 inline-block h-2 w-2 bg-fuzz-purple" aria-hidden />fuzz</span>
            <span><i className="mr-1.5 inline-block h-2 w-2 bg-build-blue" aria-hidden />build</span>
          </div>
        )}
      </div>
    </footer>
  );
}

/** Section heading used on home/changelog: pixel numeral + title + specific meta. */
export function SectionHead({
  index,
  title,
  description,
  meta,
}: {
  index: string;
  title: string;
  description?: string;
  meta?: ReactNode;
}) {
  return (
    <div className="flex flex-col justify-between gap-2 border-b border-[var(--app-border)] pb-3 sm:flex-row sm:items-end">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 inline-grid h-6 min-w-8 place-items-center border border-[var(--app-border-strong)] bg-[var(--app-panel)] px-1 font-pixel text-base leading-none text-[var(--active-accent)] shadow-[2px_2px_0_var(--app-shadow)]" aria-hidden>
          {index}
        </span>
        <div>
          <h2 className="font-pixel text-[1.7rem] leading-none tracking-wide text-[var(--app-ink)] sm:text-3xl">{title}</h2>
          {description && <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-[var(--app-muted)]">{description}</p>}
        </div>
      </div>
      {meta && (
        <div className="pl-11 font-mono text-[10px] font-bold tracking-[0.12em] text-[var(--app-faint)] uppercase sm:pl-0 sm:text-right">
          {meta}
        </div>
      )}
    </div>
  );
}
