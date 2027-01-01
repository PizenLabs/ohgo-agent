import type { WorkspaceKey } from "./workspace";

export interface TerminalLine {
  id: number;
  html: string;
  tone: "gray" | "teal" | "red" | "green" | "purple" | "amber" | "white";
}

/**
 * Pure command evaluator — identical admission logic to the original
 * `runCommand`, extracted so it is unit-testable and allocates no DOM.
 * Returns new lines to append (caller caps the buffer for RAM).
 */
export function evaluateCommand(
  cmd: string,
  workspace: WorkspaceKey,
  nextId: () => number,
): TerminalLine[] {
  const symbol =
    workspace === "ASK" ? "ask>" : workspace === "FUZZ" ? "fuzz>" : "build>";
  const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const echo: TerminalLine = {
    id: nextId(),
    html: `<span class="text-gray-500">${symbol}</span> ${esc(cmd)}`,
    tone: "gray",
  };

  if (cmd.startsWith("$sup")) {
    return [
      echo,
      {
        id: nextId(),
        html: "[$sup] Opening ephemeral support overlay — main session untouched.",
        tone: "amber",
      },
    ];
  }

  if (cmd.startsWith("browser_live")) {
    const acting = /\bact\b/.test(cmd);
    if (acting && workspace === "ASK") {
      return [
        echo,
        {
          id: nextId(),
          html: `<span class="text-red-400 font-bold">[CAPABILITY DENIED]</span> workspace=ask operation=browser_live.act<br/><span class="text-gray-400">⊢ Reason: browser_live act requires external.browser.execute authority. Switch to FUZZ or BUILD.</span>`,
          tone: "red",
        },
      ];
    }
    return [
      echo,
      {
        id: nextId(),
        html: `<span class="text-fuzz-purple font-bold">[ADMITTED &amp; EXECUTED]</span> tool=browser_live<br/><span class="text-gray-300">⊢ ${acting ? "Input dispatched; assert is required for behavioral verification." : "Bounded page facts observed. Loopback dev server target."}</span>`,
        tone: "purple",
      },
    ];
  }

  if (cmd === "help") {
    return [
      echo,
      {
        id: nextId(),
        html: `Available Commands &amp; Tools:<br/>- <span class="text-ask-teal">read / glob / grep / ls / retrieve / targets</span> : Search &amp; discovery<br/>- <span class="text-ask-teal">symbols / graph / refs / structure / investigate</span> : Repository intelligence<br/>- <span class="text-fuzz-purple">bash / wait / check / verify</span> : Execute &amp; verify (FUZZ, BUILD; mutation needs BUILD)<br/>- <span class="text-build-blue">edit / write / delete</span> : Mutate (BUILD ONLY)<br/>- <span class="text-fuzz-purple">browser_live / browser / search / MCP</span> : Bounded, untrusted external tools<br/>- <span class="text-pixel-amber">$sup &lt;query&gt;</span> : Ephemeral support`,
        tone: "gray",
      },
    ];
  }

  if (
    cmd.startsWith("edit") ||
    cmd.startsWith("write") ||
    cmd.startsWith("rm") ||
    cmd.startsWith("patch")
  ) {
    if (workspace !== "BUILD") {
      return [
        echo,
        {
          id: nextId(),
          html: `<span class="text-red-400 font-bold">[CAPABILITY DENIED]</span> workspace=${workspace.toLowerCase()} operation=write<br/><span class="text-gray-400">⊢ Reason: Invariant I2/I3 — mutation forbidden outside BUILD.</span>`,
          tone: "red",
        },
      ];
    }
    return [
      echo,
      {
        id: nextId(),
        html: `<span class="text-pixel-green font-bold">[ADMITTED &amp; EXECUTED]</span> workspace=build tool=edit<br/><span class="text-gray-300">⊢ Truthful state updated. Verification required.</span>`,
        tone: "green",
      },
    ];
  }

  if (
    cmd.startsWith("read") ||
    cmd.startsWith("grep") ||
    cmd.startsWith("glob") ||
    cmd.startsWith("ls")
  ) {
    return [
      echo,
      {
        id: nextId(),
        html: `<span class="text-ask-teal font-bold">[ADMITTED]</span> tool=read status=success<br/><span class="text-gray-400">⊢ Returned 142 lines from target source file.</span>`,
        tone: "teal",
      },
    ];
  }

  if (cmd.includes("test") || cmd.includes("bash")) {
    if (workspace === "ASK") {
      return [
        echo,
        {
          id: nextId(),
          html: `<span class="text-red-400 font-bold">[CAPABILITY DENIED]</span> workspace=ask operation=execute<br/><span class="text-gray-400">⊢ ASK is read-only. Switch to FUZZ or BUILD.</span>`,
          tone: "red",
        },
      ];
    }
    return [
      echo,
      {
        id: nextId(),
        html: `<span class="text-fuzz-purple font-bold">[ADMITTED &amp; EXECUTED]</span> tool=bash command="${esc(cmd)}"<br/><span class="text-gray-300">⊢ PASS: 18 tests, 0 failures. No repo mutation.</span>`,
        tone: "purple",
      },
    ];
  }

  return [
    echo,
    {
      id: nextId(),
      html: `[RUNTIME] Evaluated under ${workspace} capability policy. Executed safely.`,
      tone: "gray",
    },
  ];
}

