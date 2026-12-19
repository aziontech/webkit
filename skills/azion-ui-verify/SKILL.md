---
name: azion-ui-verify
description: Drive a finished @aziontech/ui screen in a real browser (Playwright, headless Chromium) and OBSERVE before declaring it done — screenshot both themes at multiple widths, assert zero console errors, run axe-core against the live tree, check the navigation levels (no route offered twice, one agreeing current row per level), and exercise the loading/empty/error states and the primary interaction. The runtime a11y gate the accessibility rule defers to: axe on the rendered tree, focus trap/restore observed, live-region announcements. Use as the runtime gate that verifies what the other skills prescribe, before you call any route finished.
status: active
last_updated: 2026-11-27
scope: general
# prettier-ignore
enforced_by: [ui-verify, azion-ui-accessibility, azion-ui-component-states, azion-ui-navigation-levels, azion-ui-keyboard]
---

# Skill: azion-ui-verify

## Purpose

The other skills in this pack _prescribe_: tokens for both themes, a full state surface, WCAG at the
composition layer, layout across breakpoints. This one _verifies_ they held, by driving the running
screen in a real browser and looking. A screen "looks done" only in the one theme, one width, and one
data state you happened to open; the regressions the other skills warn about: a dark-mode-only
contrast break, an empty fetch that renders a blank panel, a focus that never returns to its trigger,
a Vue warning in the console: are invisible until something exercises them. This is the executable
companion to the whole pack: the runtime gate you run **before** calling any route finished.

The method is **reconnaissance, then action**: OBSERVE, never assume. Navigate, screenshot, read the
live accessibility tree, and let what is actually on the page drive the next step. Do not assert
against selectors or state you _expect_ to exist; find them, then act.

## How to use

- `/azion-ui-verify`: run the full pass against the route you just built in this conversation.
- `/azion-ui-verify <route-or-file>`: verify a specific route (`/workloads`) or the view a `.vue`
  file renders; report per finding: what failed, the evidence (console line, axe rule, screenshot),
  and the fix.

The agent form is **azion-ui-verifier**: hand it a route and it runs this loop end to end and reports
back. Either way the loop is the same; only who drives it changes.

## Before you run

- Build/serve the app locally first (`pnpm dev` / `pnpm build && pnpm preview`), and verify the URL
  responds: the pass drives a **live** server, not a static file.
- The consumer installs two devDeps: **`playwright`** (the browser) and **`axe-core`** (the a11y
  engine). Install Chromium once with `npx playwright install chromium`.

## The loop — capture, then assert

Run every route through all of them, in both themes and at 2–3 widths. A pass that skipped a theme, a
width, or a state did not verify the screen.

- **Visual, both themes × widths.** Screenshot in **light** and in `data-theme="dark"`, at **375**,
  **768**, and **1280** px. This is the check `azion-ui-theming-dark-mode` and `azion-ui-quick-cleanup`
  (responsive widths) defer to: two-theme screenshots catch the dark-only regression; multi-width catches the layout that
  only breaks on a phone. Look at every shot; a saved file is not a passed check.
- **Console, zero tolerance.** Collect `console` errors, `pageerror`, and `requestfailed` on load
  **and** during the primary interaction. A Vue warning or a failed request is a **fail**, not noise.
- **Accessibility (runtime).** This is the executable a11y check **the accessibility rule defers to**:
  the runtime gate for the behavioral surface lint cannot see. Run **axe-core** against the rendered
  tree (contrast on real surfaces, names, roles as rendered); any violation is a finding. Then observe
  the two things axe cannot assert on its own: **focus trap/restore** on overlays (focus moves in on
  open, stays trapped while open, returns to the trigger on close: see Interaction + focus below), and
  **live-region announcements**: a status that changes asynchronously (loading, saved, error) must
  reach an `aria-live` region / Azion UI status surface, not be conveyed by colour or a silent spinner
  alone.
- **States, forced.** Do not wait for the happy path to be the only path. Force **loading** (throttle
  or delay the request), **empty** (make it return no data), and **error** (make the request fail), and
  confirm each renders per `azion-ui-states` (a `Skeleton`, an `EmptyState`, an `Alert`), never a
  blank or broken screen. Intercept with `page.route()` to force empty/error without touching the app:

