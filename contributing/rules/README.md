# Rules — index

The 29 construction standards, each a single `.md` in this folder. `scope: general` ships to
consuming projects; `scope: ui` is internal to the design system. The **machine-readable
source of truth** for rule-to-enforcement pairing is
[`../hooks/lib/standards.mjs`](../hooks/lib/standards.mjs), whose pairing with the rule
files is checked in CI by
[`packages/ui/test/standards/invariant.test.mjs`](../../packages/ui/test/standards/invariant.test.mjs).
This table is the human-readable summary of that registry; when in doubt, the registry wins.

**Read a rule when you change a file it covers.** Each rule names those files in its `paths:`
frontmatter: Claude Code loads the rule when it opens one of them, and any other agent opens the
rules whose `paths` match its change. Only this index and [git-workflow](./git-workflow.md) carry no
`paths`, so only they load in every session (decision LEAN-21).

## Foundational (10)

| Rule                                    | Scope   | Fixes                                                                  | Blocks via                                                           |
| --------------------------------------- | ------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------- |
| [no-invention](./no-invention.md)       | ui      | Nothing beyond the spec                                                | spec-compliance · references · ratchet                               |
| [prop-vocabulary](./prop-vocabulary.md) | general | One name/type/value set per concept                                    | spec-compliance · ratchet · naming gate                              |
| [naming](./naming.md)                   | ui      | One standard for every name; old names never come back                 | naming gate · validate-naming · prop-vocabulary · no-deprecated-name |
| [imports](./imports.md)                 | ui      | Flat public name; category in the folder only                          | references · 5 lint rules                                            |
| [compound-api](./compound-api.md)       | ui      | `index.ts` compound + tree-shakeable `-root`                           | catalog-drift · review                                               |
| [styling](./styling.md)                 | general | Inline classes on the root; variants via `data-*`; never double a line | validate-tokens · ratchet · lints · visual                           |
| [dependencies](./dependencies.md)       | ui      | No external positioning/animation libs                                 | references · type-check (CI)                                         |
| [migration](./migration.md)             | ui      | Rewrite inherited artifacts, never copy as-is                          | output checks · ratchet · review                                     |
| [release-types](./release-types.md)     | ui      | Commit type → bump identical across 4 sources                          | commitlint · release-note gate                                       |
| [git-workflow](./git-workflow.md)       | ui      | Branch/PR via command, from the base branch; source only               | commitlint · branch-protection                                       |

## Construction (19)

| Rule                                            | Scope   | Fixes                                                                                                       | Blocks via                                                                |
| ----------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| [component-structure](./component-structure.md) | general | Folder layout + `<script setup>` order                                                                      | spec-compliance · script-order · ratchet · review                         |
| [props](./props.md)                             | general | Typed `interface Props` + `withDefaults` + JSDoc                                                            | authoring · spec-compliance · tokens · ratchet                            |
| [v-model](./v-model.md)                         | general | Two-way via `defineModel`                                                                                   | authoring · ratchet · lint                                                |
| [emits](./emits.md)                             | general | Typed `defineEmits`; no echo events duplicating `update:*`                                                  | authoring · spec-compliance · ratchet                                     |
| [event-payloads](./event-payloads.md)           | general | Activation events emit `(event, item?)` — event always first                                                | spec-compliance · ratchet · review                                        |
| [slots](./slots.md)                             | general | Typed `defineSlots`; fallback in the slot                                                                   | authoring · spec-compliance · ratchet · review                            |
| [composables](./composables.md)                 | general | `readonly` out, `toValue` args, `onScopeDispose`                                                            | authoring · ratchet · lint                                                |
| [root-element](./root-element.md)               | general | Own root; `href` polymorphism; `$attrs`+`cn`; minimal `defineExpose`                                        | tokens · references · authoring · ratchet · lint · review                 |
| [component-states](./component-states.md)       | general | Rendered state surface via `data-*` + DS components                                                         | spec-compliance · ratchet · review                                        |
| [accessibility](./accessibility.md)             | general | Role, keyboard, focus, `motion-reduce`                                                                      | vuejs-accessibility · review                                              |
| [testid](./testid.md)                           | general | `data-testid` = the component's own name                                                                    | spec-compliance · ratchet                                                 |
| [deprecation](./deprecation.md)                 | general | 6.0 clean break; from then `@deprecated` → one major → remove                                               | authoring · ratchet · lint                                                |
| [bundle-budget](./bundle-budget.md)             | ui      | `size-limit` per entry; tree-shaking                                                                        | size-limit · review                                                       |
| [testing](./testing.md)                         | general | One `<name>.test.ts` per component (Vitest browser + axe)                                                   | vitest (CI) · references · review                                         |
| [blocks](./blocks.md)                           | ui      | A block is a folder; a variant is a state that renders it                                                   | check:blocks · no-literal-copy · maintainability · duplication · review   |
| [comments](./comments.md)                       | general | No prose comments; API JSDoc + directives only                                                              | authoring · ratchet · lint · review                                       |
| [example-data](./example-data.md)               | general | `example.com` domains, Acme, fictional US data, no national formats                                         | check-authoring · review                                                  |
| [authoring-docs](./authoring-docs.md)           | ui      | Skills/agents carry conforming frontmatter; no file-as-example; every document under its size limit; rendered docs use Do / Don't, no task lists | authoring-docs · check:authoring-docs · check:doc-size · check:docs-markdown (CI) · visual |
| [review-reading](./review-reading.md)           | ui      | Each kind of piece has its reading list for the `ui-craft` review                                           | reading-list gate · review                                                |

**Split:** 17 `general` (ship to projects; see [`packages/ui/docs/GUIDELINES.md`](../../packages/ui/docs/GUIDELINES.md)) · 12 `ui` (internal). Nothing is advisory: every rule blocks the merge, automatically or by mandatory review. The full process map (creation to release, adoption to enforcement) is [`contributing/docs/PROCESS.md`](../docs/PROCESS.md).
