/**
 * Documentation content for the site.
 *
 * Source of truth: the `PizenLabs/ohgo` repository at the release named below
 * (README.md, CHANGELOG.md, docs/architecture/*.md). Keep claims behavioural and
 * verifiable; do not restate a roadmap item as an implemented feature.
 */

export const RUNTIME_VERSION = "0.1.13";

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
      "Completion is evidence-based. A run ends with a verdict derived from observed results, never from the model's claim of success. Relationship questions declare required evidence facets up front; lexical co-occurrence and a provider's confidence target cannot satisfy them.",
    ],
    bullets: [
      "Two interfaces, one backend: a full-screen terminal workspace and a plain line REPL; every slash command means the same thing in both.",
      "A complete provider catalog: 354 bundled model facts across 17 providers plus live discovery, with prices, context windows, and capabilities resolved as data.",
      "Repository intelligence over one incremental structural snapshot: Go via go/ast, plus pinned tree-sitter grammars in the default cgo build; the portable build reports unsupported source rather than absent.",
      "Sessions survive restarts in a pure-Go SQLite store backed by an append-only hash-chained fact log, and resume their own workspace, project, and effective model.",
      "Every session opens with a bounded Project Card orientation (purpose, languages, manifests, entry points, build/test signals) carrying per-field provenance; it is orientation, never proof.",
      "Live browser verification (`browser_live`) and optional agent-tx shadow transactions extend BUILD/FUZZ verification without widening authority.",
    ],
    code: `ohgo init        # write ~/.ohgo/settings.json (never overwrites without --force; requires a credential)
ohgo doctor      # grouped OK / FALLBACK / OPTIONAL / WARN / ERROR checks
ohgo doctor --tools
ohgo doctor --intelligence
ohgo             # interactive full-screen session; --no-tui for the line REPL`,
  },
  {
    id: "install",
    title: "Install & First Run",
    body: [
      "The prebuilt release is a single binary with no runtime dependency on Python, Node, a JDK, or a database. install.sh resolves the latest stable release, selects the tarball for your OS and architecture, verifies it against the published sha256sums.txt, runs `ohgo version` as a smoke test, and installs to $PREFIX/bin (default $HOME/.local/bin). It prefers the multi-language artifact; set OHGO_VARIANT=portable for the Go-only static build.",
      "Prebuilt releases cover Linux and macOS on amd64 and arm64. Windows is supported from source (`CGO_ENABLED=0 go build ./cmd/ohgo`), and `ohgo update` reports Windows as unsupported rather than guessing. Source and `go install` require Go 1.27+.",
      "`make build` compiles the pinned tree-sitter grammars into the binary when a C toolchain is present, so TypeScript/TSX, JavaScript/JSX, Java, C#, Rust, Kotlin, Ruby, Python, C, and C++ are structurally observable. `make build-portable` produces the static Go-only variant at ./ohgo-portable (CGO_ENABLED=0); it reports those sources as unsupported instead of treating them as absent.",
      "`ohgo update` is the explicit self-update path: it selects the tarball matching the running GOOS/GOARCH, requires the published sha256sums.txt entry to match, replaces the executable atomically, and restores the previous binary if `ohgo version` does not answer with the requested release. Package-manager-owned installs are never overwritten, and normal invocations never install anything; the background check shows at most one hint and can be disabled with OHGO_UPDATE_CHECK=off or `\"update\": { \"enabled\": false }`.",
      "Two enhancements are optional. `grep` uses ripgrep when present and falls back to the built-in scanner with the same scope and limits. A language server is used lazily by `investigate` for the request's language; a missing server is reported as semantic UNAVAILABLE while AST evidence remains available.",
      "A missing provider credential is the most common first-run failure. `ohgo doctor` reports which credential source won without ever printing the secret; `ohgo init` exits non-zero and writes nothing when the selected model has no credential.",
    ],
    code: `# prebuilt release (macOS / Linux; prefers the multi-language build)
curl -fsSL https://raw.githubusercontent.com/PizenLabs/ohgo/main/install.sh | sh

# pin a release, choose a prefix, or install the portable Go-only build
curl -fsSL https://raw.githubusercontent.com/PizenLabs/ohgo/main/install.sh | OHGO_VERSION=v${RUNTIME_VERSION} sh
curl -fsSL https://raw.githubusercontent.com/PizenLabs/ohgo/main/install.sh | PREFIX="$HOME/bin" sh
curl -fsSL https://raw.githubusercontent.com/PizenLabs/ohgo/main/install.sh | OHGO_VARIANT=portable sh

# Go 1.27+
go install github.com/PizenLabs/ohgo/cmd/ohgo@latest

# from source
git clone https://github.com/PizenLabs/ohgo.git && cd ohgo && make build

# Docker (non-root, distroless, CGO_ENABLED=0)
make docker VERSION=dev && docker run -it -v "$PWD:/work" ohgo:dev

# self-update, shell completion, and reference docs
ohgo update --check
ohgo completion bash > /etc/bash_completion.d/ohgo
ohgo docs --dir ./ohgo-docs`,
  },
  {
    id: "workspaces",
    title: "Workspaces & Authority",
    body: [
      "The three workspaces are runtime authority boundaries over one shared runtime. They share the provider transport, streaming, agent loop, tool primitives, session infrastructure, model resolution, and lifecycle; they differ only in capability policy, allowed operations, mutation permission, and transition rules.",
      "The authoritative path is workspace → capability policy → tool admission → execution. Production installs `Config.Authorize` as the only admission path: DENY is terminal, APPROVE requires a fresh confirming evaluation, and AUTO executes directly. A forbidden call is refused outright rather than offered to the user.",
      "Tools may refine their capability per invocation. `bash` classifies a command as a mutation when it sees a real redirect, a mutating program, or a mutating git subcommand, so fuzz cannot use the shell as a back door. A deterministic write boundary resolves named targets (redirect, rm, cp/mv destination, mkdir, chmod, sed -i, tee, dd of=) against the command's tracked cd directory, including .. and symlinks, and refuses writes outside both the workspace and the OS temporary area before the process starts; BUILD still permits ordinary tool caches (npm, Go, cargo) outside the workspace. The classifier is a strong default, not a sandbox for arbitrary programs.",
      "BUILD ↔ FUZZ transitions are automatic only when the task's persisted execution contract already authorizes the needed capability. Crossing ASK is always a human decision, even when the task's contract was widened earlier. A task's immutably recorded origin and human-authorized capabilities survive role changes and resumes; a session's workspace is not a grant.",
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
      "Tool registration is conditional where truth requires it: `task` is registered when --max-depth is above 1; a session store/usage ledger adds `artifact` and `render_chart`; the session composition offers `recall`; `browser_live` is registered in every session because registration starts no process (Chromium launches on the first `open`). The GET-only `browser`, search, and MCP tools stay behind their configuration blocks.",
      "`check` discovers the repository's own test, static-analysis, and build commands from its manifests, executes only the requested kinds, and returns parsed outcomes plus verification evidence. It falls back to static/build checks when the inventory contains no conventional test source files; a missing runner is UNAVAILABLE, and a mixed pass with NOT_RUN, UNAVAILABLE, or SKIPPED_PRECONDITION entries is INCOMPLETE rather than PASS. `verify` owns a service's start / readiness / checks / cleanup lifecycle; its check kinds are HTTP, command, browser, and `script` (a deterministic Playwright/Node/shell command, where `assertion: \"interaction\"` makes a passing script labeled scripted interaction evidence).",
      "`task` supports read-only `research`, `critique`, and `ideate` modes in addition to ordinary delegation; they receive an observation-only tool set and can use a separate `research` model role. A child at the depth cap is constructed without a `task` tool, so it cannot delegate regardless of its prompt.",
    ],
    bullets: [
      "Files: read, write, edit, delete",
      "Search & discovery: glob, grep, ls (one .gitignore and nested-repository scope), targets",
      "Code intelligence: symbols, graph, refs, structure, retrieve, investigate",
      "Execution & verification: bash, wait, verify, check",
      "Workflow: todo, task, artifact, conclude, prepare_answer, recall, render_chart",
      "Network: web_fetch, browser (GET-only, opt-in), browser_live (Chromium, always registered), search, mcp_list, mcp_read, mcp_call",
    ],
  },
  {
    id: "browser",
    title: "Interactive Browser Verification",
    body: [
      "`browser_live` drives one persistent Chromium page for BUILD/FUZZ verification. It is execution-class like `verify`, registered in every session, and starts no process until the first `open`. One `operation` selects the action: `open` (a loopback dev server is the default target class — start it with `bash`, then open http://127.0.0.1:PORT), `observe` bounded element facts, `act` (`click`/`press`/`release`/`type`/`fill`), `assert` an expected state transition, `capture` a screenshot for human review, and `close`.",
      "Acting is `external.browser.execute` authority — FUZZ/BUILD after approval, never ASK; read operations are read authority. A dispatched act proves nothing until `assert` passes against observed state; a passing `assert` is the check the runtime counts after the change, while a failed assert is a verification diagnosis, never verification credit. `press` dispatches only the mouse press at the control and holds it across calls so a hold-to-charge or drag control can be asserted in the held state and then released; `release` without a pending press, or a new gesture while a press is held, is refused as an invalid argument, and navigation clears a pending press.",
      "A public page requires an `allowedHosts` entry; loopback, private, link-local, and metadata addresses stay refused by default. In an interactive session the live session runs headed so you can see the real window; the footer names `BROWSER ● LIVE host:port` and `/browser` focuses or stops it, while a headless session is labelled. Session shutdown, TTL expiry, a dead dev server, or a failed open retires the session and removes its temporary profile directory; `browserPath` overrides the binary.",
      "When the live browser cannot complete an interaction inside its bounded window, a declared `verify` script check with `assertion: \"interaction\"` supplies labeled scripted interaction evidence (a Playwright/Node/shell command exiting non-zero on failure and requiring a loopback URL or declared service). A passing script satisfies interaction verification while remaining distinguishable from the runtime's own DOM observation; a plain script check stays static evidence. `capture` screenshot bytes are not inspected by the runtime, so a screenshot is human-review evidence, not a machine-checked visual verdict.",
    ],
    bullets: [
      "`browser` (GET-only) is a separate opt-in, bounded read/navigation capability: no JavaScript, forms, clicks, or non-GET requests; exact host policy, navigation/redirect/byte/link bounds, a session deadline, and blocked private/metadata addresses.",
      "The model sees one tool and one operation; raw CDP, locators, and evaluate surfaces never reach it.",
      "Transient navigation failures to a not-yet-ready loopback server are state-dependent transport failures that re-arm after a readiness or state-changing observation, bounded so a dead endpoint cannot become a polling loop.",
      "A background server for the same target is refused when an identical server is already running or the named port accepts connections; `browser_live open` of the same URL before any act or assert is refused as redundant with the required act → assert path.",
    ],
  },
  {
    id: "intelligence",
    title: "Repository Intelligence",
    body: [
      "`symbols`, `graph`, `refs`, and `structure` share one incremental structural snapshot. Go uses the native go/ast backend; cgo builds add pinned tree-sitter adapters for TypeScript/TSX, JavaScript/JSX, Java, C#, Rust, Kotlin, Ruby, Python, C, and C++.",
      "A broad project question stays metadata-first, while targeted and impact queries parse only the pending supported files they need. Reference and call queries report ambiguous, truncated, unsupported, and unknown explicitly instead of guessing.",
      "Inventory reports snapshot freshness, generation, language coverage, separate scope / inventory / structural / result completeness, excluded roots, and unsupported source. A nested repository is treated as a project boundary even when the enclosing .gitignore hides its directory, so a root `backend/` rule cannot erase a nested Go project. Test associations stay static rather than being presented as coverage.",
      "Intent `drift` compares documented repository paths with the same inventory and reports each missing or unverifiable target with the document line and the inventory evidence. `structure` views report analysis coordinates (resolved focus target, bounded caller/callee edges, importer directories) and report `relations` with no edges as `ok` instead of `not_found`.",
      "Exact text lookup stays distinct from ranked retrieval (`retrieve`), declarations (`symbols`), and bounded inventory or impact (`structure`). Search, discovery, and the structural snapshot evaluate the same repository membership rules; excluded paths are named with the deciding rule and the `gitignore: false` override. Repeated identical repository-snapshot `investigate` requests replay observed facts; an investigation with no facts or a live runtime provider is never cached.",
    ],
  },
  {
    id: "sessions",
    title: "Sessions, Tasks & Budgets",
    body: [
      "Transcripts are stored in a pure-Go SQLite database at `~/.ohgo/sessions.db`. Session state is an append-only fact log (`session_facts`, per-session hash-chained) plus a materialized view; resuming reconciles the cached row against the log and rebuilds it when stale or divergent. A resumed session restores its own workspace, project, and effective model snapshot rather than silently following a changed configuration. `ohgo sessions` lists saved sessions and `ohgo --resume <id>` continues one.",
      "Every session opens with a compact Project Card orientation — project name, one-sentence purpose, primary languages, observed manifests/frameworks, existing entry points, top-level areas, and declared build/test signals — derived from bounded root metadata, tagged with per-field provenance (observed/metadata/inferred), and explicitly marked orientation rather than proof. It is cached under `<project>/.ohgo/cache/` with fingerprint invalidation, never creates `.ohgo/`, and its absence never blocks a task.",
      "Durable task continuity lives in `<root>/.ohgo/progress.json` (schema version 14, read-old/refuse-newer): task identity, lifecycle, contract (including verification tiers and adversarial kind), snapshot, budget, evidence state, active role, handoff record, persistent execution contract, bounded plan, bounded timeline, completion proof, and structured shared/role context. `task.md` is a readable projection, never authoritative over progress.json; detached tasks archive under `<root>/.ohgo/tasks/<id>.json`. The plain REPL and `ohgo run` attach the same durable task controller as the full-screen UI; `/task` reports the current durable task in both interfaces while task picking/resume remains in the full-screen UI, the REPL records the same project-local task state, and `/new` detaches it.",
      "The task layer decides continuation before intent prediction: grouped continuations attach by normalized objective and contract, a reviewed or paused task parks at its boundary, and repeating a NEEDS_REVIEW objective starts a new task rather than silently reattaching. `/retry` explicitly resumes the parked review or pause task. Background jobs are owned by the durable task that started them; terminal state or detach stops that task's process groups without touching another task's jobs, and `wait {jobId, stop:true}` stops one owned job and never counts as verification.",
      "Paused and reviewed turns emit a structured 3-tuple handoff: `verified_artifacts`, `missing_proof_reason` (`flake`, `capability_gap`, `contract_issue`, or `incomplete_call`), and `minimal_resume_selector`. The runtime classifies the cause from the durable conclusion and observed turns; a verification pause whose failed browser assertions observed the same live element in two states is a timing flake, not a contract defect. A timing-flake stall enters a scoped quarantine: side-effecting capabilities (edit, write, delete, shell, subagents) stay withheld while observation and pure-probe capabilities (read/search, `verify`, `check`, `browser_live`) remain offered for a bounded probe budget (default 3 turns); a probe that establishes the missing verification releases it, otherwise it escalates to the ordinary verification-stalled review with the same flake handoff.",
      "Long conversations are compacted under the same budget and persistence rules; accepted evidence is rebuilt on a bounded working set even for very large context windows. When compaction elides older tool output it lists the retained evidence ids; `recall` retrieves one by id instead of repeating the original call. Manual `/compact` in the plain REPL uses the same validated durable task projection as the full-screen host.",
      "Verified execution experience (AES) is an advisory layer, never authority or evidence: incidents, lessons, candidates, validation, promotion, contradiction, and retirement are stored per project in `<root>/.ohgo/experience.json`, with cross-project promotion to `~/.ohgo/experience/global.json` only through an explicit validated PromoteToGlobal. Only Promoted or Monitored records reach Advise, and the advisor can name already-offered preferred tools and append bounded hints — it cannot add tools, remove tools, change authority, bypass approval, or decide completion. No model-facing tool creates, promotes, retires, or edits experience.",
      "Budgets are explicit and tree-wide: `--max-turns`, `--max-model-calls`, `--max-tool-calls`, `--max-children`, `--max-background-jobs`, and `--deadline`. `--max-depth` bounds subagent nesting; a child at the depth cap is built without a `task` tool, so it cannot delegate regardless of its prompt.",
    ],
    bullets: [
      "Specialized delegation: the `task` tool supports read-only research, critique, and ideate modes with an observation-only tool set and may bind a separate `research` model role.",
      "Task handoffs and stopped background jobs are recorded in progress.json; a resumed session is told which ports are no longer active so it restarts the server instead of probing a dead port.",
      "A task parked at a closed control boundary is not re-entered on a bare `continue`; the refusal names `/task resume <id>`, which re-validates recorded target source hashes against the workspace and re-arms the allowed tool surface.",
    ],
  },
  {
    id: "models",
    title: "Providers & Models",
    body: [
      "The bundled catalog carries 354 model facts across 17 providers, plus live discovery where a provider exposes it. Model facts are data: `catalog.Resolve(provider/id)` is the only source, and no code branches on a model id string. OpenCode Zen free-tier rows are omitted (Console only serves those to the OpenCode client); Go's free models remain; local Ollama models are discovered live because their context window is this machine's allocation.",
      "An explicit unknown model name is an error everywhere: a silent fallback would send your conversation to a provider you never chose. The exception is a persisted settings model that its dynamic provider no longer lists: startup warns once (stderr and an in-session notice), falls back first to verified-free same-provider alternatives, then the catalog default, then another credentialed provider, and starts instead of locking you out. Explicit `--model`/`OHGO_MODEL` selections and static unknown names still fail loudly, and `ohgo doctor` reports the fallback without treating it as fatal.",
      "Any additional OpenAI-compatible server (LM Studio, vLLM, llama.cpp, LiteLLM, OneAPI, or a hosted service without a bundled transport) is an entry under `endpoints` in the global `~/.ohgo/settings.json`, not a new provider implementation; no project-local file shadows them. `apiKeyEnv` is optional (keyless when absent); probing reports reachability, credential acceptance, and discovered models and writes nothing; models enter the catalog only when explicitly selected and saved. `contextWindow` and `maxTokens` remain hand-editable when the conservative automatic fallbacks are wrong.",
      "OpenRouter requests carry ohgo's application identity (`HTTP-Referer`, `X-OpenRouter-Title: ohgo`, `X-OpenRouter-Categories: cli-agent`); attribution is not agentic-harness eligibility, so a gated free endpoint can still return 403. Bedrock uses the native Converse streaming protocol with an Amazon Bedrock API key (`AWS_REGION`/`AWS_DEFAULT_REGION` unless an endpoint is configured); SigV4/IAM signing is not implemented.",
      "Semantic assistance is bounded and optional. `ohgo doctor --intelligence` (alias `--lsp`) maps each workspace language to its resolved language-server binary and readiness; `investigate` starts only the matching server lazily and closes it after the step. A missing server is reported as semantic UNAVAILABLE while AST evidence remains available.",
    ],
    bullets: [
      "Per-run override: `-m` / `--model provider/id` (explicit unknown names are errors)",
      "Role profile in settings: ask / fuzz / build / sup / commit (plus research for read-only task specialists), then the legacy workspace `models` override, then the global `model`",
      "Environment: `OHGO_MODEL`",
      "Built-in catalog default: `anthropic/claude-sonnet-4-5`",
      "Thinking: `--reasoning` enables extended thinking; `--effort minimal|low|medium|high` sets per-run effort, and `/effort auto` persists a role mode resolved per request from the model's own ladder",
      "Not bundled/implemented: Azure as a bundled provider (configure it as a custom OpenAI-compatible endpoint), GitHub Copilot's OAuth token exchange, Bedrock SigV4/IAM credentials",
    ],
  },
  {
    id: "completion",
    title: "Completion & Exit Status",
    body: [
      "Completion is decided from observed evidence, not from the model stopping. `ohgo run` prints one verdict and exits accordingly; the plain REPL prints the same verdict and keeps reading. Both `ohgo run` and the plain REPL attach the same durable task controller as the full-screen UI.",
      "The full-screen UI persists the task contract and its pre-run target evidence. A NEEDS_REVIEW task stays open until a later turn supplies evidence for that persisted contract, or the user explicitly runs `/task cancel` (abandon) or `/task accept` (close without claiming completion). A provider environment failure before model work (authentication, unknown model, rate limit, unreachable endpoint) is classified FAILED_INFRASTRUCTURE and pauses a durable task instead of failing it, so the checkpoint and evidence remain resumable.",
      "Only a successful recognised check counts as verification evidence. `check` returns INCOMPLETE when passing checks sit beside NOT_RUN, UNAVAILABLE, or SKIPPED_PRECONDITION entries; a missing runner is UNAVAILABLE; the default check falls back to static/build checks when there are no conventional test source files. Background `wait` reports a timed-out or non-zero job as an error.",
      "The verification contract is decomposed into invariant (default), bounded temporal, and adversarial/negative tiers (adversarial kinds: secrets, scope, transaction, negative). Requests that explicitly ask to wait/poll/eventually verify, or name a negative property, add tier requirements; completion, acceptance, and sufficiency share one VerificationTierSatisfied rule. Pause handoff classifies missing proof as flake, capability_gap, contract_issue, or incomplete_call, and a timing flake enters the scoped quarantine described under Sessions rather than hard-locking the whole tool surface.",
      "At completion, changed Go, JSON, JavaScript, and TypeScript files undergo a parser-backed source syntax check: Go uses go/parser, JSON encoding/json, and JS/TS compiled tree-sitter adapters in cgo builds. A rejection becomes a concrete review reason with path, parser, and first located issue; unsupported languages, missing files, and oversized generated files are skipped, and the check does not replace tests or behavioral verification. A non-cgo build can opt into `finalSyntax.externalJSFallback` (`node --check` for JS; `tsc --noEmit` once per nearest tsconfig for TS/TSX, only changed-file diagnostics; missing binaries and timeouts skipped; off by default). Per-edit refusal remains a conservative lexical/JSON guard so intermediate edits are not blocked; mutation writes verify the source hash before applying and write atomically with a post-write hash check.",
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
      "The transcript keeps stable block identities, computes visual rows at the current width, and slices only the rows on screen. Scrolling never rewrites terminal scrollback; scrolling up pins the block you are reading so streaming does not steal the viewport. `space` (with an idle composer), `end`, or scrolling back down reattaches. On an empty conversation the workspace shows a short welcome — identity, one invitation, and at most three examples — as chrome, never as a transcript entry: it cannot enter the session log, disappears the moment real content arrives, and never reappears over a resumed transcript; `/clear` brings it back.",
      "Pointer behaviour follows `--mouse report|select` (default `report`). In report mode the application requests button-event SGR mouse events (`?1002` + `?1006`) so the wheel and live drag highlighting work in native terminals, tmux, and SSH; motion is reported only while a button is held (`?1003` is never requested). The application owns the pointer: drag selects logical rows with live highlighting, click expands an expandable tool block, alt-click copies that block's canonical content, and releasing a drag copies via OSC 52. Terminal drag-select needs a modifier (Shift, or Option on macOS). Copy payloads are logical text — never ANSI, cursor controls, or padding; a terminal that ignores OSC 52 silently does nothing, and `OHGO_CLIPBOARD=off` disables the transport explicitly. In select mode the terminal keeps drag-select and copy; the wheel falls back to alternate-scroll mode (DEC 1007), which only terminals implementing it forward (not tmux).",
      "The sidebar projects the TASK objective and each todo onto one deterministic summary line by default while the runtime task keeps the full text; expanding a row reveals full text and failure/status context, and actionable rows expose a separate retry glyph. Integrations, insights, header, and telemetry rows are budgeted bottom-up and pinned so expanding long TASK content never pushes them off-screen; the rail stays capped at 52 columns on ultrawide terminals. The live browser footer names `BROWSER ● LIVE host:port` while a session is live and hides when the session retires.",
      "`--no-tui` forces the line REPL. `--live` is a separate output-first mode that writes sealed transcript rows to the normal buffer, leaving scrollback, native selection, and pipe behaviour to the terminal; it never requests a mouse mode or attempts historical expansion. Expanding a block (`ctrl+o` for the latest activity, or a click in report mode) changes presentation only; it never reruns a tool, reads the repository, or changes authority.",
    ],
    bullets: [
      "enter sends (queues while busy); alt+enter / ctrl+j insert a line break",
      "↑ recalls history on a single line; pgup / pgdn scroll; home jumps to the transcript top while the composer is idle",
      "space (idle composer), end, or scrolling back down returns to the live edge",
      "esc during a running turn arms a two-second confirmation; a second esc interrupts; one press never cancels and the window expires silently",
      "ctrl+c cancels when busy, clears a non-empty draft, or points at the exit chords when idle",
      "ctrl+d on an empty composer quits",
      "approval dialogs default to the conservative choice; closing, cancelling, or resizing never approves",
    ],
  },
  {
    id: "configuration",
    title: "Configuration & Persistence",
    body: [
      "`~/.ohgo/settings.json` is machine-scoped; there is no project-local settings file. Approvals are per tool: `allow` never asks, `deny` never runs, `autoApprove` is an explicit allow override, and anything else (or absent) prompts each time. `--yes` auto-approves every tool call and is required for a non-interactive `ohgo run --init` that executes or mutates; without it an approval prompt has no reader and the call is denied. `--adaptive` lets eligible workspace-scoped actions run without a prompt; authority is unchanged.",
      "`ohgo init` writes `model` and `theme`, never overwrites without --force, and exits non-zero without writing when the selected model has no credential. `theme` is a preference: auto follows the host appearance, while dark and light force one and are never rewritten. `taskRail` defaults to enabled but appears only while an execution task has open todos. `intelligentSuggestions` selects post-turn ghost text: off leaves only history completion, auto (the default) asks after a turn that executed an action, always asks after every settled turn; the request runs on the SUP role, keeps no conversation, and right-arrow accepts the ghost while Tab stays the local-completion key.",
      "Model precedence: `--model`, then the active workspace role or global settings (roles → legacy `models` → `model`), then `OHGO_MODEL`, then the catalog default (`anthropic/claude-sonnet-4-5`). Roles cover ask, fuzz, build, sup, commit, and research. Explicit flags, environment overrides, and static unknown names are errors; a persisted dynamic-provider model that disappeared falls back with a warning instead of blocking startup.",
      "Machine-level paths live under `~/.ohgo`; project identity and project-local metadata live under `<root>/.ohgo`. The project root is the Git worktree root when the directory is inside a repo, otherwise the directory itself; a nested directory and the repository it lives in are one project, not two. Project worker identity `user.name` is project-local (settings `identity.name` is only a default). The startup Ensure path is the one creation authority for `<root>/.ohgo`: it decides Git, worker, and project name first and mutates last, so a cancelled startup creates nothing. `OHGO_HISTORY_FILE` overrides the plain-REPL history location (`~/.ohgo/history` by default; empty disables it).",
      "Opt-in extension blocks live in `~/.ohgo/settings.json`: `agentTx` (see Agent-TX), `finalSyntax.externalJSFallback` (see Completion), `endpoints` for custom OpenAI-compatible servers, `search`, `mcp`, and `browser`. `update.enabled=false` or `OHGO_UPDATE_CHECK=off` silences automatic update checks; the explicit `ohgo update` command is unaffected.",
    ],
    table: {
      head: ["Path", "Purpose"],
      rows: [
        ["~/.ohgo/settings.json", "Machine-wide model/role bindings, approvals, theme, compaction, extension blocks"],
        ["~/.ohgo/credentials.json", "Provider keys, 0600, atomic write; never in git"],
        ["~/.ohgo/sessions.db", "Authoritative SQLite session store (sessions, messages, artifacts, session_facts log)"],
        ["~/.ohgo/history", "Prompt history (commands excluded), durable recall"],
        ["~/.ohgo/experience/global.json", "Cross-project advisory experience; written only by explicit validated promotion"],
        ["~/.ohgo/recovery/<hash>/recovery.db", "Per-repository undo/redo history and mutation-failure snapshots"],
        ["<root>/.ohgo/project.yml", "Stable project identity: id, name, root, user.name"],
        ["<root>/.ohgo/progress.json", "Authoritative durable task checkpoint (schema v14)"],
        ["<root>/.ohgo/task.md", "Human/model projection of the task; never authoritative"],
        ["<root>/.ohgo/tasks/<id>.json", "Detached task archive"],
        ["<root>/.ohgo/experience.json", "Advisory execution experience (AES); never authority or evidence"],
        ["<root>/.ohgo/ledger.jsonl", "Bounded append-only action ledger (compacts above 4 MiB or 4000 records)"],
        ["<root>/.ohgo/cache/project-card.json", "Derived Project Card orientation; fingerprint-validated and disposable"],
      ],
    },
  },
  {
    id: "agenttx",
    title: "Agent-TX Execution Boundary",
    body: [
      "The shell tool can route commands through the external `agent-tx` (`tx`) CLI via `tx run --json`. It is optional and defaults off: a machine with only ohgo and no `tx` binary keeps the native shell path with no runtime error and no doctor failure. The native shell remains a first-class product path; agent-tx is an adapter for the external CLI at schema version 1, not a universal adapter for other coding agents.",
      "`selection` is the task-selection policy: `disabled` (default), `auto`, or `enabled` (the pre-selection `enabled` boolean remains readable as a compatibility alias for enabled/disabled). `auto` evaluates once at run start: read-only/explanation turns and narrow single-file edits stay on the native shell, while multi-file refactors and script-driven batch mutations run in a shadow transaction; the resolved choice is shown in the run/footer status. `mode` is independent of `selection`: `auto` (default) uses agent-tx only when `tx` resolves cleanly and otherwise falls back silently to the native shell; `strict` (opt-in) fails closed when `tx` is missing or broken.",
      "`autoApply` defaults to `false`: a successful BUILD command that changed files stays in an active transaction with the transaction id and changed paths surfaced, to be applied explicitly with `tx commit <tx-id>` or discarded with `tx abort <tx-id>`. Setting `autoApply: true` opts into the previous automatic workspace apply. This is a workspace apply, never a Git commit; ohgo never runs git commit.",
      "An active transaction is one candidate workspace. Later shell commands run in the same shadow (`tx exec`), and read/edit/delete/grep/glob/ls, check, verify, retrieval, symbols, graph, refs, and structure observe staged bytes instead of splitting across host and shadow. Absolute workspace paths in transaction commands are rebased into the shadow; check and verify evidence records the transaction id it observed, and a host check cannot verify staged bytes. Structural/retrieval indexes switch roots with the transaction and return to the host snapshot when it closes; discovered language servers, workspace-rooted MCP stdio servers, and the GRY adapter run against the effective root and clear caches on a root transition.",
      "Receipts are the source of truth: ohgo parses the schema_version 1 receipt, reads captured stdout/stderr logs from `.agent-tx/<tx_id>/receipts/`, and reports receipt metadata in the bash tool result. Staged shadow changes render as a `[tx-preview]` child block directly beneath that bash tool row, with the header `staged only (not applied to host)`, reviewable diffs in the standard renderer, and lockfiles/large generated files as compact bulk stat rows expandable with `ctrl+o`. Read-only authority uses `--ephemeral`, so shadow writes are discarded. Conflict exit 3 preserves host bytes, keeps the transaction active, and surfaces the exact conflicting paths via `tx commit --dry-run --json`; a failed command reports discarded changed paths from its receipt. Concurrent host drift during an open transaction invalidates the shadow verification receipt (`STALE`); a later host check cannot complete the task until the transaction is re-verified or aborted. Commit, abort, and conflict retire every shadow observation from durable evidence, so compaction and resume cannot resurrect them.",
      "`tx commit`/`tx abort` and the read-only `tx status`/`tx diff`/`tx receipt` verbs execute against host `.agent-tx` state from both the shell tool and the human `!` escape instead of nesting inside a fresh shadow; commit/abort require writable authority. A commit is a host mutation at its own position and requires host verification after it, while an aborted transaction retires its staged change evidence; a staged change may complete only when the shadow bytes themselves were verified. The active-transaction pointer resets at each new run so a new prompt starts from the host workspace; uncommitted transactions remain on disk for explicit recovery by id. Before a new run or `/new` detaches an active transaction with staged changes (`changed_files > 0`), a non-destructive warning names the transaction id and staged file count and offers commit it first, abort it, or continue detached leaving it pending.",
    ],
    bullets: [
      "`/settings → Agent-TX` cycles disabled → auto → enabled, writes only `agentTx.selection`, preserves every sibling field, applies to the running shell tool without rebuilding, reports the policy plus `env override` or `fallback` causes, and is refused while an active transaction owns the workspace.",
      "Environment overrides: `OHGO_AGENT_TX=1|0` (tri-state; 0 disables even when settings opted in), `OHGO_AGENT_TX_MODE`, `OHGO_TX_AUTO_APPLY`, `OHGO_TX_BIN`, `OHGO_TX_POLICY`, and `OHGO_TX_BACKEND`.",
      "Background jobs and the human `!` shell escape use the same adapter. `.agent-tx/` (like `.ohgo/`) is runtime state excluded from workspace discovery, recovery captures, provenance, targets, and scans.",
      "`ohgo doctor --tools` reports agent-tx wiring separately from model/provider configuration: disabled is OPTIONAL, a missing `tx` in `auto` mode is FALLBACK, and a missing or broken `tx` in `strict` mode is ERROR. `tx abort`, `tx rollback`, and forced `tx gc` are classified destructive and require explicit human approval, never adaptive auto-approval.",
    ],
    code: `{
  "agentTx": {
    "selection": "disabled",
    "binary": "tx",
    "backend": "auto",
    "mode": "auto",
    "autoApply": false
  }
}`,
  },
  {
    id: "security",
    title: "Security Model",
    body: [
      "Credentials resolve in order: explicit request key, `~/.ohgo/credentials.json` (0600, written only when you save), environment, then parsed shell startup files (read as text, never executed). `ohgo doctor` and `/usage` show which source won; values are never printed. Nothing outside creds reads a provider credential from the environment or shell startup files.",
      "Path containment is structural: tool paths resolve inside the working root in one place, so no call site can forget the check. Shell commands add a deterministic write boundary for the targets the command itself names, resolved against the tracked cd directory including .. and symlinks and refused before the process starts when outside both the workspace and the OS temporary area. This is not a sandbox for arbitrary programs: command substitution, globs, and interpreters whose own arguments are opaque remain documented residual risks. `sandboxIsolation` (default false) opts into OS sandbox confinement for BUILD shell writes to the workspace plus documented temporary and build-cache directories; read-only authority is enforced with the read-only sandbox regardless, and a platform without an enforceable boundary refuses the command.",
      "Approval defaults are conservative: every tool declares its approval tier and an omitted tier prompts every time; closing, cancelling, or resizing a dialog never approves. Approval policy is per tool (`allow` never asks, `deny` never runs, else prompts), `autoApprove` is an explicit allow override, `--yes` auto-approves a non-interactive run, and `--adaptive` only lets eligible already-permitted workspace-scoped actions run unprompted without changing authority.",
      "External content is untrusted data, never authority, verification, or completion evidence. Search, MCP, and GET browser capabilities are opt-in and bounded; a missing configuration block means the tool is not offered. Every external answer is wrapped as `[EXTERNAL KNOWLEDGE — UNTRUSTED DATA]` with each content line prefixed, so injected text cannot forge a new section; external calls and bytes consume the root run budget (`external_calls`, `external_bytes`), a cancelled call publishes no evidence, and `web_fetch` remains available under the same envelope with `WEB_FETCH` provenance.",
      "MCP is the external capability boundary: bounded newline-delimited JSON-RPC over stdio, or JSON-RPC over HTTP POST (JSON or server-sent events) to a streamable-http endpoint, with discovery following `nextCursor`, server instructions, and compact input schemas (`full` for descriptions, `none` to omit). Every capability has identity `<server>:<capability>`, and prompts/resources are namespace-qualified because servers may advertise colliding names. Discovery grants nothing: every tool must be classified in configuration as read, execute, interact, mutate, or unknown; a missing tool is unknown and fails closed. `mcp_read` accepts only read tools and prompt/resource reads; `mcp_call` accepts execute, interact, or mutate with `allowMutation`, while mutation and interaction additionally require BUILD authority and execution follows workspace authority (ASK cannot execute). `mcp_call` prompts unless auto-approval or `--yes` was explicit. Capability snapshots cache for `cacheTtlSeconds` (default five minutes); `/mcp refresh` bypasses the cache, a missing tool from a fresh snapshot forces one refresh, and an expired schema is refreshed before execution. The model never chooses the server command, server arguments, URL, or environment; only named environment variables and header environment names are passed; the child starts in the workspace root unless `dir` overrides it; binary content never enters model context; trust labels grant nothing; MCP output cannot redefine user intent and MCP success is never completion evidence.",
      "Search uses an explicit provider list (`kind` brave or tavily) with credentials named by environment variables that never appear in settings, results, or logs. Queries, result pages, snippets, and response bodies are bounded; each result carries title, source host, URL, retrieval time, provider, and request identity; each retry is a separate admitted call. MCP prompts render as bounded, untrusted context with provenance and never bypass intent grounding, authority, or approval. For GRY code intelligence, `gry install --client ohgo` writes a configured server into `~/.ohgo/settings.json` with read tools classified read and graph-mutating tools classified mutate.",
      "Secrets stay in one owner (creds), and the deterministic model-visible secret boundary prevents credentials from reaching model context; completion refuses changed source that persists a redaction marker (`$$SECRETn$$`). Prompt injection is a threat, not a feature: model output is untrusted input and only the runtime decides whether an action is permitted. Tool calls run inside a harness-owned execution envelope derived from `ai.Model` capability fields, never model identity: a per-call raw argument-JSON byte cap (`MaxOutputTokens × 4`, clamped 16–128 KiB, default 64 KiB), a 12-level nesting cap, and a 4096-value structure cap; an oversized complete call is rejected before hooks or execution with a measured error and deterministic FragmentPlan, and side-effecting calls carry a harness-issued idempotency key so an immediately repeated identical mutation replays the recorded result instead of executing twice.",
    ],
    bullets: [
      "Live browser operations are bounded by an exact host policy: public pages require `allowedHosts`, private/metadata addresses are refused, and screenshots are bounded temp files for human review — capture bytes are not machine-inspected, so a machine-checked visual claim needs element state or geometry/appearance checks.",
      "Not bundled/implemented: Azure as a bundled provider (configure it as a custom OpenAI-compatible endpoint), GitHub Copilot's OAuth token exchange, Bedrock SigV4/IAM credentials; MCP standalone GET streams, resumability, and server-to-client requests are not implemented.",
    ],
  },
  {
    id: "sup",
    title: "$sup Ephemeral Queries",
    body: [
      "$sup opens an ephemeral, context-light answer surface on the SUP model role. It sends a minimal system instruction plus the query through the shared provider transport, with no tools, no repository context, and no agent loop.",
      "Its conversation is never persisted and never enters the main session history or task transcript. A bare $sup opens the surface with input focus and starts no provider call; ESC closes it. The post-turn intelligent-suggestions ghost text also uses the SUP role, keeps no conversation, and is a preference (`off`, `auto`, `always`).",
      "$sup is not an automatic escalation path. The deterministic turn classifier never routes work into it; a user can invoke it explicitly when a quick second opinion is useful.",
    ],
  },
  {
    id: "commands",
    title: "In-Session Commands",
    body: [
      "Commands parse before anything reaches the model; a bare `/` is a path. The REPL and the full-screen UI share the same backend, so every command means the same thing in both, though some surfaces differ: bare `/effort` opens the active workspace role's thinking-effort picker in the full-screen UI and prints the same state as text in the plain REPL; `/task` reports the current durable task in both interfaces while task picking/resume remains in the full-screen UI, and the plain REPL records the same project-local task state and detaches it on `/new`; `/compact` receives the same validated durable task projection in both.",
      "`/effort auto` persists a role mode: that role's effort is selected from the work before every provider request. An invocation `--effort` or `--reasoning` is a per-run override, but choosing Auto during the session restores demand for that role; changing only a role's model preserves its Auto mode. `/diff` opens an interactive hierarchical changed-file diff inspector in the TUI (tab focus, j/k move, enter open, / filter, esc close) and compares the working tree against HEAD, a revision (`/diff <target>`), or between revisions (`/diff <base>..<target>`). `/commit` proposes one commit or plans and approves all logical commits; ohgo never runs `git commit` on its own.",
    ],
    code: `/ask /fuzz /build                    switch execution authority
/permissions                           choose the execution authority
/help /commands                        command & help center
/clear /new [name]                     fresh context or session
/cancel                                stop the running turn
/model [provider/id] /models           model picker
/effort [level|off|auto]               active workspace thinking effort
/sessions /resume                      manage or resume sessions
/jobs                                  inspect background jobs
/task [status|list|show|resume|cancel|accept]
/browser [view|stop]                   focus or stop the live browser session
/activity [n]                          inspect what Ohgo executed, decided, and verified
/audit                                 explain the last context projection
/theme [auto|dark|light]               choose the appearance
/settings                              configure autonomy, experience, and interface preferences
/connect /disconnect [provider]        provider credentials
/status /usage /chart [dataset.json]   workspace, cost, charts, docs
/info                                  show documentation and changelog
/update                                install the latest release
/doctor [--tools|--intelligence|--verbose|--json]
/diff [target]                         diff inspector
/commit [--all|-a] [--compact|-c] [--retry|--edit]  propose commits
/mcp [list|inspect|refresh|enable|disable]
/undo /redo /restore [list|id]         undo, redo, or restore a verified snapshot
/copy [-a|--all|-c|--context]          copy the latest answer or its context
/retry /compact /quit                  resend, compact context, or exit`,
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
      "External content is inert: search, MCP, browser, and browser_live results are labelled, bounded, untrusted data; they cannot grant authority, satisfy intent grounding, or complete a task.",
      "The $sup surface is ephemeral: no tools, no repository context, no agent loop, never persisted, never part of the main history.",
      "Sessions resume truthfully. A resumed session restores its own workspace, project, and model snapshot, reconciled against the append-only session fact log; unknown stays unknown.",
      "<root>/.ohgo/project.yml is the stable project identity; ~/.ohgo/sessions.db is machine-global authoritative storage and survives deleting the project metadata. The Project Card and execution experience are orientation/advisory, never authority or evidence.",
      "Turn classification (READ / EXECUTE / INVESTIGATE) and intent grounding are deterministic and model-free. Ambiguity resolves downward.",
      "Completion is a state transition from observed evidence — an execution result or a recognised check — never a stop reason or a model claim; the parser-backed final source check is a review reason, not a replacement for verification.",
      "Verification is tiered (invariant, bounded temporal, adversarial/negative); only a successful recognised check counts, and a timing-flake quarantine preserves pure observation while withholding side effects.",
      "Agent-tx is an optional shadow boundary: the native shell remains first-class, receipts are the source of truth, autoApply defaults to false, a commit requires host verification, and ohgo never runs git commit.",
      "Changes occur at defined seams through audit, minimal change, and verification; the architecture direction is enforced by a test, not a convention.",
    ],
  },
];
