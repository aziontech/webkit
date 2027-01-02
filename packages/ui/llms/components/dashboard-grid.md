---
title: "Dashboard Grid"
description: "A configurable dashboard grid: the reader arranges the cards."
import: "@aziontech/ui/dashboard-grid"
structure: composition
stability: ga
url: https://design.azion.run/components/dashboard-grid
md_url: https://design.azion.run/components/dashboard-grid.md
json_url: https://design.azion.run/components/dashboard-grid.json
---

# Dashboard Grid

> A configurable dashboard grid: the reader arranges the cards. `DashboardGrid` owns the layout, an array of `{ id, span, height? }` bound with `v-model:layout`, and lays one `DashboardGrid.Item` per entry on a column grid that collapses to one column in a narrow container. While `editing`, the `ChartCard` inside each item shows its drag handle and resize corner, and those handles report to the board instead of to the page: drag a card onto another or press the arrow keys on its handle to reorder, drag its corner or press the arrow keys on it to resize. Every move and resize is clamped, written back to the layout and announced in a polite live region. Taken from Cloudscape's board and board item, on top of the existing `ChartCard` handles.

- Import (dot notation): `import DashboardGrid from '@aziontech/ui/dashboard-grid'`
- Root only (tree-shakeable): `import DashboardGridRoot from '@aziontech/ui/dashboard-grid-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [dashboard-grid.json](dashboard-grid.json)

## Usage

```vue
<script setup>
  import DashboardGrid from '@aziontech/ui/dashboard-grid'
  import ChartCard from '@aziontech/ui/chart-card'
  import { ref } from 'vue'

  const editing = ref(true)
  const layout = ref([
    { id: 'requests', span: 8 },
    { id: 'regions', span: 4 }
  ])
  const titles = { requests: 'Requests over time', regions: 'Requests by region' }
</script>

<template>
  <DashboardGrid
    v-model:layout="layout"
    :editing="editing"
    :min-span="3"
  >
    <DashboardGrid.Item
      v-for="item in layout"
      :key="item.id"
      :item-id="item.id"
      :label="titles[item.id]"
    >
      <ChartCard>
        <ChartCard.Header>
          <ChartCard.DragHandle :aria-label="'Move ' + titles[item.id]" />
          <ChartCard.Title>{{ titles[item.id] }}</ChartCard.Title>
        </ChartCard.Header>
        <ChartCard.Content>…</ChartCard.Content>
        <ChartCard.ResizeHandle :aria-label="'Resize ' + titles[item.id]" />
      </ChartCard>
    </DashboardGrid.Item>
  </DashboardGrid>
</template>
```

Tree-shaking alternative: the standalone root and the item from their own entries:

```vue
<script setup>
  import DashboardGrid from '@aziontech/ui/dashboard-grid-root'
  import DashboardGridItem from '@aziontech/ui/dashboard-grid-item'
