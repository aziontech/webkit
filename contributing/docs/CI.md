# CI — the testing structure

Status: **approved by the owner on 2026-12-24** (decision TST-1). This first part is the structure;
the review and proposal of 2026-11-20 follows it as the reference for single checks, and where the
two differ this part wins.

## The four stages

| Stage | Limit | What runs | On failure |
| --- | --- | --- | --- |
| 1. While coding | 4 minutes | The code rules and the tests of what the branch touched (`.husky/pre-push`) | The push stops |
| 2. Every pull request | 15 minutes | Everything on Chromium: behaviour, accessibility, images, speed, security, install in a new app (`governance.yml`); Firefox and Safari only on what changed (`cross-browser.yml`) | `governance.yml` blocks the merge |
| 3. Every night | 60 minutes | Everything on Safari, Firefox and Edge, phones and tablets, starter apps, the lowest and newest Vue, TypeScript and Node, installs with npm, pnpm, yarn and bun, every image, the audit sweep (`nightly.yml`); still to add: the browsers of the last two years, a real screen reader, memory and speed against the last release | One issue, closed by the next run that passes. It blocks a release only |
| 4. Every release | 45 minutes | A night that passed on the exact commit, and the real console and site built with it (to add) | The version is not published |

## The rules that keep it this way

- **The limits do not go up.** A stage over its limit loses a test, merges two or takes another
  machine.
- **One question decides the place.** Can an ordinary change break it, and must we know before the
  merge? Then it runs on the pull request. Otherwise it runs at night.
- **One test per problem.** A test that another test already covers is deleted.
- **A new test needs a reason:** a new component, a new promise in a spec or a bug that escaped.
- **An unstable test is fixed within 7 days or deleted.**
- **An image follows the change.** A pull request compares the first example of every component, and
  every other example and hover, focus and open image only of the components the change reaches; the
  night compares them all.
- **A job waits for another only when it uses its files.** `run-gates.test.mjs` holds the list of
  waits, and that no pull request runs the same checks twice.
- **Not part of the structure:** a code coverage target, a test kit for other teams, Shadow DOM.

## Until 6.0 is in main

GitHub runs a schedule only from the default branch. Until the merge, our server runs
`node scripts/start-nightly.mjs` once a day: it points the branch `nightly` at the head of
`feat/webkit-ai-ready`, and that push starts `nightly.yml`. The branch, the script and the push
trigger go away with the merge.

# Review and proposal of 2026-11-20

The owner adopted it on 2026-11-21 and 2026-11-22 (decisions CQ-E10 and CQ-E12), and most of it is built. **have** means the check runs today, **tighten** that part of it does, **new** that it does not; the four stages above decide where a check runs. The states were last checked on 2026-12-27.

From 6.0 on, Azion UI is a stable product: an existing contract changes only in a major version
(6 to 7), and the 6.x line only adds. This document reviews the CI we have and lists what the CI
must guarantee from now on. There are no scores: every line is a check that passes or fails.

Each check below has an id, the exact condition that passes, the tool that decides it, and its
state today (**have**, **tighten**, **new**). A check that cannot be written this way is left to
review and is not listed.

## 1. Review of the CI we have

What is good and stays:

- One required check, "Governance Gate", that collects every job.
- About 60 checks already run on a pull request: lint, format, types, type coverage, 30 toolkit
  gates, the browser suite (4 shards), the styled visual suite (4 shards), server rendering,
  size budgets, two consumer builds, secret scan and dependency audit.
- Actions are pinned by commit, publishing uses npm provenance, baselines only shrink.

What is missing or wrong, measured on `feat/webkit-ai-ready`:

