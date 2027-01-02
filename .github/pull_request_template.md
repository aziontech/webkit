## Summary

<!-- 1–3 bullets: what changed and why. Don't restate the diff. -->

## How to test

<!-- Numbered, concrete steps to verify THIS PR: the command to run, where to look (example / docs page / component), and the expected result. -->

## Notes

<!-- Breaking change (what + migration), new dependency, related issue. Write "None" when there is nothing. -->

## Release note

<!--
  A `feat`, a `fix` or a breaking change of @aziontech/ui, theme, icons or ui-mcp adds one file in
  release-notes/ (release-notes/README.md): what changed, who it affects, what to do. Name the file here.
  When nobody who uses the package can notice the change, write this line instead, outside the comment:
  Release-note: none, <reason>
  Never for a breaking change. A docs, test, ci or chore PR writes "None".
-->

## Pre-existing failures (not fixed here)

<!-- Each gate or test that fails on the merge base too (`git merge-base HEAD origin/<base branch>`), with the command. Not fixed in this PR. Write "None" when there is nothing. -->

## Scope

<!--
  Base branch: `node packages/ui/scripts/lib/base-ref.mjs` prints it (today feat/webkit-ai-ready, main after 6.0). This PR targets it and was rebased on it, never merged.
  A component or block PR carries only hand-written source: its spec, folder, examples, test, locale keys,
  and for a new component its exports entry, its own `.size-limit.json` entry and its own baselines.
  No catalog.json, catalog/, llms/, demo copies, sources.css, *-baseline.json, api-snapshot.json,
  other entries' budgets, size-budgets-v6.md, MAX_ASSERTIONS, DECISIONS.md or ROADMAP.md:
  `pnpm sync:base` settles them on the base after merge.
-->

- [ ] Targets the base branch and is rebased on it
- [ ] `pnpm --filter @aziontech/ui check:change-scope` reports no derived file and no other component (or a `Scope-wide:` trailer says why)

## Lifecycle

<!-- Component PRs only (CONTRIBUTING.md#component-lifecycle). Other PRs delete this section. -->

- Stage: <!-- add | change | deprecate | remove -->
- [ ] Breaking change: `!` in the PR title (`feat(ui)!: …`), which cuts a major
- [ ] Migration provided: codemod entry in `packages/ui/src/cli/migrations/` or a migration note (breaking change or removal)
- [ ] API addition: `spec_version` bumped in `.specs/<name>.md`
- [ ] Deprecation: `@deprecated` names the replacement and the removal version
- [ ] Budget raise justified: a `Budget-raise` line in this body, in the format of CONTRIBUTING.md (only when this component's own `.size-limit.json` limit goes up; never another entry's)

<!--
  Component or block PRs (the AI flow: /component-new, /block-new) fill every section below;
  the orchestrator generates them. Other PRs delete everything from here down.
-->

## Request and spec

- Closes #<!-- issue -->
- Spec: `.specs/<name>.md` (`status: implemented`; `template: 2` for a new spec) <!-- or the block folder: packages/ui/blocks/... -->
- Spec review (`spec-reviewer`): <!-- approve after N rounds; paste the checklist, one row per item of contributing/agents/spec-reviewer.md. A change: change mode, touched sections only -->
- Pre-existing gaps (not fixed here): <!-- a change only: the reviewer's `pre_existing` list, one line per section and gap; "None" when empty -->

| Item                 | Result |
| -------------------- | ------ |
| naming               |        |
| reuse                |        |
| prop vocabulary      |        |
| states               |        |
| internationalization |        |
| right-to-left        |        |
| responsive           |        |
| accessibility        |        |
| tokens               |        |
| performance          |        |
| code quality         |        |
| events and slots     |        |
| examples             |        |

## Gates

<!-- Paste the table printed by `pnpm --filter @aziontech/ui gates -- --profile branch`. Derived gates there only warn; they are settled by `pnpm sync:base` after merge. -->

| Command                                                                       | Result |
| ----------------------------------------------------------------------------- | ------ |
| `pnpm --filter @aziontech/ui gates -- --profile branch`                       |        |
| `pnpm --filter @aziontech/ui check:change-scope`                              |        |
| `pnpm --filter @aziontech/ui lint` and `lint:style`                           |        |
| `pnpm --filter @aziontech/ui typecheck` and `check:type-coverage`             |        |
| `pnpm --filter @aziontech/ui check:format`                                    |        |
| `pnpm --filter @aziontech/ui run check:size`                                  |        |
| `pnpm --filter @aziontech/ui test:ssr`                                        |        |
| `vitest run <name>.test copyable-sfcs`                                        |        |
| Visual baselines from `/baselines-regenerate` (first example, light and dark) |        |

## `ui-craft` review

<!--
  First the lines of `pnpm --filter @aziontech/ui check:reading-list --changed --pr`, one per kind of piece changed,
  for example: Read for component/content: azion-ui-quick-cleanup, azion-ui-microcopy, azion-ui-theming-dark-mode, azion-ui-verify
-->

<!-- One heading per skill read, with its findings; then the findings left open, each with its reason. -->

## Usage check

<!-- Paste usage-report.md (scripts/check-usage.mjs or the usage-check.yml run): prompt, checks, turns and cost. -->

## Screenshots

- [ ] Light
- [ ] Dark
- [ ] Right-to-left (`dir="rtl"`)
- [ ] Mobile (320 px)
- [ ] Wide (1920 px)
