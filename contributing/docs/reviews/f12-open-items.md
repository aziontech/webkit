> **Historical (2026-12-10).** Most rows are closed. What is open today is in [`ROADMAP.md`](../../../ROADMAP.md), and every decision in [`DECISIONS.md`](../DECISIONS.md).

# Phase 1-2: open items after every lane (2026-12-10)

One list of what is still open across the "Status after …" sections of
[`CONSOLE_REVIEW_FOLLOWUPS.md`](../CONSOLE_REVIEW_FOLLOWUPS.md), the phase 1-2 rows of
[`ROADMAP.md`](../../../ROADMAP.md) and the lanes that are finished but not merged yet. Lane
followups-sweep (FU) wrote it, decisions F12-FU-1 to F12-FU-4.

Read against the base `bac067921` plus these unmerged lane branches, as if they were merged:
`console-calls`, `schema-lint`, `blocks-net`, `blocks-sec`, `vue36-prep`, `block-states`,
`block-states-2`, `llms-trim`, `deps`, `nav-perf` (with `list-perf`, the same commits), and two
more found open while sweeping: `parts-v21` (lane PV, the V2.1 components) and `ssg29` (vite-ssg 29).
An item one of them closes is not listed as open; it is under "Closed by an unmerged lane" so the
integrator can check it after the merge.

The classes, by the owner rule "only this repository; the UI keeps the highest standard, never
degraded for API gaps":

- **(a)** this repository, phase 1-2 scope, small: built by lane FU on `fase12/followups-sweep`.
- **(b)** this repository, larger: a lane of its own.
- **(c)** blocked on the API, on a pushed branch, on CI or on an upstream release.
- **(d)** another project's roadmap (the console, the API).
- **(e)** needs the owner.

Sources: **FU** is the follow-ups file (section named), **RM** a ROADMAP row (number on the base),
and a lane name is that lane's decisions or status section.

## (a) Built here

| Item | Source | What changed |
| --- | --- | --- |
| The shell's Create has no handler | FU V1.2 "Small ones" | `shell/shell-console` Create (both the button and the compact icon) is a link to the create hub, `href="/create"`, as Agent links to `/assistant`; test `shell-console.test.ts` › AccountSwitch. F12-FU-1. |
| Shell regions marked required | FU P2, "Left" of the P1 and P2 lane | `shell/shell-console` guidelines B, C and I name the source of Create (the create hub), Agent (the app's assistant) and the status foot (the status page's summary, fetched by the app) and say a console with no source drops the region. F12-FU-1. |
| First-use command field size | FU V1.2 "Small ones" | `state/state-first-use` guidelines H match the part: the default `medium`, not `large`. F12-FU-2. |
| Two blocks claim Home's loading state | FU V1.1 | `dashboard/dashboard-home` says who owns which moment: the `state/state-page-skeleton` wire before the route resolves, the block's own `loading` after. F12-FU-2. |
| Drawer opened from a URL flag during a server render | FU V1.2 "Server rendering" | `edit/edit-variables` Do: open it in `onMounted`. F12-FU-2. |
| Two breadcrumbs on one page share a name | FU V1.2 "Breadcrumbs" | `skills/azion-ui-navigation`: the body's trail takes its own name (`Folder path`, as `view/view-file-browser` does). F12-FU-2. |
| `SettingsGroup` inserted straight into a `fieldset` | FU V1.2 "Fieldsets" | `skills/azion-ui-form` Grouping: one wrapper `div` inside the `fieldset`, as `create/create-drawer` does. F12-FU-2. |
| ROADMAP row 92 (the `llms-full.txt` cap of 2,400,000) | RM 92 | Closed: the cap is 2,840,000 on the base, and lane `llms-trim` cuts the file to 2,336,629 bytes. F12-FU-3. |

Checked and already settled on the base, so not changed: the error page centres its content
(guidelines, "Centred in the content region"); the header language switch is in
`skills/azion-ui-navigation` ("A language switch in a header is the compact `LanguageSelect`");
`edit/edit-function` names both Monaco worker paths; the Toast double store only happens without the
Vite plugin, which excludes the package from `optimizeDeps`; `create/create-drawer` D to G is the
form skill's Approach A (bands of `SettingsGroup` with `Field`s), not a contradiction; the list error
`Alert` replaces the table with no rows and sits above it with rows, in `skills/azion-ui-lists` and
`view/view-table` alike; the axe `region` and `empty-table-header` rows are F12-KF-3 (merged).

## (b) This repository, larger: a lane each