```js workloads.spec.js
await page.route('**/api/workloads', (r) => r.fulfill({ status: 500 })) // error
await page.route('**/api/workloads', (r) => r.fulfill({ json: [] })) // empty
```

- **Navigation levels.** Every visited route passes `npx @aziontech/ui check --url <url,...>`
  (rule `azion-ui-navigation-levels`). It opens each route in Chromium through the project's own
  Playwright, collects the links of every visible navigation control (each `nav` /
  `role="navigation"`: the rail and its current drill level, an in-page menu; each
  `role="tablist"`; the breadcrumb, pagination, hidden or inert levels and `#anchor` links are left
  out) and fails on:
  - **a route offered twice**: the same path (query and hash ignored) in two controls, such as a rail
    row and an in-page `SidebarMenu` row (rule 5);
  - **more than one current row** (`aria-current="page"`) in one control (rule 6);
  - **current rows that disagree**: two controls whose current rows point at different routes, where
    neither is a parent of the other (rule 6).

  The message names both controls (by their accessible name) and the route. The fix is the rule's:
  keep the destination in one place: page navigation is the rail, and a resource's own pages are its
  `PageTabs`, never rail rows and never a menu inside the page.

```bash
npx @aziontech/ui check --no-lint --url http://localhost:5173/policies/acme/access-rules,http://localhost:5173/workloads
```

- **Interaction + focus.** Drive the primary flow (submit the form, open the overlay, paginate) and
  confirm the action's feedback appears (a toast/message, the new rows) and focus behaves: an overlay
  **traps** focus while open and **restores** it to the trigger on close (compare
  `document.activeElement` before open and after close).

- **Keyboard.** Drive the route with the keyboard alone, against rule `azion-ui-keyboard`:
  - on load, focus is in the first field of a task (create page, form drawer or dialog) and on the
    `h1` of a browse page (`document.activeElement`), with no ring drawn on the heading;
  - `Esc` closes only the top layer (menu, then dialog, then drawer), means Cancel on a full-page
    task (the unsaved-changes guard appears when the form is dirty) and does nothing on a browse page;
  - `⌘ S` / `Ctrl S` saves a page with a `SaveBar` and the browser's save dialog never opens;
    `⌘ Enter` / `Ctrl Enter` submits from a textarea, the code editor, a form dialog or drawer
    and a create page, and its primary shows the key; `Enter` submits a short form;
  - `/` focuses the page's search field, `?` opens the shortcut list, and the list names every
    shortcut the screen answers;
  - with focus in an input, a textarea, a `contenteditable` or a combobox, `/`, `?` and letter
    keys type into the field and trigger nothing;
  - in a table or list, arrows move between rows, `Enter` opens, `Space` selects, `Delete` asks
    first; after a delete focus is on the next row (or previous, or the list), never on `body`;
  - every `Hint` glyph opens its note on `Enter` and `Space` (never on hover) and `Esc` returns
    focus to the glyph; the page `Info` link opens and closes the tools region and its
    `aria-expanded` follows;
  - closing anything returns focus to its trigger, and every shortcut shown in a menu or bar is a
    `Kbd` with `aria-keyshortcuts` on its control.
  - with `ConfigProvider`'s `keyboard-shortcuts` set to `false` (the user turned shortcuts off),
    `/`, `?`, `⌘ K`, `⌘ S`, `⌘ Enter` and every menu command do nothing, the `?` list is empty, and
    no `Kbd` or `aria-keyshortcuts` is left on the page; arrows, `Enter`, `Esc` and `Tab` still work.

```js keyboard.spec.js
await page.keyboard.press('Escape')
const onTitle = await page.evaluate(() => document.activeElement?.tagName === 'H1')
await page.getByRole('searchbox').focus()
await page.keyboard.press('?') // types "?", opens nothing
```

## Use the page the way an agent does

