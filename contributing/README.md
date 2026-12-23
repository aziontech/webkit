# `contributing/` — everything for improving Azion UI

This folder is for people and agents who add or change Azion UI's components, blocks and tokens. Any
coding agent reads it (`.agents/skills` links to its skills); `.claude/` only links Claude Code to it. Building an app with Azion UI is the
other door: see the root [`AGENTS.md`](../AGENTS.md). The standards here apply by construction and
block off-standard code; this is the map, and each area links to its own index.

To add a component or a block, start with the one guide,
[Build a component or a block](./docs/BUILD_GUIDE.md) (`/product-ui/build` on the docs site): the
steps from the request to the pull request, the gate behind each and a checklist per kind of piece.

## Contributing with any agent (no vendor lock)

Claude Code, Codex, Cursor, Copilot and Gemini follow the same flow; only how the agent is started
differs. Every rule, skill, command and agent brief is a Markdown file here, so any agent reads it.

1. **Start.** Point the agent at the root [`AGENTS.md`](../AGENTS.md), then [`AGENTS.md`](./AGENTS.md)
   here. Codex, Cursor, Copilot and Gemini read `AGENTS.md` themselves; Claude Code reads it through
   `.claude/AGENTS.md`. Skills are in [`skills/`](./skills/) (also at `.agents/skills`).
2. **Commands are prompts.** A slash command is a file in [`commands/`](./commands/). In a tool
   without slash commands, ask the agent: "Run `contributing/commands/component-new.md` for issue
   #123". A step that says "spawn a sub-agent" means a separate session or a fresh context that sees
   only the brief in [`agents/`](./agents/).
3. **Write-time gates for every agent.** Claude Code runs the hooks in [`hooks/`](./hooks/) on each
   write (`.claude/settings.json`). Any other agent runs the same hooks over its changes, before the
   gates and before each commit:

   ```bash
   node contributing/scripts/hooks-on-diff.mjs            # every hook .claude/settings.json wires, on the files changed since the base branch
   node contributing/scripts/hooks-on-diff.mjs --pipeline # inside the component flow, where component-create is the pipeline
   node contributing/scripts/hooks-on-diff.mjs --base HEAD --timeout 300 # only uncommitted work, stop after 300 s
   ```

   It replays each changed file as the write that made it (an edit from the base version, or a new
   file) and exits 2 on the first block, with the hook's message. CI runs the same checks at the pull
   request whatever the agent. The hooks that run before a write see the base version in a scratch
   copy of the file's folders under the system temp folder, so the checkout is never changed and an
   interrupted run (Ctrl+C, `SIGTERM`, a killed process) leaves no file missing. It prints a progress
   line every 10 seconds on stderr (`--quiet` turns it off); `--timeout <s>` stops after that many
   seconds with exit code 3 and says how many files it checked.

4. **The whole flow, hands-off.** [`scripts/component-new.mjs`](./scripts/component-new.mjs) runs
   `/component-new` from a **New component** issue to a draft pull request with no human step: it reads
   and checks the issue, makes the branch, gives the AI steps to the agent you name, replays the hooks,
   runs the machine gates (sending a failure back to the agent at most twice), dispatches the usage
   check and opens the pull request.

   ```bash
   node contributing/scripts/component-new.mjs 123 --dry-run               # the plan and the prompt, nothing run
   node contributing/scripts/component-new.mjs 123 --agent codex           # claude | codex | gemini | cursor | copilot
   node contributing/scripts/component-new.mjs 123 --agent print           # writes the prompt for any other agent
   node contributing/scripts/component-new.mjs 123 --from hooks --run-id <id>  # continue after that agent finished
   ```

   The prompt is the same for every agent (`contributing/logs/<run-id>.prompt.md`); the run log is
   `contributing/logs/<run-id>.jsonl`. The manual **Component new (hands-off)** workflow
   (`.github/workflows/component-new.yml`) runs the script on CI with Claude Code, dry-run by default, in two jobs: `build` runs the agent and the
   gates with a read-only token and hands over a patch (`--hand-off <dir>`), and `publish` holds the write
   token, runs none of the changed code and only applies the patch, pushes the branch and opens the draft
   pull request (`--publish <dir>`). It refuses a patch that touches anything but `.specs/`, `packages/ui/`
   (its scripts aside) and the visual baselines (decision A9-CI-1).
   A real run spends API usage. The agent CLI flags are in one table, `AGENTS` in the script.

