# lint-canaries — broken samples that must stay broken

Every fixture in this directory **violates exactly one configured lint rule on purpose** and is expected to **keep failing** that rule. The runner inverts the usual logic:

| Fixture behavior | Canary result |
| --- | --- |
| still fails its lint rule | ✅ pass |
| lints clean | ❌ **fail — someone weakened the lint** |

If a fixture stops failing, a rule in [`eslint.config.js`](../eslint.config.js), [`.stylelintrc.json`](../.stylelintrc.json), [`.oxfmtrc.json`](../.oxfmtrc.json) or [`commitlint.config.js`](../commitlint.config.js) was relaxed/removed — or a dependency bump changed the rule's behavior. Either way CI stops so a human decides.

The check is **per rule id**, not per exit code: each fixture must be flagged by the exact rule it guards, so a parse error or an unrelated finding cannot fake a pass.

Read a fixture to see what its rule rejects; the same rule on `packages/ui/src` shows the accepted form.

## Where it runs

**CI only** — the `lint-canaries` job in [`.github/workflows/governance.yml`](../.github/workflows/governance.yml), side by side with the Security scans (audit) job. It feeds the Governance Gate, so a weakened lint blocks the pipeline. It is deliberately **not** part of `pnpm gates`, husky, or lint-staged.

The job triggers when anything that can change lint behavior moves: the four config files, `packages/ui/eslint.config.js`, this directory, root `package.json`, `pnpm-lock.yaml`, or the workflow itself.

Run locally when touching lint configs:

```sh
node lint-canaries/index.js
```

## Layout

```
lint-canaries/
  index.js   # runner + manifest (fixture → expected rule)
  eslint/
    vue-correctness/      # one .vue per vue/* rule
    accessibility/        # vuejs-accessibility/*
    typescript/           # @typescript-eslint/*, unused-imports/no-unused-vars
    import-hygiene/       # simple-import-sort/*, import/*, unused-imports/no-unused-imports
    clean-code/           # no-console, no-debugger, prefer-const
    azion-ui/             # azion-ui/* rules from the package ESLint plugin (no-physical-direction, its gradient case, prefer-table-cell-category, require-input-group-field)
    blocks/               # blocks/no-literal-copy, the repo rule over packages/ui/blocks (F12-LB-1)
  stylelint/              # one .css per rule
  oxfmt/                  # files that must stay "unformatted"
  commitlint/             # one wrong commit message per .txt
```

62 canaries: 44 ESLint · 9 Stylelint · 2 Oxfmt · 7 commitlint.

## Why these files never break the normal pipeline

- The repo lint scripts and CI lint job are scoped to `packages/ui/src` (ESLint) and `packages/ui/**` globs (Stylelint, lint-staged). The repo-wide Oxfmt scripts (`pnpm format`, `pnpm check:format`) and the CI `format` job skip this directory through the ignore list below.
- `packages/ui/tsconfig.json` only includes `src/**`, so `vue-tsc` / `type-coverage` never see these files.
- The `ignorePatterns` of the root [`.oxfmtrc.json`](../.oxfmtrc.json) exclude `lint-canaries/`, so **repo-wide `oxfmt --write` sweeps can never "fix" the fixtures** (a sweep once reformatted the two formatter fixtures and collapsed `${ label }` in the `template-curly-spacing` one, silently killing 3 canaries). The runner is the one place that must still see them: it writes a temporary copy of `.oxfmtrc.json` without `ignorePatterns` and runs `oxfmt --list-different` with that copy and `--ignore-path /dev/null`.
- Only the canary runner ever lints them — expecting failure.

Do **not** add `lint-canaries/` to any lint script's target, do not remove it from the `ignorePatterns` of `.oxfmtrc.json`, and do not "fix" these files — not even with `oxfmt --write` or `eslint --fix`: red squiggles in your editor here are the whole point.

## Adding / removing a canary

1. Add the minimal fixture under the linter's directory (one rule per file; extra incidental findings are fine — the runner only asserts the expected rule).
2. Register it in the manifest at the top of [`index.js`](./index.js) with the exact rule id.
3. Run `node lint-canaries/index.js` — it must report the new entry as "still broken".
4. If you are _intentionally_ relaxing a rule: delete the fixture + manifest entry in the same PR.

## Known gaps (deliberate)

- **Type gates** — `vue-tsc` / `type-coverage` are compiler-level and project-wide; they are enforced by the `types` CI job, not canaried here.
- **Write-time hooks** — enforced at authoring time, not in CI.
- **`vue/no-restricted-syntax`** is enabled with no selectors (restricts nothing) and **`at-rule-no-unknown`** is deliberately off, because Tailwind's at-rules (`@apply`, `@custom-variant`) are valid input — nothing to canary.
- `vue/multi-word-component-names` is deliberately **off**, because the library has single-word components (`Button`, `Chip`, `Table`); there is no canary for it because passing is the desired state.
- **`length-zero-no-unit`** drops the `ignore: ['custom-properties']` of `stylelint-config-standard-scss`, since tokens are custom properties. It skips a zero inside `calc()`, `min()`, `max()` and `clamp()`, where CSS requires a unit; the `zero-unit-in-calc` token check makes that unit `rem`.
- A rule downgraded from `error` to `warn` still trips ESLint canaries only via the zero-warnings policy (`--max-warnings 0`) in the real lint job; the canary itself requires severity `error` for ESLint rules, so a downgrade fails the canary too.
