---
title: Pagination
description: "Pagination controls for tables and lists, in two modes."
import: "@aziontech/ui/pagination"
structure: composition
stability: ga
url: https://design.azion.run/components/pagination
md_url: https://design.azion.run/components/pagination.md
json_url: https://design.azion.run/components/pagination.json
---

# Pagination

> Pagination controls for tables and lists, in two modes. **Composition mode** (default): a three-region landmark, page-info text, navigation buttons (Previous / page numbers / overflow / Next), and a rows-per-page selector, wired by hand through slots, with the consumer owning the current page, total, and page-size state. **Data-driven mode**: pass `total` (and optionally `page` / `pageSize`) and the Pagination renders its own info text, Previous / windowed page numbers / overflow ellipsis / Next, and the rows-per-page selector, emitting `update:page` / `update:pageSize` so the consumer can bind state via `v-model`. This component owns markup, tokens, and a11y; the data engine is a small internal page-window calculation: **no external pagination library**. Pairs with the [`Table`](table.md) component.

- Import (dot notation): `import Pagination from '@aziontech/ui/pagination'`
- Root only (tree-shakeable): `import PaginationRoot from '@aziontech/ui/pagination-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [pagination.json](pagination.json)

## Usage

Composition mode: one import of the root; every part is reached via dot-notation (`<Pagination.Button>`, `<Pagination.Description>`, `<Pagination.PageSize>`). The root binding must be PascalCase (`Pagination`).

```vue
<script setup>
  import Pagination from '@aziontech/ui/pagination'
</script>

<template>
  <Pagination>
    <template #info>
      <Pagination.Description>Showing 1 to 10 of 20 entries</Pagination.Description>
    </template>

    <Pagination.Button
      type="previous"
      aria-label="Previous page"
      disabled
    />
    <Pagination.Button
      type="number"
      aria-label="Page 1"
      active
      >1</Pagination.Button
    >
    <Pagination.Button
      type="number"
      aria-label="Page 2"
      >2</Pagination.Button
    >
    <Pagination.Button
      type="number"
      aria-label="Page 3"
      >3</Pagination.Button
    >
    <Pagination.Button type="more" />
    <Pagination.Button
      type="next"
      aria-label="Next page"
    />

    <template #controls>
      <Pagination.PageSize
        :model-value="10"
        :options="[10, 25, 50, 100]"
      />
    </template>
  </Pagination>
</template>
```

Each sub-component is also a standalone import (`import PaginationButton from '@aziontech/ui/pagination-button'`, …): the tree-shaking path.

Data-driven mode: pass `total` and bind state; the Pagination renders the controls and emits the page/page-size changes:

```vue
<script setup>
  import { ref } from 'vue'
  import Pagination from '@aziontech/ui/pagination'

  const page = ref(1)
  const pageSize = ref(10)
</script>

<template>
  <Pagination
    v-model:page="page"
    v-model:page-size="pageSize"
    :total="200"
    :page-size-options="[10, 25, 50, 100]"
  />