## Folder layout

```
contributing/
├── rules/                 # the construction standards (one .md each) — see rules/README.md
│   └── README.md          #   ↳ index (foundational/construction · general/ui · enforcer)
├── hooks/                 # write-time gates — exit 2 blocks (PreToolUse, except where noted)
│   ├── validate-authoring.mjs        # blocks off-standard component authoring
│   ├── validate-spec-compliance.mjs  # .vue must match its spec 1:1 (PostToolUse)
│   ├── validate-tokens.mjs           # tokens only; no hex/palette/raw typography
│   ├── validate-references.mjs       # no phantom imports / forbidden deps
│   ├── enforce-spec-exists.mjs       # no .vue without an approved spec
│   ├── enforce-component-create.mjs  # authoring only via the pipeline
│   └── lib/              # shared, single-source engines
│       ├── standards.mjs         #   the registry: rule ↔ enforcement + scope (general/ui)
│       ├── authoring-checks.mjs  #   construction checks (one of the shared engines: authoring, token, spec, naming)
│       ├── prop-vocabulary.mjs   #   canonical prop dictionary
│       ├── spec.mjs              #   SFC/spec parsing
│       └── legacy-components.json #   grandfather list
├── skills/                # executable playbooks (spec-create, component-scaffold, …)
├── agents/                # isolated sub-agents that run the skills — see agents/_README.md
├── commands/              # orchestrators (/component-create, /pr-open, …)
├── docs/                  # internal sources of truth: BUILD_GUIDE.md (the guide), TOKENS.md
(../.claude/settings.json: hook registration + permissions for Claude Code)

packages/ui/           # the parts of the system that live in the package
├── scripts/check-authoring.mjs      # CI ratchet — runs the four shared engines repo-wide
├── scripts/authoring-baseline.json  #   frozen debt; a new violation fails the PR
├── test/standards/invariant.test.mjs# the meta-check: rule ↔ enforcement can't drift
├── src/eslint-plugin/     # consumer lints (all error)
├── src/catalog/           # catalog queries behind the CLI and @aziontech/ui-mcp (the MCP server package)
├── docs/GUIDELINES.md     # consumer-facing styleguide (build & use)
└── catalog.json           # generated manifest read by the lints + MCP
```

## Where each concern lives (index)

| Concern                           | Path                                                                         |
| --------------------------------- | ---------------------------------------------------------------------------- |
| The standards (human)             | [`rules/`](./rules/) → [`rules/README.md`](./rules/README.md)                |
| Standard ↔ enforcement (machine)  | [`hooks/lib/standards.mjs`](./hooks/lib/standards.mjs)                       |
| The check engine (hook + ratchet) | [`hooks/lib/authoring-checks.mjs`](./hooks/lib/authoring-checks.mjs)         |
| Write-time gates                  | [`hooks/`](./hooks/)                                                         |
| CI ratchet + baseline             | `packages/ui/scripts/check-authoring.mjs` · `authoring-baseline.json`        |
| The invariant (anti-drift)        | `packages/ui/test/standards/invariant.test.mjs`                              |
| Consumer lints                    | `packages/ui/src/eslint-plugin/rules/*.js`                                   |
| Creation pipeline                 | [`skills/`](./skills/) · [`agents/`](./agents/) · [`commands/`](./commands/) |
| Tokens (source of truth)          | [`docs/TOKENS.md`](./docs/TOKENS.md)                                         |
| Consumer styleguide               | `packages/ui/docs/GUIDELINES.md`                                             |
| The 6.0 release (owner steps)     | [`docs/RELEASE_RUNBOOK.md`](./docs/RELEASE_RUNBOOK.md)                       |

## The standards flow (single source, no drift)

```
rules/<id>.md ──registered in──► hooks/lib/standards.mjs ──scope: general|ui
      │                                    │
      │ mechanizable check                 │ invariant test asserts the pairing
      ▼                                    ▼
hooks/lib/authoring-checks.mjs  ──used by──►  validate-authoring.mjs (write-time)
                                 └─used by──►  scripts/check-authoring.mjs (CI ratchet)
```

One rule, one enforcement, two surfaces — the write-time hook and the CI ratchet run the
**same** engine, and `invariant.test.mjs` fails CI if a rule loses its gate (or vice-versa).
Nothing is advisory: every standard blocks the merge, automatically or by mandatory review.
