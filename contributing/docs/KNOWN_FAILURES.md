# Known test failures

The register of tests that fail for a reason we know and have not fixed yet: flaky tests that
pass alone and fail under load, and pre-existing failures that are not caused by the change under
review. A failure listed here does not block a PR on its own; a failure that is not listed does.

Keep it current: add a row when a failure is seen twice and understood, remove the row in the
commit that fixes it, and re-check every row before a release. The test environment (Vitest
browser mode in real Chromium, unstyled DOM) is described in [`OVERVIEW_TESTS.md`](./OVERVIEW_TESTS.md)
and [`testing.md`](../rules/testing.md).

All commands run from `packages/ui`:

```bash
CI= PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false pnpm exec vitest run <test file> -t "<test name>"
```

## Pre-existing failures

Fail on every run, alone too. None today: run R1 lane F2 fixed the last three (A7-032 and A7-004), and
phase 1-2 lane KF2 fixed the last nine that the full suite still showed (decisions F12-KF2-1 to F12-KF2-4).

## WAI-ARIA pattern exceptions

A component test passes `known` to its pattern check (`packages/ui/src/test/patterns`) for a rule
the component breaks on purpose or until a listed fix lands. The check still runs every other rule.
Remove the row and the `known` entry in the commit that fixes it.

| Test                                                                             | Rule              | Reason                                                                                                                                     | Status (checked 2026-12-10) |
| -------------------------------------------------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------- |
| `src/components/data/property-filter/property-filter.test.ts` › combobox pattern | `combobox-select` | Enter on a property keeps the list open: the filter goes on to its operator and value steps, like Cloudscape's property filter. By design. | Kept.                       |
| `src/components/navigation/page-tabs/page-tabs.test.ts` › tabs pattern           | `tab-controls`    | PageTabs switches the page below it; the page, not the component, renders the content, so there is no `tabpanel` for `aria-controls`.      | Kept.                       |

## Engine exceptions

Tests that skip on one engine for a reason we know (`it.skipIf(server.browser …)`), found when the
component suite started to run on Firefox and WebKit (`cross-browser.yml`, decision R1-GXB-2).
Remove the row and the skip in the commit that fixes it.

| Test                                                                                                                                                                                        | Engines         | Reason                                                                                                                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Every test that calls `commands.emulateTouch(true)` (`touch-targets`, `touch-text-size`, `conversation-history-touch`, PromptInput, SaveBar, SiteHeaderSection search, ArticleIndexSection) | Firefox, WebKit | Touch emulation goes through the Chrome DevTools Protocol, which only Chromium has. The page suite of `apps/visual` (`tests/engines.spec.ts`) taps every overlay on the WebKit phone and tablet profiles instead. |
| `src/test/table-scroll-performance.test.ts` (both style-recalc suites)                                                                                                                      | Firefox, WebKit | Runtime budgets: the style trace reads Chromium's DevTools Protocol, and the budgets are calibrated on Chromium (R1-GXB-2).                                                                                       |

## Flaky under load

Pass alone, fail now and then in a full or sharded run on a busy host. Re-run the file alone before
treating one of these as a regression. A file listed in `LOAD_SENSITIVE_SUITES` (`src/test/load-sensitive.ts`)
leaves the parallel run and runs one file at a time. Every browser run retries a failed test twice, locally as in CI (F12-GAL-3).

