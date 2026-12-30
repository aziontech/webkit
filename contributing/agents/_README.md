# `contributing/agents/` — isolated sub-agent prompts

Each file here defines the prompt for one isolated sub-agent. The orchestrators (`/component-new`, `/block-new`, `/component-create`) invoke them through the `Agent` tool, one phase at a time. **A sub-agent works only from the prompt the orchestrator hands it and the files that prompt names** (no conversation history, no other sub-agent's output, no chat memory). In Claude Code the rules in `contributing/rules/` also load by themselves for the files each one covers. This is the structural guarantee that "the agent never invents."

## Universal prompt envelope

Every sub-agent is spawned with this envelope (filled in by the orchestrator):

```
=== SPEC (verbatim, do not modify) ===
<full content of .specs/<name>.md>

=== CONSTRAINTS (binding) ===
<full content of .specs/_constraints.md, then any bullet of the spec's own "Constraints — DO NOT" section>

=== RULES ===
<the paths of the rules and docs in this sub-agent's row of the catalog below>
Open no-invention.md first, then each file before you write the part it covers.

=== SKILL ===
<verbatim content of contributing/skills/<skill>/SKILL.md>

=== TASK ===
<one paragraph from the orchestrator: precise, narrow, files-named>

=== OUTPUTS ===
Return JSON: { "files_written": [...], "decisions": {...}, "blocks": [] }.
If anything is ambiguous, emit a `BLOCKED: <reason>` line and write no files.
```

## Catalog

This table is the one list of what each sub-agent reads. The commands and skills point here instead of repeating it. Send paths, not the text: the rules together are over 300,000 characters, so the agent opens each one when its part of the work comes up.

"TOKENS.md" and "BUILD_GUIDE.md" in the Reads column are the source-of-truth docs below, not rules. "TOKENS.md" there means [`TOKENS.md`](../docs/TOKENS.md) and its text styles file, [`TYPOGRAPHY.md`](../docs/TYPOGRAPHY.md). There is no `tokens` or `examples` rule: tokens live in TOKENS.md, the examples discipline in BUILD_GUIDE.md (step 7) and [`naming.md`](../rules/naming.md) § 4, sample data in [`example-data.md`](../rules/example-data.md).

| Sub-agent | Skill it executes | Reads (rules + docs) | Writes |
| --- | --- | --- | --- |
| `spec-creator.md` | `spec-create` | TOKENS.md, naming, naming-api, prop-vocabulary, dependencies, migration, example-data, BUILD_GUIDE.md | `.specs/<name>.md` (draft) |
| `spec-validator.md` | `spec-validate` | TOKENS.md, naming, naming-api | spec frontmatter only (status, checksum, last_updated) |
| `spec-reviewer.md` | — (fixed checklist) | naming, naming-api, prop-vocabulary, component-states, accessibility, TOKENS.md, dependencies, bundle-budget | stdout JSON verdict only (`/component-new` step 4) |
| `figma-extractor.md` | `figma-extract` | migration | stdout JSON only |
| `token-mapper.md` | `token-map` | TOKENS.md | stdout Markdown only |
| `reuse-auditor.md` | `reuse-audit` | dependencies | stdout JSON only |
| `structure-decider.md` | `structure-decide` | naming, compound-api | stdout 2 lines only |
| `component-scaffolder.md` | `component-scaffold` | **no-invention, naming, naming-api, imports, compound-api, component-structure, props, prop-vocabulary, v-model, emits, event-payloads, slots, composables, root-element, component-states, styling, styling-utilities, styling-boxes, styling-page, accessibility, testid, comments, testing, bundle-budget, dependencies, migration**, TOKENS.md, CODE_QUALITY.md § 3 | `<name>.vue`, sub-components, `injection-key.ts`, `index.ts`, starter `<name>.test.ts`, root `package.json#exports` |
| `code-connect-writer.md` | `code-connect-write` | naming, migration | `<name>.figma.ts` |
| `echo-reporter.md` | `echo-report` | naming, naming-api, TOKENS.md, BUILD_GUIDE.md | stdout report only |

## Rules catalog ([contributing/rules/](../rules/))

All 34 rules; [`README.md`](../rules/README.md) is the index and [`standards.mjs`](../hooks/lib/standards.mjs) pairs each one with its gates.

| File | Purpose |
| --- | --- |
| `no-invention.md` | The hard prohibitions; the spec is the contract |
| `prop-vocabulary.md` | One canonical name/type/value set per concept (`variant`, `size`, `disabled`…) |
| `naming.md` | One naming standard for every surface; retired names never come back |
| `naming-api.md` | Naming § 5 to § 16: props, values, events, slots, types, attributes, i18n keys, tokens |
| `naming-repo.md` | Naming § 12 and § 17 to § 25: icons, files, scripts, tools, website pieces, group words |
| `imports.md` | Flat public export name; the category lives in the folder only |
| `compound-api.md` | Composition: `index.ts` compound + tree-shakeable `-root`; companion parts stay unattached |
| `styling.md` | Classes on the root (or one `ROOT_CLASS`), variants via `data-*`; no JS class presets, no `<style>` block |
| `styling-utilities.md` | Transitions and the classes that compile and do nothing |
| `styling-boxes.md` | One line between boxes, one border, one height per kind of element |
| `styling-page.md` | Space between regions, one start line, text off lines, textures, the brand orange |
| `dependencies.md` | **No external positioning/animation libs.** CSS + Vue primitives only |
| `migration.md` | **Never inherit artifacts as-is.** Rewrite to our conventions |
| `release-types.md` | Commit type → release effect, identical across four sources |
| `git-workflow.md` | Branches and PRs through `/branch-create` and `/pr-open` |
| `component-structure.md` | Fixed folder layout + `<script setup>` section order |
| `props.md` | Exported `interface <Component>Props` + `withDefaults` + JSDoc; exported variant unions |
| `v-model.md` | Two-way values via `defineModel` — controlled + uncontrolled, one macro |
| `emits.md` | Typed `defineEmits`, kebab names, model vs. activation |
| `event-payloads.md` | Activation events emit `(event, item)` — DOM event first |
| `slots.md` | Typed `defineSlots`, kebab names, fallback inside the slot |
| `composables.md` | `readonly` outward, `toValue` args, `onScopeDispose` cleanup; context composable |
| `root-element.md` | Own the root: polymorphism via `href`, `$attrs` forwarding, minimal `defineExpose` |
| `component-states.md` | Declared, rendered state surface (loading/empty/error via DS components) |
| `accessibility.md` | Role, keyboard, focus, `motion-reduce`, contrast — owned by the component |
| `testid.md` | `data-testid` is the component's own name (`button`, `dialog-header`); inner parts `${testId}__<part>` |
| `deprecation.md` | 6.0 clean break; from then `@deprecated` → one major → remove |
| `bundle-budget.md` | A `.size-limit.json` budget per entry, gated by `check-size.mjs` (`size` gate); budgets only ratchet down |
| `testing.md` | One `<name>.test.ts` per root component (Vitest browser mode + axe) |
| `comments.md` | No prose comments; API JSDoc and tool directives only |
| `example-data.md` | `example.com` domains, Acme, fictional US data, no national formats |
| `authoring-docs.md` | Skill and agent frontmatter; no source file named as an example |

## Source-of-truth docs ([contributing/docs/](../docs/))

| File | Purpose |
| --- | --- |
| `TYPOGRAPHY.md` | Text styles, the text size of each kind of element, the inline and navigation links |
| `TOKENS.md` | Tokens (spacing, container, shape, shadow, colors), animation catalog, forbidden list |
| `BUILD_GUIDE.md` | The guide: the steps from request to PR, the gate behind each, a checklist per kind of piece linking every rule |
| `CODE_QUALITY.md` | Size and complexity limits, split by feature, nothing written twice, extension points, list state contract, announcer, `disabledReason`, blocks |

## Rules every agent file inherits

- The body of `.md` defines the **role description and rules** that go after the envelope as a `=== AGENT ROLE ===` block. Keep it under ~30 lines.
- Never reference "the conversation" or "we discussed": there is no conversation.
- If an output requirement is unclear, the agent emits `BLOCKED: <reason>` and exits. **Never guess.**
- Output JSON must be parseable; one trailing newline; no Markdown wrapper.
