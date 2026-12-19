# Guide run: one component from the guide alone

ROADMAP M2.14 item 5, component half (the block half is R4-FA-9 to R4-FA-12). An agent with no
prior knowledge of the repo built one new component by reading only
`contributing/docs/BUILD_GUIDE.md` and the files it links, and logged every place where the guide
was missing, wrong, ambiguous or contradicted a hook or a gate. Run 2026-12-10, lane `guide-check`,
decisions F12-GD-1 to F12-GD-5.

## The component

`file-size` (`content/file-size`): shows a byte count as a short size in the reader's locale
(`1.2 MB`), with a translated placeholder when the size is unknown. It wraps
`useLocale().formatFileSize`. No export formatted a byte count, and blocks write sizes as
hand-made strings (`detail/detail-version/sample.ts`, `dashboard/dashboard-analytics/sample.ts`).
The UI SDK map (`ui-sdk-components.md`) has no open gap left: `meter` is built and the other gaps are
"not needed", so the run picked a small gap from the blocks instead.

What was built: spec (template 2, reviewed by two fresh `spec-reviewer` agents, validated by
`spec-validator`, then three version bumps), the `.vue`, a 14-case browser test, two examples, the
three locale catalogs, the typed export, a `.size-limit.json` entry (2.2 KB, measured 1.98 KB),
the catalog and `llms/`, and a `ui-craft` review by a fresh agent. The docs page follows from the
catalog and the examples.

## Result

| Check                                                 | Result                                                                       |
| ----------------------------------------------------- | ---------------------------------------------------------------------------- |
| Write-time hooks (`hooks-on-diff.mjs --pipeline`)     | 9 of 9 pass on 18 files                                                      |
| Component test (Vitest browser, Chromium)             | 14 of 14 pass                                                                |
| ESLint on the component and examples                  | pass                                                                         |
| 31 light gates (`run-gates.mjs --only …`)             | 30 pass; `complete` fails only on the missing visual baseline (see F12-GD-5) |
| Spec review                                           | `return` (8 findings), then `approve`                                        |
| `ui-craft` review                                     | 0 blockers, 3 "should" (two fixed: `tabular-nums`, zero is a known size)     |
| `typecheck:ui`, `test:ssr`, visual suite, usage check | not run (see "What was not done")                                            |

The component stays off the lane branch (F12-GD-1). It is on the local branch
`fase12/guide-check-sandbox` (one commit on top of the lane base), ready to land once the
Visual baselines workflow and the usage check have run on it.

## Findings

Each row is one place where the guide left the agent to guess. "Fixed in" names the commit area on
this branch.