| Test                                                                                                                                          | Symptom in the failing run                                                                                                                                                                                                                                   | Status (checked 2026-12-10)                                                                             |
| --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| `src/test/performance-menus.test.ts` › `Command with 1k composed items in 20 groups`                                                          | 1636 ms against 1445 ms in the run R4 integration pass, passes filtered alone; no R4 lane touched Command. The budget already scales by the calibration.                                                                                                     | Open. Load, not code: phase 1-2 lane KF2 found no change to make (F12-KF2-5).                           |
| `src/test/performance-charts.test.ts` › `Chart bar with 1k categories x 3 series` (update)                                                    | Chromium full run: update 187.9 ms against 164.9 ms. Alone on a quiet host the file passes 65/65 (update 150 to 157 ms against 159 to 161 ms), so the margin is small.                                                                                       | Open. Load, not code; the margin is thin and worth its own look if it fails alone (checked 2026-12-13). |
| `src/test/blocks/ai/ai-chat-scroll.test.ts` › `glides the sent prompt under the floating header and keeps it there while the answer streams`  | Firefox only, once, in shard 8 of an 8-shard run (`maxWorkers` 4) on 2026-12-13: expected 2384.43 to be 2376.43, an 8 px offset. Passes alone on Firefox 3 of 3.                                                                                             | Open (checked 2026-12-13). Seen once; re-run the file alone before treating it as a regression.         |
| `src/components/navigation/navigation-menu/navigation-menu-rtl.test.ts` › `moves back onto its item after the subtree flips to right-to-left` | Chromium only, once, in the shard 2 rerun of the 2026-12-13 launch-branch run (it passed in the first full run at the same code): expected 112.45 to be at most 1 after 5.8 s; the highlight had not followed the flip yet. Passes alone on Chromium 3 of 3. | Open (checked 2026-12-13). Seen once; re-run the file alone before treating it as a regression.         |
| `src/test/clipped-content.test.ts` › `keeps every link of the Solutions panel inside the panel at 390px`                                      | Firefox only, once, in shard 8 of the 2026-12-13 launch-branch run, after the wait on the open animation (922ecffdc6): the panel was not found in time (`undefined` passed to `toContain`). Passes alone on Firefox 3 of 3.                                  | Open (checked 2026-12-13). Seen once; re-run the file alone before treating it as a regression.         |
| `src/test/menu-sub-placement.test.ts` › `opens a default-open DropdownMenu sub-panel beside its trigger in ltr`                               | Firefox only, once, in shard 8 of the 2026-12-13 launch-branch run: the sub-panel was gone after the 600 ms settle (`panel is null` in `expectBeside`). Passes alone on Firefox 3 of 3.                                                                      | Open (checked 2026-12-13). Seen once; re-run the file alone before treating it as a regression.         |

Phase 2 lane flaky (2026-12-13) closed ten rows. Nine were tests that waited on a fixed or default
time instead of the real condition: Sources loads its lazy menu first, the Alert life timer runs on
fake timers, the AI chat edit and the PaymentCardForm fields are filled instead of typed, the
dashboard Copy query journey is one test per chart, the account hierarchy move journey gets 30 s,
and MediaSplitSection, FlowDiagram and the Solutions panel wait for their scene, layout and open
animation. The tenth was a Command defect: a resting pointer took the active row when the list
scrolled under it (items now follow `pointermove`). The runtime budgets are split into one file per
group of components (`performance*.test.ts`, harness in `performance-harness.ts`, the reference
render timed once per browser tab), and the fixtures mount with `createApp` instead of Testing
Library, whose event history kept every unmounted fixture alive; they keep its Transition stubs, so
each scenario renders the tree it was budgeted on. Firefox runs all 65 scenarios instead of running
out of memory. The run's own Firefox pass, made before the split merged, showed the old
symptom once more: shard 6 stalled on `performance.test.ts`.

Phase 1-2 lane KF2 (2026-12-10) closed three rows: the HoverCard 1,000-trigger budget now asserts on
Chromium only, like every runtime budget (F12-KF2-5); `hydration-node` › `sources/open` was a real
DropdownMenu mismatch (F12-KF2-2); `font-fallback` skips outside CI on a host with no Arial-class
local face and still fails in CI (F12-KF2-1). Before that, run R4 lane bugs-b (2026-12-05, decisions R4-BB-7 to R4-BB-9) made the last ten
deterministic or found them already fixed (none of them is listed any more): HoverCard close delay, Avatar marble, Tracker 1k budget,
Firefox OtpInput Backspace, WebKit MapChart walk, the Safari-engine 320 px reflow of
`doc-changelog-entry/releases`, the dashboard DropdownMenu click on the Safari engine, the engines
`console-mockup/library` sideways check, and the visual `ai/ai-chat agent` 320 shift and
`card-carousel-section` keyboard reach (fixed in 00cb484c4 and 321024ef9).