| Item | Source | Why it is not small |
| --- | --- | --- |
| A public collection controls row (`PropertyFilter`, Refresh, Download CSV, `CollectionPreferences`) | blocks-net F12-BN-6, P0 F12-P0-4 | Now repeated in four blocks, past the three-block threshold: a new component with its spec, tests and examples, then the blocks move onto it. |
| `labels` catalogs on every other block, then a lint of literal strings in recorded blocks | FU P2 "blocks hard-code English copy", lane PV left | Cross-block: about 80 blocks; PV did `auth/auth-sign-in`, its token card and `dashboard/dashboard-home`. |
| `view/view-query-editor` runs on Ctrl Enter from inside Monaco, and its create-database page puts the `SaveBar` at the bottom with `create/create-page`'s measure | FU V1.1, V2.2 | Needs `CodeEditor`'s `submit` (lane PV) and lands on files lanes block-states and console-calls rewrote: start after they merge. |
| `edit/edit-rule-builder` keeps its "Ctrl Enter from any field" promise inside a `CodeEditor` | FU V1.2 "Shortcuts and editors" | Same: wire `submit` from lane PV, with a test, after it merges. |
| One Monaco theme token fails contrast (axe `color-contrast`) | FU V2.1 | Find the token in the styled suite, change the theme map, prove it with APCA and WCAG in both themes. |
| The avatar initials of the account button and its name (axe `label-content-name-mismatch`) | FU V2.1 | Tried here: hiding the `Avatar` does not help, axe compares the visible text, so the initials must reach the name or stop being text. Needs a call first, see (e). |
| Reduced states with no block yet: first use with one method and no promos, a server-mode list that cannot filter by a column it names, Download CSV in server mode, a version page when the API cannot say which version serves, a create route with no form or no create endpoint | FU V1.2 "Reduced states", "Create route with no form" | A third block-states lane: one variant or `state/*` block each, with tests and `"visual": true`. |
| Timeline (16 ms a change) and DocTableOfContents (6 ms a change) re-render more than they should | nav-perf F12-NV-3 | Closed by lane list-perf (F12-LP-1): DocTableOfContents memoizes its entries and writes its hover highlight outside the render; Timeline needs no change (one record per event, 2 updates). |
| The product map as a reference file beside `skills/azion-ui-azion-resources` | lane PV left | Closed by lane SR (F12-SR-1, F12-SR-2, ROADMAP row 109): the docs site renders `skills/*/references/*.md`, and the product map is `skills/azion-ui-product-screens/references/console-screens.md`; `skills/azion-ui-azion-resources` is gone. |

## (c) Blocked on the API, a pushed branch, CI or upstream

| Item | Source | Waits on |
| --- | --- | --- |
| Visual baselines of every changed screen: lane NP's cells and eleven blocks, lane PV's StatTile and three blocks, lane console-calls' status columns and tabbed blocks, lane block-states-2's 28 marked states | NP, PV, console-calls, block-states-2 | Partly closed: `028b0a918` (2026-12-11, Playwright container) recorded the status dots, the category chips and the table blocks. Open: the console-calls tabbed blocks (`detail/detail-resource`, `detail/detail-version`, `edit/edit-resource`, last recorded 2026-12-01), the 39 marked states (ROADMAP row 107) and the audit round 8 changes, with `/baselines-regenerate` on the pushed branch. |
| `visual-baselines.yml` dispatch | RM 93 | The workflow on `main` after the 6.0 merge. |
| Site parity capture re-run | RM 84 | Closed 2026-12-10 by lane demos-parity (F12-DP-4): rerun on `19c7ef1b4`, the same rows as the lane head, no regression. The pixel pass stays for M2.8 (F12-SP-1). |
| Re-run the a11y harness over the console blocks and refresh the ARIA snapshots | console-shell status | Closed by lane a11y-rerun: four passes clean, shell snapshot added (F12-AR-1, F12-AR-3, F12-AR-4). |
| Turn `expectNoA11yViolations` back on in the list tests of `view/view-connectors` and `view/view-custom-pages` | blocks-net F12-BN-7 | Closed: already on via F12-BT-2; the list tests pass on the merged tree, checked by lane AR (F12-AR-5) |
| Re-record the demos' block copies | NP status | Closed 2026-12-10 by lane demos-parity (F12-DP-1 to F12-DP-3): every drifted copy re-synced, `azion-ui check` reports no block drift. |
| A `MultiSelect` test of its own for Ctrl Enter | lane PV left | Closed by lane a11y-rerun (F12-AR-2). |
| `llms-full.txt` back within 5 % of its cap | llms-trim F12-LT2-3 | Measure after every lane merges; cut the next sections before any raise. |
| ROADMAP row numbers: lanes schema-lint, blocks-net, blocks-sec, block-states, block-states-2, PV and llms-trim each name rows 96 to 99 on their own base | the lane ROADMAP diffs | The integrator renumbers once while merging. |
| Pin the API v6 contract, re-check every "Live on API v6" section, then a CI check that each endpoint a block names exists | RM 96, F12-P12-5, F12-BN-3, F12-BC-3 | The API team's contract; the four new blocks list their paths as "not pinned yet". |
| Adopt Vue 3.6 | toolchain rows, F12-V36-1 | Vue 3.6.0 final; the kit is ready. |
| Adopt TypeScript 7 | toolchain rows | A vue-tsc release that runs on it. |
| Oxlint as a first lint pass | F12 lint toolchain row 2 | Oxlint running JS plugins or Vue templates. |

