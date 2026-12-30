# CI — the testing structure

Status: **approved by the owner on 2026-12-24** (decision TST-1). This first part is the structure;
the review and proposal of 2026-11-20 follows it, with the reference for single checks in
[`CI_CHECKS.md`](./CI_CHECKS.md), and where they differ this part wins.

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

# The rest of the proposal of 2026-11-20

The owner adopted it on 2026-11-21 and 2026-11-22 (decisions CQ-E10 and CQ-E12). Sections 1 and 3, the
review and every check with its id and state, are in [`CI_CHECKS.md`](./CI_CHECKS.md): open it when you
add, change or look up one check.

## 2. The release model the CI enforces

| Branch | Holds | Allowed changes | Publishes |
| --- | --- | --- | --- |
| `main` | the current major (6.x) | fixes (`fix`, patch) and additions (`feat`, minor). Never breaking. | `6.y.z` as `latest` |
| `next` | the next major (7.0) | everything, breaking included, each with its deprecation and codemod | `7.0.0-next.n` as `next` |
| `6.x` | created when 7.0 ships | fixes only | `6.y.z` as `v6` |

`next` is opened only when the first breaking change is needed. release-please runs per branch
(it supports a config per target branch); `main` never produces a major on its own.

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

1. That running the same tools here, with their pinned versions and the Semgrep rule packs of SEC3 ([`CI_CHECKS.md`](./CI_CHECKS.md)),
   is how Azion UI complies, or which rule packs and severities it must use instead.
2. That the 40 Gitleaks findings already in the history are sample values and need no rotation.
   Two of them are worth a second look: an `apikey` in a blog article copied into the removed
   `apps/azion-ui-sample` app, and an `origin-key` in that app's `azion/azion.json`.
3. That `security@azion.com` is the address this repository should publish in `SECURITY.md`.
