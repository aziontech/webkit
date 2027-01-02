# The gates: what they check and how to run them

The reference for the checks a change passes before its pull request, and for the paid usage check.
Read it when a gate fails, when you add one, or when you run them by hand. The order of the work is in
[Build a component or a block](./BUILD_GUIDE.md); the stages of CI are in [`CI.md`](./CI.md).

## Quality gates

Before opening a PR, run the branch profile of the gates
(`pnpm --filter @aziontech/ui gates -- --profile branch`; see [Machine gates](#machine-gates)). The
commands below are what it runs for the code:

```bash
pnpm lint:ui            # ESLint, max-warnings 0
pnpm lint:ui:style      # Stylelint
pnpm typecheck:ui      # vue-tsc --noEmit
pnpm check:ui:type-coverage   # type-coverage >= 95%
pnpm check:format       # Oxfmt, every workspace
pnpm --filter @aziontech/ui test:ssr   # renders every block and example (SFC compile errors invisible to vue-tsc)
pnpm build:docs             # the docs site, every route prerendered
```

Or the aggregate, for the base branch and the integrator only (it runs the audit, whose failures
are never fixed in a component PR):

```bash
pnpm gates             # lint + Stylelint + format check + every typecheck + type coverage + audit
```

The `governance` workflow runs on every pull request to `main` or to the base branch, never on a push; its status is the badge at the top of the README.

The `complete` gate (`pnpm --filter @aziontech/ui run check:complete`) fails when a root component lacks an export (or a `-root` export for an `index.ts` compound), a `.size-limit.json` entry, its examples, a visual baseline for its first example, or still has a spec in `status: approved`; current debt lives in `packages/ui/scripts/complete-baseline.json`, which only shrinks. `check:size-ratchet` fails a PR that raises a size limit unless each raised entry has its own `Budget-raise: <name> <old> → <new> (measured <n>): <reason>` line, in the PR body or in `packages/ui/docs/reviews/size-budgets-*.md`.

## Machine gates

One local runner prints the table the PR pastes:

```bash
pnpm --filter @aziontech/ui gates -- --profile branch        # on a branch and in pre-push: derived gates only warn
pnpm --filter @aziontech/ui gates -- --profile integration   # the full set, on the base after merge (the default)
pnpm --filter @aziontech/ui run gates -- --only naming,catalog --bail
pnpm --filter @aziontech/ui check:change-scope               # derived files or other components in the diff
```

**Two profiles.** The branch profile skips the full `browser` gate (the browser tests of the files
you touched still run), and its derived gates (catalog, llms, llms-size, js-dts, exports, demos, size and the
advisory change-scope) print a warning instead of failing: `pnpm sync:base` settles them on the base
after merge. Every gate runs with `GATES_PROFILE=branch`, so a ratchet does not ask the branch to
prune an entry that got fixed or to lower an exact count (`MAX_ASSERTIONS`); a new violation or a
count above its limit still fails in both profiles. The integration profile runs everything, on the
base.

The list of gates is `GATES` in
[`packages/ui/scripts/run-gates.mjs`](../../packages/ui/scripts/run-gates.mjs); read it there
rather than here. In short: the generated files in sync (catalog, llms, runtime `.d.ts`, typed
exports), the per-page Markdown budget (`llms-size`), naming, migrations and the public API diff, the marketing inventory, blocks, the examples'
consumer lint, cited names, the spec status, integrity and template, the authoring and authoring-docs
ratchets, the size of every document (`doc-size`), Do / Don't docs Markdown, a test per component, the bundle budget, `complete` (with the
size ratchet), look-alikes, duplication, maintainability, type assertions, `lint:quality`, the hook
and toolkit tests (`test:toolkit` also builds the icon font and fails when an official Azion product
or Solution has no `az az-<name>` icon, and checks that every locale catalog has every key). The
toolkit tests run as three gates side by side, one per part of `scripts/test-toolkit.mjs`:
`toolkit` (`test:toolkit:checks`), `toolkit-cli` (`test:toolkit:cli`) and `toolkit-types`
(`test:toolkit:types`, the consumer type checks of every block, example and docs snippet);
`test:toolkit` alone still runs them all. From the
repository root, with the same commands as CI, it also runs the MCP, theme and icons package tests and
the icons manifest, `test:docs`, Stylelint, the lint canaries, the tests TypeScript check
(`typecheck:ui:tests`), the Oxfmt check over every workspace (`check:format`), knip (`check:unused`),
`check:versions`, `check:spelling` and the workflow linters. The gates run side by side, longest
first (the order comes from the last run's times in `node_modules/.cache/gates/timings.json`), up to
half the CPU cores and half the memory at once; `--jobs <n>` or `GATES_JOBS` sets the count,
`--serial` runs one at a time, and `--bail` stops the running gates at the first failure. The
`browser` gate, the Vitest browser suite in Chromium and then the load-sensitive suites one file at a
time, runs alone once the others finish, so a dependency update cannot break it unseen; it needs
Chromium (`pnpm --filter @aziontech/ui exec playwright install chromium`), takes minutes, is
cached like the others when `packages/` did not change, and is skipped only with `--no-browser`.
Its time is printed on its own line and is not part of the `gates-total` budget. The two
TypeScript checks keep an incremental cache in `node_modules/.cache`, so a second run checks only
what changed. The Husky `pre-push` hook runs the gates with `--profile branch --bail`, so a push cannot skip them (a
push that only deletes branches skips them). The pre-push run also includes the Vitest browser
tests of the components and blocks the branch touched, so a broken test fails before CI; set `AZION_UI_GATES_DONE=1` for one push when you have
just run them yourself. The `toolkit` job of
`.github/workflows/governance.yml` runs the same commands on **every** PR (pull requests target
`main` or `feat/webkit-ai-ready`, and use the branch profile: derived checks do not block; the pull
request of the base itself runs the integration profile, where they do), except `check:size`, which
runs in the `build` job; the lint and size jobs run when `packages/ui` changes; the Vitest browser
job (including `src/test/copyable-sfcs.test.ts`, which mounts every block and example) runs when
`packages/ui`, `packages/theme` or `packages/icons` changes; the type checks, the docs/demos build
and the styled visual job run when `packages/` or `apps/docs`, `apps/demos`, `apps/visual` change.

What runs only in CI is listed, with the reason, in `CI_ONLY` in
`packages/ui/test/standards/run-gates.test.mjs`: `check:pack`, the audit, the docs and
demos builds, the consumer-app checks, the four browser-suite shards (the `browser` gate runs the same
suite whole) and the visual suites. That test fails when CI
gains a step that is neither a gate nor listed there.

## Usage check

Opt-in and paid. Step 10 of the guide proves an agent that knows nothing about the new piece
finds it:

```bash
pnpm --filter @aziontech/ui run check:usage -- date-picker "Let users pick the start and end of a billing period" --report usage-report.md
pnpm --filter @aziontech/ui run check:usage -- auth/auth-sign-in "A sign-in screen for the console" --dry-run
```

It packs the three packages, creates a clean Vite + Vue app in a temp dir, runs
`npx @aziontech/ui init --yes`, points the app's `.mcp.json` at the packed MCP server (`@aziontech/ui-mcp`), and runs
`claude -p "<prompt>" --permission-mode acceptEdits --allowedTools <list> --max-turns 40
--output-format json --mcp-config .mcp.json --strict-mcp-config` there; the list is
`USAGE_ALLOWED_TOOLS` in `scripts/check-usage.mjs` (the file tools, the `azion-ui` MCP server and
`npx @aziontech/ui`), so the session never runs with permissions skipped. It passes when a generated `src/**/*.vue`
imports the component (for a block: at least 80 % of the components its primary SFC imports),
the page check passes and `azion-ui doctor` passes. For the page check the app also gets
Playwright and a Vite dev server before the session; the prompt asks the agent to use the page it
built with `npx @aziontech/ui page <url> <step>...` (or the MCP tool `check_page`): fill the form,
submit and see the success state, by role and accessible name, then write the passing steps to
`page-check.txt`. After the session the script replays those steps on the running app and fails
when the file is missing, no step uses the page, the last step is not an `expect`, or a step
fails. `--no-page` skips it. It needs the `claude` CLI and an API key and costs one agent session, so
it is not in the PR pipeline: run it locally or through the **Usage check** workflow
(`.github/workflows/usage-check.yml`, manual dispatch, `ANTHROPIC_API_KEY` secret). `--dry-run`
only resolves the target and prints the plan.