## (d) Another project's roadmap

| Item | Source | Project |
| --- | --- | --- |
| The console adopts `AgentSetupCard` | RM 95 | Console |
| The console runs `init`, records every routed page, starts each screen from its block and passes `check --url` | RM 101 | Console |
| The console drops its workarounds the kit now covers: `optimizeDeps.exclude` (use the Vite plugin), the Monaco command (use `CodeEditor` `submit`), the JSON clone, the vue-i18n plural, its own breadcrumb name | FU V2.1, V2.2 | Console |
| The API v6 gaps: usage for Home, identity and permissions, database tables, function test runs and logs, WAF tuning, version diff, `id__in`, `search` and `ordering` coverage, OR filters, enum labels as data, CRLs with their entries and the workloads that use them (request 19), environments with an environment filter on deployments and domains (request 20) | RM 97, `API_V6_GAPS.md`, F12-BC-3 | API |
| The fields the blocks draw and the API lacks, and a label and severity per status code | RM 102 | API |

None of these changes a block: the guidelines keep every control and record the gap (F12-BC-3).

## (e) Needs the owner

| Item | Source | The call |
| --- | --- | --- |
| Confirm or revert the seven console calls | console-calls F12-CC-1 to 7 | Closed: confirmed as built (F12-OC-2, `f536198ab`); the memo has a Status line. |
| The `config-provider` and pt-BR raises of 0.1 KB each for `referenceLabels` | NP, R4-OD-3 | Closed: approved, the `Budget-raise:` lines stay (F12-OC-3). |
| The account button: its visible initials against its name `Account menu` | FU V2.1 | Closed: the name starts with the initials it draws, `JD, Jane Doe, Account menu` (F12-OC-4, `91259c81b`). |
| A label beside its control in `SchemaForm` | RM 99, F12-SL-1 | Closed: labels stay above their control; no side-label layout (F12-OC-5). |
| Oxfmt in place of Prettier | F12 lint toolchain row 3 | Closed: F12-OC-6 deferred it, then the owner switched the repo to Oxfmt 0.82.0 (F12-LT-7, `ce2af8490`, ROADMAP row 119). |
| Shoot every block state (about 250) instead of the 28 marked | F12-BS2-5 | Closed: only the marked states and the states a change touches (F12-OC-7). 39 states are marked today. |
| Promote the preview blocks to GA once a design sample exists: `view/view-revocation-lists`, `detail/detail-environment`, `view/view-connectors`, `view/view-custom-pages` | F12-BC-5, F12-BN-1 | Still open, the owner's call: at the launch stage, after a design review against a sample (F12-OC-1, ROADMAP row 118 and M2.11 item 0.7). |

## Closed by an unmerged lane

Check each after the merge; none is open if the lane lands as it is.

| Item | Lane |
| --- | --- |
| The six maintainer calls (tab heading, active tab, create label, empty list, validation timing, rail depth) and `TableCellStatus` as a `StatusIndicator` with `loading` | console-calls |
| `SchemaForm` rows; the seven blocks' lint findings, `blocks-baseline.json` empty | schema-lint |
| Connectors and Custom Pages; CRLs and an environment's page | blocks-net, blocks-sec |
| Read-only rule list and version settings, edit-function and FunctionInstance drawer load states, the query editor's tables not available, the V2.3 Nuxt type import, stale checksums and non-default state shots | block-states, block-states-2 |
| The V2.1 components (CodeEditor `submit`, Select Ctrl Enter, PropertyFilter, the double fetch, StatTile dash, LanguageSelect search, SettingsGroup copy link, PageHeader `headingLevel`), `prefer-table-cell-category`, skill folders | parts-v21 (PV) |
| `@vueuse/core` 15, TanStack Table 9, vue-router 5; vite-ssg 29 | deps, ssg29 |
| Vue 3.6 readiness, the stylelint floor, the types-tests heap | vue36-prep |
| `llms-full.txt` size | llms-trim |
| NavigationMenu and SidebarMenu current-page moves | nav-perf |