</template>
```

## When to use

- Use Pagination to page through the rows of a table or list; alternative versions of one AI response use ResponseBranches.
- A list or table outside `table`'s own footer needs page navigation and a rows-per-page selector.
- You know the item count: pass `total` and bind `v-model:page` / `v-model:page-size`; the component renders the info text, the windowed page numbers and the selector.
- The page strip needs custom content (a different info line, extra controls): compose `Pagination.Description`, `Pagination.Button` and `Pagination.PageSize` through the slots.

## When not to use

- The rows live in a data-driven `table`: set `paginated` on the table; it renders this pagination in its footer and wires it for you.
- It is the previous / next pair at the end of a documentation page: use `doc-previous-next`.
- The content loads more as the reader scrolls or clicks "Load more": use a `button` at the end of the list.

## Do

- Prefer data-driven mode (`total` set); in composition mode the root emits nothing and you own every button's `active` / `disabled` state and every click.
- `page` is 1-based. Changing the page size through the selector emits `update:pageSize` and resets the page to `1`.
- Keep `page-size-options` aligned with what your data source accepts; the default is `[10, 25, 50, 100]`.
- Tune `sibling-count` (default `1`) instead of hiding buttons: it controls how many numbers sit on each side of the current page before the overflow ellipsis.
- Set `aria-label` when a page carries more than one pagination, so each navigation landmark has a distinct name.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `selected` is now `active`.
- On `Pagination.Button`: `selected` is now `active`.
- On `Pagination.Button`: `kind` is now `type`.

## Related

- [table](table.md): renders a wired pagination in its footer when `paginated` is set.
- [doc-previous-next](doc-previous-next.md): previous / next links between documentation pages, not numbered pages of a list.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `total` | `number` | `undefined` | Total item count. When set, the Pagination runs in data-driven mode and renders its own controls. |
| `pageSizeOptions` | `number[]` | `[10, 25, 50, 100]` | Page-size options offered in the rows-per-page selector. |
| `siblingCount` | `number` | `1` | Page numbers shown on each side of the current page before collapsing into an overflow ellipsis. |
| `ariaLabel` | `string` | `''` | Accessible name for the navigation landmark. Empty uses the locale catalog (`Pagination`). |

Two-way values (`v-model:page`, `v-model:pageSize`) are in [v-model](#v-model).

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `info` | — | Left region: page-info text (typically PaginatorInfo). In data-driven mode, overrides the default "Showing X to Y of Z entries" text. |
| `default` | — | Center region: pagination navigation buttons (composition mode only — ignored in data-driven mode, where the buttons are rendered internally). |
| `controls` | — | Right region: rows-per-page selector (PaginatorPageSize). In data-driven mode, overrides the internally-rendered selector. |

`./pagination` also exports `usePaginationContext` and the `PaginationContext` type; the composable throws outside a `Pagination`. Every part carries `data-slot` with its own name.

### Pagination.Button

Import: `import PaginationButton from '@aziontech/ui/pagination-button'`

one segment of the numbers strip, 28px tall with a 28px minimum width and no horizontal padding; it carries no radius of its own except the outer corners at the two ends of the strip (`var(--shape-control)`). Props `type?: 'previous' | 'next' | 'number' | 'more'`, `active?: boolean` (current-page treatment), `disabled?: boolean`. Emits `click: [event: MouseEvent]`. `previous` renders `az az-chevron-left`; `next` renders `az az-chevron-right`; `more` renders `az az-ellipsis`; only `number` renders the default slot: `previous` / `next` are icon-only and take their accessible name from `aria-label`; `more` renders as an inert `span` with `aria-hidden="true"` (not focusable, no state layers, never emits `click`). `number` and `more` carry `var(--bg-surface)`; `previous` and `next` have no surface of their own and read against the strip. Hover/active use the TOKENS.md ghost-layer surfaces and are mutually exclusive (pressing replaces the hover layer rather than stacking on it); `active` uses `var(--bg-selected)` + border; `disabled` keeps the type's own surface and mutes the foreground to `var(--text-disabled)`.

Full page: [pagination-button.md](pagination-button.md)

### Pagination.Description

Import: `import PaginationDescription from '@aziontech/ui/pagination-description'`

muted page-info text container (default slot), `.text-body-xs` / `var(--text-muted)`.

### Pagination.PageSize

Import: `import PaginationPageSize from '@aziontech/ui/pagination-page-size'`

rows-per-page selector (native `<select>`), a 28px content box inside its 1px border, so its outer height (30px) equals the bordered numbers strip, `var(--shape-control)` radius, `var(--bg-canvas)` frame over a `var(--bg-surface)` field with `var(--border-default)` border, value `.text-label-sm` muted, `az az-chevron-down`. Props `modelValue?: number`, `options?: number[]` (default `[10, 25, 50, 100]`). Emits `update:modelValue: [value: number]`. Placed in the Pagination `controls` slot.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `options` | `number[]` | `[10, 25, 50, 100]` | Available page-size options. |
| `modelValue` | `number` | `10` | Two-way value (`v-model`). |

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:page` | `number` | `1` | `update:page` | Current page, 1-based (data-driven mode), via `defineModel('page')`. Previous / Next / a page number / Arrow keys change it. Unbound, the Pagination keeps the page itself (uncontrolled), so it still moves. An out-of-range page (a URL naming page 9 of 4, a `total` that shrinks under the page) is clamped and emitted, so the bound page always matches the strip; while `total` is `0` the page is left alone. |
| `v-model:page-size` | `number` | `10` | `update:pageSize` | Rows per page (data-driven mode), via `defineModel('pageSize')`. Changing it through the selector also resets the page to `1`. Unbound, the Pagination keeps the size itself. |

