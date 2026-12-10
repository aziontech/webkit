# Oxfmt compatibility spike (F12-LT-6)

Owner request, 2026-12-09: run Oxfmt over `packages/ui` with the migrated Prettier config on a
scratch copy, count and sort its differences from Prettier, and do not switch. Nothing in the
repository was reformatted.

## Setup

- Oxfmt 0.82.0, run from a scratch install (it is not a dependency of the repository).
- A scratch copy of `packages/ui` at `6dfdd189a` (`git archive`), with the root `.prettierrc.json`.
- `oxfmt --migrate=prettier` wrote `.oxfmtrc.json`: every option carried over (`semi: false`,
  `singleQuote`, `printWidth: 100`, `trailingComma: none`, `singleAttributePerLine`,
  `vueIndentScriptAndStyle`, the `*.md` override with `embeddedLanguageFormatting: off`), the
  `.prettierignore` entries became `ignorePatterns`, and it added `sortPackageJson: false` so
  `package.json` keeps its order.
- Same file set as `check:format`: `**/*.{js,mjs,ts,vue,css,json,md}`. The copy was
  Prettier-clean before the run.

## Speed

| Command                    | Files | Time   |
| -------------------------- | ----- | ------ |
| `prettier --check`         | 5,741 | 93.6 s |
| `oxfmt --check`            | 5,741 | 0.2 s  |
| `oxfmt --write`            | 5,741 | 0.2 s  |
| `oxfmt --check` (2nd pass) | 5,741 | 0.09 s |

The machine was shared with other lanes (load average 7 to 18), so the Prettier figure is high;
the ratio is in the hundreds either way.

## Differences

58 of 5,741 files change (1%): 37 `.vue`, 15 `.ts`, 6 `.md`, no `.js`, `.mjs`, `.css` or `.json`.
222 lines added, 102 removed, in 66 hunks. A second `oxfmt --check` passes, so its output is stable.

| Hunks | Files | Category                                                                                                                  | Example                                                                                     |
| ----- | ----- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| 33    | 31    | A string-literal union that Prettier keeps on one continuation line is split one member per line with leading pipes       | `type X =` + `'a' \| 'b' \| 'c'` becomes `\| 'a'`, `\| 'b'`, `\| 'c'` on their own lines    |
| 11    | 11    | Vue template: an inline element Prettier broke with a dangling `>` (`</span` + newline + `>.`) is joined back on one line | `<Table.Cell align="end"><span class="tabular-nums">{{ row.hit }}</span></Table.Cell>`      |
| 9     | 6     | Markdown: a list item's continuation line that starts inside an inline code span is indented                              | ``- `Table.ColumnSelector` … `<CollectionPreferences`` + `  :sections="['columns']" />` ``  |
| 6     | 5     | Vue `<script setup lang="ts">`: the generic arrow `<T,>` loses its comma                                                  | `const fallback = <T>(value: T \| undefined, sample: T, empty: T): T =>`                    |
| 3     | 3     | Redundant parentheses around an `as const` object literal are dropped                                                     | `(({ Paid: 'success' }) as const)[status]` becomes `({ Paid: 'success' } as const)[status]` |
| 3     | 3     | Vue template: a mustache Prettier split over three lines is joined                                                        | `{{` / `caption` / `}}` becomes `{{ caption }}`                                             |
| 1     | 1     | Script: an arrow function's parameter type is joined to fit the line                                                      | `const errorOf = (field: { name: string; required: boolean; … }) =>`                        |

### What the differences mean

- **No change of meaning.** Each template change only removes a line break that sat right
  next to a tag edge; no whitespace is added between an element and the text next to it, so the
  rendered text is unchanged. Markdown removes leading spaces on continuation lines, so the
  indentation does not change the page. `<T>` is valid in `.vue` and `.ts` (it would not be in
  `.tsx`, and the package has none).
- **Vue SFCs carry most of it** (37 of 58 files), but mostly through the union rule in
  `<script setup>` (19 of the 37), not the template.
- **The two formatters cannot coexist.** Every changed file is reformatted back by the other
  tool, so a switch is one reformat commit plus a change to `check:format`, lint-staged, the
  Prettier canaries in `lint-canaries/` and the editor setting. Prettier and Oxfmt both in use
  would fight over those 58 files.
- **One rule is a real style choice:** the union split (half the hunks). Prettier 3 joins a union
  that fits after the `=` line break; Oxfmt 0.82 always breaks it. The other categories are
  either neutral or a tidier output than Prettier's (the dangling `>` and the split mustache).

## Not covered

- Only `packages/ui`. `apps/*`, `packages/theme` and `packages/icons` have their own Prettier
  scripts and were not run.
- The Prettier plugins in use elsewhere (none in `packages/ui`) were not checked.
- `prettier-ignore` comments: Oxfmt honours them in the files checked, but the spike did not
  count them.

## Verdict

Compatible enough to switch later: 1% of files change, none in meaning, and the output is
stable. Not switched, per the owner. A switch would land as one PR: add `oxfmt`, commit
`.oxfmtrc.json`, reformat the 58 files in one commit, point `check:format`, `format` and
lint-staged at Oxfmt, and rewrite the Prettier canaries for it.
