import type { WorkspaceKey } from "./workspace";

export interface TerminalLine {
  id: number;
  html: string;
  tone: "gray" | "teal" | "red" | "green" | "magenta" | "amber" | "white";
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

  if (cmd === "help") {
    return [
      echo,
      {
        id: nextId(),
        html: `Available Commands &amp; Tools:<br/>- <span class="text-ask-teal">read / glob / grep / ls</span> : Read &amp; search (ASK, FUZZ, BUILD)<br/>- <span class="text-ask-teal">symbols / graph / refs / structure</span> : Repository intelligence<br/>- <span class="text-fuzz-magenta">bash / check / verify</span> : Execute (FUZZ, BUILD; mutation needs BUILD)<br/>- <span class="text-build-blue">edit / write / delete</span> : Mutate (BUILD ONLY)<br/>- <span class="text-pixel-amber">$sup &lt;query&gt;</span> : Ephemeral support`,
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
        html: `<span class="text-fuzz-magenta font-bold">[ADMITTED &amp; EXECUTED]</span> tool=bash command="${esc(cmd)}"<br/><span class="text-gray-300">⊢ PASS: 18 tests, 0 failures. No repo mutation.</span>`,
        tone: "magenta",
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
    return "Model resolution: --model (per run) → role profile in settings → legacy workspace override → global model / OHGO_MODEL → built-in catalog default. An unknown model id is an error, never a silent fallback.";
  if (lq.includes("ast") || lq.includes("structural"))
    return "Go uses the native go/ast backend. The default cgo build adds pinned tree-sitter adapters for TypeScript/TSX, JavaScript/JSX, Java, C#, Rust, Kotlin, Ruby, Python, C, and C++; the portable build reports those sources as unsupported rather than absent.";
  if (lq.includes("session"))
    return "Transcripts live in a pure-Go SQLite store at ~/.ohgo/sessions.db. A resumed session restores its own workspace, project, and effective model snapshot; durable task state lives in <root>/.ohgo/progress.json.";
  if (lq.includes("verdict") || lq.includes("exit") || lq.includes("completion"))
    return "Completion is evidence-based: COMPLETED=0, NEEDS_REVIEW=2, PAUSED=3, FAILED=1, CANCELLED=130. A run never completes just because the model stopped.";
  if (lq.includes("tool"))
    return "Tools span files (read/write/edit/delete), search (glob/grep/ls), intelligence (symbols/graph/refs/structure/retrieve/investigate), execution (bash/wait/verify/check), workflow (todo/task/artifact/conclude/recall/render_chart/targets), and bounded network access.";
  return "$sup queries run on the SUP model role using ephemeral context. Answers never enter your primary session history or task transcripts.";
}