| # | Finding |
| --- | --- |
| R1 | `consumer-types` is not in the Governance Gate's `needs` list. It can fail and the pull request still merges. **Fixed:** `consumer-types` is in the `needs` list of the Governance Gate. |
| R2 | CI runs only on a pull request to `main`. Nothing runs on `main` after a merge, nothing runs at night, and the publish workflows run no gate before `npm publish`. **Fixed for security (2026-11-23):** `security-main.yml` runs the security suite after every merge to `main` and every Monday. **Fixed for the night:** `nightly.yml`. The publish workflows still run no gate (REL2). |
| R3 | A breaking change passes today if the title has `!` and a codemod entry exists. Nothing says "not on 6.x". |
| R4 | The API check covers component props, events, slots, models, parts and export paths. It does not cover exported types, composables, theme tokens, icon names, CLI commands, MCP tools, lint rule names, i18n keys or `data-slot` names. |
| R5 | Nothing checks the deprecation cycle: a part can be removed without having been marked `@deprecated` in a released version. |
| R6 | A new prop or component can ship in a `fix` (patch) or in a commit type that releases nothing. **Fixed for `fix`:** `check:api-diff` fails a `fix` that changes the public API (API9). |
| R7 | A theme-only or icons-only pull request skips the security, lint, types and build jobs (their path filter is `packages/ui` only). |
| R8 | Three checks never block: unused dependencies (`continue-on-error`), OSSF Scorecard (`warn`), and the docs smoke test with axe (`test:docs:smoke`, not in any workflow). **Fixed for two:** `check:unused` (knip) replaces depcheck and blocks in the `security` job; `test:docs:smoke` blocks in the `site` job after the docs build. OSSF Scorecard stays in `warn` mode until its threshold is set (SEC7). **OSSF Scorecard fixed (2026-11-23):** mode `enforce`, threshold 8 (8.0 measured on this branch). |
| R9 | Tests ran on Chromium only; since roadmap 1.8 phase A, `cross-browser.yml` runs the component suite on Firefox and WebKit and the page suite on every engine and touch profile (not required yet). Only Vue `^3.5.29` latest, one Node version and one TypeScript version are tested. |
| R10 | Test coverage is never measured in CI. 24 tests are skipped and nothing stops the number from growing. |
| R11 | No static security analysis, no review of new dependencies or their licenses, no update bot for npm packages (Dependabot covers only the actions), no workflow linter. **Fixed for the workflow linter:** `check:workflows` (SEC6). **Fixed (2026-11-23):** Semgrep (SEC3), dependency review with a license allowlist (SEC4), Dependabot security updates for npm (SEC9). |
| R12 | No page-speed check on the built docs site and demos. |
| R13 | The packed tarball is never checked by a package linter, and nothing installs the published version after a release. **Fixed for the package linter:** `check:package-lint` (REL3). |
| R14 | The toolkit gates are listed twice by hand (`run-gates.mjs` and `governance.yml`), so the local run and CI can drift. **Fixed:** `test/standards/run-gates.test.mjs` fails when a local gate does not run in `governance.yml`, or when a governance step is neither a gate nor in its `CI_ONLY` list with the reason. |
| R15 | No check for look-alike families or hidden copies. Today: 6 public `*-button`, 8 `*-card`, 6 `*-input`, 5 `*-menu`; 52 component files and 23 block files draw a raw `<button>`, 39 component files a raw `<a>`, 19 a raw `<input>`. |
| R16 | The code-quality gates of [`CODE_QUALITY.md`](./CODE_QUALITY.md) section 4 are planned (roadmap 1.7) and not in CI yet. **Fixed:** `check:maintainability` (CQ3), `check:duplication` (CQ4), `check:unused` (CQ5) and `check:assertions` (CQ8) are gates and CI steps, with no baseline. |
| R17 | `eslint-plugin-vuejs-accessibility` blocks 4 rules; the rest of its recommended set is off. **Fixed:** `lint:quality` runs the full recommended set at `error` over components, blocks and examples, with no baseline (A11Y3). |

## 2. The release model the CI enforces

| Branch | Holds | Allowed changes | Publishes |
| --- | --- | --- | --- |
| `main` | the current major (6.x) | fixes (`fix`, patch) and additions (`feat`, minor). Never breaking. | `6.y.z` as `latest` |
| `next` | the next major (7.0) | everything, breaking included, each with its deprecation and codemod | `7.0.0-next.n` as `next` |
| `6.x` | created when 7.0 ships | fixes only | `6.y.z` as `v6` |

`next` is opened only when the first breaking change is needed. release-please runs per branch
(it supports a config per target branch); `main` never produces a major on its own.

## 3. The checks

**When** says where a check runs: **PR** (every pull request, required), **night** (scheduled on
`main`, opens an issue on failure), **release** (before `npm publish`).

### 3.1 Stable API and lifecycle

| Id | Passes when | Tool | When | Today |
| --- | --- | --- | --- | --- |
| API1 | The public surface is one committed file per package, generated, and equal to what the code produces. Surface = export paths, props (name, type, default, required), events and payloads, slots and scopes, models, parts, blocks. | `check-api-diff.mjs`, `api-snapshot.json` | PR | have |
| API2 | The surface also holds: exported type names and composable signatures per export path, theme CSS variables and utilities, icon names, CLI commands and flags, MCP tool names and input schemas, lint rule and preset names, i18n keys, `data-slot` names, `peerDependencies` ranges and `engines`. | same script, reading `types/`, the theme build, `icons.json`, the CLI and MCP registries | PR | new |
| API3 | On `main` and `6.x`, the diff against the base branch holds no breaking entry (removed, renamed, type narrowed, default changed, optional made required, payload or slot scope changed, peer range raised). No title or label overrides it. | `check-api-diff.mjs --line stable` | PR | tighten |
| API4 | On `next`, every breaking entry has `!` in the title, a codemod entry in `src/cli/migrations/v7*.json` and a line in `MIGRATION_V7.md`. | `check-api-diff.mjs`, `check-migrations.mjs` | PR | have |
| API5 | On `next`, every removed or renamed part was marked `@deprecated` in the surface of the last published 6.x version. | `check-api-diff.mjs` against the last release tag | PR | new |
| API6 | Every `@deprecated` tag matches `since <x.y> — use <name> instead. Removed in <major>.0`, the named replacement exists in the surface, and the catalog carries the same entry. | `check-deprecated-usage.mjs` (extended) | PR | tighten |
| API7 | No file in `src`, `blocks`, `examples`, `skills` or `rules` uses a deprecated part. | `check-deprecated-usage.mjs` | PR | have |
| API8 | A deprecated part still has its test file and at least one example (it keeps working for its cycle). | `check-tests.mjs`, `check-complete.mjs` | PR | new |
| API9 | A pull request whose diff adds to the surface has a `feat` title. A `fix` or non-releasing title with an added entry fails. | `check-api-diff.mjs` + commitlint | PR | tighten (a `fix` only) |
| API10 | Every part of the surface has a `since` version in the catalog, written by the build from the release history, never by hand. | `build-catalog.mjs --check` | PR | new |
| API11 | The examples, blocks and component tests **of the last published version** pass unchanged against the new code (type-check, server render, browser suite). This is the behaviour half of "no existing contract changes". | new script: overlays the last tag's tests and examples on the head | night, release | new |
| API12 | No test file is deleted and the count of `it.skip` does not grow, unless the pull request body has a `Test-removal:` line with the reason. `it.only` is never committed. | `eslint-plugin-vitest` (`no-focused-tests`, `no-disabled-tests`) + ratchet | PR | new |
| API13 | A pull request that changes a visual baseline has a `Baselines:` line in its body saying why. | same mechanism as `Budget-raise:` | PR | new |
| API14 | Every component has an approved spec whose checksum matches, and the spec, the code and the catalog agree. | `check-spec-*`, `check-catalog` | PR | have |

