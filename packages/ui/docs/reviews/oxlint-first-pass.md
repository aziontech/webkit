# Oxlint as a first lint pass: measured, not adopted (F12-LT-5)

Owner request, 2026-12-09: add Oxlint as a fast first pass for the JS and TS rules, with
`eslint-plugin-oxlint` turning the same rules off in ESLint; ESLint keeps the Vue template rules
and every `azion-ui/*` rule; measure lint time on `packages/ui` before and after, and stop and
report if the gain is small or the gates break. The gain was small, so the wiring was built,
measured and taken out again. This page keeps the numbers and the working setup for a later try.

## What was built

- Oxlint 1.97.0 and `eslint-plugin-oxlint` 1.97.0 at the root.
- A root `.oxlintrc.json` with categories off and the 65 rules that the repo ESLint config runs and
  Oxlint implements with the same result, with the same options: the ESLint 10 recommended set
  except the three below, `no-console` (`allow: warn, error`), `no-empty`
  (`allowEmptyCatch`), `prefer-const`, `@typescript-eslint/no-explicit-any`, and `import/first`,
  `import/newline-after-import`, `import/no-duplicates`. Plugins `eslint`, `typescript`,
  `import`; environments `browser`, `node`, `es2024`; ignored `**/dist/**`, `**/*.d.ts`, and
  `**/*.{mjs,cjs,mts,cts,jsx,tsx,astro,svelte}` so it covers the same files as the ESLint rule
  block (`**/*.{js,ts,vue}`).
- `...oxlint.buildFromOxlintConfigFile('.oxlintrc.json')` last in `eslint.config.js`.
- The seven ESLint canaries for those rules moved to an Oxlint section of `lint-canaries/index.js`
  that runs `oxlint --format json` and checks the rule code (`eslint(no-console)`,
  `import(first)`, …). All seven still failed as they must.

Kept in ESLint on purpose:

| Rule                                                                              | Why                                                                                                                                |
| --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `vue/*`                                                                           | Oxlint's Vue rules read only the script; the template-aware checks stay in `eslint-plugin-vue`                                     |
| `no-undef`                                                                        | Oxlint does not know the Vue compiler macros (`defineProps`, `withDefaults`, …: 2,621 false hits) or a second `<script>` block (2) |
| `no-unsafe-optional-chaining`                                                     | Oxlint reports `(x?.[0] as T).y` in 14 test files that ESLint accepts                                                              |
| `no-dupe-args`, `no-octal`                                                        | Not in Oxlint                                                                                                                      |
| `simple-import-sort/*`, `unused-imports/*`, `vuejs-accessibility/*`, `azion-ui/*` | Not in Oxlint; `unused-imports` must see template usage in `.vue`                                                                  |

Parity: with those exclusions Oxlint found 0 problems in `packages/ui/src`, `apps/docs`,
`apps/demos`, `apps/visual` and `apps/icons-gallery`, the same as ESLint.

## Measurements

`packages/ui`, `eslint src --max-warnings 0` (2,354 files), ESLint 10.16, three interleaved
rounds on a shared 32-core machine:

| Setup                                                                                     | Round 1 | Round 2 | Round 3 | Mean                    | Change |
| ----------------------------------------------------------------------------------------- | ------- | ------- | ------- | ----------------------- | ------ |
| A. ESLint alone                                                                           | 53.3 s  | 48.6 s  | 49.8 s  | 50.6 s                  |        |
| B. ESLint with the 65 rules off + Oxlint                                                  | 43.8 s  | 45.6 s  | 45.9 s  | 45.1 s + 1.2 s = 46.3 s | −8.5 % |
| C. As B, and Oxlint `no-unused-vars` replaces `unused-imports/*` on `.ts` and `.js` files | 40.6 s  | 40.7 s  | 42.7 s  | 41.3 s + 1.2 s = 42.5 s | −16 %  |

Oxlint itself checks the 2,354 files in 0.3 s; the 1.2 s is mostly `pnpm exec` and start-up.

## Why the gain is small

ESLint's per-file statistics (`--stats`) on the same run: of about 57 s of file time, 24 s is
parsing (`vue-eslint-parser` with `@typescript-eslint/parser`) and 17 s is rules, of which
`unused-imports/no-unused-imports` alone is 6.4 s. Oxlint can only take rule time away. ESLint
still has to parse every file for the rules it keeps (`simple-import-sort` and `unused-imports`
on every file, the Vue and `azion-ui` rules on `.vue`), so the parse cost stays. The large gain
would come only from ESLint not opening `.ts` and `.js` files at all (they are 60 % of its time),
and that needs an Oxlint (or Oxfmt) replacement for `simple-import-sort`, which does not exist in
the same form.

## Verdict

Not adopted. Under 10 % for the setup the owner described, 16 % with the extra unused-imports
move, against a second linter, a second config, a second canary engine and one more tool in
lint-staged and CI. Worth trying again when one of these lands: Oxlint's JS plugins (to run
`simple-import-sort` and the `azion-ui/*` script rules), Oxfmt import sorting (to retire
`simple-import-sort`), or Vue template support in Oxlint.
