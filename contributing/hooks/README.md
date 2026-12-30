# `contributing/hooks/`

`PreToolUse`/`PostToolUse` hooks for the Azion UI monorepo. Wired up in [`.claude/settings.json`](../../.claude/settings.json). Each hook runs around the matching tool call and can either approve (exit 0) or block (exit 2) the operation.

The hooks fail open on unexpected errors (invalid JSON input, missing files, etc.) — they never silently break the workflow.

Hooks do not own their logic: the checks live in **shared engines** ([`lib/`](./lib/) shims re-exporting [`packages/ui/src/eslint-plugin/lib/*.js`](../../packages/ui/src/eslint-plugin/lib/), plus the DS-internal `lib/spec-compliance-checks.mjs`) that the CI ratchet ([`packages/ui/scripts/check-authoring.mjs`](../../packages/ui/scripts/check-authoring.mjs)) re-runs repo-wide. The rule ⇄ gate pairing is declared in [`lib/standards.mjs`](./lib/standards.mjs) and asserted in CI by [`packages/ui/test/standards/invariant.test.mjs`](../../packages/ui/test/standards/invariant.test.mjs).

## Hooks

### [`validate-tokens.mjs`](./validate-tokens.mjs)

Blocks `Write`/`Edit`/`MultiEdit` on `.vue` / `.css` / `.scss` / `.ts` files under `packages/ui/src/components/**` when the **new** content introduces any of:

- Hex/RGB/HSL colors
- Tailwind palette names (`bg-gray-500`, `text-violet-600`, ...)
- Raw Tailwind text sizes (`text-xs|sm|base|lg|...`)
- Raw typography tokens (`text-(length:--text-*)`, `leading-*`, `tracking-*`, `font-family`, `font-rubik`, ...)
- External/legacy color utilities (`text-color`, `surface-*`)
- `class` declared in `defineProps`
- `any` type
- `// @ts-ignore` / `// @ts-nocheck` / `// @ts-expect-error`

Pre-existing violations in the baseline file are **not** retroactively blocked — the hook only rejects newly-introduced ones.

### [`validate-references.mjs`](./validate-references.mjs)

Blocks `Write`/`Edit`/`MultiEdit` on any `.vue` / `.ts` / `.js` / `.mjs` / `.cjs` / `.tsx` / `.jsx` file when the **new** content introduces an import whose target does not exist:

- `@aziontech/ui/<subpath>` not present in `packages/ui/package.json#exports`
- Relative path with no matching file (`.vue`/`.ts`/`.js`/`/index.*` fallbacks all tried)
- Bare npm package not installed in any `node_modules/` of the monorepo
- `@aziontech/*` workspace that does not exist under `packages/`

Prevents the agent from hallucinating paths or speculatively importing modules that have not been installed yet.

### [`validate-authoring.mjs`](./validate-authoring.mjs)

Blocks `Write`/`Edit`/`MultiEdit` when the resulting file introduces a construction-standard violation ([`props`](../rules/props.md), [`v-model`](../rules/v-model.md), [`emits`](../rules/emits.md), [`slots`](../rules/slots.md), [`composables`](../rules/composables.md), [`deprecation`](../rules/deprecation.md)):

- Hand-rolled `modelValue` prop + `update:modelValue` emit (use `defineModel`)
- Runtime `defineProps({...})` / `defineEmits([...])` (use the typed generic forms)
- `<slot>` in the template without a typed `defineSlots`
- A composable returning `reactive()` state or authored as `.js`
- `@deprecated` without a named replacement + removal version
- A prose comment (`prose-comment`) in any non-test source under `packages/` — only component API JSDoc and tool directives are allowed ([`comments`](../rules/comments.md)); blocks when the count grows
- A built-in string typed in a component (`i18n:hardcoded-ui-string`, `i18n:hardcoded-default-string`): a literal UI text attribute in a `src/components/**/*.vue` template, or an English prop default; the text goes to `src/locales/*.ts` ([`azion-ui-strings`](../../rules/azion-ui-strings.md)); blocks when the count grows

Engine: [`lib/authoring-checks.mjs`](./lib/authoring-checks.mjs) → [`packages/ui/src/eslint-plugin/lib/authoring-checks.js`](../../packages/ui/src/eslint-plugin/lib/authoring-checks.js) — the same module the CI ratchet and the consumer ESLint rule (`require-authoring-standards`) run. The string check is [`lib/built-in-strings.mjs`](./lib/built-in-strings.mjs) → [`packages/ui/src/eslint-plugin/lib/built-in-strings.js`](../../packages/ui/src/eslint-plugin/lib/built-in-strings.js), shared with `scripts/check-authoring.mjs`.

### [`validate-naming.mjs`](./validate-naming.mjs)

PreToolUse hook on `Write|Edit|MultiEdit`. Runs the naming engine ([`packages/ui/scripts/lib/naming-rules.mjs`](../../packages/ui/scripts/lib/naming-rules.mjs), the one `check:naming` runs in CI) on the file the write would produce and blocks only the violations the write adds: props and their values, events, slots, types, data attributes, test ids, i18n keys, injection keys, handlers, element refs, CSS variables, tokens, icons, scripts, workflows and file names ([`naming`](../rules/naming.md)).

