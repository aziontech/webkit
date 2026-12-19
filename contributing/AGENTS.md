# AGENTS.md

Guidelines for contributors and coding agents working in the Azion UI monorepo.

## Read the rules and skills yourself

This applies to every agent, Claude Code or any other. Do not count on your tool to load a rule,
a skill or an agent for you:

1. Read [`rules/README.md`](rules/README.md), then every rule it lists that applies to the change.
2. Whenever a step names a skill, open `contributing/skills/<name>/SKILL.md` and follow it
   yourself, even if your tool did not load it.
3. Whenever a step names an agent, use `contributing/agents/<name>.md` as that agent's brief.
4. Never skip a step because a command did not trigger it. The flows in [`commands/`](commands/)
   give the full path of every skill and agent file they use.
5. Without Claude Code, run `node contributing/scripts/hooks-on-diff.mjs` after every write: it
   runs the same checks the Claude Code hooks run.

## The contributor prompt

The prompt to hand an agent that contributes to Azion UI is in
[`CONTRIBUTING.md`](../CONTRIBUTING.md#contribute-with-an-ai-agent), "Contribute with an AI agent".
The same prompt is on the "Start contributing" card of the docs home page; the two stay identical.

## 1) Monorepo context

This repository is a `pnpm` workspace with two top-level domains:

- `apps/*`: runnable applications (for documentation and tooling)
- `packages/*`: publishable/shared libraries used by Azion products

Current main workspaces:

- `apps/docs`: the docs site (components, blocks, foundations rendered from the files)
- `apps/demos`: routed flows assembled from blocks with `azion-ui add`, on mock data
- `apps/visual`: the styled visual suite (Playwright over examples, blocks and demos)
- `apps/icons-gallery`: icon browsing/validation app
- `packages/ui`: reusable Vue component library (`@aziontech/ui`)
- `packages/theme`: tokens, theme, and styling foundations (`@aziontech/theme`)
- `packages/icons`: icon font pipeline and package (`@aziontech/icons`)
- `packages/ui-mcp`: the MCP server AI tools connect to (`@aziontech/ui-mcp`, bin `azion-ui-mcp`)

## 2) Core principles

1. Preserve consistency with existing patterns before introducing new ones.
2. Make the smallest safe change that solves the problem.
3. Keep docs and examples updated when behavior or API changes.
4. Prefer semantic design tokens over hardcoded visual values.
5. Keep workspace commands reproducible from repository root.

## 3) Environment and tooling

- Node.js: `>= 24` (`.nvmrc`, `engines.node`)
- Package manager: `pnpm` (workspace-first)
- Spell check: the `spelling` gate runs [`typos`](https://github.com/crate-ci/typos) 1.52.2 (the
  version `governance.yml` pins); install its release binary on your `PATH` before running the
  gates
- Install dependencies from root only:

```bash
pnpm install
```

Prefer root scripts when available:

```bash
pnpm dev:docs
pnpm build:docs
pnpm dev:demos
pnpm test:visual
pnpm build:icons
```

## 4) Where to change what

- Azion UI components: `packages/ui/src/**`
- Theme tokens/styles: `packages/theme/**`
- Icons and generation pipeline: `packages/icons/**`
- Component examples: `packages/ui/examples/<name>/` (`examples.json` + one `.vue` each)
- Docs site, demos, visual suite: `apps/docs`, `apps/demos`, `apps/visual`

When changing UI components in `packages/ui`, update or add examples in the same branch. An
example is enough: the docs page (`/components/<name>`, `/frame/example/<name>/<file>`) and the styled
visual test of the first example follow from the files; refresh baselines with `/baselines-regenerate`.

Changed a block in `packages/ui/blocks/` (its `.vue`, `variants/`, `block.json` or `guidelines.md`) or an example in `packages/ui/examples/`? They are what the AI copies: keep `block.json` intents and skills and `guidelines.md` current. Do not commit `catalog.json`, `catalog/` or `llms/` on the branch: they are derived, and `pnpm sync:base` regenerates them on the base after merge (`check:catalog` only warns in the branch profile). The docs pages and visual tests follow from the files. Consumer skills and rules live at the repo root in `skills/` and `rules/` (agents in `agents/`, the `AGENTS.md` block in `fragments/AGENTS.md`); `contributing/` is for people who maintain Azion UI. The full table is in CONTRIBUTING, "What to update when Azion UI changes".

## 5) Components, blocks and examples

How to build a component, a block or an example, and which rule and gate hold each part:
[Build a component or a block](docs/BUILD_GUIDE.md) (`/product-ui/build` on the docs site). It is
the one guide; the rules in [`rules/`](rules/README.md) stay the source and the guide links them.

## 6) Docs standards

- The spec is the source of truth for component behavior; examples show it.
- For foundations docs, keep content practical and copy-paste friendly; guidance pairs are Do and
  Don't ([`authoring-docs`](rules/authoring-docs.md)).

## 7) Git workflow and commits

- Start every branch from the base branch and target it with the PR: `node packages/ui/scripts/lib/base-ref.mjs` prints it (today `feat/webkit-ai-ready`, `main` after 6.0). Update a branch with `git rebase`, never by merging the base in.
- Create focused branches by context (examples: `feat/...`, `fix/...`, `docs/...`).
- A component or block branch carries only hand-written source: its spec, folder, examples, test, locale keys, and for a new component its exports entry, its own `.size-limit.json` entry and its own baselines. Derived files and global ratchets (catalog, llms, demo copies, `*-baseline.json`, other entries' budgets, `MAX_ASSERTIONS`) are settled after merge by `pnpm sync:base` (decision SRC-1); `pnpm --filter @aziontech/ui check:change-scope` reports a branch that touches them.
- Use conventional commit messages when possible:
  - `feat(...)`: new feature/enhancement
  - `fix(...)`: bug fix
  - `docs(...)`: documentation changes
  - `chore(...)`: maintenance
- Keep commits scoped and coherent (one context per commit).
- Never rewrite unrelated changes in a dirty working tree.

## 8) Validation checklist before push

Run the minimum relevant validations for the scope of your change. On a branch, the gates run as
`pnpm --filter @aziontech/ui gates -- --profile branch` (the pre-push hook does it; derived gates
only warn). A gate that also fails on the merge base is listed in the PR under "Pre-existing
failures (not fixed here)", not fixed. The full set (`--profile integration`) runs on the base after
merge.

- Docs, examples or demos change:
  - `pnpm build:docs`, `pnpm build:demos`, `pnpm test:visual`
- Icons change:
  - `pnpm build:icons`
- Any change in `packages/ui/src/components/**`:
  - `pnpm lint:ui`
  - `pnpm typecheck:ui`
  - `pnpm check:ui:type-coverage`
  - `pnpm --filter @aziontech/ui test:ssr`

If a full validation is too expensive, run targeted checks and document what was/was not validated.

## 9) Documentation expectations

When behavior changes, update docs close to the code:

- Root overview: `README.md`
- Docs site, demos and visual suite: `apps/docs/README.md`, `apps/demos/README.md`, `apps/visual/README.md`
- Package-level docs in each `packages/*/README.md`

For onboarding content, prioritize the docs site's `Foundations` pages.

## 10) Safety rules

- Do not commit secrets, credentials, or environment-specific private data.
- Do not perform destructive git operations without explicit approval.
- Avoid broad refactors during targeted fixes unless required for correctness.

## 11) Azion UI Layer Components (mandatory for agents)

**Scope:** any file under `packages/ui/src/components/<category>/<name>/` (categories `action`, `ai`, `chart`, `code`, `content`, `data`, `docs`, `feedback`, `input`, `layout`, `marketing`, `navigation`, `overlay`, `section` — the registry is [`contributing/hooks/lib/component-categories.mjs`](./hooks/lib/component-categories.mjs)), any block under `packages/ui/blocks/` and any example under `packages/ui/examples/`.

### 11.1) The guide

Every new or changed component, block and example follows
[Build a component or a block](docs/BUILD_GUIDE.md): the eleven steps from the request to the pull
request (request, research and reuse, spec, review, build, tests, examples, gates, `ui-craft`
review, usage check, pull request), each with its Do, its Don't and the gate that checks it, and a
checklist per kind of piece. The hard rules are the rules it links; nothing under
`packages/ui/src/components/` is written without an approved `.specs/<name>.md`.

The flow runs as [`/component-new`](commands/component-new.md) or [`/block-new`](commands/block-new.md)
from a request issue, with [`/spec-create`](commands/spec-create.md) and
[`/component-create`](commands/component-create.md) as its building blocks. To run it hands-off, or
from an agent without slash commands or hooks (Codex, Cursor, Copilot, Gemini), use
`node contributing/scripts/component-new.mjs <issue> --agent <name>` and
`node contributing/scripts/hooks-on-diff.mjs` ([`README.md`](README.md), "Contributing with any agent").

**What lives where:**

| Concern                        | Location                                                                                                                                                                                                                                                                                                                  |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Per-component contract         | [`.specs/<name>.md`](../.specs/) (one file per component, reviewed before code), schema [`.specs/_schema.json`](../.specs/_schema.json), template [`.specs/_template.md`](../.specs/_template.md)                                                                                                                         |
| Slash commands                 | [`contributing/commands/`](commands/) (`component-new`, `block-new`, `spec-create`, `component-create`, `component-verify`, `animation-add`, `branch-create`, `pr-open`, `icons-add`, `baselines-regenerate`)                                                                                                             |
| Focused skills (one per phase) | [`contributing/skills/`](skills/) — `spec-create`, `spec-validate`, `figma-extract`, `token-map`, `reuse-audit`, `structure-decide`, `component-scaffold`, `code-connect-write`, `component-validate`, `echo-report`, plus `ui-craft` (review gate), `animation-add`, `asset-create`, `audit-fix`, `baselines-regenerate` |
| Isolated sub-agent prompts     | [`contributing/agents/`](agents/) — one per skill, plus `spec-reviewer` (second-agent spec review); no chat history, no cross-talk                                                                                                                                                                                        |
| Construction standards         | [`contributing/rules/`](rules/) — 28 rules, indexed in [`rules/README.md`](rules/README.md) and registered in [`standards.mjs`](hooks/lib/standards.mjs)                                                                                                                                                                  |
| Design sources of truth        | [`contributing/docs/`](docs/) — `BUILD_GUIDE.md` (the guide), `TOKENS.md` (tokens, animations, forbidden list), `CODE_QUALITY.md` (size, extension points)                                                                                                                                                                |
| Owner decisions                | [`contributing/docs/DECISIONS.md`](docs/DECISIONS.md) — one row per owner decision (date, decision, status, where it lives); a change that records or implements one updates its row                                                                                                                                      |
| Run logs (audit trail)         | `contributing/logs/<run-id>.jsonl` (gitignored, written per run)                                                                                                                                                                                                                                                          |

### 11.2) When to start the flow (do not wait for the user to name it)

- **Intent:** the request combines a creation verb (`criar`, `gerar`, `adicionar`, `novo`, `create`, `add`, `make`, `build`) with a UI noun (`componente`, `component`, `block`, `bloco`, a component name such as `dialog` or `tabs`, or a category), or carries a Figma reference (`figma.com/design/...`, `figma.com/proto/...`).
- **Files:** the agent is about to write `packages/ui/src/components/**/*.vue`, a new flat `./<name>` entry in `packages/ui/package.json#exports`, or a new folder under `packages/ui/examples/` or `packages/ui/blocks/`.

When either matches, say so, collect what is missing (name, category, Figma URL, one component or a composition) before writing any file, and start the guide at step 1.

For deeper, package-specific instructions, agents should also read [`packages/ui/AGENTS.md`](../packages/ui/AGENTS.md) when working inside `packages/ui/`.

## 12) Active enforcement (write-time hooks)

Nine hooks in [`contributing/hooks/`](hooks/) act as physical guard rails on top of the rules the guide links. They are plain Node scripts; Claude Code runs them through its adapter, [`.claude/settings.json`](../.claude/settings.json), and the agent cannot bypass them. Every check they make also runs in CI, so work from any other agent is held to the same rules at the pull request. Another agent runs the same hooks on its changes with `node contributing/scripts/hooks-on-diff.mjs`, which reads the hook list from `.claude/settings.json`.

### 12.1) Tokens, references and authoring

- **[`contributing/hooks/validate-tokens.mjs`](hooks/validate-tokens.mjs)** (PreToolUse `Write|Edit|MultiEdit`) — blocks new content introducing hex/rgb/hsl colors, Tailwind palette names, raw typography (`text-xs|sm|...`, `text-(length:--text-*)`, `leading-*`, `tracking-*`, `font-family`), legacy UI-kit color utilities (`text-color`, `surface-*`), `class` in `defineProps`, `any`, or `@ts-ignore`. Pre-existing violations are not retroactively flagged.
- **[`contributing/hooks/validate-references.mjs`](hooks/validate-references.mjs)** (PreToolUse `Write|Edit|MultiEdit`) — blocks imports that don't resolve: `@aziontech/ui/<subpath>` without a matching `package.json#exports`, relative paths to no file, uninstalled npm packages, missing workspaces.
- **[`contributing/hooks/validate-authoring.mjs`](hooks/validate-authoring.mjs)** (PreToolUse `Write|Edit|MultiEdit`) — runs the shared authoring checks (prose comments, composable signatures, `as`/`asChild` props) over every write under `packages/` and blocks a write that adds a violation; the CI ratchet `check-authoring.mjs` runs the same engine.
- **[`contributing/hooks/validate-naming.mjs`](hooks/validate-naming.mjs)** (PreToolUse `Write|Edit|MultiEdit`) — runs the naming engine (`packages/ui/scripts/lib/naming-rules.mjs`) on the file being written and blocks only the naming violations the write adds ([`rules/naming.md`](rules/naming.md)).
- **[`contributing/hooks/enforce-component-create.mjs`](hooks/enforce-component-create.mjs)** (PreToolUse `Write`) — blocks the first `Write` of a new `.vue` under `packages/ui/src/components/<category>/<name>/` when the session transcript shows no reference to the `component-create` skill/command. Forces the agent to invoke the orchestrator first.

### 12.2) Spec-driven enforcement

- **[`contributing/hooks/enforce-spec-exists.mjs`](hooks/enforce-spec-exists.mjs)** (PreToolUse `Write`) — blocks Writes of an azion-ui-layer `.vue` when `.specs/<name>.md` is missing, has `status ∉ {approved, implemented}`, misses a template-2 section (`Internationalization`, `Right-to-left`, `Responsive`, `Performance` — required with `template: 2` and on every spec created on or after 2026-11-12), or the body sha256 no longer matches the frontmatter `checksum` (tamper detection). Legacy components on the whitelist (`contributing/hooks/lib/legacy-components.json`) bypass this hook.
- **[`contributing/hooks/validate-spec-compliance.mjs`](hooks/validate-spec-compliance.mjs)** (PostToolUse `Write|Edit|MultiEdit`) — re-reads the just-written `.vue`, parses `defineProps`/`defineEmits`/`defineSlots`/`defineOptions.name`/animation classes, and diffs them against `.specs/<name>.md`. Blocks on any divergence: missing prop, extra event, slot not in spec, animation class outside the Motion & Animations table, missing `motion-reduce:*` escape.
- **[`contributing/hooks/enforce-test-exists.mjs`](hooks/enforce-test-exists.mjs)** (PostToolUse `Write|Edit|MultiEdit`) — blocks a root component `.vue` whose co-located `<name>.test.ts` is missing (see [`rules/testing.md`](rules/testing.md)).
- **[`contributing/hooks/validate-authoring-docs.mjs`](hooks/validate-authoring-docs.mjs)** (PostToolUse `Write|Edit|MultiEdit`) — blocks a skill or agent doc whose frontmatter breaks [`rules/authoring-docs.md`](rules/authoring-docs.md).

Shared parser library: [`contributing/hooks/lib/spec.mjs`](hooks/lib/spec.mjs). Legacy whitelist: [`contributing/hooks/lib/legacy-components.json`](hooks/lib/legacy-components.json).

When a hook blocks a Write, the stderr message states the rule that fired and how to fix it — replace the offending tokens, install the missing dep, create the missing file, fix the spec or the `.vue` so they match, or invoke the skill. The hooks **fail open** on unexpected errors (e.g. invalid JSON input) — they never silently break workflows.

These hooks make the guide enforceable in practice, not just by convention.

---

If in doubt, follow existing code style in the touched files, keep the change minimal, and leave the repository in a buildable and documented state.
