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

| Test                                                                             | Rule                | Reason                                                                                                                                                                                     | Status (checked 2026-11-27) |
| -------------------------------------------------------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------- |
| `src/components/data/property-filter/property-filter.test.ts` › combobox pattern | `combobox-select`   | Enter on a property keeps the list open: the filter goes on to its operator and value steps, like Cloudscape's property filter. By design.                                                 | Kept.                       |
| `src/components/navigation/page-tabs/page-tabs.test.ts` › tabs pattern           | `tab-controls`      | PageTabs switches the page below it; the page, not the component, renders the content, so there is no `tabpanel` for `aria-controls`.                                                      | Kept.                       |
| `src/components/data/transfer-list/transfer-list.test.ts` › listbox pattern      | `listbox-typeahead` | The APG recommends typeahead in a listbox; TransferList has none and its spec keyboard map lists none. Adding it changes the spec, left to the UI SDK behaviour comparison (ROADMAP 1.13). | Open.                       |

## Engine exceptions

Tests that skip on one engine for a reason we know (`it.skipIf(server.browser …)`), found when the
component suite started to run on Firefox and WebKit (`cross-browser.yml`, decision R1-GXB-2).
Remove the row and the skip in the commit that fixes it.

| Test                                                                                                                                                                                        | Engines         | Reason                                                                                                                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Every test that calls `commands.emulateTouch(true)` (`touch-targets`, `touch-text-size`, `conversation-history-touch`, PromptInput, SaveBar, SiteHeaderSection search, ArticleIndexSection) | Firefox, WebKit | Touch emulation goes through the Chrome DevTools Protocol, which only Chromium has. The page suite of `apps/visual` (`tests/engines.spec.ts`) taps every overlay on the WebKit phone and tablet profiles instead.                                                                                   |
| `src/components/content/audio-player/audio-player.test.ts` › plays and pauses, mutes and unmutes, cycles the playback speed                                                                 | Firefox         | `@aziontech/ui/assets/placeholder-clip.webm` is a VP8 video with no audio track; Firefox refuses it in an audio element (`MEDIA_ERR_SRC_NOT_SUPPORTED`), so the AudioPlayer examples show the error state in Firefox. Fix: an audio placeholder (Opus in WebM) for AudioPlayer, a new asset export. |
| `src/test/table-scroll-performance.test.ts` (both style-recalc suites)                                                                                                                      | Firefox, WebKit | Runtime budgets: the style trace reads Chromium's DevTools Protocol, and the budgets are calibrated on Chromium (R1-GXB-2).                                                                                                                                                                         |
| `src/test/font-fallback.test.ts` › weight 500                                                                                                                                               | Firefox, WebKit | `Rubik Fallback` is a local Arial with no 500 face; Firefox and WebKit draw it about 4% wider than Rubik 500, so text set at 500 shifts when Rubik arrives in those engines. Chromium matches within 2%.                                                                                            |
| `src/components/code/code-editor/code-editor-monaco.test.ts` › reads the document once per edit                                                                                             | WebKit          | One typed key under Playwright's WebKit makes Monaco fire many content changes (77 model reads against 1 on Chromium and Firefox). Not traced yet.                                                                                                                                                  |

## Flaky under load

Pass alone, fail now and then in a full or sharded run on a busy host. Re-run the file alone before
treating one of these as a regression.

| Test                                                                                                                                                                    | Symptom in the failing run                                                                                                                                                                                                         | Status (checked 2026-11-16) |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| `apps/visual/tests/engines.spec.ts` › `engines example console-mockup/library` (phone-chromium, tablet-chromium)                                                        | `sideways: 260px wider than 640px` or `480px wider than 412px`: the mock-up's wide fragments overflow the page for more than a second while the host is loaded; 12 of 12 pass alone. Watch it on CI before treating it as a defect | Seen 2026-12-01 (lane GXB)  |
| `src/components/overlay/hover-card/hover-card.test.ts` › `hover opens after the open delay and leaving closes after the close delay`                                    | The card is still open after the close delay (`expected <div id="v-0-hover-card"> to be null`): timer-based, slips when the host is loaded.                                                                                        | Open. Passes alone.         |
| `src/components/content/avatar/avatar.test.ts` › `draws the marble pattern in place of the initials and names it with the full label`                                   | `Unable to find an element by: [data-testid="avatar__pattern"]`.                                                                                                                                                                   | Open. Passes alone.         |
| `src/test/blocks/account/account-team-permissions.test.ts` › `EditTeam` tests (asks for a user before Add, removes a member and Discard restores, asks before deleting) | `Unable to find an element with the text: Choose a user to add.` and similar: the drawer content is not there yet.                                                                                                                 | Open. Passes alone.         |
| `src/components/section/article-body/article-body.test.ts` › `scrolls to a heading from the outline and writes its hash`                                                | `expected '' to be '#results-and-impact'`: the hash is read before the scroll handler writes it.                                                                                                                                   | Open. Passes alone.         |
| `src/test/performance.test.ts` › `Tracker with 1k items: mount and move`                                                                                                | Over its mount or update budget in a full run. Alone, three runs measured mount 65.5–68.9 ms (budget 110) and update 12.0–15.8 ms (budget 30).                                                                                     | Open. Passes alone.         |

Other engines (Firefox and WebKit runs only) and the styled visual suite: see `ROADMAP.md`, M2.10
rows 52, 74 and 83 (OtpInput Backspace in Firefox, MapChart keyboard walk and a 320 px reflow in
Azion UI, the console account-switch geometry check). Those rows were not re-checked for this register.

### Styled visual suite (`apps/visual`), seen 2026-11-23 in the Playwright container

| Test                                                    | Symptom in the failing run                                                             | Alone            |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------- | ---------------- |
| `geometry shell/shell-console account-switch dark-1920` | Account table column widths differ (Type, ID and Client ID shift); now fails alone too | 1 of 3 runs pass |
| `blocks ai/ai-chat agent light-320` and `dark-320`      | Whole page 3 px lower (scroll position)                                                | passes           |
| `keyboard example card-carousel-section/default`        | `Tab never reaches button carousel-previous "Previous slide"`                          | passes           |
