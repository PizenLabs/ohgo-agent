# ohgo-agent — documentation & landing site

Next.js site for the [ohgo](https://github.com/PizenLabs/ohgo) human-controlled
agent runtime. The runtime is the source of truth for every behavioural claim;
site documentation lives in `lib/docs.ts` (with Q&A in `lib/qa.ts`, install
commands in `lib/install.ts`, and the simulator in `lib/terminal.ts`). The
published site tracks runtime **v0.1.13**.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static export (GitHub Pages base path aware)
```

## Structure

- `app/layout.tsx` — root layout, `next/font` (VT323, JetBrains Mono), theme/motion bootstrap
- `app/globals.css` — Tailwind v4 theme tokens + pixel/scanline styles
- `app/page.tsx` — home route (Server Component shell)
- `app/docs/page.tsx` — documentation route (`InfoClient`)
- `app/changelog/page.tsx` — release history route (`ChangelogClient`)
- `lib/docs.ts` — **canonical documentation content**: sections, tables, command blocks
- `lib/qa.ts` — **canonical Q&A content**: categorized questions + answers (static, no backend)
- `app/qa/page.tsx` — Q&A route (`QaClient`)
- `lib/install.ts` — install commands copied verbatim from the upstream README
- `lib/workspace.ts` — workspace palette and status copy
- `lib/terminal.ts` — pure command evaluator and `$sup` answers (testable, no DOM)
- `lib/base-path.ts` — GitHub Pages base path handling
- `lib/clipboard.ts` — clipboard transport with fallback
- `lib/theme.ts` — theme preference persistence
- `components/HomeClient.tsx` — landing page orchestrator
- `components/InfoClient.tsx` — documentation renderer (sections, bullets, tables, code)
- `components/ChangelogClient.tsx` — changelog renderer
- `components/QaClient.tsx` — Q&A renderer (native `<details>` accordions, categorized)
- `components/SiteChrome.tsx` — shared header, footer, mobile menu, version badge
- `components/InstallBox.tsx` — install/quick-start command box with copy
- `components/TerminalSimulator.tsx` — capability-policy simulator (capped buffer)
- `components/ArchFlow.tsx` — artifact handoff explorer
- `components/SupModal.tsx` — `$sup` ephemeral modal (code-split via `next/dynamic`)
- `components/ThemeToggle.tsx` — dark/light toggle
- `components/LogoBrand.tsx` — pixel brand mark
- `components/Providers.tsx` — client providers

## Updating documentation

1. Read the relevant `PizenLabs/ohgo` source: `VERSION`, `README.md`,
   `CHANGELOG.md`, and `docs/architecture/*.md` (including
   `BROWSER_CAPABILITY.md`, `STATE_AND_PERSISTENCE.md`, and `TASK_CONTINUITY.md`
   when those areas change).
2. Edit `lib/docs.ts`. Keep claims behavioural and verifiable — do not promote
   a roadmap item to an implemented feature.
3. Mirror changed facts in `lib/qa.ts`, `lib/install.ts`, `lib/terminal.ts`,
   `lib/workspace.ts`, the provider list in `components/Providers.tsx`, and the
   runtime entries in `components/ChangelogClient.tsx`.
4. Bump `RUNTIME_VERSION` in `lib/docs.ts` when the runtime release changes
   (header, footer, docs hero, simulator banner, and changelog all read it or
   should match it).
5. Run `npm run build` before committing.
