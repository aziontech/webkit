---
paths:
  - 'packages/ui/src/components/**/*.vue'
  - 'packages/ui/blocks/**/*.vue'
  - 'packages/ui/examples/**/*.vue'
  - 'apps/docs/src/**/*.vue'
  - 'apps/demos/src/**/*.vue'
  - 'packages/theme/src/**'
  - 'packages/ui/src/eslint-plugin/lib/token-checks.js'
---

# Rule: styling boxes — one line, one border, one height for each kind of element

Part of [`styling.md`](./styling.md), which holds the class pattern and every hard prohibition in one
line. This rule covers what is drawn around a box and how tall it is. Read it before you add a
border, a divider, a row, a bar or a control.

## Never double a line

Adjacent bordered surfaces share **exactly one hairline**. The outer frame belongs to the container; the parts inside it draw only the internal dividers between themselves. Two borders never sit flush side by side or 1px apart: no 2px seam where two parts meet, no frame drawn again just inside its container's frame.

```html
<!-- ❌ the header's bottom rule and the grid's own top rule stack into a 2px seam,
        and the grid's side rules sit inside the column's -->
<div class="border-x">
  <header class="border-b">…</header>
  <div class="border">…</div>
</div>

<!-- ✅ the column draws the sides, the header the seam, the grid only its inner dividers -->
<div class="border-x">
  <header class="border-b">…</header>
  <div class="grid gap-px bg-(--border-default)">…</div>
</div>
```

How the library keeps it, so a page composed from it inherits the single line:

- **The container owns the outer edge.** `Container` draws the column's sides, `ModuleHeader` the header's bottom rule; an unpadded `Module` body marks itself `data-frame-edges`, and a `RegistrationFrame` placed directly in it (and the `DocCardGroup` built on one) drops its top and side rules and its top corner marks. `Card` frames its regions, `InputGroup` frames its controls and strips a nested `Input`'s border, the `Pagination` strip frames its current page.
- **Parts draw dividers, not frames.** A list of items rules the seams between them (`not-last:border-b`), never under the last one; a header rules its bottom only when a body follows it.
- **A frame that closes a band hands the next seam over.** A frame's bottom rule (`Spacer`, a framed grid) is the next band's top edge, so the `Module` after it passes `divided` as `false`.
- **Drop the part's own frame when it sits in one.** `CodeEditor` and `LogViewer` take `:bordered="false"` inside a pane, card or accordion that already frames them.
- **When two parts must both keep a rule, lay one exactly on the other** (`CardGrid`'s `flush`, a cell's `ring-1` painted into its frame's pixel). Coinciding on the same pixel reads as one line; touching or 1px apart reads as two.
- **A frame and its dividers share one width: 1px.** `--border-width-default` and the bare `border` utility are the same 1px (decision A9-BRD-1). The token was 0.8px until 2026-12-22, which a dense screen paints one device pixel thinner than 1px, so cards and buttons on one phone screen had two widths.

A static lint cannot see rendered borders, so this rule is gated where the CSS is real: the styled visual suite measures every page it visits and fails on a doubled line (see Enforcement).

## One border for every box

Every box on a screen draws **one border**: `--border-default`, 1px (owner decision A9-BRD-1, 2026-12-22). A button, a text field, a select, a date picker, a search trigger, a card, a table and a code block share it in both themes. `--border-input` stays as the field's name for the same colour, so an app can still retheme its fields.

```html
<!-- ❌ a card in the divider colour, a field in the mark colour: three greys on one screen -->
<div class="border border-(--border-muted)">…</div>
<label class="border border-(--border-mark)">…</label>

<!-- ✅ one border; the divider inside the box may be quieter -->
<div class="border border-(--border-default)"><header class="border-b border-(--border-muted)">…</header></div>
```

- **`--border-muted` only rules dividers** inside a box, never a frame.
- **`--border-mark` only outlines a small mark with nothing written in it**: an empty checkbox, radio or switch, where the outline is all there is to see (WCAG 1.4.11), and a diagram's lines. It is brighter in dark. A field needs no brighter outline: its text, placeholder, icon and label identify it.
- **A colour with a meaning stays**: `--border-selected`, `--danger-border`, `--border-strong` on hover.
- **A switcher in a row of buttons is ghost**: `LanguageSelect variant="ghost"` for the language, `Select variant="ghost"` for anything else.
- **An `InputGroup` frames a text field.** A group with no field (a picker, a read-only value, a copy button, a pair of icon buttons) is laid out in a plain row of outline buttons instead (`azion-ui/require-input-group-field`).

Until 2026-12-22 a field was `#535353` beside `#2B2B2B` buttons in dark, some cards were `#242424`, and frames mixed 0.8px and 1px.

## One height scale for every device

A height belongs to the **kind** of element, never to the place it sits in (owner decision A9-HGT-1, 2026-12-22). The steps live in the theme ([`height.js`](../../packages/theme/src/tokens/semantic/height.js)) and change on touch there, so no component, block or app writes a height or a `pointer-coarse:` height by hand:

| What it is | Step | Mouse | Touch | How to write it |
| --- | --- | --- | --- | --- |
| **Control**: button, icon button, field, select, picker, toggle group, pagination | small, medium, large | 28, 32 or 40 px | 28, 32 or 40 px, hit area 44 px | the `size` prop; `h-(--height-control-md)` in a new control |
| **Row**: menu, list, tree and navigation row, tab, accordion header | sm, md, lg | 24, 32 or 40 px | grows to 44 px | `min-h-(--height-row-md)` |
| **Row with a second line of text** | xl | always 56 px | the same | `min-h-(--height-row-xl)` |
| **Table row** | compact, default | 36 or 48 px | 44 or 48 px | the `density` prop; `min-h-(--height-cell-md)` |
| **Bar over code or a window**: tabs, file name, code toolbar | `bar-sm` | 40 px high | grows to 48 px | `class="bar-sm …"` |
| **Bar inside a card or a panel**: toolbar, filters, results header | `bar-md` | always 48 px | the same | `class="bar-md …"` |
| **Header** of a page, card, dialog, drawer or sidebar, and a card footer | `bar-lg` | always 56 px | the same | `class="bar-lg …"` |
| **Footer** of a dialog, drawer or panel, with large buttons | `bar-xl` | always 72 px | the same | `class="bar-xl …"` |

```html
<!-- ❌ a height by hand: 8 + 32 + 8 + the border renders 49px, and touch needs a second class -->
<div class="flex min-h-12 items-center border-b border-(--border-default) py-(--spacing-xs)">…</div>
<li class="flex h-8 items-center pointer-coarse:min-h-11">…</li>

<!-- ✅ the kind of element: 48px with its border, and the row grows to 44px on touch by itself -->
<div class="bar-md flex items-center border-b border-(--border-default)">…</div>
<li class="flex min-h-(--height-row-md) items-center">…</li>
```

- **A `bar-*` utility sets the minimum height and the block padding together**, one border included. `--bar-content` names the tallest control it holds when that is not the default (`--height-control-sm` in `bar-sm`, `-md` in `bar-md`, `-lg` in `bar-lg` and `bar-xl`). A second line of text makes the bar grow.
- **A control draws one height on every device** and answers across 44px on touch through its touch-target layer (`--height-touch`); only rows grow, because the space above and below them belongs to other rows.
- **The bordered box carries the height**, never the part inside it, or the border adds 2px (the `DateRangePicker` was 34px and the `Pagination` strip 30px that way).
- **A new kind of element gets a token first**, not a number.
- **A picture is not on the scale**: a chart, a logo, a map, a mockup drawn to scale, a calendar day.

## Two filled rows never touch

In a list of rows (a select or combobox option, a menu item, a command item, a sidebar or tree row), the hover, highlighted, active and selected fills of two neighbouring rows are separated by a **2px gap**. The row keeps its full height, so the hit area and the touch target do not shrink; only the painted fill is inset, 1px from the top and 1px from the bottom edge. This is the market pattern (Radix and shadcn menus, Linear, Vercel Geist, Raycast): each highlighted row is its own rounded surface, and a selected row next to a highlighted one reads as two surfaces, never as one merged block.

```html
<!-- ❌ the selected row and the highlighted row below it fuse into one block -->
<div role="option" class="min-h-(--height-row-md) rounded-(--shape-control) hover:bg-(--bg-hover) data-[selected]:bg-(--bg-selected)">…</div>

<!-- ✅ the fill stops 1px inside each edge; the row is still 32px tall -->
<div
  role="option"
  class="min-h-(--height-row-md) rounded-(--shape-control) border-y border-transparent bg-clip-padding forced-colors:border-y-0 hover:bg-(--bg-hover) data-[selected]:bg-(--bg-selected)"
>…</div>
```

- **The pattern is the four utilities `border-y border-transparent bg-clip-padding forced-colors:border-y-0`** on the row, next to its `rounded-*`. A fill painted on a `before:` / `after:` layer with `inset-0` is inset too, because an absolute layer fills the padding box. An inset focus ring (`ring-inset`) sits inside the same box.
- **`forced-colors:border-y-0` is required**: under Windows high contrast the system paints a transparent border as a solid line, which would rule every row. There are no fills in that mode, so the gap is not needed there.
- **A navigation or menu list uses the menu row**, the row of `SidebarMenuItem`: `min-h-(--height-row-md)` (32px, 44px on touch), the inset above, `pe-(--spacing-xs) py-(--spacing-2xs) ps-(--spacing-sm)` (`ps-(--spacing-2xs)` before a 32px icon box holding a 16px glyph), a `text-label-md` label that truncates on one line, `hover:bg-(--bg-hover)` and `bg-(--bg-selected)` on the open item, and the 2px focus ring with a 2px offset. Every row of the list has that height: a chat, a folder that expands, a New chat or New item action and a collapsible section header alike, and a group label is `min-h-8` `text-label-sm` `text-(--text-muted)`. A side panel, a history list, a file tree and a command or menu list follow it (`SidebarMenu`, `ConversationHistory`, `DropdownMenu`, `Command`, `Select`); a cut-off label shows its full text on hover only when it is cut off, never a hover title on every row. A `flex-1` row inside a column stack collapses to its text height, so a full-width row is `w-full`, not `flex-1`.
- **The list does not add a gap between rows**: the gap comes from the inset, so a list is exactly as tall as before, and a virtualized list keeps its fixed row height.
- **A panel list whose focus ring sits outside the row keeps its list gap instead.** `TransferList`, `FilterMenu` and the `DateRangePicker` presets space their rows with `gap-(--spacing-2xs)`, which already separates the fills and leaves room for the offset ring; they do not add the inset as well. A navigation list is never this exception: it uses the menu row below.
- **Rows that are not a list keep their own shape**: a calendar cell, a tab, a segmented control, a mega-menu entry and a table row follow their own components' rules.

## Enforcement

- **One page load per example and block.** On the first example of every component and the primary state of every block, the doubled-line, toolbar, texture, empty-fill, region-gap and text-on-line detectors, below and in [`styling-page.md`](./styling-page.md#enforcement), run from a single page load in [`apps/visual/tests/probes.spec.ts`](../../apps/visual/tests/probes.spec.ts), each in its own step, through the helpers in [`probe-checks.ts`](../../apps/visual/tests/probe-checks.ts); the spec each bullet names keeps its docs pages and fixtures.
- **Never double a line** is gated by the `visual` CI job: [`apps/visual/tests/doubled-lines.spec.ts`](../../apps/visual/tests/doubled-lines.spec.ts) runs [`findDoubledLines`](../../apps/visual/tests/doubled-lines.ts) once per page in the browser (the first example of every component, the primary state of every block, and the docs home and foundation pages, at 390 and 1280) and fails listing every pair of visible borders (non-zero width, opaque color, not inside a form control, not hidden or zero-size) that lie flush or 1px apart and overlap along at least 4px. [`apps/visual/scripts/doubled-lines.mjs`](../../apps/visual/scripts/doubled-lines.mjs) runs the same detector over every docs route, example and block state against a built docs site, for a full sweep before a PR.
- **One border for every box** is gated three ways. [`one-border.test.mjs`](../../packages/ui/test/standards/one-border.test.mjs) (the toolkit tests) and `azion-ui/consistent-box-scale` (in apps too) fail a frame in `--border-muted` and a use of `--border-mark` outside the marks, over components, blocks, examples and the docs and demos apps; the theme test `color-mode.test.mjs` holds `--border-input` equal to `--border-default` in both themes and the width at 1px. In the `visual` job, [`apps/visual/tests/row-outlines.spec.ts`](../../apps/visual/tests/row-outlines.spec.ts) runs [`findMixedRowOutlines`](../../apps/visual/tests/row-outlines.ts) over the docs home and foundation pages, and [`probes.spec.ts`](../../apps/visual/tests/probes.spec.ts) over the first example of every component and the primary state of every block, at 390 and 1280: it gives each border token its own sentinel colour (`--border-input` shares the one of `--border-default`) and fails on two enabled outlined controls side by side (centres within 2px, at most 24px apart, no control between) in different ones. It skips an empty mark, a picked control and anything in a listbox, menu, dialog or popover. [`row-outlines-detector.spec.ts`](../../apps/visual/tests/row-outlines-detector.spec.ts) pins the detector both ways, and [`apps/visual/scripts/row-outlines.mjs`](../../apps/visual/scripts/row-outlines.mjs) sweeps every docs route, example and block state.
- **One height scale** is gated twice. `azion-ui/consistent-box-scale` ([`consistent-box-scale.js`](../../packages/ui/src/eslint-plugin/rules/consistent-box-scale.js)), an error in the consumer presets and in `lint:quality` over components, blocks and examples, fails a hand-written height on a control, a row or a bar and a box framed in a second border colour; the pictures drawn to scale are listed in `eslint.quality.config.js`. In the `visual` job, [`box-heights.ts`](../../apps/visual/tests/box-heights.ts) runs from `probes.spec.ts` on the first example of every component and the primary state of every block, at 390 and 1280, and fails a framed control or a ruled bar whose rendered height, border included, is off the scale; [`box-heights-detector.spec.ts`](../../apps/visual/tests/box-heights-detector.spec.ts) pins it both ways, and [`apps/visual/scripts/box-heights.mjs`](../../apps/visual/scripts/box-heights.mjs) sweeps every example and block state on a phone and a desktop.
- **One height per toolbar row** is gated by the same `visual` job: [`apps/visual/tests/toolbar-heights.spec.ts`](../../apps/visual/tests/toolbar-heights.spec.ts) runs [`findMixedToolbarHeights`](../../apps/visual/tests/toolbar-heights.ts) over the same pages at the same widths. In every toolbar it takes each visible control's outermost painted box (a border or a fill, the control or one of its two nearest wrappers; checkboxes, radios, switches and sliders skipped) and fails on two of them in the same row (centres within 2px) whose heights differ by more than half a pixel. [`apps/visual/scripts/toolbar-heights.mjs`](../../apps/visual/scripts/toolbar-heights.mjs) sweeps every docs route, example and block state.
- **Two filled rows never touch** is gated by the styled suite [`list-row-gap.test.ts`](../../packages/ui/src/test/list-row-gap.test.ts): it opens Select, MultiSelect, Combobox, DropdownMenu and ConversationHistory, puts a selected row next to a highlighted one, and measures a visible gap of at least 2px between the two fills, with the row height unchanged (ConversationHistory's chat and folder rows measured at exactly 32px).