</script>
```

## When to use

- A dashboard whose reader chooses the order and the size of its cards, and the product keeps that layout as a preference.
- A grid of cards that must be reorderable from the keyboard and announced to screen readers, not only by mouse.

## When not to use

- A fixed dashboard whose layout the product decides: a plain CSS grid of `chart-card`s.
- Two or three panes whose boundary the reader drags: use `resizable`.
- Reordering the rows of a list or a table: use the table's reorderable rows or `transfer-list`.
- A grid of resources the reader selects, not arranges: use `card-list`.

## Do

- Keep the layout in the page and persist it wherever the product stores preferences; the board never stores it.
- Offer an explicit Edit layout toggle (`aria-pressed`) and turn `editing` on with it, so handles do not crowd the read-only view.
- Give every `DashboardGrid.Item` a `label` (the card's title): it is the name the live region announces.
- Offer Reset layout once the layout differs from the default.
- Bound the sizes (`min-span`, `max-span`, `min-height`, `max-height`) so no card becomes unreadable.
- A metric widget is a `StatTile` placed directly in the item: the tile is already a framed surface, so wrapping it in a `ChartCard` draws a card inside a card.

## Related

- [chart-card](chart-card.md): the card each `DashboardGrid.Item` holds; its `DragHandle` and `ResizeHandle` drive the board.
- [resizable](resizable.md): split panes with a draggable divider, not a grid of cards.
- [card-list](card-list.md): a selectable collection of item cards with a fixed layout.
- [page-header](page-header.md): the title over the board, with the Edit layout and Reset layout actions beside it.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `columns` | `number` | `12` | Columns of the grid in a wide container; one column below `@3xl`. |
| `minSpan` | `number` | `3` | Fewest columns an item may span. |
| `maxSpan` | `number` | `12` | Most columns an item may span; capped at `columns`. |
| `minHeight` | `number` | `240` | Smallest height in pixels a resize allows. |
| `maxHeight` | `number` | `960` | Largest height in pixels a resize allows. |
| `editing` | `boolean` | `false` | Shows the drag and resize handles of every card and lets the reader rearrange the board. |
| `ariaLabel` | `string` | `''` | Accessible name of the list of items. Empty uses the locale catalog (`Dashboard`). |

Two-way values (`v-model:layout`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `item-move` | `(event: MouseEvent \| KeyboardEvent, payload: { id: string; from: number; to: number })` | An item moved, by drop, by the keyboard or from its handle's menu; zero-based. The drop or key event comes first. |
| `item-resize` | `(event: MouseEvent \| KeyboardEvent, payload: { id: string; span: number; height: number \| undefined })` | A resize ended (pointer up, a resize key or a menu step on the corner); that event comes first. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | One `DashboardGrid.Item` per layout entry, in layout order. |

The root ships a compound API: `index.ts` attaches `Item` to the root. The board provides its context (`injection-key.ts`) to every `DashboardGrid.Item`, and each item provides a narrower item context that `ChartCard` reads when it renders inside one: the card's `draggable` and `resizable` follow the board's `editing`, its span, height and bounds come from the layout entry, and its handles' moves, drags and resizes go to the board. `ChartCard` keeps working on its own outside a board.

Exported types: `DashboardGridLayoutItem = { id: string; span: number; height?: number }`, `DashboardGridMoveDirection = 'up' | 'down' | 'left' | 'right'`. `./dashboard-grid` also exports `useDashboardGridContext` and the `DashboardGridContext` type, so an app can write its own context-aware part; the composable throws outside `<DashboardGrid>`.

### DashboardGrid.Item

Import: `import DashboardGridItem from '@aziontech/ui/dashboard-grid-item'`

One cell of the grid, an `<li>` that spans the entry's columns (capped at the grid's current column count) and, when the entry has a `height`, that many pixels. It is the drop target while another item is dragged (`data-over` while hovered), registers its `label` for announcements, and returns focus to the handle that moved it.
- Props: `itemId: string` (required: the `id` of its layout entry), `label?: string` (default `''`, the name the live region announces; empty uses `Item <position>` from the locale catalog).
- Slot: `default`: the item's content, normally one `ChartCard`.
- `data-testid` fallback: `dashboard-grid-item`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `itemId` | `string` |  | **Required.** The `id` of this item's entry in the board's layout. |
| `label` | `string` | `''` | The name the live region announces when the item moves or resizes. Empty uses `Item <position>`. |

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:layout` | `DashboardGridLayoutItem[]` | `[]` | `update:layout` | Order, span and height of every item. The board emits a new array on every move or resize. |

## States

- Visual states: `default`, `editing`; on `DashboardGrid.Item`: `over` (a dragged item hovers it), and the card's own `dragging` / `resizing`
- `data-editing` on the root mirrors `editing`
- `data-over` on `DashboardGrid.Item` while it is the drop target
- `data-item-id` on `DashboardGrid.Item` carries its `itemId`

## Accessibility

- Keyboard map: on a card's drag handle, `ArrowUp` / `ArrowLeft` move the item one place earlier and `ArrowDown` / `ArrowRight` one place later (mirrored under `rtl`); focus stays on the moved handle. On the resize corner, `ArrowLeft` / `ArrowRight` change the span by one column, `ArrowUp` / `ArrowDown` the height by 24 px, `Home` / `End` jump to the span bounds, `Escape` cancels a pointer resize.
- ARIA: the grid is a `<ul role="list">` named by `ariaLabel`; each item is an `<li>`. The page's one polite live region announces each move (`<label> moved to position 2 of 6.`) and each resize (`<label> resized to 6 of 12 columns.`).

## Right-to-left

- Keyboard: the card's handles read arrows logically, so under `rtl` `ArrowLeft` moves an item later and widens it.

## Responsive

- Container queries: `@container/dashboard-grid`; one column below `@3xl` (876 px), `columns` from `@3xl`. An item spans `min(span, current columns)`.
- Narrow (≤ 640 px or a narrow container): one card a row at full width; reordering still works, span changes take effect once the board is wide again.
- Touch: dragging needs a pointer; the keyboard map is the alternative.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `dashboardGrid.label` | Dashboard | `ariaLabel` |
| `dashboardGrid.item` | Item {position} | `DashboardGrid.Item label` |
| `dashboardGrid.moved` | {label} moved to position {position} of {total}. | — |
| `dashboardGrid.resized` | {label} resized to {span} of {columns} columns. | — |
| `dashboardGrid.resizedWithHeight` | {label} resized to {span} of {columns} columns, {height} pixels tall. | — |

- Formatting: none; numbers are integers placed in the messages.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use for a read-only dashboard: four cards on a 12-column board. The page owns the layout: the order, and the span and height of each card.

File: `examples/dashboard-grid/default.vue`

### Editing

Use when people arrange their own dashboard. Edit layout turns on the drag handle and resize corner of every card. Drag a card onto another to move it, or drag its corner to resize it; a click on either opens the same steps in a menu; on the keyboard, the arrows on a handle move the card and the arrows on a corner resize it. Each change is announced, and Reset layout restores the default.

File: `examples/dashboard-grid/editing.vue`