export function answerSup(q: string): string {
  const lq = q.toLowerCase();
  if (lq.includes("authority"))
    return "The three workspaces are runtime authority boundaries: ask = read, fuzz = read + execute, build = read + execute + mutate. The per-call gate enforces it; the model cannot grant itself authority.";
  if (lq.includes("fallback") || lq.includes("model"))
    return "Model resolution: --model (per run) → active workspace role or global settings (roles → legacy workspace override → global model) → OHGO_MODEL → built-in catalog default. Explicit unknown model names are errors; a persisted dynamic-provider model that disappeared falls back with a warning instead of blocking startup.";
  if (lq.includes("ast") || lq.includes("structural"))
    return "Go uses the native go/ast backend. The default cgo build adds pinned tree-sitter adapters for TypeScript/TSX, JavaScript/JSX, Java, C#, Rust, Kotlin, Ruby, Python, C, and C++; the portable build reports those sources as unsupported rather than absent.";
  if (lq.includes("browser"))
    return "browser_live drives one persistent Chromium page for BUILD/FUZZ: open (loopback dev server by default), observe, act (click/press/release/type/fill), assert, capture, close. A dispatched act proves nothing until assert passes against observed state; acting is execution authority (FUZZ/BUILD after approval, never ASK). A declared verify script check with assertion: interaction supplies labeled scripted interaction evidence when the live browser cannot complete within its window.";
  if (lq.includes("agent-tx") || lq.includes("shadow transaction") || lq.includes("tx "))
    return "agent-tx is optional and defaults off. selection disabled|auto|enabled decides whether a run uses the external tx CLI; mode auto falls back to the native shell when tx is missing, strict fails closed; autoApply defaults to false so BUILD changes stay staged until explicit tx commit or tx abort. ohgo never runs git commit. A commit is a host mutation and needs host verification after it; a staged change completes only when the shadow bytes were verified.";
  if (lq.includes("project card"))
    return "Every session opens with a bounded Project Card orientation: project name, one-sentence purpose, primary languages, observed manifests/frameworks, entry points, top-level areas, and build/test signals, tagged with per-field provenance (observed/metadata/inferred). It is cached under <project>/.ohgo/cache/ with fingerprint invalidation, never creates .ohgo/, and is orientation, never proof or authority.";
  if (lq.includes("session"))
    return "Transcripts live in a pure-Go SQLite store at ~/.ohgo/sessions.db, backed by an append-only hash-chained session_facts log plus a materialized view. A resumed session restores its own workspace, project, and effective model snapshot; durable task state lives in <root>/.ohgo/progress.json (schema v14), with task.md as a non-authoritative projection.";
  if (lq.includes("verdict") || lq.includes("exit") || lq.includes("completion"))
    return "Completion is evidence-based: COMPLETED=0, NEEDS_REVIEW=2, PAUSED=3, FAILED=1, CANCELLED=130. Requests declare invariant, bounded temporal, or adversarial/negative evidence tiers; pause handoffs name the missing proof cause (flake, capability_gap, contract_issue, incomplete_call); a parser-backed final source check catches changed Go/JSON/JS/TS syntax before completion. A run never completes just because the model stopped.";
  if (lq.includes("tool"))
    return "Tools span files (read/write/edit/delete), search (glob/grep/ls/targets), intelligence (symbols/graph/refs/structure/retrieve/investigate), execution and verification (bash/wait/verify/check), workflow (todo/task/artifact/conclude/prepare_answer/recall/render_chart), and bounded external tools (web_fetch/browser/browser_live/search/MCP).";
  return "$sup queries run on the SUP model role using ephemeral context. Answers never enter your primary session history or task transcripts.";
}
