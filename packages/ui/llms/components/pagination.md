# Pagination

> Pagination controls for tables and lists, pixel-perfect to Figma, in two modes. **Composition mode** (default): a three-region landmark, page-info text, navigation buttons (Previous / page numbers / overflow / Next), and a rows-per-page selector, wired by hand through slots, with the consumer owning the current page, total, and page-size state. **Data-driven mode**: pass `total` (and optionally `page` / `pageSize`) and the Pagination renders its own info text, Previous / windowed page numbers / overflow ellipsis / Next, and the rows-per-page selector, emitting `update:page` / `update:pageSize` so the consumer can bind state via `v-model`. This component owns markup, tokens, and a11y; the data engine is a small internal page-window calculation: **no external pagination library**. Pairs with the [`Table`](table.md) component.

- Import: `import PaginationRoot from '@aziontech/ui/pagination-root'`
- Compound import (dot notation, not tree-shakeable): `import Pagination from '@aziontech/ui/pagination'`
- Category: data · Surface: app · Structure: composition
- API as JSON: [pagination.json](pagination.json)

## When to use

- Use Pagination to page through the rows of a table or list; alternative versions of one AI response use ResponseBranches.
- A list or table outside `table`'s own footer needs page navigation and a rows-per-page selector.
- You know the item count: pass `total` and bind `v-model:page` / `v-model:page-size`; the component renders the info text, the windowed page numbers and the selector.
- The page strip needs custom content (a different info line, extra controls): compose `Pagination.Description`, `Pagination.Button` and `Pagination.PageSize` through the slots.

## Do

- Prefer data-driven mode (`total` set); in composition mode the root emits nothing and you own every button's `active` / `disabled` state and every click.
- `page` is 1-based. Changing the page size through the selector emits `update:pageSize` and resets the page to `1`.
- Keep `page-size-options` aligned with what your data source accepts; the default is `[10, 25, 50, 100]`.
- Tune `sibling-count` (default `1`) instead of hiding buttons: it controls how many numbers sit on each side of the current page before the overflow ellipsis.
- Set `aria-label` when a page carries more than one pagination, so each navigation landmark has a distinct name.

## Don’t

- The rows live in a data-driven `table`: set `paginated` on the table; it renders this pagination in its footer and wires it for you.
- It is the previous / next pair at the end of a documentation page: use `doc-previous-next`.
- The content loads more as the reader scrolls or clicks "Load more": use a `button` at the end of the list.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [table](table.md): renders a wired pagination in its footer when `paginated` is set.
- [doc-previous-next](doc-previous-next.md): previous / next links between documentation pages, not numbered pages of a list.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `total` | `number` | `undefined` | false | Total item count. When set, the Pagination runs in data-driven mode and renders its own controls. |
| `pageSizeOptions` | `number[]` | `[10, 25, 50, 100]` | false | Page-size options offered in the rows-per-page selector. |
| `siblingCount` | `number` | `1` | false | Page numbers shown on each side of the current page before collapsing into an overflow ellipsis. |
| `ariaLabel` | `string` | `''` | false | Accessible name for the navigation landmark. Empty uses the locale catalog (`Pagination`). |
| `page` | `number` | `1` | false | Two-way value (`v-model:page`). |
| `pageSize` | `number` | `10` | false | Two-way value (`v-model:pageSize`). |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `info` | — | Left region: page-info text (typically PaginatorInfo). In data-driven mode, overrides the default "Showing X to Y of Z entries" text. |
| `default` | — | Center region: pagination navigation buttons (composition mode only — ignored in data-driven mode, where the buttons are rendered internally). |
| `controls` | — | Right region: rows-per-page selector (PaginatorPageSize). In data-driven mode, overrides the internally-rendered selector. |

## Sub-component imports

- `@aziontech/ui/pagination-button`
- `@aziontech/ui/pagination-description`
- `@aziontech/ui/pagination-page-size`

## Sub-components