### 3.2 Release

| Id | Passes when | Tool | When | Today |
| --- | --- | --- | --- | --- |
| REL1 | The pull request title is a valid Conventional Commit with a type from the enum. | commitlint | PR | have |
| REL2 | The publish workflow runs the full gate on the tag and stops before `npm publish` when one fails. | `run-gates.mjs` in `publish-*.yml` | release | new |
| REL3 | The packed tarball has no packaging error, and its types resolve in node16, bundler and node10 resolution. publint reads each tarball unpacked by `tar`, because its own tarball reader skips paths over 100 bytes, which the Azion UI tarball has (its `types/` declarations); arethetypeswrong runs on theme (`--profile esm-only`: theme ships ESM only, by design) and icons. Azion UI exports Vue source, which arethetypeswrong cannot resolve, so its types are proven by REL5. | `check:package-lint` (`scripts/check-package-lint.mjs`: `publint`, `@arethetypeswrong/cli`), `build` job | PR, release | have |
| REL4 | The tarball ships no test, fixture, source map or `.figma.ts`, and stays inside its size budget. | `check:pack`, `package-size.test.mjs` | PR | have |
| REL5 | A fresh Vite + TypeScript app installs the packed tarballs, runs `azion-ui init` and builds. | `test-consume.mjs`, `check-consumer-types.mjs` | PR | have (R1) |
| REL6 | After publishing, a fresh app installs the version from the npm registry and builds. | `test-consume.mjs --from-registry` | release | new |
| REL7 | The release is published with npm provenance, carries an SBOM of what a consumer installs, passes a Grype gate on high and critical, and is signed. | `release-package.yml`: Syft, Grype `--fail-on high`, Cosign keyless, `npm publish --provenance` | release | have |
| REL8 | `package.json` version equals the tag; the catalog version equals the package version. | publish workflow, release-please | release | have |

### 3.3 Code quality

| Id | Passes when | Tool | When | Today |
| --- | --- | --- | --- | --- |
| CQ1 | ESLint reports zero warnings; Stylelint and Oxfmt report no diff (Oxfmt over every workspace). | ESLint, Stylelint, Oxfmt | PR | have |
| CQ2 | `vue-tsc` passes for source, tests and the docs app; type coverage is at least the committed number (95% today), and that number only rises. | `vue-tsc`, `type-coverage` | PR | tighten |
| CQ3 | No file, script block, function or line is over the limits of `CODE_QUALITY.md` 3.1 (400 / 200 / 60 lines, complexity 12, 200 characters, 20 props, 5 models). No baseline and no exemption (decision CQ-E): a file over a limit is split by feature into `composables/`, `parts/` and `lib/`. | `check:maintainability` (`scripts/check-maintainability.mjs`: ESLint core `max-lines-per-function`, `complexity`, and its own line and prop counts) | PR | have |
| CQ4 | No copied code in components or inside one block, and no logic module (`lib/`, `composables/`) copied between two blocks: it moves to one shared module. A block keeps its own sample data and markup (decision CQ-E2); repeats of those between blocks are listed, not failed. No baseline. | `check:duplication` (`scripts/check-duplication.mjs`, `jscpd`) | PR | have |
| CQ5 | No unused file, unused export or unused dependency. Replaces the non-blocking `depcheck` step. | `check:unused` (root, `knip`, `knip.json`), `security` job | PR | have |
| CQ6 | No import cycle, and the import rules hold: a root `.vue` never imports its compound `index.ts`; `@tanstack/vue-table` only in `data/data-table`; components never import from `blocks`, `examples` or `apps`. | `dependency-cruiser` | PR | new |
| CQ7 | Line coverage of the browser suite is at least the committed number, per component folder; the numbers only rise. | Vitest coverage (istanbul) | PR | new |
| CQ8 | No `as never` and no `as unknown as` in `src`, `blocks` and `examples`; the one allowed form is `undefined as never` as the default of an unbound `defineModel` (decision CQ-E7). The count of other type assertions in `src` does not grow past the committed number, which only falls. | `check:assertions` (`scripts/check-assertions.mjs`) | PR | have |
| CQ9 | Every construction rule holds: authoring ratchet, naming, composable shape, comments, example data, tests exist. | `check:authoring`, `check:naming`, `check:tests` | PR | have |
| CQ10 | Every lint rule and every gate has a broken sample that still fails it. | `lint-canaries`, toolkit tests | PR | tighten |

