# Roadmap — Azion UI on par with Cloudscape and shadcn, built and maintained by AI

Benchmarks: [Cloudscape](https://cloudscape.design) (AWS) for coverage — components, patterns with
guidelines, runnable demos — and [shadcn/ui](https://ui.shadcn.com) (Vercel) for distribution —
real source files in a registry, a CLI that copies screens, examples as files. Azion UI already leads
both on AI tooling (catalog, MCP, skills, rules, lint, `doctor`); the gaps are content and structure.

**How to read this file.** Work to do is in the tables whose first column is `#`, and in the lines marked
Open, Left or Owner; every other table and paragraph is the record of a finished run and may name files that
have moved since. A closed row is deleted ("How to keep it current"). The order to launch is in
"Plan to launch"; the launch steps themselves are in
[`contributing/docs/RELEASE_RUNBOOK.md`](./contributing/docs/RELEASE_RUNBOOK.md), which wins where
this file differs. What the owner decided is in
[`contributing/docs/DECISIONS.md`](./contributing/docs/DECISIONS.md).

The work is split in two milestones, each numbered in order. **Milestone 1**
makes Azion UI itself complete (one source of truth, v6 hygiene, languages, devices, performance,
guidelines, collections) and ends with one full test pass. **Milestone 2**
adds the distribution and the rest (CLI, docs, demos, evaluation, site migration, and completing
the component catalog with the patterns and components from the design sample) and ends by merging into `main`. Items that wait for the owner say so.

## Plan to launch (owner, 2026-11-19)

This plan sets the order from here to the 6.0 launch. It replaces the order in M2.11–M2.13: the
open leftovers close and the whole pages (M2.12) run **before** the launch, so they can check every
component, block and doc first.

**1. Stabilize the 6.0 branch (before launch)**

| # | Item | Status (2026-11-19) |
| --- | --- | --- |
| 1.6 | The docs site uses Azion UI exactly as an app does: its own doc components and a consumer setup. Detail below (owner, 2026-11-20). Runs before 1.5, so the visual review sees the result | **2026-12-16 (owner, OD-1216):** the rest of 1.6, the `doctor` docs-site opt-out included, is later and only if asked; another worktree tries a different way to document (OD-1216-14). Later: starts only after the owner writes its definition (OD-1129-17) Moved to step 3 (owner, 2026-12-04, OD-1204-1). Run R4 (lane ai-small) proposed a definition (`packages/ui/docs/reviews/docs-as-consumer-proposal.md` (in git at 855e584364), R4-AS-6), accepted 2026-12-07 (R4-OD-4): phases 0 to 3 next, phase 4 its own lane. Run F13, lane docs-consumer (2026-12-13): phases 0 and 2 done (F13-CA-15 to F13-CA-17): the docs site reads Azion UI and the theme through their exports and installed package, held by `apps/docs/test/consumer-boundary.test.ts`. Phase 1 partial (F13-CA-18): the strict lint preset runs on `src`, `plugins` and `vite.config.ts`, with 34 findings in 23 files parked until a visual check. Phase 3 partial (F13-CA-19): the `doctor` FAILs and the `init --dry-run` writes are listed deviations in `apps/docs/README.md`. Open: a docs build and visual check of these changes, the visual pass over the parked files, the `docs-site.md` rule file (its own PR), the owner's call on a `doctor` docs-site opt-out, phases 4 and 5. |
| 1.8 | Every component and block tested on every browser engine and on real devices, automated in CI: first on our own server with Playwright (Chromium, real Edge, Firefox, the Safari engine, phone and tablet sizes with touch), then in the real mobile browsers on emulators (done 2026-12-21, DEV-1). Detail below (owner, 2026-11-20). Phase A runs before 1.4 and 1.5, so the final audit and the visual review see its fixes | **2026-12-16 (owner, OD-1216):** the local cross-browser command that mirrors CI is done (`pnpm test:engines`, OD-1216-7); the git hook integration is later. Making the jobs required checks is an owner step in [`RELEASE_RUNBOOK.md`](./contributing/docs/RELEASE_RUNBOOK.md) step 1. Phase A done (2026-12-02): emulators only, fully internal on GitHub Actions (OD-1201). Component suite on Firefox and WebKit (8 shards each) and the page suite on 8 desktop, phone and tablet profiles; a run that stalls fails in 5 minutes with the file named (R1-HXBF-1..2). Playwright 1.65.2, one pinned version checked everywhere (R1-IPW-1..3); its Safari engine no longer loses pages, so shards run once. Phase B dropped: emulators cover every device (owner, 2026-12-04, OD-1204-2). Left: a repo admin makes the jobs required (`contributing/docs/LAUNCH_OPS.md` § 1.4) |
| 1.9 | The marketing site's hard-coded text gets ready for translation: 249 interface strings written straight into components, 236 of them in the console mock-ups (`ConsoleMockup` widgets and parts) of the site, move into the message catalogs (en, pt-BR, es), so the site can be shown in every language Azion UI ships. Until then these strings are the one list of known violations left (`authoring-baseline.json`, `i18n:hardcoded-ui-string`); every other quality list is empty (owner, 2026-11-21) | **2026-12-16 (owner, OD-1216):** the pt-BR and es catalogs were finished with AI only, no human reviewer; the Crowdin sync is dropped (OD-1216-8). Done for the strings the check finds (run R4, 2026-12-05, R4-I18N-1..7): 246 literals and 1 default in 62 `ConsoleMockup` files read the `consoleMockupShell` and `consoleMockup` catalogs (ICU JSON in `packages/ui/messages/`, 150 messages; en complete, pt-BR and es machine drafts to review); `authoring-baseline.json` is `[]`; `crowdin.yml` and `sync:messages` added, not connected. Console text the check did not see: done 2026-12-13 (run F13, lane mockup-i18n, F13-CA-23): element text, script constants and `lib/*-data.ts` read the catalogs, and the check covers them. Left: the check misses a lone lowercase word and strings joined with `·` (moved by hand, not guarded). |

**Run R1 (owner, 2026-11-27).** "Do all of 1 and 2 except 1.6, 1.16, 1.9 and 1.8." Those four
stay for later. The run works in lanes from `run/r1-integrate`:
1.7 code quality (measure and gates first, then the refactor by category), 1.11 missing or failed
data, 1.12 audit checks in CI, 1.13 UI SDK behaviour comparison, 1.14 WAI-ARIA pattern checks,
1.15 page tools for agents, 1.18 the keyboard-shortcuts switch, 1.10 and 1.19 checked against the
ChatGPT measurement and the drawer composer, and the step 2 leftovers that need no owner; then
1.4 (final audit) and 1.5 (visual review, with 2.13's linked cells). Rows that wait on the owner,
design or an outside party (2.5–2.10, the owner parts of 2.19 and 2.21) stay open. 1.3 is decided
(CH-1): Markdown and JSON stay for content components, where a page is written as text or data;
an interactive control (a dialog, a select, a table) has no meaning outside the app, so it stays Vue.

**Run R4, integration (2026-12-07): where the 6.0 branch stands.** Everything up to step 3 is on the 6.0 branch (#1170). The full CI ran locally in the CI's own Playwright image, with memory caps (the Safari-engine component suite in 16 shards, `--maxWorkers=3`, each container at 10 GB): Chromium, Firefox and WebKit component suites and their load-sensitive files, docs and demos builds, docs tests, `check:dist`, the visual suite (8,582 tests) and the engine profiles (13,376 page checks; the 16 hydration failures were fixed by R4-INT-7). `main` is merged up to #1219 (R4-INT-6), so #1170 is mergeable again and GitHub runs its CI; its first run found two regressions from the product-visual rebuild (ASSET-10), both fixed in R4-INT-9 (a bare scene scrolled the page sideways in the Safari and Edge engines, and a layout test measured the vertical scene mid-entrance), and the docs build crossed its 3 GB heap guard on some runners, which the Vite 8.4.1 bump addresses (R4-INT-10, row 2.25). Waiting on the owner:

- **Launch settings (repo admin):** private vulnerability reporting, Dependabot, SARIF code scanning, the required checks (the pull request stage of TST-1; the other browsers run at night), the `npm` environment and the `v*` tag ruleset ("Pending before the merge to `main`" in M2.13).
- **Secrets and rights:** `AZION_PERSONAL_TOKEN` for `deploy-docs.yml`; who owns the `@aziontech` npm scope and may create `@aziontech/ui-mcp`; the Security Office confirmations (`CI.md` § 7, CMP-1 to CMP-5).
- **Merge and publish:** two code-owner approvals and the squash merge of #1170 as `feat(ui)!: Azion UI 6.0`, then the release-please PR and the first publish (never without the owner, it cannot be undone).
- **Decided on 2026-12-07 (R4-OD-1 to R4-OD-5, owner's delegation):** the R4 size raises are approved; a page started from a block keeps its `SettingsRow` rows and the usage check accepts them; each new block raises the package budget by up to 120 KB with a `Budget-raise:` line and no owner approval; 1.6 is defined (option B and all nine recommendations of the proposal); UI-18 `meter` is approved. Meter (`@aziontech/ui/meter`: spec, tests, examples, locales, a 2.7 KB budget) joined the 6.0 branch on 2026-12-09 (owner); the /new review area was dropped. Meter still needs its visual baselines, the track part shared with `progress` (`check:look-alikes`), and the move of `goals-card` and `contributors-table` to it.
- **Decided on 2026-12-16 (OD-1216-1 to OD-1216-17, owner):** no samples, every assembled page is a demo in `apps/demos` (3.S dropped); always the newest versions and platform features, asking when a cost crosses 5%; dependency batch 2 on the latest releases, TypeScript on the latest 6.x until vue-tsc runs on 7; `tailwind-merge` 3.7.3, `esbuild` 0.28 and `axe-core` 4.14.1 adopted; Popover API and anchor positioning for small overlays, Dialog and Drawer on today's stack; the platform features of the web platform review; a local cross-browser command; translations finished by AI, Crowdin dropped; Meter without the shared track; `steps-list` over `step-grid`; `MediaSplit` `mediaPadded`; four approved defaults; the console navigation kit (CNK-1 to CNK-14) and SB-CS-2, SB-CS-3 approved. Every owner-only step moved to [`RELEASE_RUNBOOK.md`](./contributing/docs/RELEASE_RUNBOOK.md). The agents never merge to `main`, publish to npm or merge the `azion-ai-toolkit` pull request.
- **Only Azion can answer:** SSO details for 2.23 (identity provider, the claims the console reads, the sign-out URL). The pt-BR and es catalogs were finished by AI with no reviewer and no Crowdin (OD-1216-8).

**Run R4, lane ai-small (2026-12-05).** PromptInput `disabledReason` for the whole composer (R4-AS-1), contributor model C4, C5 and C8 (R4-AS-3 to R4-AS-5), the 1.16 map with one proposal (UI-18 `meter`, approved in R4-OD-5), and a proposed 1.6 definition (R4-AS-6, accepted in R4-OD-4); `contributing/docs/DECISIONS.md`. Left: the `prompt-input/disabled` visual baseline changes (the reason line) and comes from the `Visual baselines` workflow; `spec-coverage-baseline.json` (712 rows) shrinks as tests are written.

**Run R3, lane SHP (2026-12-04, owner: "auditoria 7 ok").** The round-7 finding A7-R2-25 is closed: the theme has a `--shape-cell` radius (2px) for tiny grid cells, and ContributionGraph's day and legend cells use it instead of the primitive `rounded-xs` (R3-SHP-1; no visual change).

**Run R1 leftovers (2026-11-28).** What each lane of run R1 left, by lane; the round-7 audit (1.4, 1.5) checks them again. Owner items are marked owner.

#### L2 (1.12) — merged 3e9b4d475

- Arm audit-probe: done in 952f29d46 (2026-11-28, `"armed": true`); re-record with `--write-baseline` after the next full visual run (lead).
- Watch visual shard time (+~1,450 page loads, 30-min timeout).
- First full audit sweep (2026-12-25): the night opened every example, block state, docs page and demo page for the first time and recorded what it found in `apps/visual/audit-probe-baseline.json`; no page checked before got worse. To fix at the component, then shrink the baseline: click areas under 24px with a mouse (`Checkbox` and `Radio` rows with a bare label, the `NumberInput` steppers, the `FlowDiagram` node link), touch areas of 33 to 38px where two icon buttons or a `Hint` sit side by side, values that reorder in right-to-left in the pages' own markup, and labels cut in breadcrumbs, accordion headers and the `Sources` list.
- 105 proposed checks in packages/ui/docs/reviews/audit-in-ci.md: the cheap static ones are built (run R1 N5 and G1; run R2 `example-data:required-suffix`, R2-E1-2, 369c00886); the rest is not a static scan (probe rows need the running page, budgets a measured build) or the owner's (repository settings, host headers), listed there with the reason.
- Changed-only probing: done in run R4 (R4-BB-5): on a pull request the visual shards run the probe-type checks (audit probe, keyboard, doubled lines, region gaps, text on line, toolbar heights and outlines, texture backdrop) only on the example groups and blocks the change reaches (`apps/visual/scripts/changed-scope.mjs`, `VISUAL_PROBE_SCOPE`); screenshots, the docs pages and the demos still run in full, and the nightly `audit-sweep.yml` still sweeps everything. Not built: AI review on PRs (owner budget/scope).
- 30 `href="#"` links: done (cleared 2026-11-28; the 74 left in link props and link data fixed and gated in run R2, R2-E1-1, 4ad4b7072).

#### L5 (1.15) — merged

- One paid usage-check run: done locally with the `claude` CLI on 2026-12-05 (owner's authorization, R4-UC-1 to R4-UC-5): agents write page-check.txt and pass it in all eleven sessions that finished. Per task: maintenance-window, verify-sign-in, `ai-chat-drawer`, `card-carousel-section`, resource-tags, cache-settings and deployments-list pass; token-expiry and contact-details failed only `imports field` (block field rows were `SettingsRow`); the blocks now put each validated control in a `Field` inside its row (F12-KF-4, 2026-12-10), the two tasks not rerun then. The first run's turn-limit failures were a toast that never rendered in an installed app (fixed in the Vite plugin) and denied lint calls. Rerun on 2026-12-12 (F12-OD-5): token-expiry, contact-details and file-size pass every check, US$3.59 in all (`packages/ui/docs/reviews/audit-round-8.md` (in git at 855e584364) § Owner list).
- Hand-written types for `@aziontech/ui/page-check`: done in run R2 (R2-E1-4, 015400b06).
- Strict mode for ambiguous names in page steps: done in run R2 (`--strict`, `strict: true`; R2-E1-3, f9a9c1f4a).
- Header "Agent" button navigates: now a link to `/assistant` in `shell/shell-console` and the demos (R2-E1-5, 952a9a73f); the workload page's Agent, which opens the drawer, keeps `aria-expanded`.

#### L3 (1.14) — merged

- Waived on purpose (KNOWN_FAILURES.md): PageTabs no tabpanel, PropertyFilter list stays open after Enter (both by design, kept). TransferList type-to-find done in run R2 (R2-A-10, 33ff9b9c4): waiver removed.
- examples/context-menu/with-sub-menu.vue trigger area: focusable since 3f934aedc; its sub-menu now runs the menu pattern check (run R2, R2-A-4, dfd9f5c82).
- Patterns not covered yet: carousel, menubar, treegrid (Trace), popover/hover card, media tabs, pagination. Done in run R2 (R2-E2-5, 0d5ffb85e): six shared checks wired into Carousel, Trace, Popover, HoverCard, Pagination and MediaTabs (tabs check); menubar has only its fixture, since no component is a menubar. Not run yet (end-of-run suites).

#### L1 (1.7 phases 1-2) — merged 6a99eff7d

- 538 findings held in scripts/code-quality-baseline.json; wave 2 lanes empty it.
- Done in run R4 (lane theme, R4-TH-2): the repeated focus ring and popup motion strings are theme utilities (`focus-ring`, `focus-ring-offset`, `focus-ring-inset`, `popup-enter`, `popup-leave`), 112 ring strings in 104 files and 13 popup transitions moved with no CSS change. Open, owner (R4-TH-3): 34 rings without `outline-none` keep the long form, since moving them hides the browser outline. Closed since: F12-OD-4 moved them.
- disabledReason helper reverted (size); controls lane builds it with its budget lines.

#### L6 (1.18) — merged

- Menu items in a DropdownMenuGroup register their command only while open (pre-existing): their commands never work page-wide. Done in run R2 (R2-E2-1, 53c114f29): a closed group keeps its options mounted.
- edit-function Monaco: ⌘Enter stays taken while shortcuts are off (no newline); needs Monaco conditional keybinding. Done in run R2 (R2-E2-2, 350679a9f): a context key follows the switch.
- Some spec Performance sections quote stale budgets (ConfigProvider 13.25 KB). Done in run R2 (R2-E2-3, 3ed936e82): 104 specs synced with `.size-limit.json`.
- apps/docs and apps/demos not scanned for shortcuts. Done in run R2 (R2-E2-4): scanned, nothing ignores the switch.
- New baseline: config-provider/keyboard-shortcuts (lead regenerates).

#### L9 (step 2) — merged 3937c3cee (see L9 finish)

- 2.14 obsolete (#1203, #1200 merged; #1170 open, mergeable).
- 2.4 paid usage checks: done 2026-12-12 (F12-OD-5); token-expiry, contact-details and file-size pass, US$3.59.
- A6-278 not measured; A6-279 cause found (docs frame remounts example), patch pending evaluation. Run R2 lane D: the frame patch landed (32275cbce); the docs mount queue gives an example, its code and a grid preview separate slots (R2-D-4); the measurement waits for the final run.

#### L8 (1.10, 1.19) — merged; 1.19 done (icon-only picker when composer < 32rem)

- 1.10 closed 2026-12-01 (OD-1201); the 17 calls it left are decided in the CH, CB and OD-1201 rows of `DECISIONS.md`.
- Unmeasured on ChatGPT: prompt editing, feedback menus (need owner login), phone with keyboard open (real phones, 1.8).
- Baselines to regenerate: ai/ai-chat, ai/ai-chat-drawer all states, streaming-response default + with-citations, prompt-input narrow, demos assistant.

#### L4 (1.13) — merged 1eaed588c

- Check pagination/data-table baselines (aria-disabled on Previous/Next).
- 16 budgets raised for L4+L6 together (size-budgets-v6.md).

#### L7 (1.11) — merged 57d041c61

- Owner: dashboard regions show "Not available." under the page alert: gray placeholders need owner call on A5-F12-2 (one red alert per dashboard). StatTile failure tag kept neutral (R1-L7-4).
- Data-component list for the spec check stays hand-kept on purpose (R2-E3-8: the only code signal, `error` + `retry`, needs an exception list as long as the list).
- Already a gate (R2-E3-8): `test:toolkit` runs `test/standards/load-states.test.mjs` in the required `toolkit` job of governance.yml.

#### W2 site — merged 480504c0c

- Look-alike pairs not shared: feature-scroll/tabs/widgets, capability-grid/customer-use-cases, marquee sections: past the shared SectionBand, CardGrid and Marquee their markup differs, so sharing changes markup and needs a visual-checked pass (R2-E3-7).
- article-index-section and hero-section at the 20-prop limit, not over it: left as is (R2-E3-7).
- Check ClientStoryColumnsSection default layout baseline (ul/li).

#### W2 content-docs — merged

- Accepted: TutorialPanel.Provider (no element), DocItem keeps data-slot="item", DocMarkdownProps not exportable.
- Breaking (6.0 clean break, in MIGRATION_V6): AudioPlayer/VideoPlayer/ImageGallery need `retryable` to show Try again.
- Screenshots to check: item lists (ul/li), edit-function args, doc-accordion(-group), doc-frame, doc-prompt, media players.

#### L9 finish — merged 3937c3cee

- 2.1: already done (R2-E3-9): LazyNodes no longer re-patches shown options on the next chunk (49af022b7); select-1k-move runs again with the DataTable and FlowDiagram scenarios and fixes (ce222841f).
- ROADMAP 2.1 already names azion-ui/require-stable-slot-forwarding (152858d3f; R2-E3-9).
- SitePage at exactly its 10.6 KB budget. Run R4 (R4-BB-3): 10.63 KB of 10.75 KB; its entry chunk is the section loaders, the specced 6.0 prop translation, Texture and RegistrationFrame, nothing dead to trim, no raise.
- A6-278 can be profiled now (A6-279 frame patch landed). Run R2 lane D split the docs mounts (R2-D-4); the final run's scroll probe profiles it. Run R4 (R4-BB-4): measured with the new `apps/visual/scripts/scroll-probe.mjs` on the d3dd45282 build: still over 100 ms (47–55 frames over 100 ms at 4x CPU throttling, 9–19 unthrottled, worst 342–419 ms unthrottled, on a host at load 28–51, so the absolute numbers are high). Every slow frame is one example's own synchronous mount in its mount-queue slot (`virtual-rows`, 10,000 rows, is the worst; then `selected-row`, `infinite-loading`, `column-width-floors`, `with-checkboxes`, `live-tail`); the docs scheduling has nothing left to split. Left: re-run the probe on a quiet integration host, then the DataTable mount cost itself (a spec-first DataTable change).
- Integration fix: menu command keys now win over menu typeahead (L9 registry + L4 typeahead broke ConversationHistory pin).

#### W2 controls — merged 788d6ec1c

- toast.vue (197) and tooltip-content.vue (199) within the 200-line script limit, nothing to trim (R2-E3-9); Toast no size headroom. Run R4 (R4-BB-3): `presets/transitions.ts` keeps only the exit duration it uses, toast 13.22 → 13.08 KB and toast-root 12.93 → 12.77 KB under unchanged budgets; `llms-full.txt` 2,815,915 → 2,751,308 bytes and `llms-full-site.txt` 780,708 → 740,312 under unchanged caps.
- IconButton reason in title, not Tooltip (R1-W2C-1, CODE_QUALITY 3.9 updated). Toast keeps own live regions (CQ-09).
- Baselines: new disabled-reason examples (IconButton, SplitButton, HighlightButton); every Chip example (now native button).

#### W2 ai-chart-code — merged 4e50cc13f

- conversation-history.vue at 199 script lines (within the limit, R2-E3-9) and 5 models.

#### W2 navigation-layout — merged

- SaveBar `shortcut` prop replaces listener check: breaking, kept inside 6.0 clean break (MIGRATION_V6). Commit marked feat(ui)! — fine on the 6.0 branch.
- ConsoleLayout exports useConsoleLayout as its context; ConsoleLayoutBreadcrumb renders no element (accepted).
- Baselines: docs Keyboard page switch, demos account menu item.

#### W2 pickers — merged (f25b43555)

- API diff wants `!` in the PR title for MultiSelect moved props — the 6.0 PR (#1170) is titled feat(ui)! anyway.
- 15 new examples need baselines (incl. ListState).
- catalog.json over the 1.4 MB toolkit limit already at base (2.2 split was L9's; check after merge).

#### W2 table — merged (2026-11-28)

- forced-colors Chip focus outline test fails on the lane base too (pre-existing; check after merge).
- Integration fix: TableCellTags' shared ResizeObserver restored to the module script block (the lane had moved it into setup: 20 observers instead of 1).
- Baselines: every Table/DataTable example, block and demo (native markup; check caption alignment and header weight), FlowDiagram, console rule-phases scene, both listing sections, new table/empty and table/error.

#### W2 blocks — merged 4ff083761

- The rule count is now 28 (`contributing/rules/blocks.md`, fixed in the roadmap; the docs-only commit 14b2565d0 could be its own PR).
- Baselines to glance: state-page-skeleton VersionDetail, account-payment-method-card.

**1.7 in detail — code quality before `main` (owner, 2026-11-20). Done; this is the text it was run from.** A comparison of Button, Select
and Table with shadcn and Cloudscape found Azion UI the lightest of the three and ahead of shadcn on
states and accessibility, but with code that is hard to maintain: 42 component files over 400
lines (`data-table.vue` has 2,175, with 31 props and 11 models), templates written twice, style
strings on one 4,400-character line, seven components that read their slot's vnodes, and block
variants that are 1,800-line near-copies of their block. The spec is general: it sets the
standards and the run measures every component and block against them. The run decides every
point itself, comparing shadcn and Cloudscape by the rules in the spec's section 2, and records
each decision in `DECISIONS.md` (`CQ-<n>`); only a push needs the owner. In short:

1. **Limits, gated:** 400 lines per component file, 200 per script, 60 per function, 200
   characters per line; a file over the limit is split by feature into composables and parts.
2. **Nothing written twice:** one root per component, grouped class lines, shared composables,
   a clone detector in CI.
3. **Extension points on every component:** `data-slot` on every part, exported props types and,
   new, an exported context composable so an app can write its own parts.
4. **One contract for lists:** an `options` data prop instead of reading slots, and the same
   loading, error, load-more, empty and no-match states on every list component.
5. **Accessibility gaps against Cloudscape:** one announcer for screen readers, `disabledReason`
   on action controls, native `table` elements.
6. **Blocks:** a block is a folder (page, parts, logic, sample data) and a variant is a state of
   it, never a copy.

Six phases: measure, foundations and gates, internal refactor (no API change, tests unchanged,
no pixel change), API work through the spec flow, blocks, verify. Done means every new baseline
is empty and the full gates, browser suite and visual suite are green.
**Progress: the proposed CI from an empty list (owner, 2026-11-21).** The CI proposed in
[`contributing/docs/CI.md`](./contributing/docs/CI.md) was run on all existing code with every list of known
violations emptied (branch `refactor/clear-quality-baselines`). Each step was fixed, then its
check joined the CI with no baseline. All eight steps are done.

Every row of this table is closed and deleted; `git log -p -- ROADMAP.md` has them.

**Progress: page sections on one frame (2026-11-23, decision LA-2).** The page sections no longer
each draw their own outer frame (band, module, header row, registration frame). 35 of the 46
sections draw it through the private `SectionBand` part; the hatched closing strip is
`SectionHatch`, the header buttons are `SectionActions` and the floating code window of the two
feature bands is `SectionCodeWindow`. `FeatureTabsSectionShell`, the second
copy of the frame, is gone. No public API changed, and a pixel-exact before/after comparison of
all 238 examples of the sections and pages (light, dark, 390 px, right-to-left: 952 captures,
pixels and accessibility tree) found no difference. The 11 left out are a different kind of band
(the reasons are in LA-2). Linked cells keep their current hover until the visual review (1.5).

**1.8 in detail — every browser engine and real devices, in CI (owner, 2026-11-20).** Today CI
runs the component suite and the visual suite on Chromium only. Firefox and the Safari engine run
only by hand (`test:browser-firefox`, `test:browser-webkit`, last full run in M1.11), real Edge and
phone profiles with touch do not run at all, and no real device has ever run in CI. A trial on
2026-11-20 (six pages on six BrowserStack devices) found a defect only Apple devices show: Safari
writes a date as "Nov 10, 2026 at 12:00 PM" where the server writes "Nov 10, 2026, 12:00 PM", so
`Timestamp` logged a hydration warning (fixed, `8b909cd5c`). The work has two phases, in this
order.

_Phase A — on our server and in CI, with Playwright, no external service._

1. **Engines.** Chromium, real Microsoft Edge (Playwright's `msedge` channel), Firefox and WebKit
   (the Safari engine), all in the Playwright container image the baselines already use.
2. **Phone and tablet profiles with touch.** A phone on Chromium (Pixel 7, 412 px), a phone
   on WebKit, the Safari engine (iPhone 15, 393 px), a tablet on each (Galaxy Tab S8, iPad), with `hasTouch`, the mobile
   user agent and the device pixel ratio. Desktop stays at 1280 px.
3. **Component suite on every engine.** The existing Vitest browser suite runs on Chromium, Edge,
   Firefox and WebKit. Runtime budgets keep asserting on Chromium only.
4. **A cross-engine page suite in `apps/visual`.** It opens every example of every component and
   every state of every block, on every engine and profile above, and fails on: a page that does
   not load or renders nothing, a script error, a hydration warning, sideways scrolling, and the
   geometry checks we already have (doubled lines, region gaps, texture backdrop, band edges). It
   also drives the touch paths: open and close every overlay by tap (select, combobox, dropdown,
   dialog, drawer, popover, date picker), type in a field, swipe a carousel. Screenshots and
   baselines stay on Chromium only, so the baseline count does not triple.
5. **CI.** New jobs in `governance.yml`, sharded, on every PR that touches `packages/ui`,
   `packages/theme` or `apps/`: the component suite on Firefox and WebKit, and the page suite on all
   four engines and the touch profiles. They are required checks, like the Chromium ones today.
6. **Done** means every job is green on the branch, and every finding is fixed or listed with its
   reason in `contributing/docs/KNOWN_FAILURES.md`.

_Phase B — the real mobile browsers, on emulators and simulators only._

The paid service (BrowserStack) was dropped: emulators only (OD-1129-18, OD-1204-2). Since
2026-12-21 the Devices workflow ([`devices.yml`](./.github/workflows/devices.yml), DEV-1) opens the
built docs site and the demos in Chrome on an Android emulator and in Safari on an iPhone and an
iPad simulator, on every pull request that touches the interface and every night: the main pages,
the first example of every component, the first state of every block, and the touch paths with real
taps and the on-screen keyboard. `pnpm test:devices` runs the Android part locally. Its first run
found that the keyboard covered the lower half of a dialog and a drawer (KB-3, fixed). Not covered:
Samsung Internet and physical hardware.

**1.10 in detail — the AI chat at ChatGPT quality (owner, 2026-11-22). Done; this is the text it was run from.** Two rounds on
`proposal/chat-look` gave the `ai/ai-chat` block ChatGPT's features (pinned composer, action row,
feedback, prompt editing and versions, site favicons on citations and sources, code cards, the
add menu, the welcome page), driven by TanStack AI `useChat`. The owner judged the result still
short of ChatGPT in look and feel. Three causes: the work was built from three still screenshots,
so spacing, motion, scrolling and every unseen state were guessed; the brand rules (corners of 6
or 8px, no pills, circles only for avatars and favicons, orange fills) keep the composer and the
floating buttons square on purpose; and four parallel lanes each owned a part, while nobody owned
the whole screen and the tests check behaviour, not looks. ChatGPT's code and brand are not
copied (they are OpenAI's, and the result must read as Azion); its measurements and behaviour
are, since patterns are not protected. The goal is ChatGPT's quality with the Azion brand on every
screen, and a chat that works well visually and in use.

Gaps seen on 2026-11-22, the first items of the comparison:

1. **Text rhythm:** the body text reads larger and heavier than ChatGPT's on a phone; line
   height, paragraph and list spacing differ.
2. **Floating header:** solid boxes that cut off the text under them, where ChatGPT uses
   translucent round buttons over a fade.
3. **Foot of the thread:** no fade behind the composer; the scroll-to-latest arrow sits on the
   text without a shadow.
4. **Space between turns:** a large empty gap between the prompt and its answer.
5. **Composer:** an 8px box with a heavy orange voice button, where ChatGPT has a large round
   field with a soft shadow.
6. **Prompt actions:** Copy and Edit always shown under the bubble on a phone; ChatGPT shows
   them on a long press.
7. **States never seen, so never matched:** streaming text, the thinking state, how a message
   appears, the scroll after sending (ChatGPT moves the new prompt to the top), tables, maths,
   images and code colours in real answers, and the phone with its keyboard open.

How to get there, in order:

1. **Measure ChatGPT live.** Open chatgpt.com in a browser (logged out, or in the owner's
   session for Share and branches, owner's choice), ask neutral test questions that trigger each
   situation (list, code, table, long answer, sources, edit, Try again, error, maths, image,
   voice) and record, at phone and desktop widths in light and dark: font sizes, line heights,
   spacing, radii, colours, shadows, motion timings, scroll behaviour and what each control does.
   No personal data is sent.
2. **Comparison page.** One page per situation, ChatGPT and our block side by side at the same
   width, every difference listed with its numbers. It is the work list and the scorecard the
   owner reviews.
3. **Brand decisions, once.** Where ChatGPT's look clashes with a brand rule (the round composer,
   round floating buttons, translucent surfaces, voice button fill), the page shows both versions
   and the owner picks; one option is a chat exception that allows larger radii only inside the
   chat. Colours, font and logo stay Azion's. Each choice is a `DECISIONS.md` row, and a token or
   rule change goes through `TOKENS.md` with the owner's approval.
4. **One owner for the whole screen.** A single lane fixes the block in rounds against the
   comparison page, through the components' specs (spec first, tests, examples, budgets), instead
   of parallel lanes per part. Every fix lands in the components, so `ai-chat-drawer` and any app
   chat get it too.
5. **Real phones.** Check on a real iPhone and Android (keyboard, safe areas, touch, scrolling)
   with the 1.8 device run.
6. **Done** means every situation on the comparison page is either matched or an owner-approved
   brand difference, the owner signs off on a phone and on desktop, and the visual baselines,
   browser suite and gates are green.

**1.11 in detail — data that is missing or fails to load (owner, 2026-11-23). Done; this is the text it was run from.** A row of
`StatTile`s showed one cell with no graph beside cells with sparklines, so it looked broken and
the figures did not line up. The fix (ST-BAND, `.specs/stat-tile.md`) is the pattern for the rest:
a gray placeholder in the shape of the content, with a short label that says why. The market does
the same (Carbon Charts skeletons, Dynatrace chart states, Cloudscape's empty, no-match, loading
and error states). The run:

1. **Inventory.** List every component and block that renders loaded data: the charts (`Chart`,
   `SparkChart`, `DonutChart`, `GaugeChart`, `MapChart`, `BarList`, `Tracker`, `StatTile`,
   `StatTileGroup`), the tables and lists (`DataTable`, `Table`, the collection components),
   `Trace`, `LogViewer`, the dashboard blocks and every block with a data view. For each, record
   which of five states it handles: loading, empty (no data), not enough data, failed to load,
   and no match (a filter that hides everything).
2. **One contract.** Every state keeps the component's size, so nothing moves when data lands
   or fails. Loading draws a placeholder of the content's shape. Empty and not enough data draw
   a gray placeholder with a neutral label. A failed load is never shown as empty: it gets a
   danger label, the `error` message for screen readers, and a retry action where the component
   has actions. Components in a row or grid (like a `StatTileGroup`) keep their parts aligned
   when one cell has no data.
3. **Fix the gaps** through the spec flow, one spec change per component, with an example per
   state, so the docs page and the visual suite show every state.
4. **Guard it.** A check fails a data component whose spec does not list the five states, and
   the styled suite renders each state and fails when the component's size changes between them.

It extends 1.7 point 4 (one set of states for list components) to every data component.

**1.12 in detail — the audit in CI, on every commit (owner, 2026-11-24). Done; this is the text it was run from.** Five audit rounds
found 520 to 543 issues each, and each fix run found new ones in pieces built since. The audit
ran outside the repo, by hand, once per round. The goal: a commit
that adds or changes a component or block fails CI on the same issues, so a new piece never
ships with them, and the final audit (1.4) only confirms.

What the round-5 audit was, in three parts:

- **A detector sweep.** Impeccable 4.10's `detect` (a third-party design checker, pbakaus/impeccable)
  over every example, block state, demo route and docs page, at 320, 390, 768, 1280 and 1920 px,
  light and dark, plus right-to-left at 390 and 1280: 700 batches, 27,903 hits.
- **A measurement probe** (`measure.mjs`, Playwright): touch targets under 24 and 40 px, controls
  pushed off screen, horizontal page overflow, text under 11.5 px, fields under 16 px that make
  iOS zoom, controls with no name, and axe at 390 dark and 1280 light.
- **Judgment lanes.** 19 AI design lanes (Impeccable critique rubric, Nielsen heuristics, screenshots
  at every width and theme) and 3 technical lanes (security: `pnpm audit`, workflows, pins;
  performance: Lighthouse, bundle, long tasks; code quality).

Steps:

1. **Analyse.** Classify the 543 round-5 findings (and the round-3 and round-4 ones) by the
   part that found them and by what could catch them: an existing gate that should have, a new
   lint or token check, a styled visual check, the detector or probe, or judgment only. Record
   the share per class; it says how much of the audit can move into CI.
2. **Deterministic checks on every commit.** Move the probe and the detector rules worth keeping
   into `apps/visual` as gates, run on the components and blocks a commit changes (found from the
   diff and the catalog's dependency graph), at the audit's widths, themes and directions. Each
   check is a ratchet like the other quality lists: today's hits go in a baseline that only
   shrinks, a new hit fails. Check Impeccable's licence before running it in CI; otherwise
   rewrite the rules we keep as our own checks.
3. **A rule for every repeating finding.** A pattern that came back across rounds (new-tab links
   that do not say so, keyboard hints on touch, numbers in right-to-left, phone headings that cut
   off, placeholder copy in examples) becomes a lint rule, token check or visual check, so it is
   caught at write time where it can be. The guards the P3 fix run adds are the start.
4. **Full sweep every night and before each release** on the whole catalog, with the same report
   format as the audits, so the trend is visible between rounds.
5. **AI review on pull requests.** A job runs the `ui-craft` review and the Impeccable critique on
   screenshots of the pieces a pull request adds or changes and posts the findings on the PR;
   P0 and P1 block the merge, P2 and P3 are listed. It costs API usage per pull request, so the
   owner sets the budget and which pull requests it runs on.
6. **Done** when a deliberately broken fixture of each finding class fails CI, and an audit
   round run after it finds nothing in the classes step 1 marked as machine-checkable.

**1.13 to 1.16 — what UI SDK teaches Azion UI (owner, 2026-11-22). Done; this is the text it was run from.** UI SDK
([github.com/vercel-labs/ui](https://github.com/vercel-labs/ui), [ui-sdk.dev](https://ui-sdk.dev),
Apache-2.0) is a library of behaviors, not components: keyboard navigation, focus, selection,
dismissal, popups, drag and drop and their ARIA, with a Vue adapter. Checked on 2026-11-22 it is at
`0.1.0-beta.14` (created 2026-10-26), so Azion UI does **not** take it as a dependency before 6.0: it
is a beta, `dependencies.md` forbids an outside library for popups and positioning without an
approved exception, and Azion UI already has these behaviors, tested in a real browser. What it gives
is four ideas. Each item below stands alone: its own branch, its own lane, no item waits for
another, and each one's done line is checked on its own. Look at UI SDK again as an engine after
its 1.0 (a new row then, not part of these four).

_1.13 — UI SDK as a behavior benchmark._

1. **Add it to the research step.** `/component-new` step 2 and `/block-new` name UI SDK as a third
   benchmark: read its component page and source (`packages/core/src/components/<x>`) for the
   keyboard map, typeahead, focus return, dismissal and the ARIA it sets. Cloudscape and shadcn stay
   the references for anatomy and props; UI SDK is the reference for behavior. Its code is read,
   never copied (`migration.md`).
2. **Compare every interactive component once.** For each Azion UI component that UI SDK also has
   (dialog, drawer, popover, hover-card, tooltip, menu, dropdown, select, combobox, command, listbox,
   tabs, accordion, tree, calendar, date picker, slider, radio, checkbox, switch, toggle group,
   number input, OTP input, toast, carousel, resizable, scroll area, pagination, navigation menu), a
   table in `packages/ui/docs/reviews/ui-sdk-behavior.md`: each key and focus rule of theirs,
   whether Azion UI does the same, and the gap.
3. **Fix the gaps** through the component's spec (its keyboard map in the a11y section), its code
   and its test. A behavior Azion UI chooses not to copy is recorded with its reason as a `UI-<n>`
   row in `DECISIONS.md`.
4. **Done** means every component in the list has its row, every gap is fixed or recorded, and the
   gates and browser suite are green.

_1.14 — A WAI-ARIA pattern check in the test suite._

1. **One check per pattern**, in `packages/ui/src/test/patterns/` (for example
   `expectListboxPattern(el)`), written from the WAI-ARIA Authoring Practices: the roles and states
   each part needs, and the keyboard contract (arrows, Home and End, typeahead, Enter and Space,
   Esc, Tab out, focus return). It drives the real component in the browser suite, like axe, and
   reports each rule it breaks. UI SDK's `@ui-sdk/core/testing` (`check-pattern`) shows the shape;
   ours is our own code.
2. **Three runs of each check:** left-to-right, right-to-left (arrows swap where the pattern says),
   and on markup hydrated from a server render.
3. **Every component that follows a pattern calls it** from its own `<name>.test.ts`; the patterns
   it follows are listed in its spec's a11y section and in the catalog, so the MCP can say which
   pattern a component implements.
4. **A new component cannot skip it.** `check-tests.mjs` fails a component whose spec names a
   pattern when its test does not call that pattern's check.
5. **Done** means every pattern component passes all three runs in CI; a finding is fixed or listed
   with its reason in `contributing/docs/KNOWN_FAILURES.md`.

_1.15 — Agents that operate a finished page._

1. **Snapshot and act.** A small module (in `packages/ui-mcp` or the CLI, decided by the run and
   recorded) that opens a built page with Playwright, returns its accessibility tree as text (role,
   name, state, the visible text), and runs actions by role and name: click, type, press a key,
   pick an option, open and close an overlay. UI SDK's `@ui-sdk/core/agent` (`snapshot`, `act`)
   shows the idea; Azion UI's version works on any Azion UI page and needs nothing added to the
   components.
2. **Used by the usage check.** `check-usage.mjs` (AGENTS.md step 8) no longer stops at "the
   agent picked the right piece": the agent also uses the page it built through snapshot and act
   (fill the form, submit, see the success state) and fails when it cannot.
3. **Used on the demos.** One scripted task per demo flow in `apps/demos` (create a workload, open
   the chat, filter a table) runs through snapshot and act in CI, so a flow an agent cannot finish
   fails like a broken test.
4. **Documented for apps.** A consumer skill section (`azion-ui-usage` or a new `azion-ui-agent-check`)
   tells an app's agent how to check its own pages the same way.
5. **Done** means the module, the usage check and the demo tasks run green in CI.

_1.16 — Missing components found in UI SDK's list._

1. **Map first.** UI SDK's 49 components against Azion UI's catalog (`catalog.json`, its aliases and
   the MCP search), in `packages/ui/docs/reviews/ui-sdk-components.md` (in git at 855e584364): same component, same job
   under another name (for example `segmented-control` against `toggle-group`, `file-input` against
   an upload field), or a real gap. Checked on 2026-11-22, the names Azion UI does not export are
   color-picker, image-cropper, rating, token-input, waterfall, timeline, date-input, file-input,
   segmented-control, meter, menubar, toolbar, autocomplete and trigger-menu; the map settles which
   of them are really missing.
2. **Propose, do not build.** Each real gap that an Azion product, the console or the site would use
   gets a side-by-side proposal page (what it is, where Azion needs it, Cloudscape, shadcn and UI SDK
   next to each other). A gap no Azion screen needs is listed as "not needed" with its reason.
3. **The owner approves each one.** Only approved components are built, each through
   `/component-new` (spec, second-agent review, test, examples, `ui-craft`), one lane each.
4. **Done** means the map is complete, every gap has a decision row (`UI-<n>`), and every approved
   component is built and green before 1.5, so the visual review sees it.

**2. Close the open leftovers (before launch).** Each row stays in its table; this is what is left,
checked against the code on 2026-11-19:

| # | Row | What is left | Who |
| --- | --- | --- | --- |
| 2.5 | M2.10 48 | **2026-12-16 (owner, OD-1216):** done by the owner later (OD-1216-14): the secret and the `design.azion.com` record are [`RELEASE_RUNBOOK.md`](./contributing/docs/RELEASE_RUNBOOK.md) steps 2 and 11. **2026-12-19 (owner, LEAN-6):** `https://design.azion.run` is the canonical host, one constant in `build-llms.mjs` and the MCP server; pointing `design.azion.com` there later changes that constant in the same PR. Deploy the docs site to design.azion.com (`app-docs.yml`, `azion deploy`) | Done for design.azion.run (2026-12-04, `deploy-docs.yml`, `apps/docs/azion.config.cjs`, Azion CLI 4.28.0). Left (`contributing/docs/LAUNCH_OPS.md` § 4): the `AZION_PERSONAL_TOKEN` secret and pointing design.azion.com at the same workload |
| 2.7 | M2.10 75 | **2026-12-16 (owner, OD-1216):** still blocked upstream (OD-1216-15); the bump is part of dependency batch 2 when #5612 closes. File the Monaco issue upstream and bump `monaco-editor` when it is fixed | Filed upstream 2026-11-29: microsoft/monaco-editor#5612, open; checked 2026-12-05 (R4-BB-1): still in 0.58.0 and 0.59.0-dev-20261204, no guard on our side helps; bump when fixed |
| 2.9 | M2.10 81, M2.13 C4, C5, C8 | A recorded trade-off (revisit with the console migration) and the contributor model marked "Later"; nothing to do before launch. C4, C5 and C8 done in run R4, lane ai-small (R4-AS-3 to R4-AS-5) | Owner |
| 2.23 | Owner, AREAS-Q3 (2026-12-01) | **2026-12-16 (owner, OD-1216):** the JumpCloud OIDC request moved to [`RELEASE_RUNBOOK.md`](./contributing/docs/RELEASE_RUNBOOK.md) step 5 (OD-1216-16); engineering builds the gate once the details arrive. Templates behind Azion SSO only: not built; needs the SSO connection details from the owner (issuer, client, allowed domains). Since 2026-12-07 (TPL-1, TPL-2) Slide decks, Documents and Spreadsheets are written models, team-only (noindex, out of search and the public llms) and not to be deployed before the gate. Owner chose JumpCloud OIDC as in `azioncorp/azion-intranet-v2` (Edge Function for `/oauth/*` plus a Firewall function before the cache, also covering the `/_app/` Markdown chunks); needs a JumpCloud OIDC app from Corporate IT (redirect `https://<docs host>/oauth/callback`). The master files (`.potx`, `.dotx`, `.xltx`, Google masters) also wait for the gate; `/marketing/logos` (owner 2026-12-09, merged with Recognitions and Brand marks by OD-1217-4) already shows the client, investor, partner and recognition logos, noindex and out of search and the public llms but open to anyone with the link, until this gate covers it; `/marketing/social` and `/events` stay placeholders. | - |
| 2.24 | 1.8 phase A (2026-12-02) | **2026-12-16 (owner, OD-1216):** an owner step in [`RELEASE_RUNBOOK.md`](./contributing/docs/RELEASE_RUNBOOK.md) step 1 (OD-1216-16). Owner (repo admin, `contributing/docs/LAUNCH_OPS.md` § 1.4; device coverage is emulators only, OD-1204-2): make the cross-browser jobs (Firefox and Safari-engine component shards, the page suite on 8 profiles) required checks of the ruleset. Still skipped on the Safari engine: Monaco reads the model 78 times per edit (R1-GXB), touch emulation and the style-recalc suites (not rechecked on Playwright 1.65.2). Watch `console-mockup/library` sideways overflow under load. Phase B (real devices) waits for the owner's go. | - |
| 2.25 | R1-JMEM (2026-12-03) | Docs build memory: Vite 8 keeps a rolldown logger callback that holds the finished client build (about 1.2 GB live); file it upstream with Vite/rolldown. Check `apps/demos` for the same per-stylesheet Tailwind pattern. Run R4 (R4-BB-2): not filed, rolldown fixed it in 1.3.3 and Vite 8.4.1 ships `~1.3.4` (issue text and repro in `packages/ui/docs/reviews/vite-rolldown-upstream-issue.md` (in git at 855e584364)); Vite is `^8.4.1` since 2026-12-07 (R4-INT-10): the local live-heap peak went from 2,594 MB to 1,901 MB on the same commit. Left: try the stock Tailwind plugin under `build:docs`. `apps/demos` has one Tailwind entry, nothing to fix. The 3 GB live-heap guard read 3,356 MB once on a GitHub runner while every local build reads 1.8-2.3 GB. It tripped again on #1170 before the bump (3,137, 3,444 and 3,591 MB on GitHub against 1,885 and 2,629 MB on other runs of the same commits); the guard already samples right after full collections, so if it still trips on Vite 8.4.1, find what keeps the heap live on the runner (for example the parallel prerender) instead of raising the budget. | - |
| 2.26 | R1-ILANG (2026-12-02) | Done 2026-12-05 (run R4, lane bugs-a, R4-BA-4): on es and pt-BR pages every untranslated Markdown body (prose and Do / Don't bodies) is marked `lang="en"`; the collapsed SidebarMenu rail tooltip (`Tooltip` `lang`), `SiteHeaderSection` and `useAppNavigation` pass `lang`. The prerendered docs Back row: done 2026-12-13 (run F13, lane sidebar-back, R1-HDOCS-4, F13-CA-13): `SidebarMenu.Back` takes an `href` (spec v18), and the prerendered sidebar draws its way back with it instead of copying its classes. Open: a `spec-reviewer` run on that spec, and the docs sidebar baselines if they moved. | - |
| 2.29 | FlowDiagram architecture map (AM-1 to AM-10, 2026-12-03) | **2026-12-16 (owner, OD-1216):** later (OD-1216-14). Owner decisions still open: rebuild the about 40 diagrams of the Figma "Azion Diagram Kit" as FlowDiagram examples; rebuild the marketing `Diagram` scene (`src/assets/diagrams/`) on FlowDiagram; make `movable` the FlowDiagram default instead of an opt-in prop (today every example sets it except Request path); on a phone, open on the graph or on the list. Baselines: closed 2026-12-04, the full visual suite in the pinned image (8,333 tests, run R2) passes on the `Hero`, `HeroSection`, `HeroTitle`, `HeroFormSection`, `DocHero` and `ArchitectureTabsSection` examples, so nothing is stale after #1220. | - |

**3. Whole pages, demos and starters (M2.12, after steps 1 and 2, and only on the owner's go, OD-1129-22).** It also holds 1.6 (the docs site as a consumer), 1.9 (the marketing site's strings into the message catalogs) and 1.16 (components missing against UI SDK), moved here from step 1 (owner, 2026-12-04, OD-1204-1). They test every component and
block in real pages, show whether the docs are enough, and find what the audits missed. Folds in
M2.10 rows 44 and 84.

- 3.S, the re-run of the design-sample pages against the components: dropped (owner, 2026-12-16,
  OD-1216-1). There are no samples: everything shown assembled (console, site and docs) is a demo in
  `apps/demos`, the current demos stay as they are, and a block's `sample.ts` stays as its data. Of
  its owner calls, `steps-list` wins over `step-grid` and gets a card layout (OD-1216-10), and
  `MediaSplit` gets `mediaPadded` (OD-1216-11), both in progress (2026-12-16 batch).
- P10, P11 and P12 (sandbox, theme playground, tutorial): dropped (OD-1216-14).

**4. Launch, then migrate.** M2.13 Roadmap 2 (merge #1170 and publish 6.0); after it the console
migration (M2.10 row 1), the marketing site (M2.8) and the `azion-ai-toolkit` cleanup (M2.13). Every
step a person must configure, approve or do is in order in
[`contributing/docs/RELEASE_RUNBOOK.md`](./contributing/docs/RELEASE_RUNBOOK.md) (owner,
2026-12-16, OD-1216-16). The agents do not merge to `main`, do not publish to npm and do not merge
the `azion-ai-toolkit` pull request.

| # | Item | Status (2026-12-16) |
| --- | --- | --- |
| L.1 | Repository security and launch settings | Owner (repo admin), runbook step 1: private vulnerability reporting, Dependabot, SARIF upload, required checks (the pull request stage of TST-1), the `npm` environment, `v*` tags |
| L.2 | Secrets, npm scope rights and Security Office sign-off | Owner, runbook steps 2 and 3: `AZION_PERSONAL_TOKEN`, trusted publishing and the new `@aziontech/ui-mcp` name; the Security Office part is resolved (2.10) |
| L.3 | Bring the branch up to date with `main`, CI green | Engineering, runbook step 7: `main` is at 5.14.0, so `last-release-sha` moves too; then baselines and a green Governance Gate and OSSF Scorecard |
| L.8 | Preview components and blocks: review each of the 40 components and 40 blocks and take it out of preview. 6.0 does not launch with a preview part (A10-GA-1) | Gabriel Lisboa, before L.4 (extends F12-OC-1 and M2.11 item 0.7), runbook step 6 |
| L.4 | Approve and squash-merge #1170 as `feat(ui)!: Azion UI 6.0` | Owner, runbook steps 8 and 9: the last step before the merge is the full cross-browser and visual run on the final head; the body carries the `Budget-raise:` lines |
| L.5 | Release PR and first publish of UI, Theme, Icons and ui-mcp, all 6.0.0 | Owner, runbook step 10; cannot be undone |
| L.6 | Docs site, demos and fonts online; verify as a new user | Runbook steps 11 and 12: `init`, the MCP server, `doctor`, the AI build test on the published packages; `design.azion.com` by the owner later (2.5) |
| L.7 | After launch: console, marketing site, `azion-ai-toolkit` cleanup | Runbook step 13: the toolkit pull request is prepared by an agent and merged by the owner only for the 6.0 release |

## How the work runs

- **Nothing is left behind.** Whatever an item does not finish goes, the moment it is found, into
  the milestone's leftovers item (M1.10, M2.10) with what is missing and why. A milestone closes only
  when its leftovers item is empty or each remaining row is external and says who owns it.

- **Tests.** During the items only the fast checks run (lint, type-check, compiling every copyable
  SFC, catalog, toolkit tests: one to two minutes). The browser suite, visual, accessibility, RTL and
  mobile checks run once, in M1.11, and are fixed there.
- **Parallel agents.** M1.1 and M1.2 run first and alone, because they touch every file. Then
  M1.4–M1.7 (one agent per area), M1.8 and M1.9 run in parallel branches, and are integrated before
  M1.11. In M2.9 the missing components split by component, one agent each. In Milestone 2, M2.1–M2.3 and M2.4 run in
  parallel; M2.5 waits for M2.3.

## Decisions already taken

| Topic | Decision |
| --- | --- |
| Naming | The naming standard (`contributing/rules/naming.md`, decisions N1–N18, 2026-11-15): look prop `variant`, part sorts `type`, sizes `small \| medium \| large`, `leading`/`trailing` slots, `start`/`end` sides, the shadcn part words, `-foreground` colour pairs, `<Component>Props` types, scripts `<verb>:<target>`; `check:naming` blocks off-standard names. |
| Breaking changes | One direct major (v6) with a migration guide and a codemod; no aliases. |
| Screens (blocks) | One canonical block per screen; states are props or example data, not numbered copies. |
| Repeated fragments | Promoted to exported components (page header, section header, setting row, save bar, confirm dialog). |
| Form fields | One `Field` wrapper around any control replaces the `field-*` family. |
| Pattern guidelines | Cloudscape depth: purpose, when / when not, building blocks, do / don't, copy, accessibility. |
| Collections | `useCollection` for client and server data, filters in the URL, saved preferences. |
| Charts | Our own chart family (started: `Chart`, `BarList`, `DonutChart`, `SparkChart`, `StatTile`, `Tracker`). |
| Languages | Built-in messages in en and pt-BR, right-to-left supported. |
| Missing components | Completed in M2.9 from three sources, in order: the design sample (its design wins), then the Console Kit, then Cloudscape's list. Generative-AI components are M2.4. |
| Storybook | Replaced by our own docs site that renders the real files and publishes `llms.txt`. |
| CLI | New `add`, `diff`, `search` / `view` and `check`. |
| Who builds | AI agents, in parallel where possible (see above). AI evaluation of screens runs in M2.7. |
| Who decides | The owner; every decision has its row in `contributing/docs/DECISIONS.md`. For components, the M1.3 flow applies. |
| Development area | Material for developing Azion UI lives in `contributing/` (and `.specs/`); only `skills/`, `rules/`, `agents/`, `fragments/` and the packages ship. |
| Surfaces | Every export and block is `app`, `site` or `docs`; nothing on the site or docs surface may disappear unrecorded. |

## Done since the merge review

| What | Where |
| --- | --- |
| Library renamed (2026-11-26, owner spec 2026-11-25, decision NAME-1): the library is now **Azion UI**, `@aziontech/ui` with its MCP server `@aziontech/ui-mcp`; the CLI is `azion-ui`, lint rules `azion-ui/*`, consumer skills, rules and agents `azion-ui-*`, the app stylesheet `azion-ui.css`; `@aziontech/theme` and `@aziontech/icons` keep their names, and the repository stays `aziontech/webkit` until its own rename. `scripts/rename-to-ui.mjs` does the rewrite (a parked branch runs it on itself); `npx @aziontech/ui migrate v6` moves a 5.x app (`src/cli/migrations/v6-package.json`, MIGRATION_V6 § 0); `check:old-name` keeps the old name out. Owner, after the push: npm publish rights for the two new names, then deprecate the old package on npm once 6.0.0 is out. | NAME-1 |
| Development area: `ui-craft` moved to `contributing/skills/ui-craft` (mandatory review for every new or changed component, example and block); process docs moved to `contributing/docs/` and out of the npm package; root `AGENTS.md`/`CLAUDE.md` for contributors of any agent; `test/standards/ai-bundle-boundary` keeps the two areas apart. `azion-ui-usage` is now the consumer entry point. | `0eb23f3a` |
| Surfaces: `surface` on every catalog export; `list_components` filters by it; `suggest_component` ranks product components first outside marketing requests; `scripts/marketing-inventory.json` (468 items) and `marketing:check` block any marketing or docs item from leaving unrecorded. | `ef745ec5` |
| M1.1 done: screens in `packages/ui/blocks/` (75 blocks, 137 states, `block.json`) and examples in `packages/ui/examples/` (681 component examples, 72 site examples with README); catalog, MCP and 95 component tests read the files, not Storybook (catalog build 0.35 s, identical output); Storybook stories for blocks and site sections are generated (`apps/storybook/scripts/gen-block-stories.mjs`); every copyable SFC mounts in the browser (`src/test/copyable-sfcs.test.ts`; 30 broken examples fixed); login is the auth block's primary state with `autocomplete="username"`; Rubik replaces Sora everywhere; a colleague's name replaced by a fictional one. | M1.1 commit |
| M1.2 done (v6): 14 components renamed to the shadcn/Radix vocabulary; one `Field` compound replaces the 15 `field-*` components (plus `PhoneInput`, `PasswordRequirements`, `InputGroup.Input`); 7 page fragments promoted to components (`PageHeader`, `SectionHeader`, `PageTabs`, `SettingsSection`, `SettingsRow`, `SaveBar`, `ConfirmDialog`); 69 → 60 blocks, merged by job and grouped by task (`create`, `view`, `detail`, `edit`, `delete`, `settings`, `states`, `dashboard`) with old ids still served by `get_pattern`; prop vocabulary applied to 17 components and enforced by the hook; `naming:check` in CI and catalog `aliases` (market and retired names); `npx @aziontech/ui migrate v6` codemod (idempotent) and `MIGRATION_V6.md`; housekeeping (pagination ellipsis inert, overline token and hidden prefix, legacy flat folders moved, `cli-templates/` removed, card-brand hex gone, address autofill). | M1.2 commits |
| M1.3 done: the AI-only flow. Requests are GitHub issue forms (`new-component`, `new-block`); `/azion-ui-new` and `/azion-ui-new-block` run read issue → research (Cloudscape `.md`, shadcn, reuse audit, MCP) → draft spec → `spec-reviewer` (second agent, fixed 10-item checklist) → `spec-validate` → build → gates → `ui-craft` → usage check → PR, stopping on the first failure; spec template 2 adds `Internationalization`, `Right-to-left`, `Responsive` and `Performance`, required on `template: 2` and on every spec created from 2026-11-12 (`spec-template:check`, `spec-validate`, `enforce-spec-exists`), the 190 older specs exempt; the `toolkit` CI job runs on every PR and adds `marketing:check`, `spec-template:check` and `gen-block-stories --check`; `scripts/gates.mjs` runs the 12 fast gates locally and prints the PR table; `scripts/usage-check.mjs` (opt-in, paid; `usage-check.yml` workflow) proves a fresh agent picks the new piece through the MCP and passes `azion-ui doctor`; PR template with gates, `ui-craft` report and screenshots. | M1.3 commit |
| M1.4 done: `ConfigProvider` (`@aziontech/ui/config-provider`: `locale`, `messages`, `dir`) and `useLocale` (`@aziontech/ui/use-locale`: `t`, `Intl` number, date, relative time, list, file size and plural helpers); catalogs `en`, `pt-BR` and `es` (243 keys each, grouped by component, a toolkit test keeps their keys equal); every built-in string in 92 component files reads the catalog (label props still win); `check-authoring` flags literal UI attributes and English prop defaults in components (`i18n:*`, legacy demo widgets in the baseline). | M1.4 |
| M1.5 done (RTL): logical utilities across components, blocks, examples and stories (only the `left-1/2 -translate-x-1/2` centering pair stays physical); `azion-ui/no-physical-direction` ESLint rule (error, autofix) in the presets, the repo config and a lint canary, and the same check over `src/components`, `blocks` and `examples` in `check-authoring`; `useDirection` / `logicalArrowKey` (`@aziontech/ui/use-direction`) wired into Tabs, ToggleGroup, RadioCards, Slider, Pagination, NavigationMenu, Menu submenus, Tree, Calendar, Resizable, ChartCard handles, BrowserFrame, Carousel, QuoteTabs, Tracker, CodeBlock, ThemeSwitcher and ArticleHighlight; horizontal motion mirrored with `rtl:` (tabs, menus, marquees, quote tabs); one mirrored-icon list (`src/utils/directional-icons.ts`) used by the `icon` props and kept in sync with the `[dir=rtl]` flip rule in `styles.css` (keyed on `[dir=rtl]` since M2.7 battery 2, W22, because a consumer build compiles `:dir(rtl)` to a language list; `:dir()` is banned in styles); `dir="auto"` on text inputs and `dir="ltr"` on code, Kbd, log timestamps, addresses and domain cells; Noto Sans Arabic in the sans stack with a `:lang(ar)` line height; `src/test/rtl.test.ts` mounts every block and example under `dir="rtl" lang="ar"`; rule `azion-ui-direction`. | M1.5 commits |
| M1.6 done (devices): breakpoint contract in `@aziontech/theme` (viewport breakpoints for the shell, the `--container-*` scale for container queries; `test/device-contract.test.mjs`); 15 box-aware components (`Table` and its toolbar, `PageHeader`, `SectionHeader`, `SettingsRow`, `SettingsSection`, `SaveBar`, `Card`, `Alert`, `EmptyState`, `Pagination`, `Wizard`, `HelpPanel`, `ChartCard`, `StatTile`, the dialog and drawer body) plus `KeyValuePairs` sized by its own width and `Field orientation="responsive"` following any container; `Table` can stack rows into label/value cards below `--container-lg` with `stackable` (opt-in since M2.7 battery 2, L8: by default a table scrolls sideways on a phone, as the console does); dialogs and drawers are full-height sheets below `sm` with pinned, full-width footer actions; 24 px hit areas (44 px on `pointer: coarse`) on buttons, icon buttons, checkboxes, radios, switches and pagination; no hover-only affordances; `src/test/reflow.test.ts` mounts every block and example in a 320 px and a 1280 px box with the theme compiled and asserts no horizontal overflow (1,824 cases, empty allowlist). | - |
| M1.8 (pattern guidelines), half A done: `guidelines.md` in the shared Cloudscape-depth format (purpose, when to use / not, building blocks A, B, C… naming the components the primary SFC imports, do / don't, copy, accessibility, one line per state, related) for the 28 blocks under `create`, `view`, `detail`, `edit`, `edit` and `settings`; `readBlocks` puts `guidelines` and `guidelinesSummary` (the purpose paragraph) on every pattern; `get_pattern` returns `guidelines` and tells the agent to read them first, `search_patterns` cards carry `guidelinesSummary`; `patterns:check` fails on a missing `guidelines.md`, a missing or empty section, a building block that names a component the primary SFC does not import or leaves one out, letters out of order, or a variant with no States line (`--only <prefix>` narrows it); `spec-reviewer` (block mode), `/azion-ui-new-block` and `azion-ui-usage` require and read the guidelines. Half B (M1.8b: `state`, `dashboard`, `auth/auth-sign-in`, `account`, `headers/`, `shells/`, 32 blocks) runs in a parallel branch; its ids sit in `packages/ui/scripts/guidelines-pending.json` until it merges, and the integrator empties that file. | M1.8 commit |
| M1.7 done (performance): runtime budgets in `src/test/performance.test.ts` against `perf-budgets.json` (Chart 10k points, Tree 5k nodes, Select and MultiSelect 1k options open + filter, DonutChart 500 slices, BarList 1k rows, LogViewer 10k lines, CodeBlock 5k lines; mount and update, about 4x the local median); long lists mount in chunks of 100 as they scroll near view (`use-lazy-chunks`: Select, MultiSelect, LogViewer, CodeBlock; LogViewer 10k mount 427 → 14 ms, CodeBlock 5k 1,075 → 88 ms), the Chart's hidden table keeps an even 1,000-row sample (10k mount 662 → 158 ms); `PhoneInput` loads its flag sprite with `import()` on first open (initial chunk 106 → 26 KB, `hero-form-section` 131 → 40 KB budget) and has a budget; `src/test/ssr.test.mjs` (`test:ssr`, in CI) renders all 915 blocks and examples with `renderToString` in Node (99 failures fixed: `window`/`document`/`requestAnimationFrame` at setup in Command, Dialog, Drawer, DocFrame, focus trap, placement, StatTile count-up, Tabs, Illustration and the website/documentation shells); `catalog.json` 7.8 → 1.4 MB with the SFCs, variants, guidelines and examples in `catalog/patterns/` and `catalog/examples/`, read lazily by the MCP (`get_pattern`, `get_component`, `get_usage_example` answers byte-identical, `test/mcp/catalog-split.test.mjs`), `catalog:check` compares both. | M1.7 commit |
| M1.9 done (collections): `useCollection` (`@aziontech/ui/use-collection`) in client mode (`items`) and server mode (`fetch({ filteringText, filter, sort, page, pageSize, signal })` → `{ items, total }`, loading and error state, debounced text, the previous request aborted); text filter and property-filter tokens (`property operator value`, and / or, free text), single and multi-column sorting, pagination, single and multi selection kept across pages (page select-all, and select every match without loading it in server mode), `empty` vs `no-match` status, filter / sort / page / size in the URL (`historyAdapter`, `routerAdapter` for Vue Router, key prefix), saved preferences (page size, visible and ordered columns, wrapped lines, stripes, density) in `localStorage`, read after mount; it returns `tableProps`, `paginationProps`, `filterProps`, `propertyFilterProps`, `preferencesProps` and `cardsProps`. New components `PropertyFilter`, `CollectionPreferences` (dialog or drawer) and `Cards` (container-query grid, same item and selection model as Table), each with a template-2 spec, test with axe, examples, story, export, size budget and en / pt-BR / es messages. `Table` gains `density`, `wrapLines`, `striped`, opt-in `virtual` rows (10k rows mount under a second, `aria-rowcount` / `aria-rowindex`) and a visible select-all above stacked rows; `view/view-table` runs on `useCollection` + `PropertyFilter` + `CollectionPreferences`, `view/view-card` is new; `azion-ui-lists` / `azion-ui-tables` make `useCollection` the default for any list; MIGRATION_V6 "Collections". | M1.9 |
| M1.10 done (leftovers of Milestone 1): all 52 rows closed — Calendar typing in pt-BR and es, translated keycaps, the string check in the write-time hook, mirrored gradients, as-child overlay triggers (`TriggerHost`) with their ARIA in server HTML (through `Tooltip` too), zero Node-hydration mismatches over 941 blocks and examples (`KNOWN` emptied), Table budgets, variable-height virtual rows and export of all rows, `SaveBar` `fade` and `leading`, toast actions, table panels with the provider's `dir`/`lang`, failed states in blocks, and the drawer rule (a drawer creates an item inside a resource). Two external items stay outside the repository (Rubik on fonts.azion.com, the paid AI usage check). | - |
| M1.11 done (full test pass): the browser suite on Chromium, Firefox and WebKit (`vitest.matrix.config.ts`, `test:firefox`, `test:webkit`), 216 files and 13,739 tests per engine; Node, SSR, toolkit, hooks, gates, lint, types, style, size, pack and migration checks green; the v6 public-API report (754 paths: 73 new, 31 renamed, 650 unchanged, 13 removed). Real defects fixed on the way: Safari hydration of Arabic digits, Firefox pointer capture, PlanComparison at 320 px, Table auto-fit layout thrashing, collection sort cost, broken ConfigProvider stories. Visual baselines and the timing checks under CPU steal are M2.10 rows 35 and 36. | - |
| Naming standard done (decided 2026-11-15, landed 2026-11-15/16): N1–N18 across components, parts, blocks, examples, props and values, events, slots, types, data attributes, test ids, tokens, icons, files, scripts, CLI/MCP and lint rules; old names removed, `azion-ui migrate` rewrites apps from the `v6*.json` maps; `check:naming` (`scripts/check-naming.mjs`) is a blocking gate and reads union values and model shapes since Roadmap 1; every page section ends in `-section`. | `contributing/rules/naming.md`, `scripts/check-naming.mjs`, `012e181c6`, `a62ca606f`, `66e39ed93`, baselines `28358c8b1` |
| In-product help (owner, 2026-11-23; HELP-1 to HELP-C-3): a description first, `Hint` as a click-open note with an optional docs link (no hover), `ConsoleLayout.ToolsTrigger` (the page Info link that opens the `HelpPanel` in the tools region), `Tooltip` only names a control; ESLint `azion-ui/prefer-hint` and a sweep of hand-made help; consumer skill `azion-ui-in-product-help` and the In-product help foundation page | `skills/azion-ui-in-product-help/SKILL.md`, `.specs/hint.md`, `.specs/console-layout.md`, `src/eslint-plugin/rules/prefer-hint.js`, PR #1203 (bc6d1c7a2, with baselines); leftovers fixed 2026-11-24, baselines wait on 2.14 (2.18) |

## Review of the merge (2026-11-10)

What landed: 15 components (Wizard, Stepper, HelpPanel, KeyValuePairs, Tree, Slider, FieldTime,
FileDropzone, FieldFileUpload, SeverityTag and the 7-piece chart family), each with spec, test,
story, export and a size-limit budget; chart and severity color roles in the theme; 75 patterns
(from 60) with Cloudscape-style names, en + pt-BR intents and state variants; the patterns lint
baseline down from 39 patterns to 3.

What the merge did not change, and where it is handled:

| Finding | Item |
| --- | --- |
| Patterns still live in Storybook: 119 template stories, 120 files build the SFC as text with `toSfc`, 0 real `.vue` blocks. `build-catalog.mjs` also boots the story server (`withStoryServer`) to extract component examples. Removing Storybook breaks both. | M1.1 |
| Fragments are still patterns: `page/page-header`, `page/section-header`, `page/page-tabs`, `page/settings-section`, `forms/settings-row`, `overlays/confirm-dialog`. | M1.2 |
| Overlaps: `confirm-dialog` × `delete-with-confirmation`; `form-in-drawer` × `create-in-drawer` × `nested-drawer` × `deploy-drawer` × `deployment-settings-drawer`; `save-per-card` × `save-per-group` × `save-all-groups`; `details-page` × `details-page-with-tabs`. Done: `ConfirmDialog` is a component; the drawer forms are `create/create-in-drawer` (`deploy-drawer` stays: deploying is its own job); the save strategies are `settings/settings-form`; the details pages are `detail/details-page`; `form-in-modal` joined `delete/delete-with-confirmation`, `server-validation` joined `states/form-validation` and `sectioned-form` joined `create/single-page-create`. | M1.2 2.5 done |
| Misplaced categories: `shell/` holds pages (`details-page-with-tabs`, `single-page-create`, `multipage-create`, `split-view`, `home-dashboard`) while `creation/` and `detail/` exist. Done: product blocks are grouped by task (`auth`, `account`, `create`, `view`, `detail`, `edit`, `delete`, `dashboard`, `settings`, `states`); every old id resolves through `src/cli/migrations/v6-blocks.json` (`catalog.json#patternAliases`, `get_pattern`). | M1.2 2.5 done |
| Two new `field-*` components (`field-time`, `field-file-upload`) extend the family the single `Field` replaces. | M1.2 |
| Built-in English strings (e.g. `paginator` `aria-label="Previous page"`), no locale layer. | M1.4 |
| 162 physical direction utilities (`ml-`, `pr-`, `left-`, `text-right`…) against 79 logical ones; no `dir` handling. | M1.5 done |
| Components adapt to the viewport (`sm:`/`md:`/`lg:` ~440 uses) but only 4 files use container queries, so a component inside a drawer or split view lays out for the window, not its box. | M1.6 |
| `catalog.json` is now 7.5 MB (was 4.3 MB); the ESLint plugin and the MCP parse it whole. Done: 1.4 MB of metadata; SFCs and examples live in `catalog/` and the MCP reads them on demand. | M1.7 |

# Milestone 1 — Azion UI complete

## M1.1 — Source of truth out of Storybook

The shadcn registry model: every screen and every example is a real file in the package, and every
tool (catalog, MCP, docs, Storybook while it lives) reads those files.

```
packages/ui/
  src/components/…                        components (npm exports)
  examples/<component>/<example>.vue      usage examples: catalog examples, docs, visual tests
  blocks/<category>/<block>/              screens to copy (in the npm package, not in exports)
    <block>.vue                           real SFC; imports only public @aziontech/ui/<x> paths
    components/*.vue                      parts used only by this block
    data.ts                               fictional data and the state variants
    block.json                            name, title, description, type (page | section),
                                          category, intents (en, pt-BR), components, variants,
                                          files [{ path, target }]
```

- Move the 75 patterns and the ~172 component examples out of `toSfc` strings into these files;
  stories import them (`?raw` for the source panel).
- `build-catalog.mjs` and `scripts/lib/patterns.mjs` read `blocks/` and `examples/` only.
- CI rule: nothing under `packages/` reads or imports from `apps/`.
- Blocks and examples run through the same lint, type-check and Vitest as components.
- The 44 marketing template stories (`templates/marketing/`) move to `blocks/marketing/` with
  `surface: marketing` and join the marketing inventory, so the site's page compositions survive
  the end of Storybook.
- Categories by task, as in Cloudscape: `auth`, `account`, `create`, `view`, `detail`, `edit`,
  `delete`, `dashboard`, `settings`, `shell`, `states`.

Also here: the sans-serif becomes **Rubik** everywhere (theme tokens, `@font-face`, Storybook, `apps/fonts`); Sora is removed.

Exit: on a throwaway branch, delete `apps/storybook`; `catalog:build`, the package tests and
`get_pattern("auth/auth-sign-in")` still pass and return the same SFC.

## M1.2 — Hygiene and the v6 major

| # | Item | Detail |
| --- | --- | --- |
| 2.1 | Inventory | One table of every component, block and example with its market name (shadcn/Radix, Cloudscape), duplicates and proposed fate (keep, rename, merge, promote, remove). |
| 2.2 | Renames | `paginator` → `pagination`, `tab-view` → `tabs`, `card-box` → `card`, `message` → `alert`, `box-grid-selection` → card-style `radio-group`, `chip` reviewed against `badge` and `tag`, chart names reviewed, and the rest of 2.1. |
| 2.3 | Single `Field` | `Field` (label, description, error, required, counter) wraps `Input`, `Select`, `Switch`, `Slider`, `TimeInput`, `FileUpload`…; the `field-*` family leaves in v6. |
| 2.4 | Promote fragments | Page header, section header, page tabs, settings section, setting row, save bar, confirm dialog become components; blocks use them. |
| 2.5 | Merge overlaps | One block per job (see the review table): drawer forms, save strategies, details pages, confirm vs delete. |
| 2.6 | Prop vocabulary | Same names for the same idea across components (`variant`, `size`, `disabled`, `readonly`, `loading`, `invalid`, `v-model`), enforced by `azion-ui-construction-standards`. |
| 2.7 | Naming check in CI | Kebab-case English ids, no synonym of an existing name, block ids match their folder, market-name map kept in the catalog for search. |
| 2.8 | Codemod + guide | `npx @aziontech/ui migrate v6` rewrites imports and props; `MIGRATION_V6.md` lists every change. |
| 2.9 | Housekeeping | Paginator `more` button (focusable, no name), Eyebrow (core spacing, `//` read aloud), `cli-templates/claude/` legacy copy removal, history-rewrite decision for personal data. |

Exit: v6 released; the codemod migrates a copy of the console with zero manual edits.

**Status: done on the branch.** Still open from it: the release itself (with M2.11); the console is on
WebKit 3.9.4, so the codemod run on its copy (M1.10 row 10) leaves a manual v3 → v6 migration, not zero
edits (M2.10 row 1); the `PhoneInput` flag data (~105 KB gzipped) has no size budget (M1.7).

## M1.3 — AI-only implementation flow

This project itself runs without approvals; this flow is how components are made **after** it.

Everything built after this project goes through it. The flow makes a correct component the only path
through CI. The **head of design** is the only human in it: they open the request and approve the
merge.

1. **Request (head of design).** An issue from a template: intent, benchmark links (Cloudscape
   `.md`, shadcn page), where it is used in the console, acceptance criteria, surface.
2. **Research and spec.** Contributor skill `/azion-ui-new` (on top of `spec-create`,
   `structure-decide`, `reuse-audit`) reads the benchmarks through their `llms.txt`/registry, checks
   the catalog for reuse, and writes `.specs/<name>.md` as `draft`.
3. **Spec review by a second agent.** A reviewer agent with a fixed checklist (naming, reuse, props
   vocabulary, states, i18n keys, RTL, responsive behavior, a11y, tokens, perf budget) approves or
   returns it; status moves to `approved` with a checksum.
4. **Build.** `component-scaffold` → component, `examples/`, tests, docs; hooks block code without an
   approved spec (`enforce-spec-exists`).
5. **Machine gates (CI).** Unit + a11y (axe) + keyboard, RTL and locale snapshots, visual tests at
   5 viewports, size and runtime budgets, type coverage, spec ↔ code checksum, catalog and docs
   regenerated, naming check.
6. **`ui-craft` review.** The contributor skill runs its full progression on the component, its
   examples and every block that uses it; findings are fixed or listed in the PR.
7. **Usage check.** A fresh agent session gets an intent-only prompt that needs the new component
   and must pick it through the MCP; the result must pass `azion-ui doctor`.
8. **PR and approval (head of design).** Generated description with the gate results, the
   `ui-craft` report and screenshots (light, dark, RTL, mobile, wide). The head of design approves;
   the merge and release-please do the rest. A rejection goes back to step 2 or 4 with their
   comments, never to a human fix.

Also in this item: the spec template gains `Internationalization`, `Right-to-left`, `Responsive`
and `Performance` sections; a block flow (`/azion-ui-new-block`) mirrors the component one; changes to
existing components go through the same gates plus a changeset that feeds the codemod.

Exit: one new component and one new block delivered by the flow with no human edits, opened and
approved by the head of design.

## M1.4 — Languages

`ConfigProvider` with `locale`; message catalogs for every built-in string (en, pt-BR; es next for LatAm); `Intl` for dates, numbers, currency, relative time and plurals; no built-in string outside a catalog (lint).

Exit: every built-in string comes from a catalog in en and pt-BR (lint), and dates, numbers and plurals go through `Intl`.

## M1.5 — Right-to-left

`dir` on the provider; logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`) enforced by lint; mirrored icons list (arrows, chevrons) vs. non-mirrored (play, logos, code); `<bdi>`/`dir="auto"` around user data (domains, IDs, code) inside RTL text; Arabic-capable font stack and line heights in the theme; RTL visual tests.

Exit: no physical direction utility left (lint); every component renders mirrored under `dir="rtl"`.

## M1.6 — Devices

Breakpoint contract in the theme; container queries for components that live in drawers, split views and cards; mobile behaviors (table → stacked rows or cards, drawer and dialog as full-height sheets, sticky actions); touch targets ≥ 24 px (44 px on coarse pointers); `pointer: coarse` and `hover: none`; ultra-wide max widths; reflow at 320 px and 200% zoom (WCAG 1.4.10, 1.4.12).

Exit: components that live in panels use container queries; touch targets and reflow rules hold at 320, 768, 1280, 1920 and 2560 px.

## M1.7 — Performance

Keep size-limit per component; add runtime budgets in Playwright (Table 1k / 10k rows with virtualization, Chart with 10k points, Tree with 5k nodes, Select with 1k options) and interaction latency; lazy loading for heavy parts (code editor, charts); SSR and hydration with Nuxt (builds on #1171); catalog split into per-pattern files and lazy loading in the MCP and lint.

Also: the catalog splits into per-pattern files loaded lazily by the MCP and the lint (it is 7.5 MB).

**Status: done on the branch.** Not done here, in M1.10: rows 18–22 (Table budgets wait for M1.9, which owns
Table; hydration; the 21 re-baselined size budgets; LogViewer announcements; Tabs panel without JS).
Code highlighting stays eager: the first paint of a `CodeBlock` needs it, and it is our own
highlighter (no engine to defer).

## M1.8 — Pattern guidelines

`guidelines.md` next to every block, Cloudscape depth: purpose, when to use / not, building blocks
(A, B, C… matching the SFC), do / don't, copy for each element, accessibility, related blocks.
`get_pattern` returns it with the SFC. Agents draft from the code; the M1.3 reviewer agent checks
them against the SFC.

## M1.9 — `useCollection` and collection components

`useCollection` (client and server modes, filter / sort / paginate / select, empty and no-match
states, filters in the URL, saved preferences) plus the components that depend on its API:
property filter, collection preferences, cards collection. Table and the `table-view` block move to it.

## M1.10 — Leftovers of Milestone 1

Everything M1.1–M1.9 did not finish. Each row closes here, before the full test pass.

Every row of this table is closed and deleted; `git log -p -- ROADMAP.md` has them.

Closed in Roadmap 1 (2026-11-16): the theme ships Rubik and Roboto Mono itself, so nothing needs publishing on fonts.azion.com. Earlier text: the Rubik files had to be published on fonts.azion.com
(until then the jsDelivr fallback serves them); the AI usage check needs a paid session to run.

## M1.11 — Full test pass

**Status: done on the branch (`m1z/m111`).** Done: every suite was run on the integrated M1 state and fixed where it failed. Commands and where they run:

- Browser suite (`packages/ui`, Vitest browser mode, Playwright 1.65.2 container, pinned in `playwright-version.json`): `pnpm test` (Chromium; Edge is the same engine), and `pnpm test:firefox` / `pnpm test:webkit` through `vitest.matrix.config.ts` (`BROWSER=firefox|webkit`). Mobile is covered by the reflow viewports (320, 768, 1280, 1920, 2560 px and 640 px at 200 % root font) on the same engines; no real iOS or Android device runs.
- 216 files, 13,739 tests per engine. Chromium, final state: 13,730 passed; the 9 misses are wall-clock checks (8 of 11 `perf-budgets.json` scenarios, Table's "mounts 10k rows" under 1 s) taken while the VM lost 55–73 % of its CPU to steal. Tree, LogViewer and Chart, which this item did not touch, missed too. The same budgets passed in this item's earlier full Chromium runs (M2.10 row 36). Firefox: 13,739 passed by shard; WebKit: 13,739 passed (shards, reflow in four name-filtered parts), after the fixes below. Runtime budgets assert on Chromium only (calibrated there); Firefox and WebKit measure and log.
- Node: SSR (`test:ssr`) 6/6; toolkit `node --test test/**/*.test.mjs` 297/297; hooks 52/52; `gates.mjs` 14/14; lint, type-check, `format:check`, `lint:ui:style` clean; `check-size.mjs` all 181 budgeted entries within budget; `gen-block-stories.mjs --check` 151 stories current; every `.vue` compiles; `npm pack --dry-run` 2,956 files, 7.4 MB, no test files; `check-migrations.mjs` 0 unrecorded additions (440 against `main`).
- Public API: `packages/ui/docs/reviews/public-api-v6.md` (in git at 855e584364) lists all 754 export paths of v6 against `main`'s 5.11.0 (694): 73 new, 31 renamed (per `src/cli/migrations/v6.json`), 650 unchanged, 13 removed (each with its `migrate v6` replacement); regenerated against `origin/main` on 2026-11-11 with no change.
- Visual (Storybook test-runner, `governance.yml` job `visual`): run locally in the same container, dark-desktop mode, shards 1–3 of 4 (shard 4 hit the 10-minute command limit): 759 tests, 111 passed; 648 failed: 334 stories with no baseline (v6 renamed or added them), 177 pixel diffs of 1–16 % and 77 height changes against the 2026-11-10 baselines, 57 timeouts (template sections whose root is not visible at screenshot time, `Embed`), and 3 `ConfigProvider` stories that threw (fixed). Of 1,025 stories, 476 have a dark-desktop baseline and 521 baselines belong to stories that no longer exist. Closing it needs CI's baseline workflow (M2.10 row 35).

Defects fixed here: Table/FlowDiagram/NavigationMenu ARIA and four skipped axe tests; Safari hydration of `ar` numbers (`intlLocale` pins Latin digits); Firefox `setPointerCapture` throwing in `ChartCard`/`BrowserFrame` drags; `PlanComparison` 10 px too wide at 320 px (button label now wraps below `lg`); Table auto-fit forcing one layout per cell (one layout per fit now; `split-view` mount 4.7 s → 0.3 s in Azion UI); `useCollection` sort building a collator per comparison; `ConfigProvider` stories naming an undefined component. Harness fixes: reflow waits for the viewport media queries, QuoteTabs waits for its transition, `switch.test.ts` loads its CSS, the all-scenes Illustration axe test gets 60 s. Budget raises are recorded in `docs/reviews/size-budgets-m1.md` (in git at 855e584364).

# Milestone 2 — Distribution, migration and audits

## M2.1 — CLI

Done: `npx @aziontech/ui add | diff | search | view | check` in `packages/ui/src/cli/`
(`blocks.js`, `query.js`, `check.js`, `source.js`, `text-diff.js`, wired in `cli.js`). `add <block>`
copies the primary SFC (and `--variant`) from the packaged `blocks/` into the router's views
directory (else `src/views` / `src/pages`, or `--dest`), checks every `@aziontech/ui/*` import
against the installed `exports`, writes `--with-guidelines` as a sidecar, records id, version,
source and checksum in `azion-ui.blocks.json` and prints the route entry; never overwrites without
`--force`. `diff` is a unified diff from the canonical block to the copy (exit 1 when different,
`--json`). `search` / `view` run the MCP queries in the terminal. `check` is the CI gate: doctor
(now also vue/Tailwind versions, theme import, lint plugin, `ConfigProvider`), v5 names through the
migration map, unknown imports, the project's ESLint (or a built-in colour and direction scan) and
blocks drifting from the canonical copy; `--json`, `--max-warnings`. Tests in
`packages/ui/test/cli/{add,diff,query,check}.test.mjs`; verified from the packed tarball in a
Vite + Vue app. Docs: `packages/ui/docs/toolkit/CLI.md`; READMEs, `AGENTS.fragment.md`,
`azion-ui-usage` and `azion-ui-page-layout` now start a screen with `add`.

## M2.2 — `llms.txt` and Markdown pages

Done: `packages/ui/scripts/build-llms.mjs` writes `packages/ui/llms/` from `catalog.json`
and the specs: `llms.txt` (llmstxt.org format, 262 linked pages), one `.md` per component (191:
import, when to use, do and don't, related, props, events, slots, sub-components, states,
accessibility, RTL, examples with code) with its API as `components/<name>.json`, one per block
(61: intents, `guidelines.md`, variants, primary SFC), ten foundation pages (tokens, color,
typography, spacing, motion, i18n, RTL, devices, accessibility, usage) and `llms-full.txt` (every
page, ~2.1 MB, 3 MB budget: block guidelines without code, first example per component).
`catalog:build` regenerates it, `catalog:check` and the `llms` gate check it, `test/llms/` tests it,
and it ships in the npm package. Skills, rules, agents and both READMEs point agents without the
MCP at `node_modules/@aziontech/ui/llms/llms.txt`. The docs site (M2.3) serves the folder as is.

## M2.3 — Docs site

Done: `apps/docs` (`@aziontech/ui-docs`, private), a Vite + Vue Router site prerendered by its
own build script (one static HTML per route, hydrated; decision DB-1) and built with Azion UI itself (`AppHeader`,
`Sidebar`, `Menu`, `Command` search on ⌘K, `DocPageHeader`, `DocProse`, `DocTableOfContents`,
`CodeBlock`, `Table`, `ThemeSwitcher`), Rubik, light/dark, an RTL toggle, in English only (decision DB-2). Pages come from the files: one per component from `catalog.json` (summary,
import, when to use / not, props / events / slots, every example from `examples/*/examples.json`
mounted live beside its Shiki-highlighted source, do / don't, accessibility and RTL from
`.specs/`), one per block from `blocks/**/block.json` (every state in a resizable iframe with 375 /
768 / 1280 / full widths, source, `guidelines.md`, `npx @aziontech/ui add <id>`), and
foundations (color, typography, spacing, radius, shadows, motion, z-index parsed from the theme's
`globals.css`; getting started, languages, RTL, layout and devices, accessibility from the README and
`rules/`). "Copy for AI" on every component and block; `packages/ui/llms/` is served at
the site root in the same layout (`/llms.txt`, `/components/<name>.md`, `/blocks/<group>/<id>.md`,
`/foundations/<slug>.md`; no `/llms/` prefix since 2026-12-19, decision LEAN-5) and every component,
block and foundation page links its `.md` as "View as Markdown". Marketing examples' `/marketing-components/…` URLs resolve to the package's
`assets/*` exports. Use `pnpm dev:docs`,
`build:docs`, `preview:docs`, `test:docs:smoke` (Playwright over every route, console errors and axe on a
sample in both themes, Azion UI findings already in `a11y-known.json` counted as known); how pages are generated and how to deploy statically is in
`apps/docs/README.md`.

## M2.4 — Generative-AI components

Done: a new `ai` component category (`src/components/ai/`, registered in the hooks and the spec
schema) with twelve spec-first components benchmarked on Cloudscape's generative-AI section and
shadcn's AI Elements (the design sample has no AI design; the Console Kit `azion-ai-chat` module was
read for the console's flow): `Conversation` (a `role="log"` with live behavior off that follows the
newest message until the reader scrolls up, and announces each finished response once),
`ChatMessage` with `ChatMessage.Actions` and `ChatMessage.Feedback` (user / assistant / system,
pending → streaming → complete / error with Try again), `PromptInput` (auto-size, Enter vs
Shift+Enter, IME-safe, Stop while generating, character limit, attachments / actions / hint slots),
`StreamingResponse` (Markdown parsed to elements, never `v-html`; unsafe links dropped; tolerant of
half-streamed Markdown; caret; numbered citations), `Reasoning`, `Sources`, `Citation`,
`SuggestionGroup`, `ToolCall`, `ActionConfirmation` (approve / deny, typed confirmation for
irreversible actions, outcome in text), `ArtifactPreview` and `ResponseLoading` (one-second delay, dots
or bar). Built-in strings in en, pt-BR and es; 108 browser tests (axe, keyboard, RTL-safe markup,
streaming, reduced-motion escapes, XSS). Examples in `examples/<name>/`; three blocks in
`blocks/ai/` — `ai-chat` (Empty, Streaming, Error, LongThread), `ai-chat-drawer` (the same
over a resource page) and `ai-action-approval` (Pending, Irreversible, Approved, Denied, Expired) —
with Cloudscape-depth guidelines; consumer skill `skills/azion-ui-ai-surfaces`. Start from
`get_pattern ai/ai-chat`. Review: `packages/ui/docs/reviews/ui-craft-m2-genai.md` (in git at 855e584364).

## M2.5 — Demos and the end of Storybook

Done: **Demos** — `apps/demos` (`@aziontech/ui-demos`, `pnpm dev:demos` / `build:demos` /
`preview:demos`) is a routed console app on mock data, every screen copied with the local CLI
(`node packages/ui/src/cli/cli.js add <block>`, recorded in `apps/demos/azion-ui.blocks.json`)
and then changed only in content: list (`shell/shell-console` + `view/view-table`) → create
(`single-page-create`) → detail (`details-page`) → edit (`edit-resource`) → delete
(`delete-with-confirmation` over the list), settings (`settings-form`), onboarding in three steps
(`onboarding-form` Organization, Plan, Profile), a deploy that runs outside the page
(`async-submit`: progress toast, then a toast with **Edit** and **Redeploy**, and the inline
outcome `Alert`) and an AI assistant (`ai-chat`). A bar switches flow, light/dark, right-to-left and
English/pt-BR (the opt-in `@aziontech/ui/locales/pt-BR` catalog on `ConfigProvider`); `?theme=`,
`?dir=`, `?lang=` work too. Building them found a CLI gap, now fixed: `add --variant` after the
primary was added keeps the existing copy and adds the variant (test in `test/cli/add.test.mjs`).
**Visual tests** — `apps/visual` (`pnpm test:visual`, `update:visual`, `update:baselines`):
Playwright over the built docs site and demos **with the real theme CSS**: the first example of
every component at `/example?path=<dir>/<file>` (a client-rendered frame; light and dark 1280,
light 390), the primary state of every block at `/frame/<state>/<id>` (light and dark 1280, dark
390), every state of `ai/*` (light and dark at 320 and 1280, right to left), every demo
route (plus the flows end to end) and `tests/geometry.spec.ts` (table presets, reorder mid-drag
beside frozen columns, `OverflowCount` open, `OtpInput` at 320, team permissions, token reveal and
account switcher at 320/1920/RTL, forced colors on eight examples): 1,100 screenshots, baselines in
`apps/visual/baselines` generated in the pinned Playwright image (`playwright-version.json`, 1.65.2), fixed clock,
`maxDiffPixels: 100`, two compare runs identical. CI: `governance.yml` builds the docs site and the
demos once (`site`) and runs `visual` in that image on four shards; `visual-baselines.yml`
regenerates baselines on dispatch. Adding an example or a block gives its docs page and visual
test from the files; only the baseline is a manual step (`/baselines-regenerate`). The styled run found
and fixed: `Table` frozen-edge fades covering the next column at rest and the drag outline / drop
line stopping at frozen cells; `OtpInput` overflowing 320 px at 8 boxes; `shell/shell-console` header
and toolbar overlapping at 320 px; `query-editor` squeezing its pane at 390 px; `CodeBlock`'s copy
button covering code in RTL; code and display fonts with no monospace fallback (theme); chart
legend and tooltip keys losing their color in forced colors. **Storybook removed** — `apps/storybook`,
its two workflows, `gen-block-stories.mjs` and the "Block stories current" gate, the story-source
hook, rule, engine and standard, the `storybook-write` skill and `storybook-writer` agent are gone;
tests use `@testing-library/user-event`; `esbuild` is now an explicit devDependency (the size check
had relied on Storybook's copy). Its static media lived in `apps/docs/public`; since M2.7 battery 2 (L3) every example imports
its media from `@aziontech/ui/assets/*` (neutral placeholders for photos), and that folder is gone.
Specs carry `## Examples` and an examples constraint instead of the Storybook ones (checksums
updated); README, CONTRIBUTING, AGENTS, `contributing/` rules, skills, commands and process docs
describe the new flow.

**Flows and the demos gate** (owner, 2026-12-10, P9 folded in here): every demo is a flow
(`apps/demos/flows.json`, written into `catalog/demos.json` `flows`), and
`npx @aziontech/ui add flow/<name>` installs its pages, the block copies they import and their glue
(`src/lib`), byte for byte what the demo runs (`test/cli/add-flow.test.mjs` checks every flow). The
demo bar's Flows menu is generated from the same catalog. `check:demos` (gate `demos`, the `toolkit`
job and pre-push) blocks: a copy that is not its canonical block (`azion-ui check --strict`), a
`.vue` outside `src/pages` and `src/blocks` other than the declared chrome (`demo-bar.vue`), an
import of a file not listed in `apps/demos/demos-allowed.json` (glue that renders no UI), a CSS
variable or import a copy takes from the demos app, a stale `catalog/demos.json` and any link,
`href` or `router.push` that lands on not-found or on an id no seed has; the Playwright crawl
`apps/visual/tests/demo-links.spec.ts` visits every in-app link of every demo route. The debt is
cleared (2026-12-11, F12-DG-6): the 13 local files moved into blocks, the 127 stale copies were
copied again after their demo edits became block options, and the 138 links land on real pages with
seeded data (the console products, settings, create, docs topics). The gate takes no exception
list: an `apps/demos/demos-exceptions-must-reach-zero.json` fails it, empty or not.

## M2.6 — Search quality

Done: search understands en, pt-BR and es through `packages/ui/src/catalog/lexicon/synonyms.js`
(synonym groups for patterns, translated names for components, stopwords; the longest phrase wins
when two groups overlap). Ranking: an exact id or name first, then the whole query as an intent,
then synonym groups (each counted once), then words in the name, components and summary; a verb
alone ("criar") favours the block that has "<verb> page" as an intent. `search_patterns`,
`search_components` and `suggest_component` take `surface`. `test/catalog/search-queries.json` holds
187 queries (89 en, 56 pt-BR, 42 es; expected top-1 and acceptable top-3) run by
`test/catalog/search-quality.test.mjs` in the toolkit tests (fails under 95 % top-1 or on any top-3
miss). Before: top-1 70.6 %, top-3 77.0 % (es patterns 11/29, pt-BR and es components 2/26).
After: 100 % and 100 %. "onboarding" and "upgrade plan" already ranked right when the set was
written (the M1 intents fixed them); both are in the set.

## M2.7 — Final AI evaluation

**Run 1 — 2026-11-12 (owner asked).** Three AI-only journeys, each a fresh agent learning Azion UI only from the package (or, for C, the repository), against 16 reference pages (4 site, 4 docs, 4 console, 4 demo). Material: `eval-m27` (references, apps, journals, `SCORES.md`, `FINDINGS.md`); side-by-side viewer at the preview server `/compare/m27/`.

| Journey | Result | Fidelity (0–5) |
| --- | --- | --- |
| A — product dev builds a console-like app | 8/8 pages (create wizard partial: block covers steps 1–2) | console 4.0 · demo 4.7 |
| B — web dev builds site + docs | 8/8 pages (docs home partial) | site 4.2 · docs 3.4 |
| C — contributor adds components | `SearchTrigger` + docs `Article`/`Reference`/`Landing` variants on branch `eval/journey-c`, gates green | — |

Changes it asks for, ranked (detail and evidence in `FINDINGS.md`): (1) real `ConsoleLayout`/`DocsLayout`/`SiteLayout` with slots, page blocks without embedded shells; (2) TypeScript that works for consumers (strict-clean sources, `.d.ts`, icons types, TS blocks, a fresh-Vite-app CI test); (3) merge `SearchTrigger`, migrate the 75 hand-copied search fields, bind ⌘K; (4) docs shell dark-mode scroller bug, theme paints `body`; (5) `useColorMode()`; (6) a consumer lint preset for `init`/`check`; (7) theme as peer dependency (no duplicate copy); (8) detail-page tabs switch content and sync to `?tab=`; (9) examples that run as pasted + a published list of marks/illustrations/diagrams; (10) block taxonomy written down and checked early; (11) local contributor commands (hooks, spec approval, per-component size/gates); (12) spec approval and catalog that survive formatting; (13) Markdown/MDX → `Doc*` path and a docs landing hero; (14) no internal agent rules in consumer docs; (15) docs outline composable with scroll-spy, `DocHeading` with its own scale, `DocProse` leaving buttons alone. Also: create wizard steps 3–4, create form submit, date sort in table-view, real photos removed from block data, Rubik on fonts.azion.com.

**Owner feedback, site (2026-11-12) — Done.** (1) _Footer extra band_: `Footer` cached slot presence in `computed()`; the server rendered the Azion mark in the signature band (no media query on the server), hydration moved it to the social row and the cached flag kept an empty framed band under the bottom bar on every AI site page (and in the `site-footer` visual baseline). Bands now read slot presence at render (also `AppLayout`, `Hero`, `LogoWall`, `SectionModule`, `Menu`); `Footer` gained `signature: 'always' | 'compact'` and `SiteFooter` places its mark in CSS only (social row from `lg`, signature band below), so server HTML and hydrated page match. Authoring check `computed-slot-presence` (row 54) and consumer lint `azion-ui/no-wrapped-page-chrome` (no bordered/padded wrapper around `SiteFooter`/`SiteHeader`). (2) _Proportional cards_: `CardGrid` `layout: 'balanced' | 'fixed'`, default `balanced` — fewest rows `columns` allows, the narrowest row width for that row count, a short last row splitting the width evenly (3 columns: 2 → halves, 4 → 2 × 2, 5 → 3 + 2, 7 → 3 + 3 + 1; 4 columns: 5 → 3 + 2, 7 → 4 + 3), same rule against 2 columns at `sm` and `mobileColumns` on phones; every `CardGrid` section gets it (`ContactHub` two channels → halves), `LogoWall`, `QuoteTabs` and `CustomerUseCases` keep `fixed`. Rules in the specs (card-grid, footer, site-footer, contact-hub), `rules/azion-ui-sections.md`, `skills/azion-ui-layout`; CardGrid `Balanced` example; visual geometry tests `card grid balanced rows` and `site footer ends on its bottom bar`. Scan of the 4 AI site pages against the references found no other Azion UI-caused empty cells or bands.

**Owner feedback, code samples and diagrams (items 4, 5, 7, 8): Done** (2026-11-12, branch `m27/fix-code`). Command vs output: `CodeBlock` `kind="output"` (flat, muted, labelled "Output", no copy by default), a leading `$ ` prompt is drawn but never copied, and `DocCodeGroup` samples take `output` (drawn as a separate Output block); lint `azion-ui/no-output-in-command` (heuristic, warn) flags `# HTTP/2 200`-style output in a shell sample; rule `rules/azion-ui-code-samples.md`, `azion-ui-usage` skill, AGENTS fragment. Language label: `CodeBlock` `showLabel`/`title` with readable names (Shell, JavaScript, JSON…); `DocCodeGroup` shows it by default. Diagrams: stacked rows centre their nodes, vertical connectors run bottom centre to top centre with the edge chip centred on the line; rows with `branches` (and rows inside a tree) keep the indented tree rail. Shell command colour: `--code-sintax-function` is `primary-700` (light, 6.0:1) and `primary-500` (dark, 5.9:1), with an AA test for every syntax colour. Proof: unit tests, `apps/visual` geometry tests (diagram centre anchoring at 390/1280, label header, Output block and command orange in light and dark).

**Owner feedback after run 1 — items 3 and 6 (branch `m27/fix-landing`).**

- Item 6, ⌘K search everywhere — Done: `SearchTrigger` (merged from `eval/journey-c`) is the one way to offer search in a header. It emits `open` on click and on ⌘K / Ctrl K, and stands its own listener down while a mounted `Command` claims the shortcut (`overlay/command/shortcut-registry.ts`). 76 hand-built search fields (button + `Kbd`, read-only `Input`, magnifier `IconButton`) in blocks, variants, examples, demos and the docs app use it; `docs-header`, `site-header`, `shell/shell-docs`, `shell/shell-site` and the `app-layout` examples carry it plus a `Command` palette by default. Rule `rules/azion-ui-header-search.md`, ESLint `azion-ui/header-search-trigger` (header with navigation and no trigger, hand-built ⌘K field, bare magnifier in a header), navigation and usage skills, AGENTS fragment, block guidelines and the `AppHeader` spec.
- Item 3, docs home — Done: `CopyPromptButton` (`@aziontech/ui/copy-prompt-button`: dark "Copy prompt" chip with single-colour Claude, ChatGPT, Gemini and Cursor marks, named in its description), `DocHero` (display title with air, deck, actions, note) and `DocAgentCard` ("Your AI agent, fluent in Azion" with the inline copy button; "Prefer the guided route?" with Agent setup over a halftone, vertical divider, stacks below `@3xl`). `shell/shell-docs` variant `Landing` is rebuilt from them with the Azion product marks and brand-colour template icons; the visual suite shoots every docs page state at 1440 and 390 in light and dark plus the agent card in view. Guidance in `skills/azion-ui-usage`, the AGENTS fragment, the block guidelines and the `DocPrompt` / `DocPageHeader` specs.

**Battery 2 — 2026-11-12. Done.** 66 pages (all 46 azion.com site pages in dark, 20 console screens in light) rebuilt by 18 headless AI builders that learned Azion UI only from the packed tarballs (an empty Vite + Vue + TypeScript app each, 2–4 pages per builder, a journal each), captured at desktop 1440 and iPhone 15 with the reference profiles, and scored 0–5 by 5 independent judges who named a cause (`ui`, `builder`, `harness`) for every deduction. Record: `packages/ui/docs/reviews/m2.7/battery-2/` (in git at 855e584364) (`README.md` method and reproduce steps, `SCORES.md`, `FINDINGS.md`, `scores.json`, `journals/`, `harness/`); reference kit in `m2.7/battery-2-kit/`; reference shots (`battery-2-ref-shots.tar.gz`) and capture tools (`battery-2-capture-tools.tar.gz`) on the preview server.

| Surface | Pages | Desktop | iPhone | Page |
| --- | --- | --- | --- | --- |
| Site (dark) | 46 | 4.00 | 3.85 | **3.92** |
| Console (light) | 20 | 4.45 | 4.12 | **4.29** |
| All | 66 | 4.14 | 3.93 | **4.03** |

Every page was built; none scored below 3; the eight pages rebuilt in both runs went from 4.09 to 4.38.

Caveats: the tarballs were packed before `be204072f` (theme as a peer dependency, `init` pins), so the run measured the package as of `95012147e` and the next run must confirm those two fixes (M2.10 row 68); the tarball shipped `docs/reviews`, and five builders read run-1 notes while two (S1b, S4c) used the kit's structure trees as section maps (now excluded from the package, L7); Rubik answers 404 on fonts.azion.com, so both sides render a fallback face and fonts were not scored (row 13); the autoplaying quote band was not scored.

Fixes it drove (one lane per line; each FINDINGS row names its lane in the Status column):

- Consumer TypeScript build: L1 `f317cb8b1` (a `types` condition on every export, typed icons CSS, a fresh `create-vite vue-ts` build of the packed tarballs in CI), W2 `eb7643281` (typed theme CSS entry), W10 `198d897fa` (`vue-tsc` pinned off the 3.3.14 regression in `init` and `doctor`), W16 `b27c56ff7` (`//` attribute values moved to script constants, compounds re-export their types), W12 `db20383f4` and W17 `fb2b7a190` (typed `Table` slots; `aria-label` on `IconButton` and `ButtonGroup` type-checks in a fresh create-vue app with no `htmlAttributes` override).
- Typed components and blocks: W21 `802dc9ed2` and W23 `a46fed69d` (Select, MultiSelect, Checkbox, ToggleGroup, RadioCards, Cards and AttributeEditor typed from the binding; Drawer and Popover declare `open` once; `focus()` on the text fields; typed compound indexes); W13 `675589e0d`, T1 `dbce2ede2`, T2 `a2f0c891f`, T3 `d2a6a7b78` (every platform, header and shell block is TypeScript, checked); B6 `f607ce32c` (blocks drop the casts).
- `init`, `doctor`, `check`: `be204072f` (theme as a peer dependency `^5.2.2`; `init` writes caret ranges; `doctor` fails on a nested theme), L2 `56b082d4f` (`init` lints source only and activates husky after `git init`; raw-colour starter stylesheets flagged), W2 (`check` runs Stylelint), W14 `6044cb972` (a `for` label passes the init preset; lint for content a component drops; client brand colours from the registry), W22 `844016189` (`doctor` accepts `@tailwindcss/vite`; `check` and `sync` find the agent bundle at a monorepo root).
- Asset imports: L3 `94cca8f70` (examples import logos, badges and illustrations from `@aziontech/ui/assets/*`; neutral `placeholder-image.svg` / `placeholder-clip.webm` for photos and clips; lint `azion-ui/no-root-relative-asset`; `apps/docs/public` and `siteAssets()` removed).
- Registries and search: L7 `84b1053c8` (every shipped illustration registered with a dev warning; asset names, labels and icon keywords in the catalog, MCP `list_assets` and llms pages; marketing page-type queries rank `shell/shell-site` and the sections; `docs/reviews` out of the tarball; ChartCard, BreadcrumbItem, PaginationButton llms pages; LineFigure sizing).
- Page layouts and page bodies: L9 `4d1a3de16` (`ConsoleLayout`, `SiteLayout`, `DocLayout`; shell blocks are thin uses of them; `SiteHeader` search opens a palette), R1 `c5cba5046`, R2 `3e11b252f`, R3 `fd73cef0e` (every console block is a page body), W18 `6496e0a1a` (page-owned breadcrumbs, fill mode), W19 `957eba5a9` (one layout story across skills and rules), W20 `7633c9430` (optional `useConsoleLayout`, route-keyed `<main>`, lint for viewport-minus-chrome heights), B4 `d7aa11377` (workspace bodies fill again), D1 `86676bdb6` (demos inside `ConsoleLayout`).
- Marketing sections: L5 `ef06bc1f9` (`SiteHeader` Login off the phone bar and `SearchTrigger` search; `SiteFooter` external links; `ClientQuotes` autoplay and `v-model`; `CodeSplit` action `kind`; `CapabilityGrid` `titleKind`; `--layout-header-height`; lint `no-gap-after-closing-section`), L6 `0acc0f4e5` (new `CardCarousel`; `Carousel` header row, `kind="cards"`, item `size`; media splits take a `widget`, `diagram` or framed image; `ConsoleMockup` `cursor` and a warning for ignored plating props), W8 `40abb0e99` (`SiteFooter` phone bar, `CardGrid` short last row at column width, `HeroSection`/`HeroFormSection` headline measure and hidden labels, `NetworkSection` floors, blog and resource-hub bands, `ProcessScroll` pinned, `CompareSupportTiers`), W6 `995937e7f` (StoryIndex reflow, `ConfigProvider` `now`, check `no-clock-in-setup`).
- Console components: `8ed6ffc6e` (`SearchTrigger` drawn at 32 px with a 44 px touch area, folds at 47rem with a tooltip; numbered `Pagination` on phones; `StatTileGroup` and `StatTile` kind, trimmed delta, sans unit; `Input` `monospace` and the filled read-only field; grey `Chip`), L8 `3b285120f` (`SettingsRow` keeps two columns; `Table` scrolls sideways on phones, `stackable` opt-in; `Chart.Bar kind="histogram"`; `SaveBar kind="centered"`; `KeyValuePairs kind="split"`; `PlanFeatureList`; `Tag severity="highlight"`; `Item kind="option"`; `Button kind="link"`; `Tabs.List align`; navigation nodes carry `href`; colour icons are `ai-cor ai-<name>`), W3 `ba8e9c977` (`CodeEditor` padded line numbers, call colouring and Vite worker docs; `Select kind="transparent"`; linked `TopologyDiagram` nodes), W15 `d4ea77ee8` (`PasswordInput`/`Textarea` monospace, `ConsoleLayout` rail state, `SiteFooter` `v-model:language`, `text-link` quiet underline, `ConsoleMockup` fragment cells clip).
- Blocks adopt the new APIs: `75c1ee140`, `c246c3d12`, `05a67d07b` (quoted mask `url()`, typed block data, `href` navigation, monospace CLI fields, centred create bars, histogram and KPI strip).
- Slot presence read at render: W4 `bd948c2a8` (19 components), W7 `d11642b27` (MenuGroup, MenuItem, Table), W10 (Input); the authoring baseline for `computed-slot-presence` is empty.
- Examples and blocks lint gates: L4 `70acb58d5` (blocks and examples pass the `init` preset; copyable code is linted and type-checked as a consumer), W11 `db4570628` (every example gated on the consumer lint, baseline 216 → 26), W17 (`azion-ui/menu-node-href` is an error).
- RTL in consumer builds: W22 `844016189` (the icon flip keys on `[dir=rtl]`, which survives Lightning CSS; `:dir()` banned in styles).
- Container scale: W9 `fa878b371` (container query variants compile from the theme's `--container-*` scale).
- Bundle size gate: W24 `6224535cf` (`gates.mjs` runs `check-size`; Button, IconButton, Input and Textarea class strings shrunk; 25 budgets raised with reasons).
- Single toast region: B5 `6ed48eed5` (page bodies raise toasts through the app's `Toaster`; the patterns gate fails a `Toaster` in a page body; previews and harnesses mount the region).
- Full-suite regressions: F1 `ab29cd3a5` (DocProse inline code wrap, CompareSupportTiers padding, split-view toolbar at 200 %, page-body tests in `ConsoleLayout`). Record: W5 `5a91c2374`.

Still open from battery 2: M2.10 rows 57–83 (art that needs design, a few component switches, toolkit bugs, flaky tests) and row 8 (the usage check), all confirmed by the next run.

**Final pass (2026-11-12, HEAD `a50719cf6`).** Gates 18/18 green, lint and type-check clean. Full Vitest browser suite (1276 files, 24,668 tests): Chromium and Firefox 24,668/24,668; WebKit 24,666, with two failures that pass when re-run alone (MapChart keyboard walk, already in the flaky register, and the 320 px reflow of `examples/doc-changelog-entry/releases.vue`, row 83). Styled visual suite in the Playwright v1.62 image with `CI=1`: the compare against the old baselines found 317 diffs (180 blocks, 90 examples, 30 demos, 17 geometry), each traced to a lane change (container scale, frame sizing from the illustration canvas `d38d5742b`, StatTile trimmed delta and sans unit, footer phone bar, page layouts) or to antialiasing; the regenerated set (409 changed, 18 added for six new examples) passes 1193/1193 and is committed in `a5d87fc4b`. `check-migrations` records the 316 public API additions (`a50719cf6`); no removals.

## M2.8 — Migrate the marketing site to the new Azion UI

**Deferred (2026-11-11, project owner):** not done in this branch; it runs later, after the v6 release. The steps below stay as the plan.

Move the site to the new major with the smallest change possible: no re-implementation.

- Run `npx @aziontech/ui migrate v6` (M1.2 codemod) on the site and apply the
  `renamed` map of `scripts/marketing-inventory.json`.
- Every entry under `removed` that the site still uses becomes a row here (what, where it is used,
  what replaces it) and is built through M1.3 before the site upgrades.
- Check: the site builds, its pages render the same in light, dark and mobile (visual diff against
  the current production), and `marketing:check` is green.

## M2.9 — Complete the component catalog and its patterns: design sample, Console Kit, Cloudscape; accessibility end to end

One goal: every component, screen and pattern the products need lives in Azion UI. Three sources, in this
order, and the order decides every conflict:

1. **The design sample first — its design always wins.** `apps/azion-ui-sample` on the
   `design/sample` branch of this repository (`console/components`, `console/pages`, `shared/ui`,
   `site/…`) holds what the design team refined most recently: application, auth, billing,
   creation, deployment, environment, firewall, form, function, home, list, marketplace,
   observability, onboarding, SQL database, workload and more.
   - **Prefer the sample over the console.** When the sample and the Console Kit both have a version
     of something, take the sample's design, never the console's.
   - **Bring in what the sample already has.** Anything the sample has and Azion UI lacks becomes a
     Azion UI component or block taken from the sample (for example the SQL database pieces), not
     redesigned from scratch.
2. **Then the Console Kit — only for what the sample does not have.** `aziontech/azion-console-kit`
   (and `aziontech/azion-new-console`); known candidates: the new Events interface, Rules Engine,
   AI Chat.
3. **Then Cloudscape's list — only for what neither has.** Still missing after the merge, among
   others: property filter and collection preferences (M1.9), app layout with tools / help / split
   panel / notifications regions, attribute editor and tag editor as components (today blocks),
   button group, file token group, tutorial panel and hotspot, board (configurable dashboard as a
   component), error boundary, and the remaining chart types (area, line, mixed, scatter) on top of
   the started family.

For each item: what it is, where it is used, which source it comes from, the Azion UI equivalent if
any, and whether it becomes a component, a block or stays product code. Every new piece goes
through the M1.3 flow, one agent per component.

**Patterns taken from the sample first: form errors and async actions.** Two screens of the
sample become Azion UI blocks and the documented standard before anything else in this item:

- **Form errors** (`/forms/error-validation`): a server rejection scoped to a section shows one
  danger `Message` above that section, saying what happened and that nothing else was lost, with
  the recovery action on it (for example _Reload connectors_); the field it concerns turns invalid
  with its own one-line reason under it. Becomes the form-error block and the rule in the
  `azion-ui-errors` and `azion-ui-form` skills.
- **Async actions** (`/forms/async-deployment`): a long action (build, deploy, any command that runs
  on its own) starts, frees the user, and reports back wherever they are, both on success and on
  failure; the page shows the status tag and the outcome `Message`. The toast that reports it
  always carries two actions: **Edit** for the item it is about and **Redeploy** (never _View
  deployments_). Becomes a block, a skill section (`azion-ui-states`, `azion-ui-errors`) and the
  catalog guidance for every build and deploy screen.

Once everything the sample holds lives in Azion UI, the sample app's own structure can be removed —
with compatibility guaranteed first: every page the sample renders (console, hub, docs, site
preview) renders the same from Azion UI components and blocks (visual diff), nothing on the marketing
or docs surface leaves without a `marketing-inventory.json` record, and every doc that links into
`apps/azion-ui-sample` (for example `contributing/docs/CONTAINERS.md`) points at the new home.

**Accessibility, end to end.** Every accessibility item (WCAG 2.2 AA, keyboard maps, focus
management in overlays, live-region announcements, reduced motion, forced colors, contrast in both
themes) is implemented and proven by tests that run on every PR, not once. Start from the open PR
that already fixes axe findings (#1169) and extend it until axe, keyboard and screen-reader checks
cover every component, block and example.

**Phase 1 done (2026-11-11).** The inventory is in
`packages/ui/docs/reviews/m2.9-inventory.md` (in git at 855e584364).
It has one row per piece of the sample, the Console Kit and Cloudscape, with its Azion UI equivalent,
decision, size and work package, plus the plan for removing the sample. The two sample patterns are
the standard now: `platform/states/form-error` (new block, rule in `azion-ui-errors` and `azion-ui-form`)
and `state/state-async-submit` (toasts and page `Alert` with Edit and Redeploy, rule in
`azion-ui-states` and `azion-ui-errors`). The missing parts of PR #1169 are ported. The accessibility
harness runs on every PR: `src/test/a11y-{blocks,examples}-{light,dark,media}.test.ts`, with known
findings in `src/test/a11y-known.json`, a list that only shrinks. Phase 2 builds the work packages
in parallel, one agent per component:
**app-layout**, **charts-2**, **editors**, **observability**, **list-kit**, **deploy-release**,
**sql-storage**, **firewall-rules**, **workload-app**, **marketplace**, **account-org**,
**site-sections** and **a11y**. M2.9 stays open until they land.

**WP editors: Done** (2026-11-11). New components, each spec-first with tests, examples, export and size budget: `AttributeEditor` (rows, per-row errors, limit, grouped AND/OR mode; `@aziontech/ui/attribute-editor`), `TagEditor` on it (saved tags marked for removal with Undo, reserved prefix, suggestions), `ButtonGroup` (toolbar with toggles and menu overflow, roving focus), `Combobox` (typeable select with free entry, groups, server search), `CodeEditor` (plain editor with gutter, markers, diff and read-only; Monaco through a `loader` prop, themed from the tokens, the plain editor as the SSR and no-JavaScript fallback), `SchemaForm` (JSON schema draft-07 subset to `Field`s with validation and `field:<path>` slots) and the composable `useUnsavedChanges` (dirty baseline, leave guard, `ConfirmDialog` props). `Tabs` items take `dirty`. Blocks: `platform/edit/attribute-editor` is rebuilt on `AttributeEditor` and has the `PasteEnv` variant; `edit-resource` has `StaleRecord` and `DangerZone`; `platform/edit/code-editor` uses `CodeEditor` for its code and schema documents. Review notes in `packages/ui/docs/reviews/ui-craft-m2.md` (in git at 855e584364); leftovers are M2.10 rows 7 and 8.
**WP app-layout: Done** (2026-11-11). New components, each spec-first with tests, examples, export and size budget: `AppLayout` (`@aziontech/ui/app-layout`: navigation, header, notifications, breadcrumbs, content, a split panel under or beside the content with a keyboard separator, and a tools or help region; it measures its own width, so below `compactBelow` navigation and tools become drawers; open state, size and position persist under `storageKey`), `DashboardGrid` (`@aziontech/ui/dashboard-grid`, `DashboardGrid.Item`: a dashboard grid with `v-model:layout`, drag, keyboard move and resize, and polite announcements; `ChartCard` inside a `DashboardGrid.Item` routes through it), `TutorialPanel` (`TutorialPanel.Provider` holds the running tutorial; the panel goes in the tools region) and `Hotspot` (step marker on `Popover`, static under reduced motion), and `ErrorBoundary` (catches a failed region, danger `Alert` with Try again, `error` event). Blocks: `dashboard/dashboard-configurable` rebuilt on `DashboardGrid`; new `state/not-found` (404, Forbidden, ServerError, ResourceNotFound); new `shell/shell-console#Notifications` on `AppLayout` (bell with unread count, notifications region, flash `Alert` with Edit and Redeploy). Review notes in `packages/ui/docs/reviews/ui-craft-m2.md` (in git at 855e584364).
**WP charts-2: Done** (2026-11-11). `Chart` (`@aziontech/ui/chart`) gains `Chart.Scatter` (dots, with `labelScale="linear"` placing numeric or Date labels by value), `Chart.Brush` (drag or Shift + arrows, Enter commits to `v-model:range`, announced), series focus with Up / Down, and mirrored axes and keys under RTL; line, area, stacked-area and mixed (bar plus line) are compositions of the existing parts, each with an example. New `GaugeChart` (`@aziontech/ui/gauge-chart`: half-circle `meter` with threshold bands, sizes, loading, empty and error) and `MapChart` (`@aziontech/ui/map-chart`: choropleth of countries and value bubbles on the `NetworkMap` dot grid, regional `view`, one-tab-stop keyboard walk, table twin, country shapes in a lazy chunk). The `view/split-view` volume histogram (EventVolumeChart) is `Chart.Bar stacked` with `Chart.Brush`; the MetricPanel is the `chart-card#metric-panel` example (`ChartCard` with `StatTile`). Review notes in `packages/ui/docs/reviews/ui-craft-m2.md` (in git at 855e584364); size raises in `size-budgets-m1.md`.
**WP observability: Done** (2026-11-11). New components, each spec-first with tests, examples, export and size budget: `DateRangePicker` (`@aziontech/ui/date-range-picker`: relative ranges re-resolved against now and absolute ranges typed as wall-clock time in a chosen IANA zone, committed on Apply; `v-model` and `v-model:timeZone`, Previous and Next with `showStep`, `min`/`max` bounds, `rangeSelectorMode`) and `Trace` (`@aziontech/ui/trace`: span waterfall from a flat `spans` list with `parentId`, a treegrid with search and `v-model:selected` details). `PropertyFilter` gains query mode, additive (`mode="query"`, `v-model:text`, `submit` with the flat token list, built-in grammar or the product's `validate` and `suggest`). Blocks: `view/split-view` has Query (query bar, `DateRangePicker`, saved and recent queries, field sidebar writing clauses), Sessions (investigation tabs: new, rename, duplicate, close, limit of five) and EventDocument (search in the event, Filter by and Exclude, copy as JSON); `analytics-dashboard#Metrics` (product tabs and one period); `code-editor#TestRun` (run pane with `Trace` and logs under a `CodeEditor`); `edit-resource#DataStream` (connector-driven destination, sampling, template in `CodeEditor`, test-record error per the form-error rule). Review notes in `packages/ui/docs/reviews/ui-craft-m2.md` (in git at 855e584364); leftovers are M2.10 rows 17 and 18.
**WP deploy-release: Done** (2026-11-11). New components, each spec-first with tests, examples, export and size budget: `TopologyDiagram` (`@aziontech/ui/topology-diagram`: columns of collapsible node cards joined by `FlowDiagram`'s dashed connectors, unbound and staged nodes, a bind control on `DropdownMenu` with `bind`, `create` and `remove` events, `v-model:expanded`, loading and empty; no node-graph dependency) and `OutcomeIcon` (`@aziontech/ui/outcome-icon`: success, danger, warning and neutral mark in three sizes, `animated` scales the disc and draws the glyph, static under reduced motion). Blocks: new `create/create-release-impact` (resources with version pick, dependency list, impact in Tree and Flow views, confirm and async run; variants Loading, Unavailable, MissingVersion, Failed) and `create/create-deploy-progress-dialog` (the drop-to-deploy path: per-setting rows, filter, Retry failed; variants Succeeded, PartialFailure, Drop); new variants `deploy-drawer#Environment`, `deploy-drawer#Dependencies` and `version-detail#Revert`. Every run ends in the async-submit toast with Edit and Redeploy. Review notes in `packages/ui/docs/reviews/ui-craft-m2.md` (in git at 855e584364); leftovers are M2.10 rows 17 and 18.
**WP a11y: Done** (2026-11-11). `packages/ui/src/test/a11y-known.json` is empty in every pass: the harness runs axe (WCAG 2.1 A and AA, contrast included) over 1,048 blocks and examples in light, dark and forced colors with reduced motion, 3,144 cases, and any finding fails. Fixed at the component: `Table` puts `role="table"` on the grid inside the scroll viewport, so toolbar, viewport, empty state, stacked select-all and pagination sit outside it (`aria-label` and friends are forwarded); `FlowDiagram.Parallel` is a `listitem` holding a nested list and an overflowing `FlowDiagram` is focusable; `Chip` clickable plus removable splits into a body `role="button"` beside the remove button; `Tabs.Item` outside a `Tabs` is a toggle button, and `closable` closes with Delete (`aria-keyshortcuts`) behind a pointer-only ×; `DropdownMenu` keeps top and bottom slots outside `role="menu"`; `NavigationMenu` items are real list items; `TriggerHost` leaves popup ARIA off text inputs; `Progress` has a default name; `Checkbox` indeterminate no longer sets `aria-checked`; contrast through `--text-primary`, the link underline, the code-block diff tint (40%), the chart's refetch dimming (marks only) and `aria-disabled` on disabled `FileDropzone` and `PickList`. Every overlay (`Dialog`, `Drawer`, `Popover`, `DropdownMenu`, `Select`, `MultiSelect`, `Command`, `Tooltip`, `NavigationMenu`, `Tabs`, Toaster) has its keyboard map and focus return written in its spec and tested (`keyboard map (spec)` blocks); the Toaster has one polite live region. Forced colors: the theme draws a 2px `Highlight` focus outline and a `SelectedItem` outline on selected options, tabs, rows and pressed toggles; `Switch` and `StatusIndicator` keep their handle and dot; `src/test/forced-colors.test.ts` checks focus, borders, selection and reduced-motion overlay entrances with `emulateMedia`. Leftovers are M2.10 rows 19 to 21.
**WP sql-storage: Done** (2026-11-11). New components, each spec-first with tests, examples, export and size budget: `FileTokenGroup` (`@aziontech/ui/file-token-group`: the files picked for upload as removable tokens with type glyph, size, optional last-modified date, progress bar, error and warning; `limit` with Show more, vertical or horizontal, focus moves to the next token on remove; pairs with `FileDropzone`) and `UploadProgress` (`@aziontech/ui/upload-progress`: the floating transfer card for upload, move and delete, header that counts finished files over one bar, per-file bar, Cancel, Retry and Retry failed, `v-model:collapsed`, an `actions` slot when done, one polite status). New block `edit/edit-schema` (Create Table drawer with ordered, keyboard-reorderable column rows and a searchable type `Select`, Add column, Insert row, Change type and Truncate table dialogs that show the SQL in a read-only `CodeEditor`; variants AddColumn, InsertRow, ChangeType, TruncateTable, Failed). `view/view-query-editor` edits SQL in `CodeEditor` (error marker on the failing line) and shows table rows in a selectable, paged `TableRoot`; new variants TableData (137 rows, bulk delete with Undo) and CreateDatabase (the sample's create page, name conflict on the field). `view/view-file-browser` gains Uploading (upload dialog with `FileDropzone` and `FileTokenGroup`, page drop overlay, floating `UploadProgress`, outcome toast with Open folder or Retry failed) and MoveObject (selection bar, Move dialog with a folder `Combobox`, move in the card, toast with Open folder). Storage and schema changes are not deploys, so their toasts carry item actions, never Edit and Redeploy. Review notes in `packages/ui/docs/reviews/ui-craft-m2.md` (in git at 855e584364); leftovers are M2.10 rows 24 to 26.
**WP firewall-rules: Done** (2026-11-11). New blocks: `view/view-rule-list` (rules grouped by phase in an `Accordion` of data-driven `TableRoot`s; reorder by drag, by Up and Down on the grip, by Move up and Move down or by typing a position, each move announced and focus kept on the moved rule; a locked default rule stays first; search turns reordering off; `Switch` turns a rule on or off in place; changes collect in a `SaveBar` and apply only after a Review changes `Dialog` that lists every moved and toggled rule per phase; variants Firewall, ReviewChanges, SaveFailed, Searching, Empty, Loading; used by an application's and a firewall's Rules tab) and `view/view-waf-tuning` (matches grouped by rule with Time range and Minimum hits thresholds, selection, and an allow `Dialog` that requires a reason; variants Allow, AllowFailed, Empty, Loading). New variants `attribute-editor#NetworkList` (IP/CIDR, ASN or countries; a pasted list becomes rows and each invalid line shows its own error) and `create-in-drawer#Certificate` (PEM paste or upload, subject, issuer and expiry read in the browser, 30-day warning, expired blocks Save). `edit/edit-rule-builder` criteria are `AttributeEditor` grouped mode with a `Combobox` variable (M2.10 row 11). Tests: `src/test/rules-list-block.test.ts`, `src/test/firewall-drawers-block.test.ts`; review notes in `packages/ui/docs/reviews/ui-craft-m2.md` (in git at 855e584364).
**WP list-kit: Done** (2026-11-11). New component `OverflowCount` (`@aziontech/ui/overflow-count`: the `+N` chip named `Show all <n> <noun>` opening a popover with summary, search past 7 items, Load more by 10, no-match line and a polite status). Six cell presets on the `Table` compound, also exported one by one (`@aziontech/ui/table-cell-<name>`): `Table.CellLink` (cross-resource link with destination tooltip, `RouterLink` for `to`, new-tab `href`; `more` for `+N` and `copyable` for the domain cell), `Table.CellId`, `Table.CellStatus`, `Table.CellTags` (as many as fit, rest behind `+N`), `Table.CellTime` (avatar plus relative time on a shared minute clock, absolute on the tooltip) and `Table.CellActions` (row menu named after the row). `Table` gains `reorderable` (grip column, pointer drag, Arrow Up / Down / Home / End, announced moves, `v-model:data` and `reorder`, locked while sorted); `Table.RefreshButton` gains `loading`, and it and `Table.Export` carry a tooltip. `Table.Export` / `exportCsv` and `virtual` rows were already on the branch and are not rebuilt. `skills/azion-ui-tables` uses the presets and adds the reorder section and the refresh pattern (keep rows while refreshing, `Updated` time, auto-refresh rules). Examples: `overflow-count/*`, `table/cell-presets`, `table/reorderable-rows`, `table/refresh`. Review notes in `packages/ui/docs/reviews/ui-craft-m2.md` (in git at 855e584364); size raises in `size-budgets-m1.md`; leftovers are M2.10 rows 27 to 29.

**WP workload-app: Done** (2026-11-11). `shell/shell-console` is built on `AppLayout` in every state (ListPage primary and DetailPage join Notifications: rail in `#navigation`, header in `#header`, no hand-written `Drawer`); `AppLayout` gains `closeNavigation` in its navigation slot scope (additive, spec and test) so choosing an item closes the compact drawer. New block variants, all on fictional data from the sample's design: `details-page#Application` (the `AppLayout` console shell with Overview, Versions, Deployments and a Topology tab on `TopologyDiagram`; binds are staged, counted on the tab row and deployed from a `Drawer` that lists them, ending in the async-submit toast with Edit and Redeploy), `edit-resource#CacheSettings` (browser and edge cache, stale and large file, tiered cache, advanced cache key) and `#Protocols` (ports per protocol, TLS, mutual authentication with a searchable trusted CA picker and an upload `Drawer`), both deploying through the same toast, `version-detail#EnvironmentCrumb` (environment then version crumbs), `multipage-create#Review` (what gets created, where it runs, what can reference it, Edit per band) and `record-table#ImportZoneFile` (BIND zone file from a dropzone or paste, parsed per line with Ready, Skipped and Error and the reason, importing only the ready lines). Behaviour and axe for the interactive states in `src/test/workload-app-blocks.test.ts`. Review notes in `packages/ui/docs/reviews/ui-craft-m2.md` (in git at 855e584364); leftovers are M2.10 rows 29 and 30.

**WP marketplace: Done** (2026-11-11). `Card` gains `kind="integration"` (additive, spec moved to template 2, `spec_version` 2): logo (icon or `logo` slot), name as a stretched link (`href`) or a button that emits `select`, "by" vendor, a three-line description, `badges`, the `installed` tag and one action in the `action` slot; strings `card.byVendor` and `card.installed` in en, pt-BR and es; examples `card/integration` and `card/installed`; budget 13.5 KB. New blocks: `view/view-template-browser` (templates on `useCollection` with one `PropertyFilter` for search, Category and Framework in the URL; one section per category of template tiles; a preview `Drawer` with facts, the README in `DocProse`, View repository and Deploy, a link into `create/create-deploy-template`; variants Preview, NoMatch, Loading, Failed) and `view/view-marketplace` (Integrations and Templates tabs; a Featured row while no filter is set; the integration catalog on `useCollection` + `PropertyFilter` with Publisher, Category, Context and Status as `Card kind="integration"` tiles with Install or Configure; a detail `Drawer` with facts, Overview, Permissions and a required Application field; an async install that follows `states/async-submit`, a progress toast, success with Configure and Open application, a permanent failure with Edit and Reinstall, plus an inline `Alert`; variants Templates, Detail, Installing, Installed, InstallFailed, NoMatch, Loading). Behaviour test `src/test/marketplace-block.test.ts`. Leftover: M2.10 row 34.

**WP account-org: Done** (2026-11-11). New components, each spec-first with tests, examples, export and size budget: `OtpInput` (`@aziontech/ui/otp-input`: one real input under segmented boxes, so `autocomplete="one-time-code"`, password managers, paste and screen readers see one field; digits or alphanumeric, `group` separators, `complete` once per full code, caret pinned to the end, left to right under RTL, named by its `Field`) and `PaymentBrand` (`@aziontech/ui/payment-brand`: the card-brand plate in theme tokens, monochrome Visa, Mastercard, American Express, Diners Club and JCB marks and a generic card glyph, brand names normalized, `decorative`; the five account SFCs that drew an inline Visa plate use it, closing M2.11 row 0.5). New blocks: `account/account-personal-tokens` (personal tokens on `useCollection` and the `Table` cell presets; create drawer with expiry date, one-time reveal `Dialog` with a masked secret and copy, Revoke and Delete behind `ConfirmDialog`; variants Empty, Loading, Failed, Created), `account/account-activity-history` (audit log: `PropertyFilter`, `DateRangePicker` period, export, preferences, `Table.CellStatus`/`CellTime`; variants Empty, Loading, Failed) and `account/account-team-permissions` (teams list with `Table.CellTags` permissions and Duplicate/Delete; variant CreateTeam is the View/Edit permission matrix as a real table with group checkboxes, filter, Select all, Edit implies View; variants Empty, Loading, Failed). New variants: `auth#MfaSetup` (steps, QR slot, copyable setup key, `OtpInput`), `auth#MfaCode` (sign-in challenge with recovery-code mode), `shell/shell-console#AccountSwitch` (header switcher, Ctrl/⌘+O, account tree dialog with search; built on the `AppLayout` console) and `change-plan-drawer#Checkout` (Due today, tax and renewal note, required terms). `PanelHeader` and `PanelFooter` carry `role="none"` (no duplicate banner or contentinfo when a panel opens over the page; M2.10 row 18). Tests: `src/test/account-org-blocks.test.ts`; review notes in `packages/ui/docs/reviews/ui-craft-m2.md` (in git at 855e584364); leftovers are M2.10 rows 35 to 39. The org-mark picker of inventory row "AccountSwitcher…" stays the `onboarding-form` composition (`RadioCards` with `Avatar`), no new component.
**WP site-sections: Done** (2026-11-11). New sections, each spec-first with tests, examples, export, size budget and a `marketing-inventory.json` record: `CapabilityGrid`, `ProcessScroll`, `StickyCarousel`, `ConsoleShowcase` (scene slot `#scene="{ tab }"`, `ToggleGroup` tabs), `CustomerSpotlight` and `CopyCommand` (`@aziontech/ui/<name>`). The design sample's Heroes, QuoteBand and PlanMatrix are variants: `HeroSection` gains `centered-band`, `compact-band`, `titleLength`, `plain` and the `#top`/`#bottom` scene slots, `LogoWallSection` gains `kind="quote"`, `PlanComparison` gains a plan `description` and band `link`s; ArticleIndex, CompareCompetitors and SectionAction already existed as `article-index-*`, `competitor-comparison` and `Button`. Docs parts `DocAccordionGroup`/`DocAccordion`, `DocCodeGroup`, `DocTabs`/`DocTab`, `DocHeading` (self-anchoring heading on `useHeadingNavigation`) and `DocCta` (the rail's closing offer). `LineFigure` ports the sample's isometric line-art engine (MIT) with 25 lazily loaded figures; `Backdrop` (`art="globe" | "map" | "network"`) draws the sample's banner backdrops on `SpinningGlobe` and `NetworkMap`. `scripts/marketing-inventory.json` records where every sample section, banner, figure, small scene and docs part went. Visual parity: 19 cases rendered from the sample's own build and from Azion UI, 3 widths × 2 themes, in `packages/ui/docs/reviews/m2.9-site-parity.md` (in git at 855e584364). `contributing/docs/CONTAINERS.md` and the reference hook no longer point at `apps/azion-ui-sample` (M2.10 row 5). Review notes in `packages/ui/docs/reviews/ui-craft-m2.md` (in git at 855e584364); leftovers are M2.10 rows 35 to 38.

## M2.10 — Leftovers of Milestone 2

Everything M2.1–M2.9 does not finish lands here as a row (from, leftover, how it closes) and closes
before the branch is closed.

| # | From | Leftover | How it closes |
| --- | --- | --- | --- |
| 1 | M1.10 | The console is on WebKit 3.9.4 (the 3.x wrapper generation): `migrate v6` rewrites 27 files and lists 1,804 `MANUAL` items in 853 files (MIGRATION_V6.md, "Field report: Azion Console"). Plugin, toast and dialog services, `field-*` and the 3.x inputs are most of it | Migrate the console by area on its own branch (services and plugin first, then forms to `Field`, inputs, overlays, tables to `Table`), re-running `migrate v6 --dry-run` until it lists no `MANUAL` item **Deferred (2026-11-11, project owner): not part of closing this branch; done later, when the owner asks.** |
| 44 | M2.9 site-sections | Visual parity covers the 19 sections and parts this package took (`m2.9-site-parity.md` (in git at 855e584364)), not whole pages: the sample's 60 site landings and its docs pages are page data rendered by `SitePage`, and no Azion UI renderer maps those `section` names and props (action arrays, scene components) to Azion UI sections yet. | With M2.8 (deferred): a page renderer over the page JSON `_id` contract the `site-*.json` examples already use, then the same capture over each sample route at 390/1024/1440 in both themes. Deferred with M2.8 (2026-11-11, owner): whole-page parity needs the site migration. M2.7 battery 2 (2026-11-12) rebuilt and compared all 46 site pages at page level (site 3.92 of 5), which measures page fidelity but is not a parity check of Azion UI renderings against the sample. The gaps it found are row 84, closed in run R4 except the capture re-run. |
| 48 | M2.5 | <https://design.azion.com/> served Storybook through `app-storybook.yml` (Azion CLI, the `apps/storybook/azion*` config: application `azion-ui-storybook`, id 1773684562, rules that rewrite every route to `/index.html`). Both are removed, so nothing deploys the docs site there; the old config is in the history (`git show 25b4897ff:apps/storybook/azion.config.mjs`). | Owner of the Azion account: add `app-docs.yml` that runs `pnpm build:docs` and `azion deploy` from `apps/docs/dist` (preset html), with a rule that serves `/<route>/index.html` instead of rewriting to `/index.html` (the site is prerendered per route), and point `design.azion.com` at it. |
| 75 | M2.7 battery 2 (full runs) | Monaco 0.57's JSON / CSS / HTML completion code ignores cancellation and reads a disposed model after an await: an app that unmounts a JSON editor within a second or two of typing gets an uncaught "TextModelPart is disposed!" in the console (the page keeps working). The test suite no longer triggers it (F2 `57d79b8a3`: completion off in that test). | Upstream: file a monaco-editor issue (check `model.isDisposed()` after each await, as its TypeScript worker does); bump monaco-editor when fixed. Owner: whoever maintains `CodeEditor`. |
| 81 | M2.7 battery 2 (W20) | `ConsoleLayout` keys its `<main>` on the route path so the page entrance plays on every route; a `KeepAlive` around `RouterView` therefore no longer keeps pages across routes (decision in `.specs/console-layout.md`; cache inside the page body). | Recorded trade-off; revisit only if the console migration (row 1) needs pages cached across routes. |
| 84 | M2.10 row 44 | Gaps the whole-page parity found in Azion UI sections: no paging in `article-index-blog`, `article-index-resource-hub` and `story-index` (they render every item; the sample shows 12 and Load more, `resource-hub` differs 91 %); no `steps-list` section (`careers-home`, `website-bundle`); `media-split-stack-section` framed-image bands about 25 % taller; sample props with no Azion UI prop (`ClientQuotes` eyebrow and title, `StatsSection` eyebrow/title/actions, `HeroFormSection` paragraphs/actions/form title/link, `HeroWithOpening` highlight, `MediaSplitSection` padding/orientation/texture, `FeatureTabs` code tabs, `ArticleHighlight` fill and interval); `FeatureWidgets`/`FeatureScroll` items take no ConsoleMockup media; no `DiagramSet` scene. Rerun on the merged tree (`19c7ef1b4`, lane demos-parity, F12-DP-4): the same rows as the lane head, no regression. | Done (run R4, lane site, 2026-12-05, DECISIONS R4-ST-1 to R4-ST-6; capture re-run in run phase 1-2, lane site-parity, 2026-12-10, F12-SP-1 to F12-SP-5): paging, `steps-list-section`, the Stats / ClientQuotes / HeroForm props and the `DiagramSet` scene landed in R4. The re-run (`packages/ui/docs/reviews/site-parity/` (in git at 855e584364), data level, 80 sample pages, 577 entries) maps 76 pages and 570 entries with nothing lost; this lane added `RecognitionMarqueeSection` item `tag` / `action` and the `RecognitionSealScene`. Left (`mediaPadded` and `step-grid` are settled by OD-1216-11 and OD-1216-10): `CodeSplit` agents tabs (`ai-gateway`, one page), `GridLightsScene` (R4-ST-1), and the pixel pass of the row-44 method before M2.8. |
| 93 | REQ-1 (2026-11-23) | Open: `gh workflow run visual-baselines.yml` returns 404 until the workflow is on `main` (GitHub dispatches only workflows on the default branch), so `/baselines-regenerate` on this branch runs locally. Run R4 (R4-BB-6): scripted as `pnpm update:baselines:local` (`apps/visual/scripts/regenerate-baselines.mjs`: the workflow's own image and digest, `--update-snapshots=changed`, `--grep`, `--all`, the review page and the changed-file list), documented in the command, the skill and `apps/visual/README.md`; checked on `example button/default` (17 passed). Recheck the workflow after the 6.0 merge. Marking optional fields with a word (the Cloudscape and GOV.UK way) is kept for later (REQ-1). | - |
| 94 | Console review (2026-12-05) | P0 Azion UI part done 2026-12-10 (run phase 1-2, lane console-p0, F12-P0-1 to F12-P0-4; memo `packages/ui/docs/reviews/console-p0-decisions.md` (in git at 855e584364)): `doctor` and `check` fail on routed pages with no blocks file and the Vite plugin warns; every block root carries `data-block`; `check --url` runs the route assertions (waivers in `azion-ui.waivers.json`); five console-review lint rules warn; `SchemaForm` labels enum values (`x-enum-labels`, `ui[path].labels`, a `oneOf` of consts) and edits JSON in a lazy `CodeEditor`, and its llms page carries Schema mapping and ui options; blocks and variants name their `products` and generic variants take product aliases in `search`, `search_blocks`, `get_block` and `add --variant`; `@aziontech/ui/utils/resource-definition`, typed view-table parts and a `Server` variant ship. Left: rows 98 to 102, and the P1 and P2 items of `contributing/docs/CONSOLE_REVIEW_FOLLOWUPS.md`. P1 and P2 partly done 2026-12-10 (lane console-p1p2, F12-P12-1 to F12-P12-12; lane console-shell, F12-CS-1 to F12-CS-4: route focus, the one-crumb warning, one toast region; lane console-calls, F12-CC-1 to F12-CC-7: the six maintainer calls decided and built, one `h1` per tabbed page and the tab in `?tab=`, sentence-case create labels, the empty-list split, SchemaForm on submit, the rail depth wording, `TableCellStatus` as a `StatusIndicator`, memo in `contributing/docs/reviews/console-calls-memo.md` (in git at 855e584364)): the P1 block contracts against API v6, the Nuxt toolkit, the detail variants and part of P2 and the second pass; what is left of P1, P2 and the second pass has a recommendation under "Status after the P1 and P2 lane" in the follow-ups file. Earlier: the documentation half of the console conformance review is on the 6.0 branch (the product map, now `skills/azion-ui-product-screens/references/console-screens.md`, the `SchemaForm` scope, Nuxt, whole-page states, the create-page decisions). The code half (checks that fail when a screen does not come from a block, `data-block`, the `SchemaForm` gaps, block contracts against API v6, missing detail variants) is listed with a proposal per item in `contributing/docs/CONSOLE_REVIEW_FOLLOWUPS.md`; nothing there is decided. | - |
| 95 | Owner request 2026-12-09 | Open: the console adopts `AgentSetupCard` (decision AOB-1). The new console (`rafaelumann/console`) renders Home with `v-model:agent-setup` bound to the `ui.onboarding` preference (`/v6/me/preferences`, api-rust 29 §29.3), drops its `/get-started` agent page, and passes `agentConnection` once the platform reports the agent's first call. The Home dashboard choice per person is api-rust roadmap 46 §46.0h | - |
| 96 | Console review (2026-12-10) | Open: pin the API v6 contract the console builds against (the review pinned 156 paths; this repository holds none), then re-check `contributing/docs/API_V6_GAPS.md`. Block guidelines name no backend (A10-DATA-1). | - |
| 96a | Pilot of the docs evals (A10-EVAL-1) | Open: `DropdownMenu.Item` ignores a `select` listener with no warning (the root owns the event), and `EditDeleteDialog` opened from a row menu needs a trigger that leaves an unnamed button. | - |
| 97 | Console review (2026-12-10) | Open, for the API team: the API v6 gaps that belong to the API roadmap (usage for Home, identity and permissions, database tables, function test runs and logs, WAF tuning, version diff, `id__in`, `search` and `ordering` coverage, OR filters, enum labels as data, and four edge-api bugs) are written as requests in `contributing/docs/API_V6_GAPS.md` (b); what the UI handles is in (a) (F12-P12-11). | - |
| 98 | Console review P0 (F12-P0-3) | Done 2026-12-10 (run phase 1-2): Connectors and Custom Pages in lane blocks-net (F12-BN-1 to F12-BN-7), `view/view-connectors` and `view/view-custom-pages`, each the list plus the create and settings page, on `defineResource`; certificate revocation lists and an environment's own page in lane blocks-sec (F12-BC-1 to F12-BC-5), `view/view-revocation-lists` (list, create and replace drawer, delete, detail page) and `detail/detail-environment` (Overview, Settings, Danger zone), both `stability: preview`, on the new `@aziontech/ui/utils/pem`. Left: the API v6 paths for the four screens, not pinned yet. | - |
| 101 | Console review P0 (console) | Open (console project): run `npx @aziontech/ui init`, record every routed page in `azion-ui.blocks.json`, start each screen from its block (product map), add `data-block` through the copied blocks, list any waived route in `azion-ui.waivers.json` with its reason, and make `check --url` pass. | - |
| 102 | Console review P0 (API) | Open (API team): the fields the blocks draw and the API v6 lacks (P1 "block contracts against API v6" in `contributing/docs/CONSOLE_REVIEW_FOLLOWUPS.md`), and a label and severity per status code so a console's `ResourceDefinition.codes` is not guessed from key names. | - |
| 106 | Phase 1-2 (2026-12-10) | Done 2026-12-10 (lane `llms-trim`, F12-LT2-1 to F12-LT2-3): `llms-full.txt` was 2,817,131 bytes against its 2,840,000 cap; the generator now cuts it to 2,336,629 (−17 %, 18 % under the cap) and `llms-full-site.txt` from 748,096 to 629,547, with every detail kept on the per-item pages. Open: if the merged lanes take it back within 5 % of the cap, cut the next sections named in F12-LT2-3 before any raise. | - |
| 110 | Console review (2026-12-10) | Done 2026-12-10 (lane MK, F12-MK-1 to F12-MK-3): `edit/edit-rule-builder` runs Save on Ctrl or Cmd Enter pressed inside a Monaco `CodeEditor` added to its form, once and without a new line (CodeEditor hands the press to the form shortcut, F12-PV-1), proven by a real Monaco test; the Monaco theme overrides the base `vs` and `vs-dark` token rules that missed WCAG AA (`operator.sql` 3.64:1 was the axe `color-contrast` finding), and `code-editor-theme.test.ts` checks every token Monaco can paint, in both themes, on the editor, the current line and the selection. Open: dark `--code-syntax-function` and `--code-syntax-comment` under APCA Lc 60 (owner). | - |
| 111 | Phase 1-2 open items (c) | Done 2026-12-10 (lane blocksnet-tests, F12-BT-1 to F12-BT-3): the list, loading, error and empty renders of `view/view-connectors` and `view/view-custom-pages` run `expectNoA11yViolations` again (F12-BN-7 follow-up, on the action column header of F12-KF-3), and the HTTP ports `MultiSelect` of `create/create-page` sits in a `Field` with a `Field.Error` (F12-KF-4 follow-up: MultiSelect already read the Field). Open: the other (c) items of `contributing/docs/reviews/f12-open-items.md` wait on a push, CI, the merge, the API or an upstream release. | - |
| 112 | Console review P0 (F12-BN-6) | Done in phase 1-2, lane collection-controls (F12-CO-1 to F12-CO-6): the public `CollectionControls` replaces the controls row of `view/view-table`, `view/view-connectors`, `view/view-custom-pages` and `edit/edit-variables`; in server mode it labels Download page-only or unavailable and names the properties the API cannot filter. Open: prune and announce tokens on such properties in `useCollection`; one wording for Download CSV and `TableExportButton`'s Export CSV; the other close copies (`detail/detail-version`, account, DNS); the `check:usage` run; and the F12-CO-7 follow-ups, each a spec change: Clear filters at zero matches (the row hides it, so a host draws its own no-match state), a disabled Download with its reason in `title` and its label in the tooltip as `TableExportButton` does, and `view/view-ticket-inbox`'s own controls row beside its extra `Select`. Done since: the demos copy (`62477c7ee`, `69af28f98`, F12-DP-2), the visual baseline of its first example (`f2b2c2907`), and the note tied to the filter: `PropertyFilter` puts a passed `aria-describedby` on its field and `CollectionControls` names its note there (F12 leftovers, F12-LO-4). Done 2026-12-13 (run F13, lane collection, F13-CA-9 to F13-CA-12): `useCollection` prunes and announces the tokens on properties the API cannot filter; one "Download CSV" wording, `TableExportButton` included; the account and DNS zone rows and `view/view-ticket-inbox` use `CollectionControls` (spec v3: Clear filters at zero matches unless `showClear` is false, the disabled reason in the Download tooltip, a `leading` slot, `showDownload`). Still open: the `check:usage` run; a second-agent review of the `collection-controls` v3 spec; `TableExportButton`, Refresh and Live show their label, not the disabled reason, in the tooltip (a table spec change); `detail/detail-version`, `account/account-activity-history` and `view/view-revocation-lists` keep their own rows, each for a reason (F13-CA-11). | - |
| 114 | Phase 1-2 open items (2026-12-10) | Done 2026-12-10 (lane followups-sweep, F12-FU-1 to F12-FU-4): one list of what every phase 1-2 lane left open, merged and unmerged, classified in `contributing/docs/reviews/f12-open-items.md`; its small items are built (the shell's Create links to the create hub, the shell regions' sources, five guideline and skill gaps of the console review). Open: the (b) items there, each a lane, and the (c), (d) and (e) items with what they wait on. | - |
| 116 | Console review (2026-12-10) | Done 2026-12-10 (lane starter-e2e, F12-SE-1 to F12-SE-6): `test:starter-e2e` packs the packages and runs a create-vite app, a create-nuxt app and a create-vue app on ESLint 9 through `init`, `add`, `diff`, `doctor`, `check`, lint, the pre-commit hook, `build` and a render checked by `check --url`; the run fixed the Nuxt page language, the triple-slash directive in `env.d.ts` and the blocks under `noUncheckedIndexedAccess`. CI: `starter-e2e.yml` runs it every night and by hand in the Playwright image (run F13, F13-CA-1); not a required check. A full run in the pinned image passed all three apps on 2026-12-13; the first scheduled run happens once the workflow reaches `main`. Open: open an issue when a nightly run fails (CI7). | - |
| 118 | Owner call 2026-12-10 (F12-OC-1) | Since 2026-12-16 part of "Plan to launch" item L.8, which covers every preview component and block (OD-1216-13). Open, at the launch stage (M2.11 item 0.7): promote the preview blocks `view/view-revocation-lists`, `detail/detail-environment`, `view/view-connectors` and `view/view-custom-pages` to GA. Each gets a design review against a sample, then its own promote PR. Until then they stay `stability: preview`. | Each block's promote PR merged, or the block kept in preview by the review. |

## M2.11 — Close the branch and merge into `main`

**Owner decision (2026-11-11):** the merge into `main` and the release happen only when the owner asks. This item prepared the branch and stops before the merge.

**Keep the branch merged with `main` (owner, 2026-11-15).** Whenever `main` gets a new release, merge `main` into this branch and push. While the PR conflicts with `main`, GitHub runs none of its checks (that happened from 2026-11-12 to 2026-11-15). In a conflict the branch's version wins; from `main` take only a fix the branch does not have yet, rewritten to v6 (no Storybook, examples, spec template 2; regenerate `catalog.json` and `llms/` instead of merging them).

**Ready to merge (2026-11-12).** PR #1170 (`feat/webkit-ai-ready`) is up to date with `main` (merged the 5.11.x/5.12.0 releases, #1172 NetworkSection floor columns and #1174 `ClosingCallToActionTemplates`, adapted to v6: no Storybook, examples in `packages/ui/examples`, spec template 2, logical utilities, size budget, marketing inventory, catalog and llms) and GitHub reports it `MERGEABLE`. Governance Pipeline green on every job, Vitest and visual shards included: <https://github.com/aziontech/webkit/actions/runs/43142543861> (head `9698c4960`; later commits are tests and this text, see the PR checks).

Rows, re-checked against the code:

- 0.0 CI red: closed. Spark-chart stylelint and the toolkit query pass; the merged head was red for other reasons, all fixed: TableCellTime and FileTokenGroup dates hydrate from a server in another time zone (UTC until mounted), the SchemaForm example seeds nothing during render, FlowDiagram connectors read TopologyDiagram's branches again, the ErrorBoundary pt-BR test passes the opt-in catalog, the EnvironmentCrumb test expects its below-md row, MultiSelect mounts inside its budget, `ClosingCallToActionTemplates` reflows at 200 %, `build:docs`/`build:demos` build `@aziontech/icons` first, `dompurify` is overridden to 3.4.17 (audit clean).
- 0.1 Per-ticket PRs: closed. #1162–#1165 were closed unmerged by their author on 2026-11-10; their commits (ENG-50004 to ENG-50007) are on this branch.
- 0.2 Signed commits: `main`'s ruleset requires verified signatures, linear history, an up-to-date branch, the Governance Gate and OSSF Scorecard checks and code-owner review (two approvals, one from the `.github/**` owners team since the branch touches workflows). The branch's 330+ commits are unsigned; a squash merge from GitHub creates one signed commit, so no history rewrite is needed.
- 0.3 Visual baselines: closed. Rebuilt docs and demos and ran the styled suite in `mcr.microsoft.com/playwright:v1.62.0-noble`: examples 736 (new `closing-call-to-action-templates` baselines, `topology-diagram` re-shot with its connectors), blocks 298, demos and geometry 91 (one flaky, M2.10 row 52); CI's four visual shards passed.
- 0.4 Address autofill: the account blocks name every field (`address-line1` added where it was missing); the owner confirmed on 2026-11-16 that 1Password fills Country, State and City (M2.10 row 53, done).
- 0.5 Card-brand hex: done (WP account-org).
- 0.6 Hook tests: 44 of 44 pass and run in the gates.
- 0.7 Preview blocks to GA (F12-OC-1, owner 2026-12-10): before the merge, a design review of `view/view-revocation-lists`, `detail/detail-environment`, `view/view-connectors` and `view/view-custom-pages` against a design sample, then one `feat(ui): promote <Name> to GA` PR per block the owner approves. They stay `stability: preview` until then (M2.10 row 118). Since 2026-12-16 every preview component and block gets this decision: "Plan to launch" step 4, item L.8 (OD-1216-13).

Full pass on the final state (logs in the M2.11 scratchpad): gates 15/15; toolkit 332/332; hooks 44/44; SSR 6/6; lint, type-check (package and `apps/docs`), docs lint, format, stylelint, `check-size` (254 budgets), `check-migrations`, compile-all (0 failures), `build:docs` and `build:demos` all pass; `npm pack --dry-run` 4,429 files, 11.3 MB. Vitest browser: Chromium 301 files, 23,398 tests passed (wall-clock budgets included, M2.10 row 35); Firefox every file of `src/test` and `src/components` (reflow 7,280/7,281); Azion UI 292 files, 16,027 tests plus reflow 7,280/7,281; the one reflow miss on both is M2.10 row 51.

Owner, to finish (the runbook has these steps in order, with a check for each):

1. Regenerate the screenshots: run `/baselines-regenerate` on PR #1170 after the last change lands and commit the artifact to the branch, so the styled visual suite matches the branch (the wider drawers of row 89, the new examples and `Trace` of row 85, the sample data of row 86). The merge waits for the visual shards to pass on those baselines.
2. Approve and squash-merge PR #1170 into `main` (squash keeps history linear and signed), with a squash message that marks the breaking change (`feat(ui)!: …` or a `BREAKING CHANGE:` footer) so release-please proposes 6.0.0; then merge the release PR it opens to publish.
3. Docs site: deploy `apps/docs` to design.azion.com (M2.10 row 48).
4. Deferred by decision: M2.8 (marketing site migration) and the console migration (M2.10 row 1). M2.7 ran (run 1 and battery 2); its fix lanes landed after the pass above, and the final pass on that head is recorded under M2.7.
5. Open M2.10 rows: see "Plan to launch", step 2 (checked 2026-11-19).
6. Before merging 6.0 into `main` (SRC-1, 2026-12-19): create the sync-base GitHub App, add the secrets `SYNC_BASE_APP_ID` (the App's Client ID) and `SYNC_BASE_APP_PRIVATE_KEY`, turn on "Allow auto-merge" in the repository settings, set the `main` ruleset's required checks to the `pull_request` run, and optionally turn on a merge queue. After the merge, `base-ref.mjs` prints `main` and the docs need no edit.
7. SRC-1 follow-ups, not owner work (deferred 2026-12-19): stop committing `packages/ui/llms/` and generate it where it is read (publish and docs build), so no branch or merge ever carries it, and add a prune mode to `pnpm sync:base` for stale keys in `spec-coverage-exempt.json` (today it lowers `MAX_ASSERTIONS` and prunes baselines, but leaves exempt keys to a hand edit).

Exit: merged into `main` and released.

## M2.12 — Whole pages, demo areas and starters

**Owner decision (2026-11-15), after a market study.** Components and blocks are not enough: the
market also ships whole-page examples (Tailwind Plus page examples and templates, shadcn Examples,
Untitled UI, Cloudscape's 33 console demos), starters to begin a new app from (Tailwind Plus
templates, Supabase starter apps, `shadcn init`, Vercel templates) and demos that run online.
Only Cloudscape has a tested demo like `apps/demos`; none of the references shows the product
app, the marketing site and the docs in one demo. **Runs before the 6.0 launch, after the branch is stabilized and the leftovers close** (owner, 2026-11-19; it was after the
launch since 2026-11-16), each piece through the M1.3 flow. It checks every component, block and doc
in real pages before the release.

| # | Item | Decision | Scope |
| --- | --- | --- | --- |
| P2 | Marketing website | Do — built in run R4 (lane site, 2026-12-05): `page/page-home`, `page-pricing`, `page-product`, `page-blog`, `page-contact` blocks (R4-ST-7, R4-ST-8), the demos' `/site` routes (`apps/demos/src/routes/site.ts`), `apps/visual/tests/site-demos.spec.ts` (baselines recorded), the `azion-ui-site-pages` / `azion-ui-product-screens` skill and rule updates and `contributing/docs/PATTERNS.md`. Left: visual baselines, the user journeys beyond the five routes, the capture and diff tools, and E13 (no spec in the repo, R4-ST-10) | Home, pricing, product, blog list and contact pages built from the sections JSON (`{ _id, props }`) the Azion site writes; visual baselines and an end-to-end test per route. Folds in section D of the round-2 site request (owner, 2026-11-16): one ready-made page composition per page type (`blocks/site/*`), the user journeys, the `azion-ui-site-pages` and `azion-ui-product-screens` rules and skills, `contributing/docs/PATTERNS.md`, the site and product capture and diff tools (repo-only scripts), the product-page builder check (E13) and the page → sections → example table. |
| P6 | Demo online | Prepared (R4, lane demos) | Publish the demos with the docs site and link them from every block page. Prepared, not deployed: `build:demos:docs` (base `/demos/`), copied into the docs `dist/demos`, served by the workload rule, linked from block pages; the next docs deploy publishes it (R4-DM-5). |

Exit: P1–P8 shipped, each demo route screenshotted and tested end to end, and `create` covered by
the consumer smoke test.

## M2.13 — External audit (2026-11-16): close the gaps, then launch

Six independent agents audited the pushed branch from scratch (no access to our notes): code quality 7/10, performance 6/10, docs and AI tooling 6.5/10, and three AI builds on Azion's live APIs (product site and docs, dashboard and metrics, storage and events) scored 8, 8 and 7, all working. The work splits in two roadmaps.

**Roadmap 1 — close the gaps now, on the branch** (no merge, no publish), in this order:

1. Every app ships the styles of every component (104 KB gzip): generate styles from the app's own files and add a CSS size limit.
2. The default font 404s on fonts.azion.com: ship the font files inside `@aziontech/theme`.
3. `@aziontech/icons` installs its font builder (164 packages, 44 MB) and ships build logs: move the builder to devDependencies, drop the logs.
4. Tests are not type-checked (692 errors, 32 tests on removed props): type-check tests in CI and fix them.
5. Blocks embed sample data and variants are near-copies: blocks take data through props or a small adapter, variants become small diffs, one example wired to a real API.
6. Overlays use `placement` (left/right) and `side`/`align` (start/end), and positioning ignores RTL: one direction-aware `side`/`align`/`sideOffset` API.
7. The naming check reads names, not values: add value-set and model-shape rules and fix what they find.
8. `build-catalog.mjs` strips backticks in 24% of guidance lines: fix it and test balanced code spans.
9. Docs that contradict the code (`kind` in the MCP, light-by-default theme, `titleKind`, the console shell path, a lint-blocked icon class, the `select-root` import): one pass plus a test that type-checks docs snippets.
10. 251 dead "API as JSON" links in `llms/`: point them at the sibling JSON.
11. Docs blocks carry their own layout and pages cannot feed the outline: make them page bodies and let pages register headings.
12. The compound `Table` import costs 47 KB vs 9.8 KB for the parts: load heavy parts on demand or lead the docs with part imports.
13. Missing console pieces: token sign-in variant, relative time-range composable, file preview, CORS/proxy and query-explorer guides.
14. `Tree` renders every node: virtualize the visible rows.
15. Minor: chart time-axis ticks and series colours in light mode; Select empty value; `Table.CellLink` icon on in-app links; `azion-ui init` downgrades `vue-tsc`, adds hooks without git, keeps the Vite starter CSS; trim AI payloads and ship block sources once; align the testing rule with the tests; search phrases ("pick a region", avatar menu, code snippet, tag input).

**Roadmap 1 status (2026-11-16): done on the branch.** All 15 items above landed (lanes css, pkg, testtypes, blocks, overlays, naming, catalog, docs, docsblocks, perf, fixes, console, init), plus the chart palette chosen on 2026-11-14 (series 1..8, indigo sequential, orange/blue diverging, 8 slots), toast start/end positions, `--text-brand` for the Eyebrow (the logo orange in light and dark, an owner-accepted contrast exception since 2026-11-16), SVG optimization (package 36 → 32 MB unpacked, gated) and the demos on the block data contract. A review of every decision from 12–16 Nov found 31 missed or half done; all were fixed: the fresh-app CI check, Drawer opens large, no navigation in drawers, accepted block renames (`error-page`, `events-explorer`, `domains-card`), `IntegrationCard` split from `Card`, every page section ends in `-section` (old page-JSON ids still resolve), illustration aliases removed, `DocSteps.Step`, status marks in mark-weight colours, APCA in the rules with an exceptions table and a test, the console API's chart-palette contract, rows 60/61/63/76/78/83. Gates 21/21, toolkit 834/834, browser suite 28,606/28,610 (known flakes in `contributing/docs/KNOWN_FAILURES.md`). Open: Proto Mono stays out of the package (paid font). Long names in the version-detail tables now end in an ellipsis (2026-11-17).

- Command highlighting cost (open, 2026-11-16): fuzzy ranking and match highlighting re-render every changed row per keystroke; `command-1k` update is ~340 ms locally and ~800 ms on CI, so its budget moved 550 → 1000 ms (3x rule). Make highlighting cheaper (render highlights only for visible rows, memoize match ranges) and bring the budget back down.

**Pending before the merge to `main` (owner, 2026-11-23).** Since 2026-12-16 these steps, in order with the rest of the launch, are in [`contributing/docs/RELEASE_RUNBOOK.md`](./contributing/docs/RELEASE_RUNBOOK.md). The security suite (`security.yml`, `CI.md` § 3.7 and § 7) is in the files; these steps are not, and #1170 does not merge until each one is done:

1. A repo admin turns on **private vulnerability reporting** (Settings, Advanced Security). Check: `gh api repos/aziontech/webkit/private-vulnerability-reporting` answers `{"enabled":true}`.
2. A repo admin turns on **Dependabot alerts** and **Dependabot security updates**, so the npm entry in `.github/dependabot.yml` can open its security pull requests. Check: `gh api -i repos/aziontech/webkit/vulnerability-alerts` answers `204`.
3. A repo admin makes sure **code scanning** accepts uploaded SARIF (CodeQL default setup stays off; Semgrep, osv-scanner and Gitleaks upload from `security-main.yml`). Check: after the first run on `main`, `gh api repos/aziontech/webkit/code-scanning/analyses` lists the three tools.
4. A repo admin keeps **"Governance Gate"** and **"OSSF Scorecard"** as the required checks of the `main` ruleset; the security suite blocks through the first, and the Scorecard now blocks below 8.
5. A repo admin applies the **npm publish gate** below (the `npm` environment, the tag ruleset); that one is needed before the first publish.
6. The **Azion Security Office** confirms the three points of `CI.md` § 7: running the same tools here is how Azion UI complies, the 40 Gitleaks findings in the history need no rotation, and `security@azion.com` is the address `SECURITY.md` publishes.

**Roadmap 2 — merge and launch 6.0 on main** (after Roadmap 1 and steps 1–3 of "Plan to launch", owner 2026-11-19): bring the branch up to date with `main`; screenshots and checks in CI (Governance Gate, OSSF Scorecard); two code-owner approvals and squash-merge #1170 as `feat(ui)!: Azion UI 6.0` with the `Budget-raise:` lines; merge the release-please PR (expected Azion UI, Theme, Icons and azion-ui-mcp, all 6.0.0 — closes "the packages still say 5.12.3"); publish the four packages, `@aziontech/ui-mcp` for the first time after confirming the CI npm token may create it (closes "the AI helper can't be installed"); fonts, docs site and demos online; verify as a new user (`init`, MCP starts, `doctor` clean) and re-run the AI build test on the published packages; announce `MIGRATION_V6.md` and `azion-ui migrate`; the token export with values (light and dark pairs and a one-line purpose per token, fed to `catalog.json` and the MCP `list_tokens`, so agents learn values and not only names; owner, 2026-11-16; done on the branch in bd4708f44, the theme utilities added in run R4, R4-TH-4). Last, when the owner hands the project over: the UXE manager defines the design team's GitHub handle, and it is added to `CODEOWNERS` for the specs, examples and visual baselines (owner, 2026-11-16).

**Last step of the 6.0 release, before the first publish (owner, 2026-11-20): turn on the npm publish gate in GitHub.** The publish workflows already require the `npm` environment and only run from `main` or the package's own tag, but those checks live in the workflow files; until the repo settings exist, a write-access account can still publish unreviewed code. A repo admin: (1) creates the `npm` environment with required reviewers and a deployment policy limited to `main` and the release tags, (2) adds a tag ruleset so only release-please and admins can create or move the `v*` release tags, (3) turns on private vulnerability reporting and Dependabot security updates. Then confirm with `gh api repos/aziontech/webkit/environments` (the `npm` environment listed) and `gh api 'repos/aziontech/webkit/rulesets?targets=tag'` (one ruleset). Audit round 4 finding, the one major item left open on purpose.

After 6.0 goes live: clean `azioncorp/azion-ai-toolkit` — remove the design content now owned by Azion UI and point it at Azion UI (prepare the branch and diff; open the PR only after the owner's explicit OK). Since 2026-11-16 the design source of truth is Azion UI (owner, C10): the toolkit's Web Design Guide is rule `rules/azion-ui-site-pages.md` (SD-01 to SD-25), its site and product designer skills are `skills/azion-ui-site-pages` and `skills/azion-ui-product-screens`, its principles, where-to-check map and project contract are in `packages/ui/docs/GUIDELINES.md` and `docs/toolkit/CLI.md`, its ownership table is in `contributing/docs/PROCESS.md`, and the visual part of its brand guide is in `.specs/brand.md` and `rules/azion-ui-tokens.md`. The toolkit PR removes:

- `teams/design/knowledge-base/web-design/`, `design-system/` and `product-design/` (18 files);
- `teams/design/skills/site-designer/` and `product-designer/` (6 files);
- the structure and design parts of `teams/marketing/skills/product-page-builder` and `solution-page-builder`: block order, counts, Never lists and field rules in `reference/page-pattern.md`, `reference/pending-components.md`, the label table and line limits in `reference/copy-rules.md`, `reference/illustrations.md`, `scripts/build_band_illustration.py`, `scripts/measure_text_lengths.js` and the structural part of `scripts/audit_product_pages.py` / `audit_solution_pages.py` (content sourcing, prerequisites, engineering spec, copy review and translation stay);
- the Foundations, Logo, Color, Typography, Photography and Design Generation sections of `teams/marketing/knowledge-base/brand-guidelines/brand-design.md` (voice and message stay);
- `site-designer`, `product-designer` and the three design KBs from `profiles/design.json`, with `obsidian-map/` and cross references updated; `azion-brand-voice` § CTAs aligned to Start for free / Docs / Talk to sales.

**Deferred and open (owner decisions 2026-11-12 to 2026-11-16; tracked in [`contributing/docs/DECISIONS.md`](./contributing/docs/DECISIONS.md)):**

Every row of this table is closed and deleted; `git log -p -- ROADMAP.md` has them.

## M2.14 — One official guide to building components and blocks (owner, 2026-11-20)

**Why.** How to build a component or a block is spread over a dozen documents, written at different
times. The rules that came out of the last audits and reviews (keyboard, accessibility, layout,
quality) were each added where they were found: in a rule file, in a skill, in a spec or in a row of
this ROADMAP. A new component is only right if its author finds all of them. This milestone joins
them into one official guide, so every new component and block comes out right the first time.

**When.** After steps 1–3 of "Plan to launch", when the audits and the whole pages have stopped
changing the rules, and before the first new component after the launch. It does not block the
merge of 6.0.

**What is spread out today** (checked 2026-11-20):

| Where | What it holds |
| --- | --- |
| `CONTRIBUTING.md` (494 lines), `AGENTS.md`, `contributing/AGENTS.md` | the flow, what to regenerate, the hard rules, the hooks |
| `packages/ui/AGENTS.md` | package notes |
| `contributing/docs/COMPONENT_REQUIREMENTS.md` (1,090 lines) | the component pattern; still has old names (`Portal`, `Overlay`, M1.10 row 11) |
| `contributing/docs/PROCESS.md`, `TOKENS.md`, `SECTIONS.md` | process map, tokens and animations, page sections |
| `contributing/commands/component-new.md`, `block-new.md`, `component-create.md` | the AI flow, step by step |
| `.specs/_template.md` | the spec, template 2 (languages, right-to-left, responsive, performance) |
| `contributing/rules/` (28) and `rules/` (34, shipped to apps) | each standard on its own |
| `contributing/skills/ui-craft` and `skills/azion-ui-*` | the review and the consumer guidance |
| `apps/docs/README.md` | how docs pages are written (Do / Don't) |

**What the guide must carry** — everything added recently, with the check that enforces each one:

- **Keyboard:** the keyboard standard (`rules/azion-ui-keyboard.md`), `use-shortcuts` and the
  shortcuts dialog, Esc cancels a full-page create, Cmd/Ctrl + S saves where a `SaveBar` shows,
  keycaps only on a fine pointer, and the keyboard sweep in `apps/visual` (baseline only shrinks).
- **Accessibility:** WCAG 2.2 AA and APCA together, the accepted exceptions
  (`a11y-accepted.json`, `rules/azion-ui-tokens.md`), axe in every test, focus trap and restore,
  `aria-label` written kebab, touch targets, finite settle for decorative loops (WCAG 2.2.2), no
  zoom on phone inputs, required on the label and invalid only after a failed submit.
- **Layout and quality:** never double a line, two filled rows never touch, never stack regions
  flush, texture behind text only, one orange, one height for heading actions, overlays closed on
  load, the page layout and navigation levels, header search, a container query never on its own
  container, no double flip in right-to-left.
- **Content channels:** a content component works in Vue, Markdown and page JSON, and its docs
  page shows all three (with the outcome of "Plan to launch" 1.3 and 1.6).
- **Naming, props and API:** the naming standard, prop vocabulary, `defineModel`, events
  `(event, item)`, slots, test ids, compound API and the `-root` export.
- **Quality gates:** template-2 spec, second-agent spec review, `ui-craft` review, the usage
  check, size and performance budgets, example data, no prose comments, Do / Don't in docs.
- Whatever "Plan to launch" 1.1–1.6, 2 and 3 add before this runs.

**What to build:**

1. **One guide, two doors.** One page on the docs site, "Build a component or a block", in order:
   request → research and reuse → spec → review → build → tests → examples → gates → `ui-craft`
   review → usage check → PR. Each step says what to do, shows a Do / Don't, and names the gate that
   checks it. People read it on the site; agents get the same file (the commands and skills link
   to it instead of repeating it).
2. **A checklist per kind of piece:** component, composition component, content component (three
   channels), page section, docs component, block. Each lists only the rules that apply to it.
3. **Rules stay the source; the guide links them.** No rule is copied into the guide. Each item
   names its rule and its gate, so a rule change does not leave the guide behind. A test fails
   when a rule in `standards.mjs` is not reachable from the guide.
4. **Cut what is stale or repeated.** `COMPONENT_REQUIREMENTS.md`, the hard rules in
   `contributing/AGENTS.md` and the steps in `CONTRIBUTING.md` either move into the guide or link to
   it. Old names (`Portal`, `Overlay`, `Sheet`, `kind`) go.
5. **Prove it.** A fresh agent builds one new component and one new block from the guide alone;
   they pass every gate and the `ui-craft` review with no finding the guide does not cover. What
   it misses goes into the guide.

**Done when:** the guide is on the docs site, every command and skill points to it, the stale
documents are gone or link to it, the coverage test passes, and the fresh-agent run passes.

**Status (2026-12-05, run R4 lane guide, R4-GD-1 to R4-GD-7):**

| Item | Status |
| --- | --- |
| 5. Prove it | Block half run 2026-12-05 in a sandbox (`settings/settings-webhooks`, not merged): 18 guide gaps, all closed in the guide, `rules/blocks.md`, the hooks and `check:blocks` (R4-FA-9, R4-FA-10, R4-FA-12); the per-block package budget is settled (R4-OD-3). Component half run 2026-12-10 (`file-size`): 22 guide gaps, all closed in the guide, the spec template, four rules, four skills and `component-create` (`packages/ui/docs/reviews/guide-component-run.md` (in git at 855e584364), F12-GD-1 to F12-GD-5). `file-size` is on the branch (F12-FS-1 to F12-FS-4): English string in `en/file-size.ts`, `typecheck:ui` and `test:ssr` pass, six blocks render their sizes with it, usage check resolved in `--dry-run`. Its visual baseline is recorded (`6e558c074`). Open: the paid usage-check run (needs the owner's spend authorization, as A8-X01-7) |

## M2.15 — Generative UI (owner, 2026-12-02)

**Why.** An AI agent or a chat should be able to show Azion UI components, not only text and JSON. Three levels exist on the market: **controlled** (the app picks a component for each tool), **declarative** (the model writes a tree of catalog components and the app draws it) and **open-ended** (a tool server sends HTML that runs in a sandbox, MCP Apps). Azion UI already covers the open-ended level (`McpAppFrame`) and the TanStack AI parts; this milestone adds the other two. Decisions GU-1 to GU-7.

Every row of this table is closed and deleted; `git log -p -- ROADMAP.md` has them.

**Done when:** a model in the demos assistant answers with a tree of catalog components that renders, validates, passes axe and acts only through the app's allow-list.

### Phase 6 — which components can join the generative catalog

A component joins when a model can draw it from JSON alone and the view only shows it: every prop is data JSON can carry, nothing on it collects input, and it never opens over the page. Each one still passes `check:generative` and `src/test/generative-ready.test.ts` (required props only, streaming partials, hostile strings, axe) before it lands; one that fails stays out and is named in the PR. Read from each component's props, models, slots and events on 2026-12-03.

**Wave A — ready as they are (19 components, 33 names).**

| Component | Names | What an answer uses it for |
| --- | --- | --- |
| `Avatar`, `AvatarGroup` | 2 | who did something, who is on a team |
| `BentoGrid` (+ `BentoGridCell`), `CardGrid` (+ `CardGridCell`) | 4 | lay tiles and cards side by side; A2UI `Row` and `Column` map to them instead of being flattened |
| `CopyButton`, `CopyText` | 2 | copy a value from the answer (a key, a command); the copy stays in the browser and sends no action |
| `CurrencyAmount` | 1 | a price or a bill total |
| `Eyebrow` | 1 | a short label above a group |
| `Item` (+ `ItemActions`, `ItemContent`, `ItemDescription`, `ItemFooter`, `ItemGroup`, `ItemHeader`, `ItemList`, `ItemMedia`, `ItemSeparator`, `ItemTitle`) | 11 | lists of resources with a title, a description and a catalog `Button` |
| `Kbd` | 1 | a keyboard shortcut in a how-to answer |
| `MessageThread` (+ `MessageThreadGroup`, `MessageThreadItem`) | 3 | a support ticket or a comment thread |
| `OutcomeIcon` | 1 | passed or failed beside a check |
| `PaymentBrand` | 1 | the card on file |
| `PlanFeatureList` | 1 | what a plan includes |
| `PriorityTag` | 1 | the priority of a ticket |
| `Separator` | 1 | divide two parts of one answer |
| `StatusCode` | 1 | an HTTP status in a request breakdown |
| `ThirdPartyLogo` | 1 | the vendor of an integration |
| `Timestamp` | 1 | when something happened, in the reader's locale |

**Wave B — join after a small change (12 components, 16 names).** The change keeps the component's API for apps; the chat entry leaves out the props and models it does not need.

| Component | Names | Change before it joins |
| --- | --- | --- |
| `Tabs` (+ `TabsList`, `TabsTrigger`, `TabsContent`) | 4 | the model seeds the open tab; the reader switches tabs locally, like `Accordion` |
| `Stepper` (+ `StepperStep`) | 2 | show-only: the current step comes from the tree, no stepping |
| `Tree` | 1 | read-only: no rename, load-more or selection in the chat entry |
| `CardList` | 1 | no selection model in the chat entry |
| `Trace` | 1 | spans as data with a cap; selection, range and view stay local |
| `LogViewer` | 1 | lines as data; its cap is above the 50-item default (an exception in the catalog with the reason); search and level stay local |
| `ContributionGraph` | 1 | a year of days is above the 50-item default (cap exception); the selected day stays local |
| `MapChart` | 1 | `formatValue` is a function: the chat entry takes a format word (`number`, `percent`, `bytes`) instead |
| `ChartCard` | 1 | a framed chart only: no move or resize (those belong to a dashboard) |
| `Link` | 1 | opens only through the `openUrl` action the app checks, like `Button` (an `actionableReason` in the registry) |
| `QrCode` | 1 | the encoded value passes `safeHref` |
| `IntegrationCard` | 1 | its `select` becomes a catalog action; the logo comes from `ThirdPartyLogo` by name |

**Media, done (4, GU-17).** `FilePreview`, `ImageGallery`, `VideoPlayer` and `AudioPlayer` joined the catalog on 2026-12-03 with the market rule for model-written media: every media URL is `https://` or a path on the app (one schema pattern, checked by `check:generative`, the validator and the MCP server); which hosts may serve it is the app's Content-Security-Policy (`img-src`, `media-src`), as MCP Apps (`resourceDomains`) and the OpenAI Apps SDK do; nothing autoplays; `FilePreview`'s Download saves the file in the view. A2UI `Image`, `Video` and `AudioPlayer` now map onto them. The catalog holds 50 names.

**Stays out, on purpose.**

| Group | Why |
| --- | --- |
| Inputs and forms (`input/*`, `DataGrid`, `PropertyFilter`, `FilterMenu`, `TransferList`, `CollectionPreferences`, `Pagination`) | a generated view takes no input, so a model cannot build a form that collects data |
| Overlays and menus (`overlay/*`, `DropdownMenu`, `ContextMenu`, `Toast`) | they open over the page |
| App frames and navigation (`layout/*` apart from the grids and `Separator`, `NavigationMenu`, `SidebarMenu`, `Breadcrumb`, `PageTabs`, `Wizard`, `SkipLink`) | they are the app around the chat, not part of an answer |
| Page sections and marketing pieces (`section/*`, `marketing/*`, `Brand`, `BrowserFrame`, `ConsoleMockup`, `Embed`, `Illustration`, `NetworkMap`, `Texture`, `Carousel`, `Countdown`) | built for the site's page JSON; `Embed` loads another page |
| Docs pieces (`docs/*`) | built for the docs' Markdown |
| The chat's own parts (`ai/*`, including `Citation` and `Sources`) | the chat block draws them from the message itself |
| `DataTable` | app-only (GU-13); `Table` covers tables in an answer |
| Loading and state pieces (`Skeleton`, `Spinner`, `ListState`, `ErrorBoundary`, `UploadProgress`) | `GenerativeView` draws loading and errors itself; `EmptyState` and `Alert` are already in |
| Interface helpers (`HelpPanel`, `TutorialPanel`, `ButtonGroup`, `SplitButton`, `ToggleGroup`, `IconButton`, `HighlightButton`, `SearchTrigger`, `CopyPromptButton`, `OverflowCount`) | they belong to a screen's controls; `Button` is the one action in an answer |

**Done when:** the 31 components of waves A and B are in `catalog/generative.json` or named in the PR with the reason they failed, every gate passes, and the "Show every component" prompt draws all of them on a phone and a desktop.

**Result (run R4, 2026-12-05).** 29 components (46 names) joined; the catalog holds 96 names (R4-GU-1). Three stayed out: `CardList` (its cards draw only through scoped slots), `PlanFeatureList` (renders nothing with no items, so it fails the required-props test) and the `ItemSeparator` part (an `li role="none"` axe reports inside `ItemGroup`) (R4-GU-2). Wave B changes stayed in the chat entry and `GenerativeView` (R4-GU-4), apart from two additive props, `MapChart` `valueFormat` and `IntegrationCard` `logoName` (R4-GU-5). A2UI `Row` maps to `BentoGrid` or `CardGrid` (R4-GU-7). "Show every component" draws all 46 names in the demos assistant; its end-to-end test ran and passed in the pinned Playwright image on 2026-12-13 (R4-GU-8, F13-CA-27).

## F12 — Lint toolchain (owner, 2026-12-09)

**Why.** ESLint 9 reached end of life on 2026-08-06, and Oxlint and Oxfmt promise much faster lint and format passes.

| Item | What | Status |
| --- | --- | --- |
| 2 | Oxlint as a first lint pass for the JS and TS rules | Measured, not adopted: −8.5 % on `packages/ui` (F12-LT-5, `packages/ui/docs/reviews/oxlint-first-pass.md` (in git at 855e584364)). Later (owner, 2026-12-16, OD-1216-14): keep ESLint; retry when Oxlint runs JS plugins or Vue templates, or Oxfmt sorts imports |

## Toolchain upgrade, run "Phase 1-2", lane test-gates (2026-12-10)

| Item | Status |
| --- | --- |
| Adopt Vue 3.6 when it is final | Open: waits for 3.6.0 final; the kit is ready (F12-V36-1, F12-V36-2; OD-1216-3) |
| Adopt TypeScript 7 | Open: stay on the latest 6.x until a vue-tsc release runs on 7; look for another way through (tsgo and vue-tsc in series, vue-tsgo, golar, typescript-native-bridge) (OD-1216-3) |

## Phase 1-2 — Dependency upgrades before 6.0 (owner, 2026-12-09)

The owner approved three upgrades before 6.0 closes, because they change what consumers install.

Every row of this table is closed and deleted; `git log -p -- ROADMAP.md` has them.

## Known failures, run "Phase 1-2", lane known-failures (2026-12-10)

Every row of this table is closed and deleted; `git log -p -- ROADMAP.md` has them.

## Testing structure (owner, 2026-12-24, TST-1)

The four stages, their limits and rules are in [`contributing/docs/CI.md`](./contributing/docs/CI.md).

| # | Step | State |
| --- | --- | --- |
| 2 | New pull request tests: one image per example, hover, focus and open images, one shared contract test (class, attributes, `data-testid`), time zones on the date components, an installable preview version | Contract test and time zones done 2026-12-25; the image tests are written and wait for their first baselines; the preview version needs an admin for pkg.pr.new |
| 4 | Night: older versions (Vue, TypeScript, Node, browsers of the last two years), npm, yarn and bun, NVDA on six components, speed and memory against the last release | Versions, package managers and every image are in `nightly.yml` (2026-12-27); open: the browsers of the last two years, NVDA, and speed and memory, which need a published `@aziontech/ui` to compare with |
| 5 | Release: a passed night on the same commit, and the console and the site built with it | Open; needs read access to both repositories |

## CI speed (owner, 2026-12-16)

Done (CS-1 to CS-5): the 49 gates run side by side (1,110 → 181 s), the TypeScript checks keep an incremental cache, the visual probes run from one page load (10,169 tests in 1 h 26 → 5,884 in 33 min), baselines regenerate in 6 shards, the docs upload adapts its concurrency, resumes and deletes in batches, and `governance.yml` also runs on pushes to `feat/webkit-ai-ready`. What is left:

| # | Item | Status |
| --- | --- | --- |
| 7 | Measure the adaptive upload on a real deploy (concurrency limit of Azion storage), then a shared immutable `_app/` folder across versions and activation through the API instead of the CLI | Measured (2026-12-17, `v5-20261217023133`): 766 s for 4,811 files (233 MB), over the reported 633 s limit; next: the shared immutable `_app/` folder and activation through the API |
| 10 | The DataTable docs page costs about 0.7 s of blocking time on the slower GitHub runner (BB-7): every DataTable lays out its cells on mount (container queries, column measuring), so each example mounts as a 100–200 ms task and opening the search restyles the whole page. Make the mount cheaper in the library | - |

## Dependency holds and web platform review (owner, 2026-12-16)

The 2026-12-16 update (BB-5) left two libraries behind, and a review of Google Chrome's
[modern-web-guidance](https://github.com/googlechrome/modern-web-guidance) listed platform features Azion UI
does not use yet. Already in place and enforced: reduced motion, container queries,
`content-visibility`, font loading, forced colours and the `:has()` performance rule. The skill
itself is not shipped: it tells agents to hand-build native elements instead of using Azion UI
components, and every search goes over the network.

Owner rule (2026-12-16, OD-1216-2): always the newest versions and platform features, even at a
cost in budget or time; ask the owner when a cost crosses 5%.

| # | Item | Status |
| --- | --- | --- |
| 7 | Spike native `dialog` and the top layer for Dialog and Drawer, in place of the own focus trap, `inert` and layering code | Later (6.x): the spike found that a modal `dialog` makes everything outside its subtree inert (teleported popovers and toasts too), `cancel` cannot be reliably prevented and the page still scrolls; Dialog and Drawer keep the Teleport stack (OD-1216-5) |
| 11 | Lower priority: scroll-state container queries in place of `use-scroll-edges`, the `search` element, `field-sizing`, `:user-invalid`, view transitions | Done in part (2026-12-16 batch): `field-sizing` in PromptInput and view transitions on the docs site; scroll-state queries, `search` and `:user-invalid` stay open (OD-1216-6) |

## Open after the standard pass decisions (F16, 2026-12-19)

F16 is on `feat/webkit-ai-ready` and live as `v5-20261219044748` (DECISIONS F16-1 to F16-17). Left:

| # | Item | Owner |
| --- | --- | --- |
| 1 | Sign the unsigned commits of the F15 and F16 lanes before the work goes into `main` (F16-17, git-workflow § Signed commits) | Owner |
| 3 | The docs deploy took 1,289 s on 2026-12-28 against its 633 s limit (reported only, the network sets it). The site is live after 636 s; the rest removes the oldest version from storage, and sending those deletes in parallel did not shorten it | Follow-up |

## Open after the 2026-12-16 batch (2026-12-17)

The batch is on `feat/webkit-ai-ready` and live as `v5-20261217023133`. These wait on the owner:

| # | Item | Status |
| --- | --- | --- |
| 2 | Size raises of the batch: about 70 overlay entries at about +3 KB gzip each (the top layer), about 40 others (largest `steps-list-section` 4.6 → 9.55 KB); each named in `size-budgets-v6.md` | Owner question |
| 3 | `scrollbar-gutter: stable` sits on the docs pages only (`html:not([data-frame])`), not in the theme as OD-1216-6 said: in the theme it left a blank strip in example frames and console shells. `usePageScrollLock` still keeps modals from shifting the page | Owner question |
| 4 | Events explorer default columns drop Remote address, so every shown column fits at 1280 px; it stays one click away in the fields panel | Owner question |
| 5 | `performance-menus` Command 1k passes alone with about 7% margin and fails under load: keep it in `KNOWN_FAILURES.md` as load-only | Owner question |

## Role prompts follow-ups (2026-12-17)

The build and contributor prompts, the flow routes, the block content slots and the TagEditor fixes landed and are live on design.azion.run (version `v5-20261217005729`). What is left:

| # | Item | Status |
| --- | --- | --- |
| 2 | Every flow `add flow` copies brings its own console shell route and page: share one shell route across the flows of an app | Open |
| 3 | Files several blocks share are still copied through their imports, once per block: copy each one once and point every block at it | Open |
| 5 | At the 6.0 merge into `main`, change `DEPLOY_BRANCH` in `apps/docs/scripts/lib/deploy-guard.mjs` to `main`, or every docs deploy is refused | Open: with M2.11 |

## Component gallery follow-ups (2026-12-17)

The gallery page and the example standard are on every component (F12-GAL-1 to F12-GAL-3) and on `feat/webkit-ai-ready`. What is left:

| # | Item | Status |
| --- | --- | --- |
| 8 | While a chart refetches, its marks (bars, arcs, map areas) dim to 60% opacity, below the Lc 30 mark target, as on the other charts; the text keeps full contrast since 2026-12-18. Keep the 60% dim or hold marks to the target: owner decision | Owner question |
| 10 | Marketing › Website keeps a "Docs site pieces" row (the `doc-*` components) since OD-1217-10: keep it in the Website section or move it elsewhere | Owner question |

## Coming soon pages (2026-12-17)

These docs pages still show a "Coming soon" notice (`PlannedNotice`, from `PLANNED_PAGES` in `apps/docs/src/lib/areas.ts`) or a "Not built yet" list. Their address and menu place stay; each closes when its body replaces the notice in `apps/docs/src/pages/planned/`. Team only means the page is for the Azion team (noindex, lock icon).

| # | Item | Status |
| --- | --- | --- |
| 2 | Releases (`/releases`): what changed in each version of Azion UI. Built (OD-1217-11): the page lists `apps/docs/content/releases/<version>.md`, newest first, and `release-notes.yml` writes each file with Claude after a release and opens a pull request. Notes for all 120 published versions (1.0.1 to 5.14.0) were written on 2026-12-18 with `node scripts/release-notes.mjs <version> --claude-code`, which runs the local Claude Code session and needs no key, and are live. Left: the owner adds the `ANTHROPIC_API_KEY` secret ([`RELEASE_RUNBOOK.md`](./contributing/docs/RELEASE_RUNBOOK.md) step 2); the 6.0 migration guide stays in `packages/ui/MIGRATION_V6.md` | In progress |
| 3 | Marketing › Social (`/marketing/social`), team only: post and banner sizes for each social network, and the email signature. Needs the sizes and files from the brand team, and the SSO gate for team pages | Open: brand team, SSO gate |
| 4 | Marketing › Events (`/marketing/events`), team only: event badges, booth banners, stage backdrops and the screens shown between talks. Needs the templates from the brand team, and the SSO gate for team pages | Open: brand team, SSO gate |

## Lean component pages and the Markdown page budget (owner, 2026-12-19)

Decisions LEAN-1 to LEAN-8: every component has the lean page in Markdown and HTML, a tag-class
line, the compound import first, no version in package pages, the site Markdown at the root in the
package's `llms/` layout on `https://design.azion.run`, no 404 in the package or site Markdown, and
a character budget per page (`check:llms-size`, `contributing/rules/bundle-budget.md` § Markdown page
budget). The baseline is empty since LEAN-9 to LEAN-12 (code and examples on split pages, block
reference on `api.md`, foundations split by topic, `llms.txt` as a 29.4k index with `blocks.md` and
`components.md`); LEAN-10 mirrors `catalog/` on the site. Since LEAN-14 to LEAN-19 the target is the
split point (no page over its target, site `/llms.txt` measured too, 16.4k package and 17.9k site),
`llms.txt` lists each topic once and links the shipped skills, `catalog/demos.json` names no
repository file, and the docs `dist` holds 9,105 files (BB-9). Since LEAN-20 every page keeps its standard
sections (States and Accessibility everywhere; v-model, Right-to-left, Responsive and Internationalization on
component pages): twelve sources were tightened to fit, each checked against the old text. Nothing open.

## Open after the CI repair batch (BB-11, 2026-12-19)

| # | Item | Owner |
| --- | --- | --- |
| 1 | The theme's reduced-motion rule gives every element a 0.01 ms transition, so in Safari a script that sets a size and reads it at once gets the old value (it stopped the Conversation short of its end; fixed there only). Limit the rule to elements that define a transition | Owner question |
| 3 | `CI.md` EXT9 says a newly locked version is at least 7 days old and that `minimumReleaseAge` is set; it is not, so pnpm's default applies. Set 7 days or correct the row | Owner question |

## Writing practices for every skill (owner, 2026-12-21)

| # | Item | Owner | Status |
| --- | --- | --- | --- |
| 1 | Apply the practices in [`contributing/docs/SKILL_PRACTICES.md`](./contributing/docs/SKILL_PRACTICES.md) to all other Azion skills | Rafael | Open |

## Open after the approvals of 2026-12-29

| # | Item | Owner |
| --- | --- | --- |
| 1 | Confirm against the backend how a rule joins its groups of conditions. The screens now say "and", as the Azion docs do; the API must do the same (A11-RULE-2) | Rafael Garbinatto |
| 2 | Turn off the old icons site on Azion: the workload, application, connector and bucket of `icons-gallery`. The Icons page of the docs replaces it. It cannot be undone; keep the shared deploy token (A11-ICON-1) | Rafael Garbinatto |
| 3 | Decide the future of Proto Mono. Rafael Umann says Azion does not have the license for this font. Replace it with an open font (Kode Mono is the closest; Monaspace Krypton is the next) or get a license that covers our use (A11-FONT-1) | Gabriel Lisboa |
| 4 | Study, page by page, what each console screen needs from the API to give the best experience, and what the API gives today: missing fields and actions, limits and refusals the screen learns only on save (a rule that repeats Set WAF or Run Function is one), filters, sorting, permissions, progress and error detail. The result is one list of requests to take to the API team, each with its screen and its reason. Until then a screen renders what the API gives (A12-API-1) | An agent, then Rafael Umann |
| 5 | Take the docked chat and Events to the real console, and offer the dock to other products. It is built and in the demo (A12-DOCK-1 to 5) | An agent, then the console team |
| 6 | Ask for the group `accessibility@azion.com`, tied to the engineering group or to the team that already gets reports from outside. Its description says what it is for: reports of accessibility barriers in Azion UI, answered within 10 business days. Tell its members what to do with one: thank the person and confirm it arrived, reproduce the barrier on the page they name, open an issue with the page, browser and assistive technology, and answer with the fix or a way around it. The statement already shows this address, so mail bounces until the group exists (A12-MAIL-1) | Rafael Garbinatto |
| 7 | A legal reading of the accessibility statement, which is live with `accessibility@azion.com` and 10 business days (A11-WCAG-2) | Rafael Umann |
| 8 | Read a whole value on touch where it is still cut: the fields of a FlowDiagram card and long table cells. Copying works; reading does not (A12-COPY-1) | An agent |
| 9 | Two speed checks depend on how busy the machine is: the restyle count of the table scroll and "Command with 1k composed items", which goes over its budget on the base too. Make the first independent of load and set a new budget for the second | An agent |
| 10 | Confirm on a real iPhone the tabs bug fixed on 2026-12-30 in every sideways scroller: dragging tabs or chips with a finger leaves no blank strip and does not go back a page, and the log table does not float (A12-SCROLL-1) | Rafael Umann |
| 11 | One shared "resource actions" menu component, the menu of the page header included, and one shared dialog that asks and waits for the server: many blocks repeat both today (A12-EVENTS-1, A12-SAFE-2) | An agent |
| 12 | Make the Governance Gate required on the `ai` branch once pillow has a fixed version; until then it is red for every pull request | Rafael Umann |

## How to keep it current

When an item closes, delete its row in the same PR: the pull request, the decision row and the git
history keep what was done. Write a table row as `| a | b |` with no padding, cite no path of one
machine and no private page, and name an owner on every open row. The maintenance rules themselves live in
[CONTRIBUTING.md](./CONTRIBUTING.md), section "What to update when Azion UI changes".