- `pagination-button/pagination-button.vue`: one segment of the numbers strip, 28px tall with a 28px minimum width and no horizontal padding; it carries no radius of its own except the outer corners at the two ends of the strip (`var(--shape-control)`). Props `type?: 'previous' | 'next' | 'number' | 'more'`, `active?: boolean` (current-page treatment), `disabled?: boolean`. Emits `click: [event: MouseEvent]`. `previous` renders `az az-chevron-left`; `next` renders `az az-chevron-right`; `more` renders `az az-ellipsis`; only `number` renders the default slot: `previous` / `next` are icon-only and take their accessible name from `aria-label`; `more` renders as an inert `span` with `aria-hidden="true"` (not focusable, no state layers, never emits `click`). `number` and `more` carry `var(--bg-surface)`; `previous` and `next` have no surface of their own and read against the strip. Hover/active use the TOKENS.md ghost-layer surfaces and are mutually exclusive (pressing replaces the hover layer rather than stacking on it); `active` uses `var(--bg-selected)` + border; `disabled` keeps the type's own surface and mutes the foreground to `var(--text-disabled)`.
- `pagination-description/pagination-description.vue`: muted page-info text container (default slot), `.text-body-xs` / `var(--text-muted)`.
- `pagination-page-size/pagination-page-size.vue`: rows-per-page selector (native `<select>`), a 28px content box inside its 1px border, so its outer height (30px) equals the bordered numbers strip, `var(--shape-control)` radius, `var(--bg-canvas)` frame over a `var(--bg-surface)` field with `var(--border-default)` border, value `.text-label-sm` muted, `az az-chevron-down`. Props `modelValue?: number`, `options?: number[]` (default `[10, 25, 50, 100]`). Emits `update:modelValue: [value: number]`. Placed in the Pagination `controls` slot.

`./pagination` also exports `usePaginationContext` and the `PaginationContext` type (`CODE_QUALITY.md` § 3.5); the composable throws outside a `Pagination`. Every part carries `data-slot` with its own name.

## v-model