| #   | Step | What happened                                                                                                                                                                                                                                                                                          | What the agent had to guess                                                                | Fixed in                                       |
| --- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| 1   | 2    | Step 2 runs `reuse-audit`, but the skill takes the spec as input, and the spec is step 3. The `spec-reviewer` also expects the audit's JSON as input.                                                                                                                                                  | Ran the search by hand on the issue (CLI `search`) and passed prose notes to the reviewer. | `reuse-audit` inputs, guide step 2             |
| 2   | 2    | The guide points at the MCP and the catalog, not at the shared composables. The formatter the component needed (`useLocale().formatFileSize`) is only found by reading `src/composables/`.                                                                                                             | Found it by grepping.                                                                      | Guide step 2                                   |
| 3   | 3    | The template's `category` list still offers `provider`, which `_schema.json` and `naming.md` § 12 reject.                                                                                                                                                                                              | Ignored it.                                                                                | `.specs/_template.md`                          |
| 4   | 3    | The template has no line for the `CODE_QUALITY.md` § 3.5 extension points, which the reviewer's checklist requires.                                                                                                                                                                                    | The reviewer returned the spec for it.                                                     | Template, Accessibility                        |
| 5   | 3    | The template's Accessibility section assumes an interactive control (focus ring, keyboard map, touch target).                                                                                                                                                                                          | What a static component writes there.                                                      | Template comment                               |
| 6   | 3    | The Right-to-left "User data" line does not cover a locale-formatted number with a Latin unit, which reorders under `dir="rtl"`. The first draft said "none" and the reviewer returned it.                                                                                                             | —                                                                                          | Template, Right-to-left                        |
| 7   | 3, 7 | The template's Examples list and its Constraints block allow only Default, Variants, Sizes, Loading and Disabled; guide step 7 and `naming.md` § 4 allow one example per declared state (`empty`, `error`, …).                                                                                         | Which one wins for an `unknown` state.                                                     | Template Examples and Constraints              |
| 8   | 3, 8 | `check:complete` counts every bullet under `## Examples` as an example. A "Channels" note the reviewer asked for there failed `complete` ("the spec lists 3 examples; examples.json ships 2").                                                                                                         | Moved the note to Best practices after the gate failed.                                    | Guide step 3, template comment                 |
| 9   | 3    | "Content component" in the checklist reads like the `content` category. The registry (`content-channels.mjs`) means `chart/`, `code/`, `docs/`, `marketing/` and its listed entries; an inline atom in `content/` is not one. Both reviewers raised it.                                                | Whether an inline size needs a Markdown tag and a page-JSON entry.                         | Guide checklist, Content component             |
| 10  | 4    | `spec-validate` and `spec-validator` say to run Ajv, which no workspace package depends on. No script writes the checksum; the hooks use `bodyChecksum` in `spec.mjs`.                                                                                                                                 | The validator found Ajv in another package's `node_modules`.                               | `spec-validate`, `spec-validator`              |
| 11  | 4    | After approval, the guide says to bump `spec_version`, but not how to get a new checksum (`spec-validate` refuses an approved spec) or whether the change goes back to review.                                                                                                                         | Recomputed with `bodyChecksum`; did not re-review the three bumps (see F12-GD-2).          | Guide step 4                                   |
| 12  | 4    | Running Prettier on the spec after its checksum changed the body and failed `spec-integrity`. Nothing formats `.specs/`, so the step is only harmful.                                                                                                                                                  | —                                                                                          | Guide step 4                                   |
| 13  | 5    | `validate-references` blocks the test written before its `.vue`; `enforce-test-exists` reports the `.vue` written before its test. The guide says neither which comes first nor that the second message is expected.                                                                                   | The scaffolder hit both and retried.                                                       | Guide step 5, `component-create`               |
| 14  | 5    | A built-in string goes into `en.ts` twice: the `export const <namespace>` and its entry in the catalog object at the end. The guide says "in `en.ts`".                                                                                                                                                 | The scaffolder wrote only the export.                                                      | Guide step 5 and checklist, `component-create` |
| 15  | 5    | The checklist says "Spec approved". `component-create` step 9 moves it to `implemented`, and `spec-integrity` fails a shipped component whose spec is still `approved`.                                                                                                                                | Found it when the gate failed.                                                             | Guide step 5 and checklist                     |
| 16  | 5    | The checklist says "`$attrs` merged with `cn`". `cn` brings tailwind-merge: the entry measured 12.00 KB with it and 1.98 KB without. `styling.md` already says `cn` is not needed for the basic case; `root-element.md` and the guide did not.                                                         | Dropped `cn` and recorded why in the spec.                                                 | Guide checklist, `root-element.md`             |
| 17  | 5    | The testid snippet in `testid.md`, `component-structure.md`, `styling.md` and the `component-scaffold` skeleton reads `attrs['data-testid'] as string`. The `assertions` gate counts every `as`; two casts took the repo from 950 to 952 and failed the gate.                                          | Rewrote with a `typeof` check.                                                             | The three rules and the skeleton               |
| 18  | 6    | A test in another language needs `ConfigProvider` with `catalogs: LOCALES` (`src/test/locales`); without it every locale renders English. The guide says only "the `dir="rtl"` case".                                                                                                                  | Found it in another component's test.                                                      | Guide step 6                                   |
| 19  | 7    | The component checklist asks for "the visual baseline of the first example committed" but only the block checklist says it comes from the Visual baselines workflow on a pushed branch.                                                                                                                | —                                                                                          | Guide step 7 and checklist                     |
| 20  | 8    | The guide says to add the `.size-limit.json` entry but not how to measure it first, or that the measurement counts shared modules (`useLocale`, `cn`). The first spec guessed 1 kB.                                                                                                                    | Found the `check-size.mjs <name>` argument in the script.                                  | Guide step 8                                   |
| 21  | 8    | `hooks-on-diff.mjs` without `--pipeline` blocks every new `.vue` on `enforce-component-create`: outside a Claude Code session the hook has no transcript. The flag is in `contributing/README.md`, not in the guide.                                                                                   | Found it in the README.                                                                    | Guide step 8                                   |
| 22  | 9    | `ui-craft`'s "How to use" progression leaves out `/azion-ui-usage`, which its own phase table starts with, and it gives no reduced path for a small atom (the block search and screen checks do not apply). Its quick-cleanup "`tabular-nums` for numeric columns" is easy to miss for a numeric atom. | The reviewer skipped the skills that did not apply, one line each.                         | `ui-craft`                                     |

Minor points left as they are: the scaffolder skill and `component-create` both say they run
`build:exports` (harmless, the script is idempotent), `component-create` re-runs `spec-validator`
and `reuse-auditor` the guide already ran, and `useLocale().formatFileSize` steps by 1024 while
`chart/lib/format.ts` `formatBytes` steps by 1000 (a code question, not a guide gap).

## What was not done

- **Visual baseline.** It needs the Visual baselines workflow on a pushed branch; this lane does
  not push.
- **Usage check (step 10).** `check-usage.mjs --dry-run` resolves the target and the prompt; the
  real run installs the package into a fresh app and runs a Claude session, which the machine limits
  of this run do not allow without the shared lock and a free slot.
- **`typecheck:ui` and `test:ssr`.** Queued on the shared lock behind 19 heavy jobs of other lanes and
  cancelled once the component left the lane branch; the lane branch changes only docs. Run both
  on `fase12/guide-check-sandbox` before it lands.
- **A third spec review.** Versions 2 to 4 of the spec (dropping `cn`, the measured budget,
  `tabular-nums`, zero as a known size, the channel note moved out of Examples) changed no prop,
  event or slot and were not sent to a fresh reviewer. The guide now says an API change goes back to
  review.
