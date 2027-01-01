/**
 * Q&A content for the site — categorized, static, no backend.
 *
 * The questions are the navigation layer (and the positioning): a reader who
 * only scans them should already understand what ohgo is and is not. Answers
 * stay behavioural and verifiable, drawn from the same canonical claims as
 * lib/docs.ts (the `PizenLabs/ohgo` runtime at the release named there).
 * Do not promote a roadmap item to an implemented feature.
 */

export interface QaItem {
  id: string;
  question: string;
  /** Paragraphs; `code` spans render as styled <code>. */
  answer: string[];
  /** Deep link into the documentation section that proves the answer. */
  docRef?: { href: string; label: string };
}

export interface QaCategory {
  id: string;
  label: string;
  blurb: string;
  items: QaItem[];
}

export const QA_CATEGORIES: QaCategory[] = [
  {
    id: "about",
    label: "About Ohgo",
    blurb: "What ohgo is, why it exists, and who it is for.",
    items: [
      {
        id: "what-is-ohgo",
        question: "What is Ohgo?",
        answer: [
          "ohgo is a coding agent with a controlled runtime: a single binary that reads, edits, and runs code in your terminal with explicit authority, bounded budgets, and evidence-based completion. The model proposes; the runtime decides what a call may do, and decides from observed evidence whether a run is finished.",
          "It runs in two interfaces over one backend — a full-screen terminal workspace and a plain line REPL — and ships with a complete provider catalog: 354 bundled model facts across 17 providers plus live discovery. Verification can use checks, a live Chromium browser, or declared scripted interaction checks, all inside the same authority model.",
        ],
        docRef: { href: "/docs#overview", label: "Documentation · Overview" },
      },
      {
        id: "why-does-ohgo-exist",
        question: "Why does Ohgo exist?",
        answer: [
          "Because a model's claim of success is not evidence, and asking a model nicely to behave is not a permission system. Coding agents routinely stop, say the work is done, and leave unverified changes — or quietly take actions the user never authorized.",
          "ohgo exists to keep the useful parts of an agent (searching, reasoning, proposing changes) while moving authority, budgets, and completion out of the prompt and into the runtime, where they hold regardless of what any model says.",
        ],
        docRef: { href: "/docs#invariants", label: "Documentation · Architecture invariants" },
      },
      {
        id: "who-is-ohgo-for",
        question: "Who is Ohgo for?",
        answer: [
          "Developers working in real codebases who want an agent's help — investigated, executed, and changed — inside boundaries they set and can inspect. If you review what lands in your repository, ohgo is built for the way you already work.",
          "It also suits anyone who brings their own model: hosted providers, or a local OpenAI-compatible server, under the same authority rules.",
        ],
        docRef: { href: "/docs#overview", label: "Documentation · Overview" },
      },
      {
        id: "what-problem-is-ohgo-trying-to-solve",
        question: "What problem is Ohgo trying to solve?",
        answer: [
          "Three gaps between what an agent appears to do and what it actually did. Authority: prompt-level rules can be talked around, so permission must be enforced below the model at every tool call. Truth: a stop reason is not completion, so verdicts come from execution results and recognised checks. Scope: unbounded turns, calls, children, and time turn a small request into a large bill — so budgets are finite and explicit.",
          "Underneath all three: external content — web pages, search results, repository files — is untrusted data, never authority or completion evidence.",
        ],
        docRef: { href: "/docs#security", label: "Documentation · Security model" },
      },
      {
        id: "why-isnt-ohgo-just-another-coding-agent",
        question: "Why isn't Ohgo just another coding agent?",
        answer: [
          "Most harnesses compete on the model loop: prompts, tools, and autonomy settings that ask the model to behave. ohgo competes on the runtime underneath the loop — a capability gate below the model, tree-wide budgets, verdicts derived from evidence, and sessions that resume truthfully instead of silently following a changed configuration.",
          "The model is treated as a replaceable proposal engine. Swap providers and the guarantees stay the same, because they were never the model's to grant.",
        ],
        docRef: { href: "/docs#workspaces", label: "Documentation · Workspaces & authority" },
      },
      {
        id: "why-not-just-use-claude-code",
        question: "Why not just use Claude Code?",
        answer: [
          "You can — many people do, and ohgo's built-in catalog default is itself a Claude model (`anthropic/claude-sonnet-4-5`). The question ohgo answers is a different one: not which model you talk to, but who holds authority while it works.",
          "If you want workspace-level mutation boundaries enforced below the model, explicit budgets, and a completion verdict decided from evidence rather than from the model stopping, that is the gap ohgo fills. If your current tool already gives you that, keep using it.",
        ],
        docRef: { href: "/docs#models", label: "Documentation · Providers & models" },
      },
    ],
  },
  {
    id: "how-it-works",
    label: "How Ohgo works",
    blurb: "The runtime underneath the model: who decides, who acts, and what counts as done.",
    items: [
      {
        id: "how-does-ohgo-work",
        question: "How does Ohgo work?",
        answer: [
          "Each turn is classified deterministically — read, execute, or investigate — without a model. The model then proposes tool calls, and the runtime admits or refuses each one against the active workspace's capability policy before anything runs.",
          "Admitted calls execute with tree-wide budgets (turns, model calls, tool calls, children, background jobs, wall-clock). Results and recognised checks are recorded as evidence, and the run ends with a verdict derived from that evidence — never from the model saying it is finished. Requests declare invariant, bounded temporal, or adversarial/negative verification tiers, and a paused turn hands off the verified artifacts, the missing proof cause, and a minimal resume selector.",
        ],
        docRef: { href: "/docs#workspaces", label: "Documentation · Workspaces & authority" },
      },
      {
        id: "what-is-the-control-plane",
        question: "What is the Control Plane?",
        answer: [
          "The part that decides what may happen: workspace \u2192 capability policy \u2192 tool admission \u2192 execution, plus approvals, budgets, session and task persistence, and the completion verdict. Production installs this as the only admission path — a deny is terminal, an approval requires a fresh confirming evaluation, and an auto-approved call executes directly.",
          "It is deterministic by design. Turn classification and intent grounding are model-free, and ambiguity resolves downward — toward less authority, never more.",
        ],
        docRef: { href: "/docs#invariants", label: "Documentation · Architecture invariants" },
      },
      {
        id: "what-is-the-execution-plane",
        question: "What is the Execution Plane?",
        answer: [
          "The part that does the proposed work inside admitted calls: provider transport and streaming, the agent loop, tool execution, repository intelligence over the structural snapshot, and delegated children or background jobs.",
          "Everything here runs bounded and inside the control plane's decisions. A child agent inherits a narrowed slice of authority, never a wider one, and a job that times out or exits non-zero is reported as an error — not quietly treated as success.",
        ],
        docRef: { href: "/docs#tools", label: "Documentation · Tool surface" },
      },
      {
        id: "dynamic-path-static-authority",
        question: "What does \u201cDynamic Path, Static Authority\u201d mean?",
        answer: [
          "The path is dynamic: how the model investigates, what it reads, tries, and proposes can change turn by turn. The authority is static: what it is allowed to do is fixed by the workspace the runtime is in, and does not expand because a prompt argues well, a repository file suggests it, or a session was resumed.",
          "Information may flow between workspaces; authority may not escalate implicitly. Crossing out of `ask` is always a human decision.",
        ],
        docRef: { href: "/docs#workspaces", label: "Documentation · Workspaces & authority" },
      },
      {
        id: "why-is-the-llm-not-the-authority",
        question: "Why is the LLM not the authority?",
        answer: [
          "Because model output is input, not authority. The model can be wrong, and it processes untrusted content — repository text, web pages, tool output — that must never be able to grant permissions or declare work complete.",
          "So the capability gate sits below the UI and refuses a forbidden call outright, regardless of model intent. A stronger model makes better proposals; it does not get more authority.",
        ],
        docRef: { href: "/docs#invariants", label: "Documentation · Architecture invariants" },
      },
      {
        id: "how-does-ohgo-verify-work",
        question: "How does Ohgo verify work?",
        answer: [
          "Three complementary mechanisms. `check` discovers the repository's own test, static-analysis, and build commands from its manifests, runs only the requested kinds, and returns parsed outcomes as evidence; it falls back to static/build checks when there are no conventional test source files, and reports INCOMPLETE when passing checks sit beside NOT_RUN, UNAVAILABLE, or SKIPPED_PRECONDITION entries. `verify` owns a service's start, readiness, checks, and cleanup lifecycle; its check kinds are HTTP, command, browser, and script (where assertion: \"interaction\" gives labeled scripted interaction evidence).",
          "`browser_live` drives a persistent Chromium page for open/observe/act/assert/capture — acting is execution authority (FUZZ/BUILD after approval, never ASK), and only a passing assert against observed state counts. At completion, changed Go, JSON, and JS/TS files also get a parser-backed source syntax check. Only a successful recognised check counts; a run that stops without enough evidence ends as `NEEDS_REVIEW` and stays open until evidence arrives or you explicitly accept or cancel the task — the model's stop reason never closes it.",
        ],
        docRef: { href: "/docs#completion", label: "Documentation · Completion & exit status" },
      },
      {
        id: "can-ohgo-verify-a-web-ui",
        question: "Can Ohgo verify a web UI?",
        answer: [
          "Yes. `browser_live` launches one persistent Chromium page and exposes bounded operations: open a loopback dev server by default, observe element facts, act (click, press, release, type, fill), assert an expected state transition, capture a screenshot for human review, and close. Acting requires FUZZ/BUILD authority after approval and never ASK; a dispatched click proves nothing until `assert` passes against observed state, and a passing assert is the post-change check the runtime counts.",
          "When the live browser cannot complete an interaction inside its bounded window, a declared `verify` script check with assertion: \"interaction\" supplies labeled scripted interaction evidence (a Playwright/Node/shell command exiting non-zero on failure). A public page needs an `allowedHosts` entry, screenshots are human-review evidence rather than machine-inspected visual verdicts, and session shutdown or a dead dev server retires Chromium and removes its temporary profile.",
        ],
        docRef: { href: "/docs#browser", label: "Documentation · Interactive browser verification" },
      },
      {
        id: "what-is-the-agent-tx-boundary",
        question: "What is the agent-tx execution boundary?",
        answer: [
          "An optional adapter that routes shell commands through the external `agent-tx` CLI (`tx run --json`) and treats a transaction as one candidate workspace. It defaults off; the native shell remains a first-class path. `selection` is disabled, auto, or enabled; `mode: auto` falls back silently when `tx` is missing while `strict` fails closed; `autoApply` defaults to false.",
          "With autoApply off, a successful BUILD command remains staged in an active transaction so you explicitly run `tx commit <id>` or `tx abort <id>` — a workspace apply, never a Git commit (ohgo never runs git commit). Reads, edits, search, check, verify, and structural tools observe the staged bytes, receipts are the source of truth, a host check cannot verify staged bytes, and a commit as a host mutation needs host verification afterward.",
        ],
        docRef: { href: "/docs#agenttx", label: "Documentation · Agent-TX execution boundary" },
      },
    ],
  },
  {
    id: "working-with-ohgo",
    label: "Working with Ohgo",
    blurb: "The three workspaces, approvals, mutation, and delegation.",
    items: [
      {
        id: "what-are-ask-fuzz-and-build",
        question: "What are ASK, FUZZ, and BUILD?",
        answer: [
          "Exactly three workspaces — runtime authority boundaries over one shared runtime, differing only in capability policy and mutation permission. `ask` understands: read yes, execute no, mutate no. `fuzz` discovers: read and execute, but no mutation — the shell is classified per command, so it cannot be used as a back door. `build` changes: it is the sole repository mutation authority.",
          "Plan, review, debug, test, and research are activities inside a workspace, never a fourth one.",
        ],
        docRef: { href: "/docs#workspaces", label: "Documentation · Workspaces & authority" },
      },
      {
        id: "when-does-ohgo-modify-my-code",
        question: "When does Ohgo modify my code?",
        answer: [
          "Only in `build`, and only through admitted calls — `write`, `edit`, and shell commands the classifier recognises as mutations. In `ask` and `fuzz` a mutation attempt is refused by the runtime, not offered to you as a prompt override.",
          "`build` \u2194 `fuzz` transitions happen automatically only when the task's persisted contract already authorizes the needed capability; crossing into or out of `ask` always needs you.",
        ],
        docRef: { href: "/docs#workspaces", label: "Documentation · Workspaces & authority" },
      },
      {
        id: "when-does-ohgo-ask-for-approval",
        question: "When does Ohgo ask for approval?",
        answer: [
          "Approvals are per tool: `allow` never asks, `deny` never runs, and anything else prompts each time. Separately, the workspace boundary is not a prompt — a call the active workspace forbids is denied below the model, and crossing `ask` is your explicit decision.",
          "`--yes` auto-approves every tool call for a non-interactive run, and `--adaptive` lets eligible already-permitted workspace-scoped actions run without asking — neither changes authority. Conservative by default: closing, cancelling, or resizing a prompt never approves anything.",
        ],
        docRef: { href: "/docs#configuration", label: "Documentation · Configuration & persistence" },
      },
      {
        id: "can-ohgo-investigate-without-modifying-my-source",
        question: "Can Ohgo investigate without modifying my source?",
        answer: [
          "Yes — that is `ask` (read, search, and structural queries over the repository snapshot, no execution) and `fuzz` (which may execute commands to probe behaviour, but cannot mutate repository source).",
          "One honest caveat: `fuzz` runs real commands, and containment is structural, not a sandbox for arbitrary programs. ohgo documents that residual risk rather than hiding it.",
        ],
        docRef: { href: "/docs#security", label: "Documentation · Security model" },
      },
      {
        id: "can-ohgo-delegate-work",
        question: "Can Ohgo delegate work?",
        answer: [
          "Yes. Work can be delegated to child agents under explicit, tree-wide budgets: `--max-children`, `--max-depth`, and the shared turn, call, and deadline limits. The `task` tool also supports read-only `research`, `critique`, and `ideate` modes with an observation-only tool set and an optional separate `research` model role. Delegation only narrows authority — a child never receives more than its parent's workspace allows.",
          "At the depth cap a child is built without the `task` tool at all, so it cannot delegate further no matter what its prompt says.",
        ],
        docRef: { href: "/docs#sessions", label: "Documentation · Sessions, tasks & budgets" },
      },
      {
        id: "what-is-the-project-card",
        question: "What is the Project Card?",
        answer: [
          "A compact orientation every session opens with: project name, one-sentence purpose, primary languages, observed manifests/frameworks, existing entry points, top-level areas, and declared build/test signals, derived from bounded root metadata and tagged with per-field provenance (observed/metadata/inferred). It is explicitly marked orientation rather than proof.",
          "It is cached under `<project>/.ohgo/cache/` with fingerprint invalidation, never creates `.ohgo/`, and its absence never blocks a task. It is derived and disposable — never authority or completion evidence.",
        ],
        docRef: { href: "/docs#sessions", label: "Documentation · Sessions, tasks & budgets" },
      },
      {
        id: "does-ohgo-write-settings-into-my-repository",
        question: "Does Ohgo write settings into my repository?",
        answer: [
          "No project-local settings file exists: `~/.ohgo/settings.json` is machine-scoped and holds model/role bindings, approvals, theme, compaction, endpoints, and optional extension blocks. A project's `.ohgo/` directory holds only project metadata — `project.yml`, `progress.json`, `task.md`, detached task archives, advisory experience, the action ledger, and derived caches — and is gitignored.",
          "Discovery and option resolution are read-only. Explicit creation paths are the interactive stdin setup, the full-screen wizard, and `ohgo run --init`; the startup gate decides first and mutates last, so a cancelled startup creates no partial project state.",
        ],
        docRef: { href: "/docs#configuration", label: "Documentation · Configuration & persistence" },
      },
    ],
  },
  {
    id: "models",
    label: "Models & capabilities",
    blurb: "Bring your own model — hosted or local — under the same runtime rules.",
    items: [
      {
        id: "which-models-can-ohgo-use",
        question: "Which models can Ohgo use?",
        answer: [
          "The bundled catalog carries 354 model facts across 17 providers, plus live discovery where a provider exposes it: prices, context windows, and capabilities resolved as data, with no code branching on a model id string. Override per run with `--model provider/id`, per role in settings, or globally (`OHGO_MODEL`); the built-in default is `anthropic/claude-sonnet-4-5`.",
          "An explicit unknown model name is an error everywhere — a silent fallback would send your conversation to a provider you never chose. The one exception: a persisted settings model that its dynamic provider no longer lists falls back at startup with a warning (same-provider verified-free alternatives first, then catalog default, then another credentialed provider), while explicit `--model`/`OHGO_MODEL` selections and static unknown names still fail loudly.",
        ],
        docRef: { href: "/docs#models", label: "Documentation · Providers & models" },
      },
      {
        id: "can-i-use-local-models",
        question: "Can I use local models?",
        answer: [
          "Yes. Any additional OpenAI-compatible server — LM Studio, vLLM, llama.cpp, LiteLLM, OneAPI, or a hosted service without a bundled transport — is a configuration entry, not a new provider implementation.",
          "It is an `endpoints` entry in the global `~/.ohgo/settings.json` (no project-local settings file shadows it); `apiKeyEnv` is optional, and `contextWindow`/`maxTokens` are hand-editable when the automatic fallbacks are wrong. Probing reports reachability, credential acceptance, and discovered models, and writes nothing; models enter the catalog only when explicitly selected and saved.",
        ],
        docRef: { href: "/docs#models", label: "Documentation · Providers & models" },
      },
      {
        id: "does-ohgo-require-the-strongest-model",
        question: "Does Ohgo require the strongest model?",
        answer: [
          "No. Authority, budgets, and verdicts are enforced by the runtime and hold for any model in the catalog; the built-in default is a mid-range Sonnet, not a frontier-max configuration. Role profiles let you bind a different model per workspace or surface (ask / fuzz / build / sup / commit, plus research for read-only task specialists).",
          "An honest limit: the quality of the proposals still depends on the model. ohgo guarantees what a call may do and what a run may claim — it does not make a weaker model propose better work.",
        ],
        docRef: { href: "/docs#models", label: "Documentation · Providers & models" },
      },
      {
        id: "how-does-ohgo-handle-model-failures",
        question: "How does Ohgo handle model failures?",
        answer: [
          "Up front: `ohgo doctor` reports which credential source won, without printing the secret; an explicit unknown model is an error rather than a quiet substitution, while a persisted dynamic-provider model that disappeared falls back with a warning. A provider environment failure before model work (authentication, rate limit, unreachable endpoint) is `FAILED_INFRASTRUCTURE`, which pauses a durable task so its checkpoint and evidence remain resumable. Mid-run, a provider or execution failure ends the run as `FAILED` — and a budget or deadline stop is `PAUSED`, not dressed up as completion.",
          "If evidence is insufficient the verdict is `NEEDS_REVIEW`, which stays open for you. No failure mode converts itself into a claim of success.",
        ],
        docRef: { href: "/docs#completion", label: "Documentation · Completion & exit status" },
      },
    ],
  },
  {
    id: "philosophy",
    label: "Philosophy / positioning",
    blurb: "What ohgo refuses to be, and why the boundaries stay human.",
    items: [
      {
        id: "is-ohgo-autonomous",
        question: "Is Ohgo autonomous?",
        answer: [
          "Autonomous inside an envelope, not over it. Within the workspace, contract, and budgets you set, a run proceeds without asking about every step. But crossing `ask`, widening authority, and accepting a result are never the runtime's to decide — and a `NEEDS_REVIEW` outcome waits for you.",
          "That split is deliberate: delegation where it is safe and inspectable, a human where intent is actually decided.",
        ],
        docRef: { href: "/docs#invariants", label: "Documentation · Architecture invariants" },
      },
      {
        id: "is-ohgo-trying-to-replace-developers",
        question: "Is Ohgo trying to replace developers?",
        answer: [
          "No. ohgo keeps judgment where it belongs: you choose the workspace and the budget, approve per tool, review diffs and verdicts, and explicitly accept or cancel a task. The runtime's job is to make the agent's work auditable and bounded — not to remove the person accountable for it.",
        ],
        docRef: { href: "/docs#overview", label: "Documentation · Overview" },
      },
      {
        id: "how-is-ohgo-different-from-other-agent-harnesses",
        question: "How is Ohgo different from other agent harnesses?",
        answer: [
          "A harness usually wraps a model loop with prompts and tools and asks the model to behave. ohgo puts the guarantees below the model: a per-call capability gate that denies regardless of intent, deterministic turn classification, tree-wide budgets, evidence-based verdicts with defined exit codes, and sessions that restore their own workspace, project, and model snapshot on resume.",
          "In short: other harnesses optimise what the model does. ohgo also controls what the model is allowed to do, spend, and claim.",
        ],
        docRef: { href: "/docs#invariants", label: "Documentation · Architecture invariants" },
      },
      {
        id: "what-does-human-control-actually-mean",
        question: "What does human control actually mean?",
        answer: [
          "Concrete boundaries, not micromanagement. You pick the workspace (the authority), the model and budgets (the scope), and the per-tool approvals (the exceptions). The runtime enforces those choices on every call and reports a truthful verdict when the run stops.",
          "Control also means an exit that is always yours: cancel a turn, abandon or accept a task, close a prompt — none of which silently approves anything.",
        ],
        docRef: { href: "/docs#configuration", label: "Documentation · Configuration & persistence" },
      },
      {
        id: "why-does-ohgo-keep-humans-in-the-loop",
        question: "Why does Ohgo keep humans in the loop?",
        answer: [
          "Because some decisions are not the model's to make. Escalating authority across `ask`, accepting work whose evidence is thin, and vouching for a change are acts of intent — and intent grounding is deliberately deterministic and model-free, resolving ambiguity downward to the safer course.",
          "A human in the loop is how a `NEEDS_REVIEW` run gets closed honestly instead of being talked into a completion.",
        ],
        docRef: { href: "/docs#completion", label: "Documentation · Completion & exit status" },
      },
      {
        id: "why-is-ohgo-intentionally-small",
        question: "Why is Ohgo intentionally small?",
        answer: [
          "The default tool set is deliberately small, there are exactly three workspaces, and `$sup` — the quick-question surface — is tool-free, context-free, and never persisted. A smaller surface means fewer ways for authority to leak and fewer places for state to become untruthful.",
          "The complexity lives in the guarantees (the gate, the budgets, the verdicts), and the release is a single binary with no runtime dependency on Python, Node, a JDK, or a database.",
        ],
        docRef: { href: "/docs#tools", label: "Documentation · Tool surface" },
      },
    ],
  },
];

/** Positioning questions surfaced on the home page and at the top of /qa. */
export const QA_FEATURED_IDS = [
  "what-is-ohgo",
  "why-does-ohgo-exist",
  "what-does-human-control-actually-mean",
  "why-is-the-llm-not-the-authority",
  "how-is-ohgo-different-from-other-agent-harnesses",
] as const;

export const QA_ITEMS: QaItem[] = QA_CATEGORIES.flatMap((c) => c.items);

export const QA_COUNT = QA_ITEMS.length;

export function qaFeatured(): QaItem[] {
  return QA_FEATURED_IDS.map((id) => QA_ITEMS.find((q) => q.id === id)!).filter(Boolean);
}