### 3.4 One idea, one component

**Look-alike families** (several public components for the same idea):

| Id | Passes when | Tool | When | Today |
| --- | --- | --- | --- | --- |
| FAM1 | Every public root component is in exactly one family in `families.json` (a family is a purpose: "trigger an action", "pick one of many", "show a status"). A component with no family fails. | new `check:families`, reading the catalog | PR | new |
| FAM2 | In a family of two or more, each member's spec names its siblings under "When to use" and "When not to use". | `check:families`, reading `.specs` | PR | new |
| FAM3 | A prop that two members of a family share has the same name, type and default in both (for example `size` on every button). | `check:families`, reading the catalog | PR | new |
| FAM4 | No two members of a family have more than 80% of their props in common. Over that, one of them is a variant of the other. | `check:families` (overlap of prop names) | PR | new |
| FAM5 | A member that is a specialization renders the family's base (IconButton and HighlightButton render through the same root as Button), checked from its imports. | `dependency-cruiser` rule per family | PR | new |
| FAM6 | A pull request that adds a member to an existing family has a `Family-add:` line in its body with the reason a variant or a prop was not enough. | `check:families` against the base branch | PR | new |
| FAM7 | No new pair of components does the same job while neither uses the other. Each pair is scored on props, behaviour (link-or-button switch, spinner, inert state, focus ring, touch target, directional icon, bound attributes), class utilities without their variant prefix, template shape, catalog purpose and the last word of the name, with rare items weighted over common ones; 35% or more without an import either way is a look-alike. A pair counts as reuse when one imports the other, or when both import the same shared private part, composable or `lib/` module. A pair alike on purpose is listed under `accepted` with its reason. It finds what FAM4 and CQ4 miss: Button, IconButton and HighlightButton share no copied text and under 80% of their props, but each writes the same link-or-button root, spinner and inert state. Finds the families for `families.json` (FAM1). | `check:look-alikes` (`scripts/check-look-alikes.mjs`; `look-alikes-baseline.json` holds no known pair, only `accepted` pairs with their reason) | PR | have |

**Hidden copies** (a component draws its own version of something that exists):

| Id | Passes when | Tool | When | Today |
| --- | --- | --- | --- | --- |
| COPY1 | Each native element and ARIA role has its owners in `src/eslint-plugin/owners.json`, each owner with the reason it draws the element: `<button>` Button, IconButton and the controls that are a button by their pattern (triggers, menu items), `<a>` Link, `<input>` Input and the input family, `<textarea>`, `<select>`, `<dialog>`, `<table>`, `<progress>`, `<hr>`, `<kbd>`, and the roles `dialog`, `menu`, `listbox`, `tab`, `switch`, `checkbox`, `tooltip`, `progressbar`. A file outside its owners that writes one fails. | `azion-ui/no-unowned-element` in `lint:quality` | PR | have |
| COPY2 | The same for marker classes: `animate-spin` only in Spinner, `animate-pulse` only in Skeleton. | `azion-ui/no-unowned-element` (classes in `owners.json`) | PR | have |
| COPY3 | Blocks and examples have zero raw owned elements: they are what an agent copies. | `azion-ui/no-unowned-element` in `lint:quality` and `check:blocks` (page, variants and every local file a block imports), no baseline | PR | have |
| COPY4 | There is no exception list: a component that writes an owned element is one of its owners in `owners.json`, with its reason, or it renders the owner. | `owners.json`, reviewed like an API change | PR | have |
| COPY5 | The same rules ship in the consumer `strict` preset, so an app is told to use Button instead of a raw `<button>`. | `azion-ui/no-unowned-element` in the consumer `strict` preset | PR | have |
| COPY6 | Copy-pasted code is caught by CQ4. | `check:duplication` | PR | have |

### 3.5 Accessibility

| Id | Passes when | Tool | When | Today |
| --- | --- | --- | --- | --- |
| A11Y1 | axe finds no violation in any component test, example or block, in light, dark, with overlays open; `a11y-known.json` is empty. | `axe-core` in Vitest browser | PR | have |
| A11Y2 | Every colour pair meets WCAG 2.2 AA and its APCA target, or is in the owner's exceptions table. | `apca-contrast.test.mjs` | PR | have |
| A11Y3 | The full recommended set of the Vue accessibility lint is on at `error`. | `eslint-plugin-vuejs-accessibility` in `lint:quality`, no baseline | PR | have |
| A11Y4 | Every route of the built docs site loads with no console error, and axe in light and dark finds no violation: on the main pages and every eighth route on a pull request, on every route each night (`SMOKE_AXE_EVERY`). The demos are not covered yet. | `test:docs:smoke` (`apps/docs/scripts/test-smoke.mjs`, `axe-core` in Playwright), `site` job | PR | have (docs site) |
| A11Y5 | Forced colours, 400% reflow, right-to-left, reduced motion and the screen-reader snapshots pass. | existing suites in `src/test` | PR | have |
| A11Y6 | Every interactive element in every example is at least 40 by 40 px or has a 40 px hit area. | `touch-targets.test.ts`, the `tap-target` rules of the audit probe | PR | have |
| A11Y7 | The Lighthouse accessibility score is 100 on the docs home, one component page and one demo; a failing node counts only when no `a11y-accepted.json` entry (rule, theme, selector) covers it. | `check:lighthouse` (`apps/docs/scripts/check-lighthouse.mjs`, Lighthouse 12.8.2), `site` job | PR | have |
| A11Y8 | No sticky or fixed bar, toast or transfers panel hides the focused control of a block, on a phone at every pull request and on a desktop too at night (WCAG 2.4.11). | `focus-not-obscured.test.ts` | PR, night | have |
| A11Y9 | Every drag has a single-click way to do the same or is a listed gap, sign-in takes a password manager and a paste, and a page set keeps help in one place (WCAG 2.5.7, 3.2.6, 3.3.7, 3.3.8). | `wcag-22.test.mjs` | PR | have |