Before the screenshots, prove the primary flow works by using it the way a person (or an agent)
does: by **role and accessible name**, never by CSS selector or test id. `npx @aziontech/ui page`
opens a running route in Chromium (the project's Playwright), runs the steps in order and prints
the page's accessibility tree: role, name, state and visible text. The `check_page` tool of the
Azion UI MCP server runs the same steps and answers the same tree as JSON.

```bash
# read the tree first: the names it prints are the names the steps use
npx @aziontech/ui page http://localhost:5173/tokens/new

# then fill, submit, and expect the success state
npx @aziontech/ui page http://localhost:5173/tokens/new \
  'type textbox "Name" "ci-deploy"' \
  'select combobox "Expires" "30 days"' \
  'click button "Create token"' \
  'expect text "ci-deploy was created."' \
  'expect no alertdialog "Unsaved changes"'
```

| Step                                                    | Does                                                                      |
| ------------------------------------------------------- | ------------------------------------------------------------------------- |
| `click <role> "<name>"`                                 | Clicks the first visible match.                                           |
| `type <role> "<name>" "<text>"`                         | Replaces the value of a field.                                            |
| `press <key>` · `press <role> "<name>" <key>`           | Presses a key (`Enter`, `Escape`, `Control+S`), on a control or on focus. |
| `select <role> "<name>" "<option>"`                     | Picks an option of a select or a combobox (typed or opened).              |
| `open <role> "<name>"` · `close`                        | Opens an overlay (fails when nothing expands); closes it with `Esc`.      |
| `expect <role> "<name>"` · `expect text "<text>"`       | Waits for a control or for text to be visible.                            |
| `expect no <role> "<name>"` · `expect no text "<text>"` | Waits until nothing visible matches.                                      |
| `goto <url-or-path>`                                    | Navigates, relative to the first URL.                                     |

A quoted name matches exactly; `/a regex/` matches a pattern. When a role and name match several
visible elements, the step acts on the first and the result says how many matched (`3 matches, used
the first`); add `--strict` (`strict: true` in `check_page` and in code) to fail that step instead,
so a check never passes on the wrong control. While a modal dialog is open, a step looks in the
topmost one first, so `click button "Delete"` presses the dialog's confirm and not the trigger
of the same name behind it. Each run starts from a fresh page, so pass the whole
path. It exits 1 on the first step that cannot run and still prints the tree:

- **The control is there but the step misses it**: fix the step with the name the tree shows.
- **The control has no role or no name in the tree** (a `div` with a click handler, an icon
  button without `aria-label`, a field without a label): that is the defect. Fix the page, not
  the step: a person on a screen reader is stuck in the same place.
- **The success state never appears**: the flow is broken, or its feedback is silent (no toast,
  no `status`, no new row).

Keep one step list per primary flow in the repository (a `.txt` with one step per line, or the
list in a Playwright test that imports `@aziontech/ui/page-check`) and run it in CI, so a flow an
agent cannot finish fails like a broken test:

```js create-token.spec.js
import { runSteps } from '@aziontech/ui/page-check'

test('create a token', async ({ page }) => {
  await page.goto('/tokens/new')
  const steps = await runSteps(page, [
    'type textbox "Name" "ci-deploy"',
    'click button "Create token"',
    'expect text "ci-deploy was created."'
  ])
  expect(steps.every((step) => step.ok), JSON.stringify(steps)).toBe(true)
})
```

## The runtime check

Self-contained Node script: navigate, set the theme before first paint, screenshot both themes at two
widths, collect console/network problems, and run axe against the live tree. Save it in your app and
run `node verify.mjs http://localhost:5173/workloads`.

```js verify.mjs
// verify.mjs — devDeps: playwright, axe-core
import { chromium } from 'playwright'
import { createRequire } from 'node:module'
import { mkdir } from 'node:fs/promises'

const require = createRequire(import.meta.url)
const axePath = require.resolve('axe-core/axe.min.js')

const url = process.argv[2] ?? 'http://localhost:5173/'
const themes = ['light', 'dark']
const widths = [375, 1280] // add 768 for a third breakpoint
const outDir = 'verify-shots'

await mkdir(outDir, { recursive: true })
const browser = await chromium.launch() // headless by default
let failures = 0

for (const theme of themes) {
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 } })

    // A console error, a page error, or a failed request is a FAIL — collect them all.
    const problems = []
    page.on('console', (m) => m.type() === 'error' && problems.push(`console: ${m.text()}`))
    page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`))
    page.on('requestfailed', (r) => problems.push(`request: ${r.url()} ${r.failure()?.errorText}`))

    // Set the theme BEFORE the app paints, the way azion-ui-theming-dark-mode prescribes.
    await page.addInitScript((t) => {
      document.documentElement.dataset.theme = t
    }, theme)
    await page.goto(url, { waitUntil: 'networkidle' })

    // OBSERVE — screenshot each theme × width; look at every shot afterward.
    await page.screenshot({ path: `${outDir}/${theme}-${width}.png`, fullPage: true })

    // Runtime a11y — inject axe-core and run it against the live tree.
    await page.addScriptTag({ path: axePath })
    const { violations } = await page.evaluate(() => window.axe.run())

    for (const p of problems) (failures++, console.log(`✗ ${theme} @ ${width}px  ${p}`))
    for (const v of violations)
      (failures++, console.log(`✗ ${theme} @ ${width}px  axe ${v.id} (${v.impact}): ${v.help}`))
    if (!problems.length && !violations.length)
      console.log(`✓ ${theme} @ ${width}px  clean — ${outDir}/${theme}-${width}.png`)

    await page.close()
  }
}

