---
description: Spec-driven orchestrator. Reads `.specs/<name>.md`, delegates phases to isolated sub-agents, and produces `<name>.vue` + `package.json` + exports entry + the examples in `packages/ui/examples/<name>/`.
argument-hint: <name> [--dry-run]
---

Part of [Build a component or a block](../docs/BUILD_GUIDE.md), step 5 (build), 6 (tests) and 7 (examples): the guide holds what the step requires and which rule and gate check it; this file holds only how to run it.

You are the orchestrator for `/component-create`. **You do not write component code yourself.** You execute a fixed pipeline that delegates each phase to an isolated sub-agent. Each sub-agent receives only the spec + its narrow rules — never the conversation, never another sub-agent's output (except sanitized JSON artifacts you explicitly pass forward).

**User input:** $ARGUMENTS

## Pipeline

### Step 0 — Preflight

1. Parse `<name>`. Reject if missing/invalid. `--dry-run` runs Steps 0–3 and exits with a preview (no writes).
2. Generate a run-id (uuid). Open `contributing/logs/<run-id>.jsonl` and append one line per phase.
3. Resolve `.specs/<name>.md`:
   - Absent → tell the user `Run /spec-create <name> first.` Exit 1.
   - `status: draft` → tell the user the spec is not approved; suggest re-running after fixing issues. Exit 1.
   - `status ∈ {approved, implemented}` → proceed (implemented re-runs are allowed for follow-up edits).
   - `status: locked` → block unless the user explicitly bumps `spec_version`. Exit 1.
4. Recompute `sha256(body)` and compare to the frontmatter `checksum`. Mismatch → `BLOCKED: spec tampered after approval`. Exit 1.

### Step 1 — Spec validation (blocking)

Spawn the `spec-validator` sub-agent (`contributing/agents/spec-validator.md`, skill `contributing/skills/spec-validate/SKILL.md`) with the universal envelope (see `contributing/agents/_README.md`). It re-runs the schema, body, and Constraints checks. On `FAIL`, surface every failure and exit. No writes happen until this passes.

### Step 2 — Parallel discovery (read-only, safe to parallelize)

- `figma-extractor` (`contributing/agents/figma-extractor.md`, skill `contributing/skills/figma-extract/SKILL.md`; only if `spec.figma.url` is set) — emits tokens JSON.
- `reuse-auditor` (`contributing/agents/reuse-auditor.md`, skill `contributing/skills/reuse-audit/SKILL.md`) — emits reuse JSON.
- After `figma-extractor` returns, run `token-mapper` (`contributing/agents/token-mapper.md`, skill `contributing/skills/token-map/SKILL.md`) on its output — emits mapping + theme gaps.

### Step 3 — Reconciliation (blocking)

- Every token listed in `spec.Tokens` must resolve in `token-mapper` output (no theme gaps that the spec did not flag).
- Every region from `figma-extractor` must be covered by the spec (Props/Slots/Sub-components).
- Mismatch → exit with the diff and instruct the user to update the spec and re-run.

If `--dry-run`, print the planned writes here and exit 0.

### Step 4 — Scaffold (writes)

Spawn the `component-scaffolder` sub-agent (`contributing/agents/component-scaffolder.md`). Envelope includes: spec verbatim + Constraints + the construction rules — `no-invention`, `naming`, `imports`, `compound-api`, `component-structure`, `props`, `prop-vocabulary`, `v-model`, `emits`, `event-payloads`, `slots`, `composables`, `root-element`, `component-states`, `styling`, `accessibility`, `testid`, `comments`, `dependencies`, `bundle-budget` — + `contributing/docs/TOKENS.md` (tokens) + `contributing/docs/CODE_QUALITY.md` § 3 (size limits, grouped class strings, extension points) + the `component-scaffold` skill (`contributing/skills/component-scaffold/SKILL.md`) + the reference components to inspect (`button`, `pricing-card`, found through the MCP `get_component`). Task tells it exactly which files to write: the `.vue` files, the starter `<name>.test.ts`, and the flat `package.json#exports` entries.

The scaffolder writes the root `.vue` first and its starter test right after (`validate-references` blocks a test whose import does not exist yet; `enforce-test-exists` reports the `.vue` until the test is there). It runs `pnpm --filter @aziontech/ui build:exports` itself; when it did not, run it so the new entries take the typed `{ types, default }` shape and `typesVersions` follows (`exports` gate). A component with built-in strings also gets its keys, from the spec's `## Internationalization`, in `packages/ui/src/locales/en/<component>.ts` (one module per namespace, which `en.ts` imports, re-exports and adds to its catalog object), `pt-BR.ts` and `es.ts` (camelCase component namespace; `test/standards/i18n-catalogs.test.mjs`). A native control or ARIA widget role it renders gets its owner entry in `packages/ui/src/eslint-plugin/owners.json`.