## States

- Visual states: `default`, `hover`, `active`, `focus-visible`, current page (`active` prop), `disabled`
- `hover` and `active` are mutually exclusive: pressing a button drops the hover layer and shows the `var(--bg-active)` layer alone, so the pressed surface reads one step below hover.
- `data-active` on PaginationButton mirrors the current-page `active` prop; `aria-current="page"` set when active.
- `data-disabled` on PaginationButton mirrors the `disabled` prop and `aria-disabled` is set; a disabled number button also gets the `disabled` attribute, while a disabled `previous` or `next` stays focusable (its click is ignored), so focus is never dropped when Next reaches the last page.
- Data-driven mode: `Previous` is disabled on the first page, `Next` on the last; the current page button is `active` (`aria-current="page"`); the overflow ellipsis (`more`) is non-interactive: an `aria-hidden` `span`, out of the tab order, that emits nothing.
- Responsive: the root is the `@container/pagination`. The page list stays whole at every width with a mouse (`siblingCount` already caps it at seven slots, e.g. `1 2 3 4 5 … 60`). On a coarse pointer, a box under 384px drops the siblings (`1 2 3 … 60`, `1 … 30 … 60`), so every button keeps its 44px width; the pages that leave are `data-fit="wide"` and the ellipses that take their place `data-fit="narrow"`, switched in CSS only, and the first, the current and the last page are always there; when the box is too narrow for the info text and the controls on one line, the strip and the page-size control wrap together under the info text, aligned to the end.

## Accessibility

- Keyboard map: `Tab` moves across buttons and the rows-per-page selector; `Enter`/`Space` activates a button; disabled number buttons and the overflow ellipsis are skipped; a disabled Previous or Next keeps its tab stop. In data-driven mode, `ArrowRight`/`ArrowLeft` inside the button group go to the next/previous page, swapped under `dir="rtl"` (`useDirection`); focus on a number moves with the current page, focus on Previous or Next stays there; an arrow with `Alt`, `Ctrl` or `Meta` is left to the browser.
- ARIA: root `<nav>` with `aria-label` (the `ariaLabel` prop); current-page button sets `aria-current="page"`; in data-driven mode each number button is named from the locale catalog (`pagination.page`, "Page 3") instead of the bare digit; disabled buttons set `aria-disabled` (and `disabled` on number buttons); icon glyphs and the overflow ellipsis are `aria-hidden`.
- Announcements: in data-driven mode a page change (Previous, Next, a number, an arrow key) or a rows-per-page change speaks the new range (`pagination.info`, "Showing 11 to 20 of 30 entries", "of 1 entry" for one) through `useAnnouncer`, the page's one polite live region; the visible range text is not a live region of its own. A DataTable's pagination bar renders this Pagination, so it announces the same way.
- WAI-ARIA patterns: `pagination` (a named navigation landmark with `aria-current="page"`). Each is checked by its shared pattern check from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Icons: the previous/next chevrons mirror (`rtl:-scale-x-100`).
- Keyboard: in data-driven mode `ArrowRight`/`ArrowLeft` go to the next/previous page, swapped under `dir="rtl"` (`logicalArrowKey`).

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