### 3.6 Performance

| Id | Passes when | Tool | When | Today |
| --- | --- | --- | --- | --- |
| PERF1 | Every export is at or under its gzip budget, and no budget rises without a `Budget-raise:` line. | `check-size.mjs`, `check-size-ratchet` | PR | have |
| PERF2 | The CSS of the fixture apps and the package size are within budget. | `check-css-size.mjs`, `package-size.test.mjs` | PR | have |
| PERF3 | Every runtime scenario in `perf-budgets.json` is within its time (for example chart 10k points, tree 5k nodes). | `performance*.test.ts` | PR | have |
| PERF4 | Importing a `-root` export pulls in no other component. | `check-size.mjs` module list | PR | tighten |
| PERF5 | On the built docs home and one component page (mobile profile) and one demo (desktop profile, the console), served compressed over HTTP/2 like production: the median of 3 runs has LCP at most 2.5 s, CLS at most 0.1, TBT at most 200 ms, with the mobile CPU slowdown calibrated to the runner (4x at a `benchmarkIndex` of 4200) and the desktop TBT and INP scaled back to that machine on a slower runner (BB-7). The DataTable component page and the dashboard-analytics block frame (desktop) and the Color foundation page (mobile, R2-B-2) hold the same budget, and one example frame (mobile) holds LCP at most 4.5 s (audit 5, A5-153, A5-155). The four docs pages also hold the interaction delay (INP) at most 200 ms: a Playwright pass with the same profile and slowdown opens the search, types and closes it, and reads the slowest interaction from the Event Timing API. | `check:lighthouse` (Lighthouse 12.8.2), `site` job | PR | have |
| PERF6 | Every block and example renders on the server and hydrates with no warning. | `ssr.test.mjs`, `hydration.test.ts` | PR | have |

### 3.7 Security and supply chain

| Id | Passes when | Tool | When | Today |
| --- | --- | --- | --- | --- |
| SEC1 | No known vulnerability in the dependency tree. | `pnpm audit`; osv-scanner over every lockfile (SEC10) | PR, night | have |
| SEC2 | No verified secret in the diff. | TruffleHog (pinned to a release) | PR | tighten |
| SEC3 | Static analysis finds no high or critical alert (Semgrep severity `ERROR`); every finding is listed in the report. | Semgrep (`p/default`, `p/javascript`, `p/typescript`, `p/github-actions`, `p/secrets`), container pinned by digest | PR, night | have |
| SEC4 | A pull request adds no dependency with a high or critical vulnerability or a license outside the allowlist. | `actions/dependency-review-action`, allowlist in `.github/dependency-review.yml` | PR | have |
| SEC5 | The runtime `dependencies` of each package equal the committed list; an addition needs a `Dependency-add:` line. | toolkit test | PR | new |
| SEC6 | Every action is pinned to a commit, every workflow sets least-privilege `permissions`, and the workflow linters pass. | `check:workflows` (root: `actionlint`, `zizmor`, pinned binaries), `changes` job | PR | have |
| SEC7 | The OSSF Scorecard result is at or above the committed threshold (mode `enforce`, threshold 8). | `ossf/scorecard-action` | PR, night | have |
| SEC8 | No `v-html`, no `eval`, no `new Function` in source. | `vue/no-v-html`, `no-eval`, `no-implied-eval`, `no-new-func` | PR | tighten |
| SEC9 | npm dependencies get security updates from a bot, with a 7-day cooldown. | Dependabot (npm ecosystem, security updates only) | night | have |
| SEC10 | No known vulnerability in any lockfile of the repository. | osv-scanner (pinned binary, checksum verified) | PR, night | have |
| SEC11 | No secret anywhere in the history of the branch. The sample values already in the history are listed by fingerprint in `.gitleaksignore`; the ones still in the tree by value in `.gitleaks.toml`. | Gitleaks (pinned binary, checksum verified) | PR, night | have |
| SEC12 | The security suite posts one report on the pull request and its findings reach the Security tab (code scanning) after each merge. | `security.yml` report job, `security-main.yml` SARIF upload | PR, night | have |

### 3.8 Compatibility