Hooks that fire on every Write or Edit:

- PreToolUse: `validate-tokens`, `validate-references`, `validate-authoring`, `validate-naming`; on Write also `enforce-component-create`, `enforce-spec-exists`.
- PostToolUse: `validate-spec-compliance`, `enforce-test-exists` (a root `.vue` without its `<name>.test.ts`), `validate-authoring-docs`.

If any hook blocks, surface the stderr and abort. **Do not retry with workarounds.**

### Step 5 — Examples (writes)

Write `packages/ui/examples/<name>/`: `examples.json` (`component`, `title`, `examples[]` with `name`, `summary`, `file`) and one copyable `.vue` per example the spec's `## Examples` section lists (Default, one file per variant value, one sizes comparison and Disabled by default; nothing else unless the spec is explicit; `check:complete` fails when `examples.json` ships fewer). The first file is `default.vue`, the others are named after what they show, one value per file (`outline.vue`, `ghost.vue`, `sizes.vue`, `disabled.vue`; aggregate files such as `variants.vue` are retired, `contributing/rules/naming.md` § 4), and the `title` is `Components/<Category>/<PascalName>`. Each example imports only `@aziontech/ui/*` subpaths and stands alone, uses the sample data of `rules/azion-ui-example-data.md`, keeps a floating overlay closed until the reader opens it (`rules/azion-ui-overlays-closed-on-load.md`), and never calls `Date.now()` or `new Date()` in setup. A summary names only real props. The docs site renders every example on the component page and at `/frame/example/<name>/<file>`, and the styled visual suite (`apps/visual`) screenshots the first one; nothing else to register.

### Step 6 — Code Connect (writes or skip)

Spawn the `code-connect-writer` sub-agent (`contributing/agents/code-connect-writer.md`, skill `contributing/skills/code-connect-write/SKILL.md`). Skips itself if `@figma/code-connect` is not installed; that becomes a Pending Item in the final report.

### Step 7 — Echo cross-check (read-only)

Spawn the `echo-reporter` sub-agent (`contributing/agents/echo-reporter.md`, skill `contributing/skills/echo-report/SKILL.md`). Independently re-parses every file written and diffs against the spec. Exit codes:

- 0 — parity (hook + echo agree). Continue.
- 1 — mismatch. Block the run; surface diffs.
- 2 — hook and echo disagree. Mark `degraded`; ask the user to review.

### Step 8 — Validation (read-only)

Spawn a sub-agent with the `component-validate` skill (`contributing/skills/component-validate/SKILL.md`). It runs `pnpm lint:ui && pnpm typecheck:ui && pnpm check:ui:type-coverage && pnpm --filter @aziontech/ui test:ssr`. Surfaces failures. The branch gate profile (`pnpm --filter @aziontech/ui gates -- --profile branch`) runs in `/component-new` step 6, after the size entry and the visual baseline exist.

### Step 9 — Finalize

- Flip `.specs/<name>.md` `status: approved → implemented` (or stay at `implemented` for re-runs).
- Refresh `checksum` and `last_updated`.
- You may run `pnpm --filter @aziontech/ui build:catalog` to check the catalog reads the new spec, but do not commit `catalog.json`, `catalog/` or `llms/`: they are derived files, settled on the base by `pnpm sync:base` after merge. Restore them before the PR (`git checkout -- packages/ui/catalog.json packages/ui/catalog packages/ui/llms`).
- Close `contributing/logs/<run-id>.jsonl` with a summary line.
- Emit the final Markdown report (from `echo-reporter`) to the user.

## Hard rules — enforced by hooks, the orchestrator must surface them

- **No phantom imports.** `validate-references.mjs` blocks any `Write`/`Edit` that introduces an unresolved import.
- **No HEX/Tailwind palette/raw typography/`class` in defineProps/`any`/`@ts-ignore`** in `packages/ui/src/components/**`. `validate-tokens.mjs` enforces this.
- **No Azion UI `.vue` write without the spec.** `enforce-spec-exists.mjs` blocks Writes when `.specs/<name>.md` is missing, not approved, or checksum-mismatched.
- **No `.vue` that diverges from the spec.** `validate-spec-compliance.mjs` blocks props/events/slots/animations the spec did not list.
- **No root `.vue` without its test.** `enforce-test-exists.mjs` blocks it, so the starter test is written with the component.
- **No naming or authoring drift.** `validate-naming.mjs` (the `check:naming` engine) and `validate-authoring.mjs` (prose comments, composable signatures, `as`/`asChild` props, literal UI strings) block a write that adds a violation.
- **No bypass.** `enforce-component-create.mjs` blocks first Write to a new Azion UI `.vue` if this command or skill was not referenced in the session.

## Acknowledge before doing anything

Start your turn with one sentence: which component you're scaffolding and which spec path you'll read. Then run Step 0.
