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

| Test                                                                                                                                                                                        | Engines         | Reason                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Every test that calls `commands.emulateTouch(true)` (`touch-targets`, `touch-text-size`, `conversation-history-touch`, PromptInput, SaveBar, SiteHeaderSection search, ArticleIndexSection) | Firefox, WebKit | Touch emulation goes through the Chrome DevTools Protocol, which only Chromium has. The page suite of `apps/visual` (`tests/engines.spec.ts`) taps every overlay on the WebKit phone and tablet profiles instead.                                                                                                                                                                                                                                                                   |
| `src/test/table-scroll-performance.test.ts` (both style-recalc suites)                                                                                                                      | Firefox, WebKit | Runtime budgets: the style trace reads Chromium's DevTools Protocol, and the budgets are calibrated on Chromium (R1-GXB-2).                                                                                                                                                                                                                                                                                                                                                         |
| `src/test/performance.test.ts` (the whole file)                                                                                                                                             | Firefox         | The page runs out of memory (`Unknown Error: out of memory`, then "the firefox page crashed") after about 50 of the 65 heavy fixtures, run alone on this host, at `7cb32521` (before the 2026-12-12 test fixes) and at the head alike; in a 4-shard run it can stall the shard instead. The runtime budgets assert on Chromium only (`server.browser !== 'chromium'` returns early), so Firefox only mounts the fixtures; the Chromium run checks every budget. Checked 2026-12-13. |

## Flaky under load

Pass alone, fail now and then in a full or sharded run on a busy host. Re-run the file alone before
treating one of these as a regression.

| Test                                                                                                                                       | Symptom in the failing run                                                                                                                                                                                                                                                                                         | Status (checked 2026-12-10)                                                                              |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| `src/test/performance.test.ts` › `Command with 1k composed items in 20 groups`                                                             | 1636 ms against 1445 ms in the run R4 integration pass, passes filtered alone; no R4 lane touched Command. The budget already scales by the calibration.                                                                                                                                                           | Open. Load, not code: phase 1-2 lane KF2 found no change to make (F12-KF2-5).                            |
| `src/test/blocks/ai/ai-chat.test.ts` › message actions › edits a prompt, then pages back to the earlier version                            | Firefox, 4-shard run: TestTimeoutError at 15000 ms on the last click; the trace shows `type` 6.6 s and `send` 3.5 s; the file took 137 s (84.5 s in a passing Firefox run). It passes alone on Firefox 5 times out of 5.                                                                                           | Open. Load, not code (checked 2026-12-12).                                                               |
| `src/test/blocks/dashboard.test.ts` › `dashboard/dashboard-analytics Copy query` › copies a query the Real-Time Metrics API accepts        | Firefox shard: `locator.click: Timeout 950ms exceeded` on the `Copy query` menu item after earlier clicks took 1.9 to 3.4 s each; the file took 54.6 s against 16.7 s in the base batch. Passes alone three times.                                                                                                 | Open. Load, not clipboard (checked 2026-12-12).                                                          |
| `src/test/blocks/account/account-hierarchy.test.ts` › moves the selection under a new parent and never offers a resource as its own parent | Firefox shard: `locator.click: Timeout 3108ms exceeded` on a visible, stable option; the test took 16.5 s. Passes alone three times.                                                                                                                                                                               | Open. Load, not code (checked 2026-12-12).                                                               |
| `src/test/section-layout.test.ts` › MediaSplitSection keeps the whole vertical console scene inside its frame on desktop                   | Firefox shard: `expected 0 to be greater than 3`, the async scene not mounted within `vi.waitFor`'s default 1 s; the file took 11.7 s against 4.2 s in the base batch. Passes alone three times.                                                                                                                   | Open. Load, not code (checked 2026-12-12).                                                               |
| `src/test/performance.test.ts` › `Chart bar with 1k categories x 3 series` (update)                                                        | Chromium full run: update 187.9 ms against 164.9 ms. Alone on a quiet host the file passes 65/65 (update 150 to 157 ms against 159 to 161 ms), so the margin is small.                                                                                                                                             | Open. Load, not code; the margin is thin and worth its own look if it fails alone (checked 2026-12-13).  |
| `src/test/clipped-content.test.ts` › keeps every link of the Solutions panel inside the panel at 390px                                     | Firefox shard: `popover() is undefined`, the panel not open yet. Passes alone three times.                                                                                                                                                                                                                         | Open. Load, not code (checked 2026-12-13).                                                               |
| `src/test/blocks/account/account-onboarding-form.test.ts` › checks the new card with PaymentCardForm before Update keeps it                | Firefox, 4-shard run: TestTimeoutError at 15000 ms before the first `type` into Card number; the plan radio click took 3787 ms, the drawer's Change click 6656 ms and Update 3825 ms. Another Firefox shard run passed it in 9028 ms. Passes alone on Firefox and Chromium three times out of three (about 0.8 s). | Open. Load, not code: the masked typing in PaymentCardForm passes in Firefox alone (checked 2026-12-13). |
| `src/test/flow-diagram-card-end.test.ts` › puts Details on the bottom edge of a card that uniform stretches, stacked on a phone            | Firefox shard: `expected to have a length of 2 but got +0`, the cards not laid out yet; the test took 4860 ms. Passes alone three times.                                                                                                                                                                           | Open. Load, not code (checked 2026-12-13).                                                               |

Phase 1-2 lane KF2 (2026-12-10) closed three rows: the HoverCard 1,000-trigger budget now asserts on
Chromium only, like every runtime budget (F12-KF2-5); `hydration-node` › `sources/open` was a real
DropdownMenu mismatch (F12-KF2-2); `font-fallback` skips outside CI on a host with no Arial-class
local face and still fails in CI (F12-KF2-1). Before that, run R4 lane bugs-b (2026-12-05, decisions R4-BB-7 to R4-BB-9) made the last ten
deterministic or found them already fixed (none of them is listed any more): HoverCard close delay, Avatar marble, Tracker 1k budget,
Firefox OtpInput Backspace, WebKit MapChart walk, the Safari-engine 320 px reflow of
`doc-changelog-entry/releases`, the dashboard DropdownMenu click on the Safari engine, the engines
`console-mockup/library` sideways check, and the visual `ai/ai-chat agent` 320 shift and
`card-carousel-section` keyboard reach (fixed in 00cb484c4 and 321024ef9).