await browser.close()
process.exit(failures ? 1 : 0)
```

Extend it per route: add `page.route()` calls to force empty/error, and a `userEvent`-style
`page.click()` / `page.fill()` block to drive the primary flow and re-check console + focus after it.

## Hard rules

- OBSERVE before you assert: screenshot and read the live tree first; never assume a selector or a
  state is present.
- Screenshot **both** themes and at **2–3** widths; a single-theme, single-width pass is not a pass.
- **Zero** console errors on load and on the primary interaction: a Vue warning or a failed request
  fails the route.
- Run **axe-core** against the rendered tree; any violation is a finding to fix, not to note.
- Force loading, empty, and error, and confirm each renders an Azion UI state component: never a blank or
  broken screen.
- Overlays trap focus while open and restore it to the trigger on close; the action's feedback appears.
- Async status (loading, saved, error) is announced via an `aria-live` region / Azion UI status surface,
  not colour or a silent spinner alone.
- The keyboard alone reaches and completes the primary flow, and the screen holds the
  `azion-ui-keyboard` contract: focus on open, `Esc` one layer, `⌘ S`, `/`, `?`, list keys, no
  single-key shortcut inside a field.
- Every visited route passes `azion-ui check --url`: no route offered by two navigation controls, one
  current row per control, and the current rows of all levels agree.
- The primary flow passes `npx @aziontech/ui page` (or `check_page`) by role and accessible name:
  fill, submit, see the success state. A control the steps cannot name is a defect of the page.
- Assert **behavior, console, a11y, and visual snapshots**: never class strings, pixel positions, or
  animation timing.

## Review output

For `/azion-ui-verify <route-or-file>`, report the pass as a checklist with the evidence for each:

```
Route: /workloads

[✓] Visual     light + dark, 375/768/1280 — shots saved, checked
[✗] Console    dark @ 1280: "[Vue warn] Missing required prop: title"
[✗] a11y       axe color-contrast (serious): .status-pill text on --bg-surface-raised in dark
[✗] States     empty fetch → blank panel, no EmptyState rendered
[✗] Navigation /policies/acme/access-rules offered by "Console navigation" (nav) and "Private access" (role=navigation)
[✓] Interaction azion-ui page: 4 steps by role and name passed; dialog traps + restores focus; success toast appears
[✗] Keyboard    browse page opens with focus on body, not the h1; "/" fires inside the search field

fix: pass :label to <Alert>; darken the pill text token; add EmptyState to the no-data branch;
     drop the Access rules rows from the rail and the in-page menu (the policy's tabs own them).
```

End with: `verified — ship` or `N findings — fix before ship`.

## Definition of Done

- [ ] The route was driven in a real headless browser; every screenshot was looked at, not just saved.
- [ ] Both themes and 2–3 widths captured; no dark-only or narrow-width regression.
- [ ] Zero console errors / failed requests on load and on the primary interaction.
- [ ] axe-core run against the live tree with no violations; async status announced via a live region.
- [ ] `azion-ui check --url` passes on every visited route: one owner per navigation level, no
      duplicate destination, current rows that agree.
- [ ] Loading, empty, and error each forced and each renders its Azion UI state component.
- [ ] Primary flow driven by role and name with `azion-ui page`; focus traps + restores; the
      action's feedback appears.
- [ ] Keyboard pass done against `azion-ui-keyboard`: focus on open, `Esc`, `⌘ S`, `/`, `?`, list
      keys, and no single-key shortcut while typing.
- [ ] Wired into CI as a smoke/visual job: this runtime gate runs on every PR, not just locally.