| Model               | Type     | Default | Emits             | Notes                                                                                                                                                                                                         |
| ------------------- | -------- | ------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model:page`      | `number` | `1`     | `update:page`     | Current page, 1-based (data-driven mode), via `defineModel('page')`. Previous / Next / a page number / Arrow keys change it. Unbound, the Pagination keeps the page itself (uncontrolled), so it still moves. An out-of-range page (a URL naming page 9 of 4, a `total` that shrinks under the page) is clamped and emitted, so the bound page always matches the strip; while `total` is `0` the page is left alone. |
| `v-model:page-size` | `number` | `10`    | `update:pageSize` | Rows per page (data-driven mode), via `defineModel('pageSize')`. Changing it through the selector also resets the page to `1`. Unbound, the Pagination keeps the size itself.                                 |

## States

- Visual states: `default`, `hover`, `active`, `focus-visible`, current page (`active` prop), `disabled`
- The page buttons render as one **segmented strip**: a single container carrying the `var(--border-default)` border and the `var(--shape-control)` radius, with the buttons butted against each other at zero gap. Only the two end buttons round their outer corners.
- `data-type` on PaginationButton: `previous` | `next` | `number` | `more`. `number` and `more` carry `var(--bg-surface)`; `previous` and `next` have no surface of their own.
- `hover` and `active` are mutually exclusive: pressing a button drops the hover layer and shows the `var(--bg-active)` layer alone, so the pressed surface reads one step below hover.
- `data-active` on PaginationButton mirrors the current-page `active` prop; `aria-current="page"` set when active.
- `data-disabled` on PaginationButton mirrors the `disabled` prop and `aria-disabled` is set; a disabled number button also gets the `disabled` attribute, while a disabled `previous` or `next` stays focusable (its click is ignored), so focus is never dropped when Next reaches the last page.
- Data-driven mode: `Previous` is disabled on the first page, `Next` on the last; the current page button is `active` (`aria-current="page"`); the overflow ellipsis (`more`) is non-interactive: an `aria-hidden` `span`, out of the tab order, that emits nothing.
- Responsive: the root is the `@container/pagination`. The page list stays whole at every width (`siblingCount` already caps it at seven slots, e.g. `1 2 3 4 5 … 60`), so a phone footer reads the same numbered strip as a desktop one, as in the design sample; when the box is too narrow for the info text and the controls on one line, the strip and the page-size control wrap together under the info text, aligned to the end.
- Touch: the buttons and the page-size select are drawn at 28 px on every pointer. On a coarse pointer (`pointer-coarse:`) each button carries an invisible, `aria-hidden` hit area that extends it to 44 px tall (vertical only: the buttons are butted, so the width stays the drawn 28 px), and the select itself grows to 44 px tall inside its 28 px frame, which draws the border, surface and focus ring; the select's text steps up to 16 px (`text-body-md`) so iOS Safari does not zoom the page when it takes focus.

## Accessibility

- Visible focus: `focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg-canvas)` on every pagination button.
- Keyboard map: `Tab` moves across buttons and the rows-per-page selector; `Enter`/`Space` activates a button; disabled number buttons and the overflow ellipsis are skipped; a disabled Previous or Next keeps its tab stop. In data-driven mode, `ArrowRight`/`ArrowLeft` inside the button group go to the next/previous page, swapped under `dir="rtl"` (`useDirection`); focus on a number moves with the current page, focus on Previous or Next stays there; an arrow with `Alt`, `Ctrl` or `Meta` is left to the browser.
- ARIA: root `<nav>` with `aria-label` (the `ariaLabel` prop); current-page button sets `aria-current="page"`; in data-driven mode each number button is named from the locale catalog (`pagination.page`, "Page 3") instead of the bare digit; disabled buttons set `aria-disabled` (and `disabled` on number buttons); icon glyphs and the overflow ellipsis are `aria-hidden`.
- Announcements: in data-driven mode a page change (Previous, Next, a number, an arrow key) or a rows-per-page change speaks the new range (`pagination.info`, "Showing 11 to 20 of 30 entries") through `useAnnouncer`, the page's one polite live region; the visible range text is not a live region of its own. A DataTable's pagination bar renders this Pagination, so it announces the same way.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including the disabled state.
- `motion-reduce:transition-none motion-reduce:transform-none` on animated states.
- Touch target: each button is drawn 28×28 (above the 24×24 minimum of WCAG 2.5.8) so the strip stays compact in a table footer; on a coarse pointer its hit area grows to 28×44 invisibly and the page-size select's to its full width × 44. The width cannot grow because the buttons are butted with no gap; growing the drawn size instead was rejected because it turned the phone footer into an oversized strip that no longer matched the design sample.
- WAI-ARIA patterns: `pagination` (a named navigation landmark with `aria-current="page"`). Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: the previous/next chevrons mirror (`rtl:-scale-x-100`).
- Keyboard: in data-driven mode `ArrowRight`/`ArrowLeft` go to the next/previous page, swapped under `dir="rtl"` (`logicalArrowKey`).
- User data: none.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the compound form when you own the page state and want to place every part by hand: page-info text (`Pagination.Description`), Previous, the numbers, the overflow and Next (`Pagination.Button`), and a rows-per-page selector (`Pagination.PageSize`), assembled from the dot-notation sub-components.

File: `examples/pagination/default.vue`

### Types

#### Previous

Use `type="previous"` to step back one page. It is icon-only (`az az-chevron-left`, mirrored in right-to-left), so name it with `aria-label`; it has no surface of its own and reads against the strip.

File: `examples/pagination/previous.vue`

#### Next

Use `type="next"` to step forward one page. It is icon-only (`az az-chevron-right`, mirrored in right-to-left), so name it with `aria-label`; it has no surface of its own and reads against the strip.

File: `examples/pagination/next.vue`

#### Number

Use `type="number"` for a page the person can jump to; it is the only type that renders its default slot. The buttons are butted into one segmented strip: the frame, border and end radii come from the `Pagination` root, so you compose the buttons and nothing else.

File: `examples/pagination/number.vue`

#### More

Use `type="more"` for the pages a long range leaves out. It draws an inert ellipsis: hidden from assistive tech, out of the tab order, and it never emits `click`.

File: `examples/pagination/more.vue`

### States

#### Active

Use `active` on the current page: it takes the selected surface and sets `aria-current="page"`. In composition mode you set it yourself on every page change.

File: `examples/pagination/active.vue`

#### Disabled

Use `disabled` when a step is not possible, such as Previous on the first page. A disabled number is skipped by Tab; a disabled Previous or Next keeps its tab stop and ignores the click, so focus is never dropped.

File: `examples/pagination/disabled.vue`

### Behavior

#### Data driven

Use data-driven mode for most lists: pass `total` and bind `v-model:page` / `v-model:page-size`. The Pagination renders its own info text, windowed page numbers, overflow ellipsis and rows-per-page selector, and emits `update:page` / `update:pageSize`.

File: `examples/pagination/data-driven.vue`
