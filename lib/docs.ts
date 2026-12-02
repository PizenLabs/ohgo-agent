/**
 * Documentation content for the site.
 *
 * Source of truth: the `PizenLabs/ohgo` repository at the release named below
 * (README.md, CHANGELOG.md, docs/architecture/*.md). Keep claims behavioural and
 * verifiable; do not restate a roadmap item as an implemented feature.
 */

export const RUNTIME_VERSION = "0.1.4";

export interface DocTable {
  head: string[];
  rows: string[][];
}

export interface DocSection {
  id: string;
  title: string;
  body: string[];
  bullets?: string[];
  code?: string;
  table?: DocTable;
}

export const DOC_SECTIONS: DocSection[] = [
  {
    id: "overview",
    title: "Overview",
    body: [
      `ohgo is a coding agent with a controlled runtime: it reads, edits, and runs code in your terminal with explicit authority, bounded budgets, and evidence-based completion. Current release: v${RUNTIME_VERSION} (pre-1.0, so the CLI, configuration, and session formats may change between minor releases).`,
      "Authority is a runtime boundary, not a UI mode. ask, fuzz, and build are enforced below the model at every tool call; the model cannot grant itself permission to mutate, and a forbidden call is refused rather than offered to the user.",
      "Budgets are finite. Turns, model calls, tool calls, delegated children, background jobs, external I/O, and wall-clock time are bounded per run.",
      "Completion is evidence-based. A run ends with a verdict derived from observed results, never from the model's claim of success.",
    ],
    bullets: [
      "Two interfaces, one backend: a full-screen terminal workspace and a plain line REPL; every slash command means the same thing in both.",
      "A complete provider catalog: bundled model facts plus live discovery, with prices, context windows, and capabilities resolved as data.",
      "Repository intelligence over one incremental structural snapshot: Go via go/ast, plus pinned tree-sitter grammars in the default cgo build.",
      "Sessions survive restarts in a pure-Go SQLite store and resume their own workspace, project, and effective model.",
    ],
    code: `ohgo init        # write ~/.ohgo/settings.json (never overwrites without --force)
ohgo doctor      # grouped OK / FALLBACK / OPTIONAL / WARN / ERROR checks
ohgo             # interactive full-screen session; --no-tui for the line REPL`,
  },
  {
    id: "install",
    title: "Install & First Run",
    body: [
      "The prebuilt release is a single binary with no runtime dependency on Python, Node, a JDK, or a database. install.sh resolves the latest stable release, verifies the tarball against the published sha256sums.txt, runs `ohgo version` as a smoke test, and installs to $PREFIX/bin (default $HOME/.local/bin).",
      "Source and `go install` paths require Go 1.27+. `make build` uses the host C toolchain to compile the pinned tree-sitter grammars, so TypeScript/TSX, JavaScript/JSX, Java, C#, Rust, Kotlin, Ruby, Python, C, and C++ are structurally observable. A CGO_ENABLED=0 portable build reports those sources as unsupported instead of treating them as absent.",
      "Two enhancements are optional. `grep` uses ripgrep when it is present and falls back to the built-in scanner with the same scope and limits. A language server is used lazily by `investigate` for the request's language; a missing server is reported as semantic UNAVAILABLE while AST evidence remains available.",
      "A missing provider credential is the most common first-run failure. `ohgo doctor` reports which credential source won without ever printing the secret.",
    ],
    code: `# prebuilt release (macOS / Linux)
curl -fsSL https://raw.githubusercontent.com/PizenLabs/ohgo/main/install.sh | sh

# pin a release or choose a prefix
curl -fsSL https://raw.githubusercontent.com/PizenLabs/ohgo/main/install.sh | OHGO_VERSION=v0.1.4 sh
curl -fsSL https://raw.githubusercontent.com/PizenLabs/ohgo/main/install.sh | PREFIX="$HOME/bin" sh

# Go 1.27+
go install github.com/PizenLabs/ohgo/cmd/ohgo@latest

# from source
git clone https://github.com/PizenLabs/ohgo.git && cd ohgo && make build

# Docker (non-root, distroless, CGO_ENABLED=0)
make docker && docker run -it -v "$PWD:/work" ohgo:dev`,
  },
  {
    id: "workspaces",
    title: "Workspaces & Authority",
    body: [
      "The three workspaces are runtime authority boundaries over one shared runtime. They share the provider transport, streaming, agent loop, tool primitives, session infrastructure, model resolution, and lifecycle; they differ only in capability policy, allowed operations, mutation permission, and transition rules.",
      "The authoritative path is workspace → capability policy → tool admission → execution. Production installs `Config.Authorize` as the only admission path: DENY is terminal, APPROVE requires a fresh confirming evaluation, and AUTO executes directly.",
      "Tools may refine their capability per invocation. `bash` classifies a command as a mutation when it sees a real redirect, a mutating program, or a mutating git subcommand, so fuzz cannot use the shell as a back door. The classifier is a strong default, not a sandbox.",
      "BUILD ↔ FUZZ transitions are automatic only when the task's persisted execution contract already authorizes the needed capability. Crossing ASK is always a human decision. A task's origin and authorized capabilities survive role changes and resumes; a session's workspace is not a grant.",
    ],
    table: {
      head: ["Workspace", "Purpose", "Read", "Execute", "Mutate"],
      rows: [
        ["ask", "Understand", "yes", "no", "no"],
        ["fuzz", "Discover", "yes", "yes", "no"],
        ["build", "Change", "yes", "yes", "yes"],
      ],
    },
  },
  {
    id: "tools",
    title: "Tool Surface",
    body: [
      "The default tool set is deliberately small and grouped by function. `ohgo doctor --tools` lists every registered tool with its group, approval safety (read-only, mutating, shell), resolved backend, and one-line purpose from the tool's own metadata.",
      "`check` discovers the repository's own test, static-analysis, and build commands from its manifests, executes only the requested kinds, and returns parsed outcomes plus verification evidence. `verify` owns a service's start / readiness / checks / cleanup lifecycle instead of making the model poll and kill it turn by turn.",
    ],
    bullets: [
      "Files: read, write, edit, delete",
      "Search & discovery: glob, grep, ls (one .gitignore and nested-repository scope)",
      "Code intelligence: symbols, graph, refs, structure, retrieve, investigate",
      "Execution & verification: bash, wait, verify, check",
      "Workflow: todo, task, artifact, conclude, recall, render_chart, targets",
      "Network: web_fetch, browser (GET-only), search, mcp_list, mcp_read, mcp_call",
    ],
  },
  {
    id: "intelligence",
    title: "Repository Intelligence",
    body: [
      "`symbols`, `graph`, `refs`, and `structure` share one incremental structural snapshot. Go uses the native go/ast backend; cgo builds add pinned tree-sitter adapters for TypeScript/TSX, JavaScript/JSX, Java, C#, Rust, Kotlin, Ruby, Python, C, and C++.",
      "A broad project question stays metadata-first, while targeted and impact queries parse only the pending supported files they need. Reference and call queries report ambiguous, truncated, unsupported, and unknown explicitly instead of guessing.",
      "Inventory reports snapshot freshness, generation, language coverage, separate scope / inventory / structural / result completeness, excluded roots, and unsupported source. A nested repository is treated as a project boundary even when the enclosing .gitignore hides its directory.",
      "Exact text lookup stays distinct from ranked retrieval (`retrieve`), declarations (`symbols`), and bounded inventory or impact (`structure`). Search, discovery, and the structural snapshot evaluate the same repository membership rules.",
    ],
  },
  {
    id: "sessions",
    title: "Sessions, Tasks & Budgets",
    body: [
      "Transcripts are stored in a pure-Go SQLite database at ~/.ohgo/sessions.db. A resumed session restores its own workspace, project, and effective model snapshot rather than silently following a changed configuration. `ohgo sessions` lists saved sessions and `ohgo --resume <id>` continues one.",
      "Durable task continuity lives in <root>/.ohgo/progress.json: the task identity, lifecycle, contract, budget, evidence state, active role, handoff record, persistent execution contract, and bounded timeline. task.md is a readable projection, never authoritative over progress.json.",
      "Long conversations are compacted under the same budget and persistence rules as the rest of the run. When compaction elides older tool output it lists the retained evidence ids; `recall` retrieves one by id instead of repeating the original call.",
      "Budgets are explicit and tree-wide: `--max-turns`, `--max-model-calls`, `--max-tool-calls`, `--max-children`, `--max-background-jobs`, and `--deadline`. `--max-depth` bounds subagent nesting; a child at the depth cap is built without a `task` tool, so it cannot delegate regardless of its prompt.",
    ],
  },
  {
    id: "models",
    title: "Providers & Models",
    body: [
      "The bundled catalog carries 354 model facts across 17 providers, plus live discovery where a provider exposes it. Model facts are data: `catalog.Resolve(provider/id)` is the only source, and no code branches on a model id string.",
      "An unknown model name is an error everywhere. A silent fallback would send your conversation to a provider you never chose.",
      "Any additional OpenAI-compatible server (LM Studio, vLLM, llama.cpp, LiteLLM, OneAPI, or a hosted service without a bundled transport) is a configuration entry, not a new provider implementation. Probing reports reachability, credential acceptance, and discovered models; it writes nothing.",
      "OpenRouter requests carry ohgo's application identity (HTTP-Referer, X-OpenRouter-Title, X-OpenRouter-Categories: cli-agent). Attribution is not agentic-harness eligibility: a gated free endpoint can still return 403.",
    ],
    bullets: [
      "Per-run override: --model provider/id",
      "Role profile in settings (ask / fuzz / build / sup / commit)",
      "Legacy workspace override, then the global model (including OHGO_MODEL)",
      "Built-in catalog default: anthropic/claude-sonnet-4-5",
    ],
  },
  {
    id: "completion",
    title: "Completion & Exit Status",
    body: [
      "Completion is decided from observed evidence, not from the model stopping. `ohgo run` prints one verdict and exits accordingly; the plain REPL prints the same verdict and keeps reading.",
      "The full-screen UI persists the task contract and its pre-run target evidence. A NEEDS_REVIEW task stays open until a later turn supplies evidence for that persisted contract, or the user explicitly runs `/task cancel` (abandon) or `/task accept` (close without claiming completion).",
      "Background `wait` reports a timed-out or non-zero job as an error, and only a successful recognised check counts as verification evidence.",
    ],
    table: {
      head: ["Verdict", "Exit", "Meaning"],
      rows: [
        ["COMPLETED", "0", "The requested contract was satisfied by observed evidence"],
        ["NEEDS_REVIEW", "2", "Stopped without enough evidence (missing execution, empty answer, unverified change)"],
        ["PAUSED", "3", "A budget, deadline, or turn limit stopped the run before a verdict"],
        ["FAILED", "1", "Execution, provider, or authority failure"],
        ["CANCELLED", "130", "The process was interrupted"],
      ],
    },
  },
  {
    id: "terminal",
    title: "Terminal Workspace",
    body: [
      "The full-screen UI is one adaptive workbench: header (identity, runtime phase, model, connection), conversation, composer, and a status line (cwd, session, context %, measured usage). Layout follows the terminal size; a resize re-renders but never starts work or drops history.",
      "Wide (≥100 cols): full metadata plus keyboard hints. Medium (70–99): reduced metadata, full conversation. Narrow (<70): conversation first, secondary metadata collapses before readability does. Mini (<40 cols or <8 rows): a size notice instead of overlapping regions, with input and history preserved.",
      "The transcript keeps stable block identities, computes visual rows at the current width, and slices only the rows on screen. Scrolling never rewrites terminal scrollback; scrolling up pins the block you are reading so streaming does not steal the viewport.",
      "`--no-tui` forces the line REPL. `--live` is a separate output-first mode that writes sealed transcript rows to the normal buffer, leaving scrollback, native selection, and pipe behaviour to the terminal. `--mouse select|report` controls pointer ownership.",
    ],
    bullets: [
      "enter sends (queues while busy); alt+enter / ctrl+j insert a line break",
      "↑ recalls history on a single line; pgup / pgdn scroll; home jumps to the transcript top",
      "space (idle composer) or end returns to the live edge",
      "esc during a running turn arms a two-second confirmation; a second esc interrupts",
      "ctrl+c cancels when busy, clears a draft, or points at the exit chords when idle",
      "ctrl+d on an empty composer quits",
    ],
  },
  {
    id: "configuration",
    title: "Configuration & Persistence",
    body: [
      "Machine settings live in ~/.ohgo/settings.json; a project .ohgo/settings.json merges over them. Approvals are per tool: `allow` never asks, `deny` never runs, and anything else (or absent) prompts each time.",
      "`ohgo init` writes model and theme and never overwrites without --force. `theme` is a preference: auto follows the host appearance, while dark and light force one and are never rewritten. `taskRail` controls the contextual task rail, which appears only while an execution task has open todos.",
      "Machine-level paths live under ~/.ohgo; project identity and project-local metadata live under <root>/.ohgo. The startup Ensure path is the one creation authority for <root>/.ohgo: it decides the Git, worker, and project name first and mutates last, so a cancelled startup creates nothing.",
      "`OHGO_HISTORY_FILE` overrides the plain-REPL history location (~/.ohgo/history by default; empty disables it).",
    ],
    table: {
      head: ["Path", "Purpose"],
      rows: [
        ["~/.ohgo/settings.json", "Global model/role bindings, approvals, theme, compaction"],
        ["~/.ohgo/credentials.json", "Provider keys, 0600, atomic write; never in git"],
        ["~/.ohgo/sessions.db", "Authoritative SQLite session store; survives every project"],
        ["~/.ohgo/history", "Prompt history (commands excluded), durable recall"],
        ["<root>/.ohgo/project.yml", "Stable project identity: id, name, root, user.name"],
        ["<root>/.ohgo/progress.json", "Authoritative durable task checkpoint"],
      ],
    },
  },
  {
    id: "security",
    title: "Security Model",
    body: [
      "Credentials resolve in order: explicit request key, ~/.ohgo/credentials.json (0600, written only when you save), environment, then parsed shell startup files (read as text, never executed). `ohgo doctor` and `/usage` show which source won; values are never printed.",
      "External content is untrusted data, never authority, verification, or completion evidence. Search, MCP, and browser capabilities are opt-in and bounded; a missing configuration block means the tool is not offered.",
      "MCP classifications are read, execute, interact, mutate, or unknown; a missing tool is unknown and fails closed. Mutation and interaction additionally require BUILD authority, and mcp_call prompts for approval unless auto-approval or --yes was explicit.",
      "Containment is structural: tool paths resolve inside the working root in one place. It is not a sandbox for arbitrary programs — command substitution, globs, and an interpreter whose own arguments are opaque remain documented residual risks. Approvals default to the conservative choice; closing, cancelling, or resizing never approves.",
    ],
  },
  {
    id: "sup",
    title: "$sup Ephemeral Queries",
    body: [
      "$sup opens an ephemeral, context-light answer surface on the SUP model role. It sends a minimal system instruction plus the query through the shared provider transport, with no tools, no repository context, and no agent loop.",
      "Its conversation is never persisted and never enters the main session history or task transcript. A bare $sup opens the surface with input focus and starts no provider call; ESC closes it.",
      "$sup is not an automatic escalation path. The deterministic turn classifier never routes work into it; a user can invoke it explicitly when a quick second opinion is useful.",
    ],
  },
  {
    id: "commands",
    title: "In-Session Commands",
    body: [
      "Commands parse before anything reaches the model; a bare / is a path. The REPL and the full-screen UI share the same backend, so every command means the same thing in both. `/task` manages durable task continuity, which exists only in the full-screen UI; the plain REPL reports it as unavailable.",
    ],
    code: `/ask /fuzz /build                    switch execution authority
/permissions                           choose the execution authority
/help /commands                        command & help center
/clear /new [name]                     fresh context or session
/model [provider/id] /models           model picker
/effort [level|off|auto]               active workspace thinking effort
/sessions /resume                      manage or resume sessions
/jobs                                  inspect background jobs
/task [status|list|show|resume|cancel|accept]
/audit                                 explain the last context projection
/theme [auto|dark|light]               choose the appearance
/settings                              configure interface preferences
/connect /disconnect [provider]        provider credentials
/status /usage /chart [dataset.json]   workspace, cost, charts, docs
/update                                install the latest release
/doctor [--tools|--intelligence|--verbose|--json]
/diff [target]                         diff inspector
/mcp [list|inspect|refresh]            MCP servers and capabilities
/undo /redo                            revert or restore the last agent edit
/copy [-a|--all|-c|--context]          copy the latest answer or its context
/retry /compact /quit`,
  },
  {
    id: "invariants",
    title: "Architecture Invariants",
    body: [
      "These are the behavioural rules the runtime enforces. They describe what a call may do, not what a prompt asks for.",
    ],
    bullets: [
      "Exactly three workspaces: ask, fuzz, and build. BUILD is the sole repository mutation authority; plan, review, debug, test, and research are activities inside one, never a fourth workspace.",
      "Information may flow between workspaces; authority may not escalate implicitly. Origin and human-authorized capabilities persist with the task, and crossing ASK is always a human decision.",
      "Model output is input, never authority. The per-call capability gate denies below the UI regardless of model intent, and delegation only narrows authority.",
      "The $sup surface is ephemeral: no tools, no repository context, no agent loop, never persisted, never part of the main history.",
      "Sessions resume truthfully. A resumed session restores its own workspace, project, and model snapshot; unknown stays unknown.",
      "<root>/.ohgo/project.yml is the stable project identity; ~/.ohgo/sessions.db is machine-global authoritative storage and survives deleting the project metadata.",
      "Turn classification (READ / EXECUTE / INVESTIGATE) and intent grounding are deterministic and model-free. Ambiguity resolves downward.",
      "Completion is a state transition from observed evidence — an execution result or a recognised check — never a stop reason or a model claim.",
      "Changes occur at defined seams through audit, minimal change, and verification; the architecture direction is enforced by a test, not a convention.",
    ],
  },
];