| Id | Passes when | Tool | When | Today |
| --- | --- | --- | --- | --- |
| COMP1 | The browser suite passes on Chromium. | Vitest + Playwright | PR | have |
| COMP2 | The browser suite passes on Firefox and WebKit, and on phone and tablet profiles with touch. | Vitest + Playwright (roadmap 1.8) | PR | have (`cross-browser.yml`) |
| COMP3 | The suite passes on real devices. | BrowserStack Automate (1.8, phase B) | night, release | new (1.8) |
| COMP4 | The consumer build passes with the lowest supported and the latest version of Vue, TypeScript and Tailwind. | `test:support-matrix` (`support-matrix.yml`) | night, release | tighten: the lowest and the newest version the `vue` and `typescript` peer ranges of `@aziontech/ui` admit run (Vue 3.5.29, TypeScript 6.0.2 today); Tailwind runs on the newest only. TypeScript 7 waits for `vue-tsc`, which does not start on it, and for `@vue/compiler-sfc`, which cannot read types with it |
| COMP5 | The CLI, the MCP server and server rendering pass on every supported Node version; `engines` declares them. | `test:support-matrix` on Node 22, 24 and 26 | night, release | tighten: the CLI (`init`, `doctor`) and server rendering run; the MCP server and `engines` do not yet |
| COMP6 | The supported browsers are a committed `browserslist`; changing it is a breaking entry (API3). | `browserslist`, API2 | PR | new |
| COMP7 | A create-vite, a create-nuxt and a create-vue app go through `init`, `add`, `doctor`, `check`, lint, the pre-commit hook, `build` and `check --url` with the packed packages. | `test:starter-e2e` (roadmap 116) | night | have (`starter-e2e.yml`) |

### 3.9 Docs and AI contract

| Id | Passes when | Tool | When | Today |
| --- | --- | --- | --- | --- |
| DOC1 | `catalog.json`, `llms.txt` and the generated declarations equal what the code produces. | `check:catalog`, `check:js-dts`, `check:exports` | PR | have |
| DOC2 | Every component is complete: spec, test, examples, size budget, visual baseline, exports. | `check:complete` | PR | have |
| DOC3 | The docs site and demos build, and every internal link resolves. | `build:docs`, `check:docs:links` | PR | have |
| DOC4 | Every external link in the built docs resolves; only npm, Reddit and Instagram, which block automated clients, may answer 403 or 429. | `check:external-links` (`lychee` 0.24.2, `apps/docs/lychee.toml`, `lychee-bot-blocked.toml`), `site` job | PR | have |
| DOC5 | Skills, rules and blocks cite only exports that exist; blocks have intents and pass the consumer lint. | `check:cited-names`, `check:blocks`, `check:examples-lint` | PR | have |
| DOC8 | Every kind of piece has its review reading list, and every visual skill has a reader. The pull request text names what was read (a warning until 2027-01-29, blocks from that day). | `check:reading-list`, `check:review-record` | PR | have |
| REL9 | A `feat`, a `fix` or a breaking change of a published package carries a release note, or says why it needs none. | `check:release-note` | PR | have |
| DOC6 | The MCP server answers its tests over stdio. | `@aziontech/ui-mcp` tests | PR | have |
| DOC9 | Every `.md` file is under the character limit of its kind: 24,000 for what an agent follows, 40,000 for a document, no exception recorded. Registers and generated pages are named with their reason. | `check:doc-size`, `toolkit` job | PR | have |
| DOC7 | A fresh agent picks a sample of 10 components and blocks through the MCP and passes `azion-ui doctor`. | `check-usage.mjs` (needs the API key) | night | tighten |

### 3.10 The CI itself

| Id | Passes when | Tool | When | Today |
| --- | --- | --- | --- | --- |
| CI1 | Every job of the pull-request workflow is in the Governance Gate's `needs` list. | toolkit test over the YAML | PR | new (R1) |
| CI2 | Every local gate runs in the workflow, and every workflow step is a local gate or a named CI-only check. | `run-gates.test.mjs` | PR | have |
| CI3 | Every check in this document maps to a step or a gate, and every step maps to a check here. | toolkit test over this file | PR | new |
| CI4 | No step has `continue-on-error`; no check is in warn mode. | toolkit test over the YAML | PR | new (R8) |
| CI5 | The pull-request run finishes in 15 minutes or less (median of the last 20 runs), reported nightly. | `gh run list` | night | new |
| CI6 | Every baseline file is at or below its size on the base branch. | existing ratchets | PR | have |
| CI7 | A nightly failure opens one issue and closes it when green again. | `nightly.yml`, job `issue` | night | have |

### 3.11 Taken from other design systems

Read on 2026-11-20 from the public workflows of shadcn/ui, shadcn-vue, Reka UI, Radix, MUI,
Primer, Carbon, Cloudscape, React Spectrum, Fluent UI, Ant Design, Vuetify, Element Plus, Chakra
and Polaris. What they run that we do not, and that fits a stable phase:

| Id | Passes when | Tool | When | Seen in |
| --- | --- | --- | --- | --- |
| EXT1 | The real apps that use Azion UI build against the pull request's tarballs: `apps/demos` and the Azion console. | downstream build job | night, release | Cloudscape (`dry-run`) |
| EXT2 | A fresh app installs the **published** version with today's dependency versions and builds. Catches a break caused by someone else's release. | `test-consume.mjs --from-registry`, scheduled | night | Ant Design (every 30 minutes) |
| EXT3 | `azion-ui init` works with npm, pnpm, yarn and bun, on a Vite app and a Nuxt app. | matrix over `test-consume.mjs` | night, release | shadcn/ui (`templates`) |
| EXT4 | Every pull request publishes an installable preview build, so the console team can try a change before it is released. | `pkg.pr.new` | PR | MUI, shadcn-vue, Reka, Ant Design |
| EXT5 | `npm publish --dry-run` passes on every pull request, not only at release time. | publish workflow in dry-run mode | PR | MUI |
| EXT6 | Every root component's test proves the extension contract with one shared helper: the app's `class` reaches the root and wins, `data-testid` can be replaced, extra attributes reach the root. | `expectRootContract()` + a check that every test calls it | PR | Primer (className coverage) |
| EXT7 | No runtime scenario is more than 20% slower than on `main`. Results are stored per commit, so a slow drift is caught before it reaches the fixed budget. | `benchmark-action/github-action-benchmark` | PR | Primer (stress tests) |
| EXT8 | Every workspace package uses the same version of a shared dependency, and the lockfile has no duplicate that could be merged. Peer ranges are the contract with apps and are not compared; a workspace link is `workspace:^` in a published package's dependencies (pnpm publishes it as `^x.y.z`) and `workspace:*` everywhere else. | `check:versions` (root: `syncpack list-mismatches` with `.syncpackrc.json`, `pnpm dedupe --check`), `security` job; have | PR | Fluent UI, Carbon |
| EXT9 | A newly locked dependency version is at least 7 days old. | pnpm `minimumReleaseAge` (already set; add the test that it stays set) | PR | Primer |
| EXT10 | No spelling mistake in code, docs or identifiers. | `typos` (`check:spelling`, root; `_typos.toml` gives each accepted word its reason; have) | PR | Reka UI |
| EXT11 | Pull requests merge through a merge queue: the full gate runs on the merged result, so `main` is never red. | GitHub merge queue (`merge_group` trigger) | PR | Cloudscape |
| EXT12 | A test that fails and then passes on retry is recorded; a test with 3 records in 14 days opens an issue. | Vitest JSON report + nightly script | night | Primer (flaky test evidence) |
| EXT13 | Size and performance changes are posted as one comment on the pull request (before, after, difference). | `check-size.mjs --report` | PR | Cloudscape, Fluent UI, Element Plus |

Already covered by a check of ours, so not copied: public API snapshot (Carbon), weekly API diff
against the published version (React Spectrum; ours runs on every pull request), "no major in
this line" (Polaris; API3), server rendering (Radix, Element Plus), package lint (Primer; REL3),
framework version matrix (Cloudscape, Fluent UI, Ant Design; COMP4), code scanning (MUI uses CodeQL; we use Semgrep, as the rest of Azion does) and Scorecard (MUI).

None of the fifteen has a check for look-alike families or hidden copies in its workflows. Section
3.4 has no reference to follow; it is ours.

### 3.12 Class strings that are easy to extend

| Id | Passes when | Tool | When | Today |
| --- | --- | --- | --- | --- |
| CQ11 | A class constant has one group per line: the utilities on a line share one prefix (`data-[variant=primary]:`, `data-[size=small]:`), in the order layout, states, variants, sizes. | authoring check (reads class strings) | PR | new |
| CQ12 | Every value of a variant or size union has its line in the class constant, and no line names a value that is not in the union. | authoring check + the exported type | PR | new |

## 4. Workflow layout

| File | Trigger | Holds |
| --- | --- | --- |
| `governance.yml` | pull request to `main` or `feat/webkit-ai-ready` | every **PR** check on Chromium; one required check, same name |
| `nightly.yml` | every night, by hand, and a push to `nightly` until 6.0 is in `main` | every **night** check, and one issue while it fails |
| `cross-browser.yml` | pull request that touches a package or an app; called by `nightly.yml` | COMP2: Firefox and WebKit on what changed, every engine at night |
| `publish-*.yml` | release | call `release-package.yml`: pack once, scan, sign and `npm publish`; the full gate on the tag is still to add (REL2) |
| `security.yml` | called by `governance.yml` (pull request) and `security-main.yml` | SEC3, SEC4, SEC10, SEC11, SEC12 and the SBOM: the Azion security suite |
| `security-main.yml` | push to `main`, every Monday, by hand | the suite on `main`, SARIF to the Security tab, one issue while it fails |
| `support-matrix.yml` | called by `nightly.yml`, by hand | COMP4, COMP5: one fresh app per cell, on the lowest and newest versions and with npm, pnpm, yarn and bun |
| `visual-baselines.yml` | called by `nightly.yml`; by hand to record images | the whole styled visual suite against the committed images |
| `starter-e2e.yml` | called by `nightly.yml`, by hand | COMP7: the starter apps on Vite, Nuxt and create-vue; the log and the apps as an artifact on failure |

### 4.1 A run that stalls

The `StallWatchdog` reporter (`packages/ui/src/test/stall-watchdog.ts`) ends any Vitest run after
five minutes with no test starting or finishing (`VITEST_STALL_MINUTES`) and names the file. Each
cross-browser shard runs once: a lost page or a stall fails the job.

### 4.2 The starter apps, end to end (`starter-e2e.yml`)

`pnpm --filter @aziontech/ui test:starter-e2e` proves the toolkit works the way an app uses it,
outside the monorepo. It builds the theme, the icons and the catalog, packs `@aziontech/ui`,
`@aziontech/theme` and `@aziontech/icons` with `pnpm pack`, and in a temporary folder runs three
apps from their own scaffolders, installing the tarballs and every other package from the npm
registry:

| Scenario | Scaffolder | What it adds |
| --- | --- | --- |
| `vite` | `create-vite@9.3.4 --template vue-ts` | `init` adds ESLint 10 and the Stylelint the running Node takes (18 on Node 24.15 or later); `vue-tsc -b` with the template's options |
| `nuxt` | `create-nuxt@4.1.1 --template minimal` | `init` edits `nuxt.config`; blocks land in `app/views`; the pages render on the server |
| `eslint9` | `create-vue@3.22.3 --typescript --router --eslint`, ESLint 9 | `init` keeps ESLint 9 and prints the merge snippet; `noUncheckedIndexedAccess` type-checks |

In each app it runs `init --yes`, the install, `add` for `view/view-table`,
`detail/detail-resource` and `create/create-drawer`, `diff`, then wires the routes the way the
`add` output says (a router in a Vite app, a page under `app/pages/` that imports the block in
Nuxt), `ConfigProvider` and `ToastPlugin`. Then, each step failing the run on a non-zero exit:

1. `doctor` (no `FAIL`) and `check`. In the `eslint9` app, `doctor` runs once before `add` too
   and must fail `blocks file`, since its routed starter pages came from no block.
2. `eslint .` and the pre-commit hook's Stylelint command, then a commit through the hook
   `init` installed, and a second commit with a raw hex colour that the hook must reject.
3. `npm run build`.
4. The render: `vite preview`, or the Nuxt server (`node .output/server/index.mjs`), whose HTML
   must hold `data-block="<id>"` and `<html lang="en">` for each route; then
   `check --url` over the three routes, which opens them in Chromium through the app's own
   Playwright.

```bash
pnpm --filter @aziontech/ui test:starter-e2e                 # all three
pnpm --filter @aziontech/ui test:starter-e2e --only nuxt     # one, or a comma list
pnpm --filter @aziontech/ui test:starter-e2e --skip-build --keep --workdir /tmp/e2e
```

`--skip-build` reuses the built theme, icons and catalog; `--keep` keeps the apps (a failed run
always keeps them) and `--workdir` puts them in a folder of your choice. It needs Node 24, git,
network access to the npm registry, and Chromium for Playwright (downloaded on the first run).
A run takes about ten minutes. The scaffolders are pinned in `SCAFFOLDERS` in the script: raise
a pin when its template changes, and fix what the new template breaks.

### 4.3 Required checks

The two required check names, "Governance Gate" and "OSSF Scorecard", do not change.

## 5. Build order

Each step is one pull request, and each new gate lands with its baseline so `main` stays green.

| Step | What | Depends on |
| --- | --- | --- |
| 1 | Fix what is wrong today: R1, R7, R8, R14 (CI1, CI2, CI4), push and nightly triggers, REL2. | nothing |
| 2 | Stable API: API2, API3, API5, API6, API8, API9, API10, API12, API13, the branch model and release-please per branch. | 6.0 merged to `main` for API3 to switch on |
| 3 | Families and hidden copies: FAM1 to FAM6, COPY1 to COPY5, with the first `families.json` and baselines (FAM7 is already in CI; its 28 pairs seed the families). | nothing |
| 4 | Code quality tools: CQ5, CQ6, CQ7; CQ3, CQ4, CQ8 arrive with roadmap 1.7. | 1.7 for three gates |
| 5 | Security: SEC3, SEC4, SEC5, SEC6, SEC7, SEC9, REL3, REL7. | nothing |
| 6 | Accessibility and performance on the built sites: A11Y3, A11Y4, A11Y6, A11Y7, PERF4, PERF5. | nothing |
| 7 | Compatibility and the last-release contract test: API11, COMP2 to COMP6, REL6, DOC4, DOC7. | 1.8 for COMP2, COMP3 |
| 8 | From other systems: EXT1 to EXT13. EXT5, EXT8, EXT9, EXT10 and EXT13 are small and go with step 1; EXT6 and CQ11, CQ12 go with step 4. | merge queue and `pkg.pr.new` need an admin |

## 6. What needs the owner

- **The branch model of section 2** (`main` is 6.x and never takes a breaking change; `next` for 7.0).
- **Repository settings** only an admin can change: turn on private vulnerability reporting and Dependabot alerts, add
  `next` and `6.x` to the branch ruleset, keep the two required check names.
- **Secrets** for the night run: `ANTHROPIC_API_KEY` (DOC7) and the BrowserStack pair (COMP3).

## 7. Matching the Azion security action

Azion's security action (Semgrep, osv-scanner, Gitleaks over the whole history and zizmor, on a
weekly schedule, one report on the pull request) lives in a private repository and runs on Azion's
own runners, so this public repository cannot call it. `security.yml` runs the same four tools on
GitHub-hosted runners instead, plus dependency review, the SBOM and the Scorecard gate. The Azion
Security Office has to confirm three things:

1. That running the same tools here, with their pinned versions and the Semgrep rule packs above,
   is how Azion UI complies, or which rule packs and severities it must use instead.
2. That the 40 Gitleaks findings already in the history are sample values and need no rotation.
   Two of them are worth a second look: an `apikey` in a blog article copied into the removed
   `apps/azion-ui-sample` app, and an `origin-key` in that app's `azion/azion.json`.
3. That `security@azion.com` is the address this repository should publish in `SECURITY.md`.