### [`enforce-component-create.mjs`](./enforce-component-create.mjs)

Blocks the **first** `Write` that creates a new `.vue` under `packages/ui/src/components/<category>/<name>/` when the session transcript shows no reference to the spec-driven pipeline. Forces the agent to run `/spec-create` then `/component-create`, which load the orchestrator at [`../commands/component-create.md`](../commands/component-create.md) and the focused skills under [`../skills/`](../skills/).

### [`enforce-spec-exists.mjs`](./enforce-spec-exists.mjs)

PreToolUse hook on `Write` of any `packages/ui/src/components/<category>/<name>/<file>.vue`. Blocks when:

- `.specs/<name>.md` is missing.
- The spec's `status` is not `approved` or `implemented` (drafts cannot drive code generation).
- The spec does not link `.specs/_constraints.md`, or carries a pasted copy of its list.
- The spec carries decision history: a decision, open-question or review section, a decision or audit code, or a credit to who decided.
- The body sha256 does not match the frontmatter `checksum` (tamper detection).
- The spec is on `template: 2` (or was created on or after 2026-11-12) and one of `## Internationalization`, `## Right-to-left`, `## Responsive`, `## Performance` is missing, empty, `TBD` or still a template placeholder (`templateSectionErrors` in [`lib/spec.mjs`](./lib/spec.mjs); the CI twin is `pnpm --filter @aziontech/ui run check:spec-template`).

No component is exempt.

### [`validate-spec-compliance.mjs`](./validate-spec-compliance.mjs)

PostToolUse hook on `Write|Edit|MultiEdit` of the same `.vue` paths. Re-reads the file, parses `defineProps` / `defineEmits` / `defineSlots` / `defineOptions.name` / animation classes, and diffs against `.specs/<name>.md`. Blocks on any divergence:

- Missing or extra prop, event, slot, sub-component.
- Type mismatch in a union-literal prop.
- `defineOptions.name` not equal to the spec's PascalCase name.
- `data-testid` fallback different from the component's own name.
- Animation classes in the `.vue` that aren't in the spec's "Motion & Animations" table (or vice versa).
- Motion-bearing classes without a `motion-reduce:*` escape.

Shared parser library: [`lib/spec.mjs`](./lib/spec.mjs).

### [`enforce-test-exists.mjs`](./enforce-test-exists.mjs)

PostToolUse hook on `Write|Edit|MultiEdit` of a **root** component `.vue` (`packages/ui/src/components/<category>/<name>/<name>.vue` — file name equals its folder). Blocks (exit 2) when the co-located `<name>.test.ts` is missing, so every component ships the browser-mode functional suite mandated by [`../rules/testing.md`](../rules/testing.md). PostToolUse (not Pre) so it never deadlocks `/component-create`, which writes the `.vue` before a test can exist. Composition sub-components are skipped (tested through their root).

### [`validate-authoring-docs.mjs`](./validate-authoring-docs.mjs)

PostToolUse hook on `Write|Edit|MultiEdit` of a skill (`contributing/skills/*/SKILL.md`, `skills/*/SKILL.md`) or an agent (`contributing/agents/*.md`, `agents/*.md`). Blocks when the file breaks [`authoring-docs`](../rules/authoring-docs.md): missing or mismatched frontmatter (`name`, `description`, `scope`, and `enforced_by` on a skill), or a component source file named as an example. Findings recorded in `packages/ui/scripts/authoring-docs-baseline.json` do not block. Engine: [`lib/authoring-docs-checks.mjs`](./lib/authoring-docs-checks.mjs), shared with `check:authoring-docs` in CI.

It also measures every `.md` file of the repository on each write and blocks one over the character limit of its kind, a description over 1,024 characters, or a document in a folder no kind covers. There is no baseline. Limits, registers and generated pages: [`lib/doc-size.mjs`](./lib/doc-size.mjs), shared with `check:doc-size` in CI.

## Adding a new hook

1. Create `<name>.mjs` in this directory.
2. Read the tool input from stdin as JSON (`{ tool_name, tool_input, transcript_path, ... }`).
3. Exit `0` to approve, exit `2` with a message on stderr to block.
4. Wrap the entry point in `try/catch` and exit `0` on unexpected errors (fail open) — never break the workflow because of a hook bug.
5. Register the hook in [`.claude/settings.json`](../../.claude/settings.json) under the appropriate matcher (`Write|Edit|MultiEdit`, `Write`, etc.).
6. Add a section to this README describing what it blocks.

## Testing a hook manually

Save a sample input to a file and pipe it:

```bash
cat > /tmp/input.json <<'EOF'
{
  "tool_name": "Write",
  "tool_input": {
    "file_path": "/abs/path/to/file.vue",
    "content": "..."
  }
}
EOF
node contributing/hooks/<hook>.mjs < /tmp/input.json
echo "exit: $?"
```
