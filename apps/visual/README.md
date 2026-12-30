# Azion UI visual suite

`@aziontech/ui-visual` is the styled visual regression of Azion UI: Playwright screenshots, with
the real theme CSS, of the docs site's examples and blocks and of the demos. The browser unit
suite (`packages/ui`, Vitest) runs without CSS and owns behavior, structure and ARIA; this
suite owns pixels: layout, color, contrast in context, focus rings, overflow.

```bash
pnpm build:docs && pnpm build:demos   # the suite serves apps/docs/dist and apps/demos/dist
pnpm test:visual                      # compare with apps/visual/baselines
pnpm update:visual                    # rewrite the baselines (only inside the Playwright image)
pnpm typecheck:visual                 # tsc over tests/ and the configs (the typecheck gate runs it)
```

## What it covers

| Spec                                                                                                                                                                                    | Pages                                                                                                                                                                                                                                           | Matrix                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tests/examples.spec.ts`                                                                                                                                                                | `/frame/example/<name>/<file>` — every example of every component                                                                                                                                                                               | the first example: light 1280, dark 1280, light 390, always; every other example: light 1280, on a pull request only when the change reaches its component; pending, not failed, until its baseline is recorded                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `tests/example-states.spec.ts`                                                                                                                                                          | the examples listed in `tests/example-states.ts`: every component of the Action, Input, Navigation and Overlay groups is in the list, or in `WITHOUT_STATE_SHOTS` with the reason                                                               | hover, keyboard focus and open, light and dark at 1280, clock frozen; hover and focus show the control and 24 px around it, open the whole page. On a pull request only when the change reaches the component; pending, not failed, until its baseline is recorded                                                                                                                                                                                                                                                                                                                                                                                                            |
| `tests/blocks.spec.ts`                                                                                                                                                                  | `/frame/block/<id>/<state>` — the primary state of every block, and each variant marked `"visual": true` in `block.json` (light 1280, dark 390; pending, not failed, until its baseline is recorded)                                            | light 1280, dark 1280, dark 390; every state of `ai/*` in light and dark at 320 and 1280 and right to left, and their `ToolViews` states also at 390; every page of `shell/shell-docs` in light and dark at 1440 and 390, its shell also at 1280. A committed baseline that no shot compares fails                                                                                                                                                                                                                                                                                                                                                                            |
| `tests/demos.spec.ts`                                                                                                                                                                   | every demo route, plus the flows end to end                                                                                                                                                                                                     | light 1280, dark 1280, dark 390; resource routes also light 1280 right to left in pt-BR                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `tests/demo-auth.spec.ts`                                                                                                                                                               | the demos' `/console/auth/*` screens (sign in, forgot and reset password, the expired reset link, sign up, check your inbox, two-step code, invite and expired invite), the sign-in outcomes (401, locked, 429, 500), plus the flows end to end | light 1280 and dark 390 (outcomes light 1280); a new shot is pending, not failed, until its baseline is recorded                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `tests/demo-docs.spec.ts`                                                                                                                                                               | the demos' `/docs` area: home, the First deploy guide, the Applications reference, the release notes and a page not found, plus the flows end to end                                                                                            | light and dark at 1440 and 390; pending, not failed, until its baseline is recorded                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `tests/demo-records.spec.ts`                                                                                                                                                            | the demos keep their records: a move between two settings pages opens the second record, a cloned variable stays after another page                                                                                                             | functional, light at 1280                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `tests/agent-tasks.spec.ts`                                                                                                                                                             | one task per demo flow from `apps/demos/agent-tasks.json` (create, filter, edit, delete, deploy, chat, tickets, keys, onboarding)                                                                                                               | dark 1280: runs the steps the way an agent does, by role and accessible name (`@aziontech/ui/page-check`, the engine of `azion-ui page`), and fails on a step it cannot finish                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `tests/chat-views.spec.ts`                                                                                                                                                              | the demos' `/console/assistant` and `/console/workloads/1020655` (the `ai/ai-chat-drawer` block), and the `ToolViews` frame of both chat blocks                                                                                                 | light and dark at 390 and 1280 (the drawer at light 390 and dark 1280): an AI chat asked something answers with Azion UI components, by suggestion and by a prompt sent with Enter. `get_metrics` shows loading stat tiles under its row, then the values; a text answer and the deploy approval draw none; a structured answer streams into a `KeyValueList` and its JSON never shows; the drawer opens and closes from the keyboard, as a modal sheet on a phone. Fails on a script or console error and on an axe violation in the drawn views                                                                                                                             |
| `tests/generative-chat.spec.ts`                                                                                                                                                         | the demos' `/console/assistant` and `/console/workloads/1020655`, and the `Generative` frame of both chat blocks                                                                                                                                | light and dark at 390 and 1280 (the drawer at light 390 and dark 1280): the model answers with a `render_ui` tree that `GenerativeView` draws after the call's row. Placeholders show while the tree streams, then tiles, a chart, a list and a button; a typed prompt draws a timeline and a table. Tab reaches the generated Purge the cache button, Enter asks for approval, approving with the keyboard reports the result; an action off the allow-list only shows a toast; a hostile tree (an unknown component, an `onClick` prop, markup in strings) shows notices and fires no dialog. Fails on a script or console error and on an axe violation in the drawn views |
| `tests/docked-panels.spec.ts`                                                                                                                                                           | the console demos with the assistant and Events docked                                                                                                                                                                                          | Desktop: a first visit opens nothing; View in Events opens the filtered log at the bottom and takes the focus; a floating panel closes with the page, a pinned one keeps its filter, row and draft; a reload keeps the pin, the side and the filter; Open page carries the filter. Below 1024 px the same links lead to the pages and no panel opens                                                                                                                                                                                                                                                                                                                          |
| `tests/geometry.spec.ts`                                                                                                                                                                | styled geometry that the unstyled unit suite cannot see                                                                                                                                                                                         | `Table` cell presets at 360 / 768 / 1280, a reorder mid-drag beside frozen columns, the open `OverflowCount`, `OtpInput` at 320, team permissions, the token reveal and the account switcher at 320 / 1920 / right to left                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `tests/probes.spec.ts`                                                                                                                                                                  | the first example of every component and the primary state of every block, each loaded once per width                                                                                                                                           | light 390 and 1280: runs the doubled-line, toolbar height, row outline, texture backdrop (examples that compose a band or a texture, and every block), empty fill (blocks at 1280), region-gap and text-on-line checks on the one page load, each as its own step, so one failing check still reports the others                                                                                                                                                                                                                                                                                                                                                              |
| `tests/doubled-lines.spec.ts`                                                                                                                                                           | the docs home and foundation pages                                                                                                                                                                                                              | light 390 and 1280 (the docs home dark 390 and 1280 and light 1280 right to left): fails on two visible borders flush or 1px apart                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `tests/region-gaps.spec.ts`                                                                                                                                                             | the same pages                                                                                                                                                                                                                                  | light 390 and 1280: fails on two page regions (a surface over a surface or a heading) closer than `--layout-group-gap`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `tests/dead-clicks.spec.ts`                                                                                                                                                             | every page of the demos, the console frame and the phone menus                                                                                                                                                                                  | light 390 and 1280: clicks every control once and fails on one whose click changes nothing or never reaches it; the page's boxes must start on one line                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `tests/text-on-line.spec.ts`                                                                                                                                                            | the same pages, plus the component and block indexes                                                                                                                                                                                            | light 390 and 1280: fails on a line of text closer than `--spacing-2xs` to a border or divider that is not its own control's outline                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `tests/keyboard.spec.ts`                                                                                                                                                                | the docs home and foundation pages, the first example of every component, the primary state of every block, plus every demo route                                                                                                               | light 1280: presses Tab through the page and fails on a control Tab never reaches, a stop with no visible focus ring, focus trapped outside a modal, the wrong entry focus, or Esc that skips the unsaved-changes guard, unless `keyboard-baseline.json` lists it                                                                                                                                                                                                                                                                                                                                                                                                             |
| `tests/audit-probe.spec.ts`                                                                                                                                                             | the docs home and foundation pages, the first example of every component, the primary state of every block, the component and block indexes and every demo route                                                                                | phone (390, light, touch), phone right to left (390, dark) and desktop (1280, light): the audit's measurement probe (tap targets, page overflow, off-screen controls, small text, iOS-zoom fields, keyboard hints on touch, cut labels, unannounced new tabs, controls over text, broken images, values that reorder in right to left), unless `audit-probe-baseline.json` lists the hit                                                                                                                                                                                                                                                                                      |
| `tests/row-outlines.spec.ts`                                                                                                                                                            | the docs home (light and dark) and foundation pages; `tests/toolbar-heights.spec.ts` checks the same pages for one control height per row; `tests/row-outlines-detector.spec.ts` pins the detector on fixtures                                  | light 390 and 1280: fails on two outlined controls side by side anywhere on the page (same row at any height, at most 24px apart) with different border tokens, measured with each border token set to its own sentinel colour so light catches what only dark shows; a text field (the field form of `SearchTrigger` included), a labelled form field and a picked control keep their outline                                                                                                                                                                                                                                                                                |
| `tests/site-demos.spec.ts`                                                                                                                                                              | the demos' `/site` pages: home, pricing, product, blog and contact, plus the journeys between them                                                                                                                                              | light 1280, dark 1280, dark 390                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `tests/mcp-app.spec.ts`                                                                                                                                                                 | the demos' `/console/assistant/mcp-app`, showing the `render_ui` view of the MCP server in its sandboxed frame                                                                                                                                  | light and dark at 390 and 1280: the view draws, its button calls the tool on the page, and the frame has no axe violation                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `tests/menu-navigation.spec.ts`                                                                                                                                                         | the demos' AI menu, opened from another page                                                                                                                                                                                                    | functional, desktop and phone: a chat, a new chat and a new project open; a page whose files a new version replaced reloads and opens                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `tests/demo-links.spec.ts`                                                                                                                                                              | every in-app link of the demos, followed from page to page                                                                                                                                                                                      | functional: fails on a link that lands on a not-found page or logs an error                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `tests/client-navigation.spec.ts`                                                                                                                                                       | the component index and the `table` page of the docs site                                                                                                                                                                                       | light 1280: a page reached by a client-side navigation has the same styles as on a fresh load, from one stylesheet                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `tests/band-edges.spec.ts`                                                                                                                                                              | the docs home                                                                                                                                                                                                                                   | light 390 and 1280: fails when a band starts its content off the shared edge                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `tests/do-dont.spec.ts`                                                                                                                                                                 | every docs page with a Do and Don't pair                                                                                                                                                                                                        | light 390 and 1280, dark 1280: the two cards sit side by side when wide and stack when narrow, and their label, icon, text and code pass contrast                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `tests/empty-fill.spec.ts`                                                                                                                                                              | every block state after the first that shows an empty state (`tests/probes.spec.ts` runs the first), and the demos' lists with a search that matches nothing                                                                                    | light 1280: fails on an empty state that does not fill its region                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `tests/texture-backdrop.spec.ts`                                                                                                                                                        | every example after the first that composes a band or a texture (`tests/probes.spec.ts` runs the first), a fixture, and the hero with a diagram in its bottom window                                                                            | light 390 and 1280: fails on a chart, diagram, map or stat drawn on a texture                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `tests/changed-scope.spec.ts`                                                                                                                                                           | none: the script that picks what a pull request probes                                                                                                                                                                                          | functional: a theme change probes everything, a component change its examples and the blocks that import it                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `tests/box-heights-detector.spec.ts`, `tests/left-edges-detector.spec.ts`, `tests/scroll-arrows-detector.spec.ts`, `tests/tag-case-detector.spec.ts` and `tests/keyboard-probe.spec.ts` | small HTML fixtures                                                                                                                                                                                                                             | each detector fires on a broken page and stays silent on a sound one                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |

## Every engine

`tests/engines.spec.ts` runs with its own config, `playwright.engines.config.ts`, and takes no
screenshots (the baselines stay Chromium only). It opens every example of every component and every
state of every block on eight projects:

| Project            | Engine and profile                                  |
| ------------------ | --------------------------------------------------- |
| `desktop-chromium` | Chromium, 1280 px                                   |
| `desktop-edge`     | Microsoft Edge (the `msedge` channel), 1280 px      |
| `desktop-firefox`  | Firefox, 1280 px                                    |
| `desktop-webkit`   | WebKit, the Safari engine, 1280 px                  |
| `phone-chromium`   | Pixel 7, 412 px, touch, mobile user agent           |
| `phone-webkit`     | iPhone 15, 393 px, touch, mobile user agent         |
| `tablet-chromium`  | Galaxy Tab S9, 640 px, touch (Playwright has no S8) |
| `tablet-webkit`    | iPad (gen 11), 820 px, touch                        |

A page fails on a script error, a console error, a hydration warning, a failed request to the site,
an example that renders nothing within 3 s, or sideways scrolling. The first example of each
component and the primary state of each block also run the doubled-line and region-gap checks, and
the docs home the band-edge check. The touch paths open and close Select, Combobox, DropdownMenu,
Dialog, Drawer, Popover and DatePicker by tap (by click on the desktop projects), type in an Input
and swipe a Carousel (a real touch drag on Chromium, the Next button elsewhere).

Known findings are listed per project (or `*` for every project) and page in
`engines-baseline.json`, with the reason under `why`; the list only shrinks, and a fixed entry is
reported as an annotation. One Linux-only artifact is ignored: the WebKit build logs its media
control icons as failed (`Button failed to load, iconName = …`), which Safari never does.

From the repository root, `pnpm test:engines` runs this suite and the component suite on Firefox and
WebKit the way `cross-browser.yml` does, one engine at a time, and prints a summary of every run.
It reports a missing browser with the command that installs it, and the page suite needs the built
docs site:

```bash
pnpm test:engines --dry-run                         # the plan, and which browsers are missing
pnpm test:engines --install --build                 # install them, build the docs site, run everything
pnpm test:engines --engine webkit --suite pages     # the three WebKit projects
pnpm test:engines --engine edge,firefox --suite pages --scope first   # first example of each component
```

Playwright directly, or inside the Playwright image where WebKit does not install on the host:

```bash
pnpm build:docs
docker run --rm --ipc=host -v "$PWD":/w -w /w/apps/visual mcr.microsoft.com/playwright:v1.66.0-noble \
  sh -c 'npx playwright install msedge && npx playwright test -c playwright.engines.config.ts'
ENGINES_SCOPE=first npx playwright test -c playwright.engines.config.ts --project=phone-webkit   # first example only
```

`.github/workflows/cross-browser.yml` runs it sharded per project every night (`nightly.yml`), beside
the component suite on Firefox and WebKit. On a pull request it runs only `desktop-firefox`,
`desktop-webkit` and `phone-webkit`, on the examples and blocks the change reaches
(`scripts/engine-plan.mjs`).

## Real mobile browsers

[`scripts/devices.mjs`](scripts/devices.mjs) opens the built docs site and demos in Chrome on an
Android emulator and in Safari on the iPhone and iPad simulators (decision DEV-1). It taps with real
touches: opens a select, a menu, a dialog, a drawer and a popover, types in a field, then loads the
main pages, the first example of every component and the first state of every block and opens the
menus, pickers and popovers of each. It fails on a script error, a hydration warning, a failed
request, an empty page, a panel that opens empty, sideways scrolling, a doubled line, two regions
flush, a field the keyboard hides or a page that zooms when a field takes focus. The on-screen
keyboard opens on Android only: Safari shows none while WebDriver drives it, so the simulators type
on their hardware keyboard.

```bash
pnpm build:demos:docs && pnpm build:docs
pnpm test:devices                      # Android, in a container; needs /dev/kvm
pnpm test:devices --scope pages        # the taps and the main pages only
```

Safari needs a Mac, so [`devices.yml`](../../.github/workflows/devices.yml) runs the iPhone and the
iPad on GitHub's macOS runners. A failure uploads its report as `devices-<device>`.

## Audit probe

`tests/audit-probe.spec.ts` is the deterministic part of the design audit (ROADMAP 1.12, the
analysis in `packages/ui/docs/reviews/audit-in-ci.md`). Its rules and help text are in
`tests/audit-probe.ts`; two fixture tests prove every rule fires on a broken page and none on a
sound one. Hits are listed per page and pass in `audit-probe-baseline.json`, which only shrinks.
A calendar cell (`role=gridcell`) matches by its element, not by the day and count it names, so new
sample data does not read as a new finding.
While `armed` is `false` the test reports hits without failing; record the baseline and arm it
once, against built sites:

```bash
node scripts/audit-probe.mjs --write-baseline --init --arm   # first run: record and arm
node scripts/audit-probe.mjs --all --json report.json        # every example and block state
node scripts/audit-probe.mjs --write-baseline                # drop entries that pass now
```

The workflow `audit-sweep.yml` runs the `--all` sweep every night and on the release pull request.

**Changed-only probing.** On a pull request the visual job writes the probe scope first:
`scripts/changed-scope.mjs --base HEAD^1` diffs the merge commit against its base, follows the
import graph of `packages/ui` (sources, examples and blocks, `@aziontech/ui/<name>` resolved
through `package.json#exports`) from each changed file to every file that imports it, and lists
the example groups and blocks it reaches. With `VISUAL_PROBE_SCOPE` pointing at that file, the
probe specs (audit probe, keyboard, `probes.spec.ts` with its doubled line, region gap, text on line,
toolbar height and outline, texture backdrop and empty fill checks) visit only those, and so do the images of every example but the first and
the hover, focus and open images. A new or changed image under `baselines/examples/<name>/` or
`baselines/states/<name>/` puts that component in scope. The first example of every component, the
block and demo screenshots, the docs pages and the demo routes always run in full. A change to the theme, the icons, the shared
styles, the docs site, the visual tests, the lockfile or a `packages/ui/src` file outside a
component folder that nothing resolves probes everything. Without the variable (locally, and
at night in `visual-baselines.yml`) every spec visits every page.

## Scroll probe

`scripts/scroll-probe.mjs` measures the long animation frames while it scrolls a docs page on a
phone (390 px, 4x CPU throttling by default) and names the example section each slow frame
mounted (audit finding A6-278, budget 100 ms). It needs a built docs site and a quiet host: on a
loaded machine every frame grows.

```bash
pnpm build:docs && node ../docs/scripts/serve.mjs &              # PORT=4173
node scripts/scroll-probe.mjs                                    # /components/data-table
node scripts/scroll-probe.mjs --pages /components/data-table,/components/tree --runs 3 --json scroll.json
node scripts/scroll-probe.mjs --cpu 1 --desktop --fail           # exit 1 on a frame over --budget
```

## Keyboard sweep

`tests/keyboard.spec.ts` checks the console keyboard standard (owner decision 2026-11-20) on every
page it visits:

- **Reach**: every visible, enabled control (`button`, `a[href]`, a field, `[tabindex]` of 0 or
  more, `role=button|link|tab|menuitem|checkbox|switch|combobox`) is a Tab stop, outside inert or
  hidden regions. In a roving group (`radiogroup`, `tablist`, `toolbar`, `menu`, `listbox`, `grid`,
  `tree`) and among radios of one name, one member reached counts for the group. The sweep stops
  after 200 stops or when focus wraps.
- **Ring**: at every stop the control, its `::before` / `::after`, an ancestor (`focus-within`) or a
  neighbour (`peer-` and `group-` styles) shows an outline, a box shadow or a ring layer that it did
  not show before focus.
- **Trap**: focus never cycles without leaving the page, unless a modal is open. A text area or an
  editor gets one Escape before Tab, the way `CodeEditor` lets focus out; an iframe is stepped through.
- **Entry**: a task starts with focus in its first field; a page you browse starts on the body or
  the `h1`, or inside the overlay it opens. A block is a task when it is in the `create` group, and
  its `block.json` can say otherwise with `"keyboard": { "entry": "field" | "page" }`.
- **Esc**: a block whose `block.json` has `"keyboard": { "escape": "cancel" }`, and the demo's
  Create resource page, open the unsaved-changes guard when Esc is pressed on a dirty form; the demo
  also leaves on Esc when the form is clean.

Known violations are listed per page in `keyboard-baseline.json`, which only shrinks: a new
violation fails the test, and a fixed one is reported as an annotation so the entry can go. The full
sweep runs against built sites and rewrites the baseline, keeping only what still fails (`--init`
records everything, for a first run only):

```bash
pnpm build:docs && pnpm build:demos
node ../docs/scripts/serve.mjs &   # PORT=4173
(cd ../demos && node node_modules/vite/bin/vite.js preview --port 4174) &
node scripts/keyboard.mjs                    # the CI scope at 1280
node scripts/keyboard.mjs --all --widths 390,1280   # every example and block state
node scripts/keyboard.mjs --write-baseline   # drop entries that pass now
```

New examples, blocks and demo routes are picked up from the files: add an example to
`packages/ui/examples/<name>/` and the docs page and its visual test exist; the only manual
step is the baseline.

Each test fixes the clock (2026-11-10 12:00 UTC), the time zone (UTC) and the locale, reduces
motion, waits for fonts, and blocks every request that is not to `localhost` (remote avatars and
fonts render their fallback), so a screenshot changes only when Azion UI does. States that
animate on timers (the `streaming` states of the AI blocks) run on Playwright's fake clock,
advanced a fixed 1.5 s. A comparison fails above 100 differing pixels (`maxDiffPixels`), small
enough to catch a legend swatch.

## Baselines

`baselines/` is committed and is the CI contract. Screenshots differ between machines (font
rasterization), so baselines are generated only in `mcr.microsoft.com/playwright:v1.66.0-noble`,
the image the `visual` job in `.github/workflows/governance.yml` runs in. To regenerate them for a
branch, dispatch `.github/workflows/visual-baselines.yml` (`pnpm update:baselines`) and
commit the artifact after reviewing it; the `baselines-regenerate` skill describes the flow. The
workflow builds the sites once, regenerates only the `@screenshot` tests across six runners (the
`shards` input), keeps the baselines that did not change, and merges what each runner wrote into
one `visual-baselines` artifact holding the whole folder. The
workflow answers 404 until it is on `main`; until then, and whenever CI is not at hand,
`pnpm update:baselines:local [--grep <pattern>] [--all]` (`scripts/regenerate-baselines.mjs`) runs
the same image, with its digest read from the workflow, rewrites the screenshots that differ and
writes the review page to `baseline-review/`. Every test that takes a screenshot carries the tag
`@screenshot`, so `--grep @screenshot` runs only those (the probes, flows and sweeps take none).
To only compare, run the suite inside the same image:

```bash
docker run --rm --ipc=host -v "$PWD":/w -w /w/apps/visual \
  mcr.microsoft.com/playwright:v1.66.0-noble npx playwright test
```

## Reviewing a change

Each place the suite runs leaves a page to review, linked from the run's job summary:

| Run                                                        | Artifact                  | What it shows                                                                         |
| ---------------------------------------------------------- | ------------------------- | ------------------------------------------------------------------------------------- |
| `visual` job, a comparison fails                           | `visual-report-shard-<n>` | The Playwright HTML report: expected, actual and diff image of each failed screenshot |
| `visual` job, the pull request changes `baselines/`        | `visual-report-shard-<n>` | The same report for the shard, to confirm the new baselines pass                      |
| `visual-review` job, the pull request changes `baselines/` | `visual-baseline-review`  | Every added, modified and removed baseline, before and after, side by side            |
| `visual-baselines.yml` with `update_baselines=true`        | `visual-baseline-review`  | The committed and the regenerated baselines, side by side, for the files that changed |

Download the artifact, unzip it, and open `index.html` (for the Playwright report, run
`npx playwright show-report playwright-report`). The page comes from `scripts/review-baselines.mjs`,
which compares two folders of images; locally, after mirroring new baselines:

```bash
mkdir -p /tmp/before && git archive HEAD apps/visual/baselines | tar -x -C /tmp/before
node apps/visual/scripts/review-baselines.mjs --before /tmp/before/apps/visual/baselines \
  --after apps/visual/baselines --out apps/visual/baseline-review
```

## Proving a change moves no pixel

A refactor that promises no visible change proves it with `scripts/compare-builds.mjs`. It builds
the docs site at a base commit (in a git worktree under `~/.cache/azion-ui-compare/`, installed
from the pnpm store; `--base-tree` moves it, never under a `node_modules` folder, whose files the
docs CSS does not scan) and compares it with this checkout's build: every example of each
touched component, in light, dark, 390px and right to left, with timers frozen. A capture passes
only when its screenshot bytes and its accessibility tree are identical; the two images (and the two
trees) of each difference land in `node_modules/.cache/compare-builds/report/`.

```bash
pnpm build:docs                                                    # this checkout
node apps/visual/scripts/compare-builds.mjs --base origin/main     # components touched since the base
node apps/visual/scripts/compare-builds.mjs --base HEAD~3 --components table,data-table --modes light,rtl
node apps/visual/scripts/compare-builds.mjs --base-dist /tmp/a --head-dist /tmp/b --base HEAD --components button
```

`--build` rebuilds both sides; without it an existing base build is reused. An example the base
does not have is listed as new, and the script exits 1 on any difference or error.
`apps/docs/scripts/serve.mjs` serves a rebuilt `dist` without a restart: it keys its cache by each
file's modification time and size.
