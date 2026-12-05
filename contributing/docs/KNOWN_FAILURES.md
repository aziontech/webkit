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

Fail on every run, alone too. None today: run R1 lane F2 fixed the last three (A7-032 and A7-004).

## WAI-ARIA pattern exceptions

A component test passes `known` to its pattern check (`packages/ui/src/test/patterns`) for a rule
the component breaks on purpose or until a listed fix lands. The check still runs every other rule.
Remove the row and the `known` entry in the commit that fixes it.

| Test                                                                             | Rule              | Reason                                                                                                                                     | Status (checked 2026-11-27) |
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
treating one of these as a regression.

| Test                                                                                                      | Symptom in the failing run                                                                                                                                                                                                                           | Status (checked 2026-12-05)                                                                                                                            |
| --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/components/overlay/hover-card/hover-card.test.ts` › `mounts 1,000 closed triggers quickly` (Firefox) | `expected 1543 to be less than 1500`: a fixed 1.5 s wall-clock budget, read twice on Firefox in the Playwright container while the host load average was 25 to 35.                                                                                   | Open. Seen by run R4 lane bugs-b; not changed there (out of its list). Scale it by the calibration in `src/test/performance.test.ts` or move it there. |
| `src/test/hydration-node.test.ts` › `examples/sources/open.vue`                                           | Generic hydration mismatch with no detail, only in the full file; passes alone. Fails the same way on d3dd45282 (before run R4), so it is older than R4. Sources lazy-loads its menu; the order of the earlier examples in the file seems to matter. |
| `src/test/performance.test.ts` › `Command with 1k composed items in 20 groups`                            | 1636 ms against 1445 ms in the run R4 integration pass, passes filtered alone; no R4 lane touched Command.                                                                                                                                           |
| `src/test/font-fallback.test.ts` (every weight)                                                           | Fails on a host with none of the local faces the fallback lists (Liberation Sans, Arimo, Arial, Helvetica); run it in the Playwright container or install `liberation-sans-fonts`. Not load: a host setup gap.                                       |

Before this row, run R4 lane bugs-b (2026-12-05, decisions R4-BB-7 to R4-BB-9) made the last ten
deterministic or found them already fixed (none of them is listed any more): HoverCard close delay, Avatar marble, Tracker 1k budget,
Firefox OtpInput Backspace, WebKit MapChart walk, the Safari-engine 320 px reflow of
`doc-changelog-entry/releases`, the dashboard DropdownMenu click on the Safari engine, the engines
`console-mockup/library` sideways check, and the visual `ai/ai-chat agent` 320 shift and
`card-carousel-section` keyboard reach (fixed in 00cb484c4 and 321024ef9).
