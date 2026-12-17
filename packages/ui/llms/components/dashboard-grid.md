# Dashboard Grid

> A configurable dashboard grid: the reader arranges the cards. `DashboardGrid` owns the layout, an array of `{ id, span, height? }` bound with `v-model:layout`, and lays one `DashboardGrid.Item` per entry on a column grid that collapses to one column in a narrow container. While `editing`, the `ChartCard` inside each item shows its drag handle and resize corner, and those handles report to the board instead of to the page: drag a card onto another or press the arrow keys on its handle to reorder, drag its corner or press the arrow keys on it to resize. Every move and resize is clamped, written back to the layout and announced in a polite live region. Taken from Cloudscape's board and board item, on top of the existing `ChartCard` handles.

- Import: `import DashboardGridRoot from '@aziontech/ui/dashboard-grid-root'`
- Compound import (dot notation, not tree-shakeable): `import DashboardGrid from '@aziontech/ui/dashboard-grid'`
- Category: layout · Surface: app · Structure: composition
- API as JSON: [dashboard-grid.json](dashboard-grid.json)

## When to use

- A dashboard whose reader chooses the order and the size of its cards, and the product keeps that layout as a preference.
- A grid of cards that must be reorderable from the keyboard and announced to screen readers, not only by mouse.

## Do

- Keep the layout in the page and persist it wherever the product stores preferences; the board never stores it.
- Offer an explicit Edit layout toggle (`aria-pressed`) and turn `editing` on with it, so handles do not crowd the read-only view.
- Give every `DashboardGrid.Item` a `label` (the card's title): it is the name the live region announces.
- Offer Reset layout once the layout differs from the default.
- Bound the sizes (`min-span`, `max-span`, `min-height`, `max-height`) so no card becomes unreadable.
- A metric widget is a `StatTile` placed directly in the item: the tile is already a framed surface, so wrapping it in a `ChartCard` draws a card inside a card.

## Don’t

- A fixed dashboard whose layout the product decides: a plain CSS grid of `chart-card`s (see the `dashboard/dashboard-analytics` block).
- Two or three panes whose boundary the reader drags: use `resizable`.
- Reordering the rows of a list or a table: use the table's reorderable rows or `transfer-list`.
- A grid of resources the reader selects, not arranges: use `card-list`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [chart-card](chart-card.md): the card each `DashboardGrid.Item` holds; its `DragHandle` and `ResizeHandle` drive the board.
- [resizable](resizable.md): split panes with a draggable divider, not a grid of cards.
- [card-list](card-list.md): a selectable collection of item cards with a fixed layout.
- [page-header](page-header.md): the title over the board, with the Edit layout and Reset layout actions beside it.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `columns` | `number` | `12` | false | Columns of the grid in a wide container; one column below `@3xl`. |
| `minSpan` | `number` | `3` | false | Fewest columns an item may span. |
| `maxSpan` | `number` | `12` | false | Most columns an item may span; capped at `columns`. |
| `minHeight` | `number` | `240` | false | Smallest height in pixels a resize allows. |
| `maxHeight` | `number` | `960` | false | Largest height in pixels a resize allows. |
| `editing` | `boolean` | `false` | false | Shows the drag and resize handles of every card and lets the reader rearrange the board. |
| `ariaLabel` | `string` | `''` | false | Accessible name of the list of items. Empty uses the locale catalog (`Dashboard`). |
| `layout` | `DashboardGridLayoutItem[]` | `() => []` | false | Two-way value (`v-model:layout`). |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `item-move` | `(event: KeyboardEvent \| DragEvent, payload: { id: string; from: number; to: number })` | An item moved, by drop or by the keyboard; zero-based. The drop or key event comes first. |
| `item-resize` | `(event: PointerEvent \| KeyboardEvent, payload: { id: string; span: number; height: number \| undefined })` | A resize ended (pointer up or a resize key on the corner); that event comes first. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | One `DashboardGrid.Item` per layout entry, in layout order. |

## Sub-component imports

- `@aziontech/ui/dashboard-grid-item`

## Sub-components

The root ships a compound API: `index.ts` attaches `Item` to the root. The board provides its
context (`injection-key.ts`) to every `DashboardGrid.Item`, and each item provides a narrower item context
that `ChartCard` reads when it renders inside one: the card's `draggable` and `resizable` follow the
board's `editing`, its span, height and bounds come from the layout entry, and its handles' moves,
drags and resizes go to the board. `ChartCard` keeps working on its own outside a board.

- `dashboard-grid-item/dashboard-grid-item.vue`: One cell of the grid, an `<li>` that spans the entry's columns (capped at the grid's current column count) and, when the entry has a `height`, that many pixels. It is the drop target while another item is dragged (`data-over` while hovered), registers its `label` for announcements, and returns focus to the handle that moved it.
  - Props: `itemId: string` (required: the `id` of its layout entry), `label?: string` (default `''`, the name the live region announces; empty uses `Item <position>` from the locale catalog).
  - Slot: `default`: the item's content, normally one `ChartCard`.
  - `data-testid` fallback: `dashboard-grid-item`.

Resulting layout:

```
packages/ui/src/components/layout/dashboard-grid/
├── dashboard-grid.vue
├── dashboard-grid.test.ts
├── index.ts                  (Object.assign compound; exports useDashboardGridContext)
├── injection-key.ts          (DashboardGridContext, DashboardGridItemContext, DashboardGridLayoutItem)
├── composables/
│   └── use-dashboard-grid-context.ts  (injects; throws outside a DashboardGrid)
└── dashboard-grid-item/
    └── dashboard-grid-item.vue
```

Exports:

```jsonc
"./dashboard-grid": "./src/components/layout/dashboard-grid/index.ts",
"./dashboard-grid-root": "./src/components/layout/dashboard-grid/dashboard-grid.vue",
"./dashboard-grid-item": "./src/components/layout/dashboard-grid/dashboard-grid-item/dashboard-grid-item.vue"
```

Exported types: `DashboardGridLayoutItem = { id: string; span: number; height?: number }`,
`DashboardGridMoveDirection = 'up' | 'down' | 'left' | 'right'`. `./dashboard-grid` also exports
`useDashboardGridContext` and the `DashboardGridContext` type, so an app can write its own
context-aware part (`CODE_QUALITY.md` § 3.5); the composable throws outside `<DashboardGrid>`.

## v-model

| Model            | Type                        | Default | Emits           | Notes                                                                                      |
| ---------------- | --------------------------- | ------- | --------------- | ------------------------------------------------------------------------------------------ |
| `v-model:layout` | `DashboardGridLayoutItem[]` | `[]`    | `update:layout` | Order, span and height of every item. The board emits a new array on every move or resize. |

## States

- Visual states: `default`, `editing`; on `DashboardGrid.Item`: `over` (a dragged item hovers it), and the card's own `dragging` / `resizing`
- `data-editing` on the root mirrors `editing`
- `data-over` on `DashboardGrid.Item` while it is the drop target
- `data-item-id` on `DashboardGrid.Item` carries its `itemId`

## Accessibility

- Visible focus: the board adds no focus stop; the `ChartCard` handles carry `focus-visible:ring-2 focus-visible:ring-(--ring-color)`.
- Keyboard map: on a card's drag handle, `ArrowUp` / `ArrowLeft` move the item one place earlier and `ArrowDown` / `ArrowRight` one place later (mirrored under `rtl`); focus stays on the moved handle. On the resize corner, `ArrowLeft` / `ArrowRight` change the span by one column, `ArrowUp` / `ArrowDown` the height by 24 px, `Home` / `End` jump to the span bounds, `Escape` cancels a pointer resize.
- ARIA: the grid is a `<ul role="list">` named by `ariaLabel`; each item is an `<li>`. The page's one polite live region (`useAnnouncer`, `CODE_QUALITY.md` § 3.8) announces each move (`<label> moved to position 2 of 6.`) and each resize (`<label> resized to 6 of 12 columns.`).
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): the board renders no ink of its own; the drop ring uses `--ring-color`.
- `motion-reduce:transition-none` on the drop ring transition.
- Touch target: the handles are the card's; dragging is a pointer gesture with the keyboard as its alternative.

## Right-to-left

- Layout: logical utilities only; the grid flows from the inline start, so the first item sits on the right under `rtl`.
- Icons: none of its own.
- Keyboard: the card's handles read arrows logically, so under `rtl` `ArrowLeft` moves an item later and widens it.
- User data: none.

## Internationalization

| Key                               | English source                                                        | Override prop              |
| --------------------------------- | --------------------------------------------------------------------- | -------------------------- |
| `dashboardGrid.label`             | Dashboard                                                             | `ariaLabel`                |
| `dashboardGrid.item`              | Item {position}                                                       | `DashboardGrid.Item label` |
| `dashboardGrid.moved`             | {label} moved to position {position} of {total}.                      | —                          |
| `dashboardGrid.resized`           | {label} resized to {span} of {columns} columns.                       | —                          |
| `dashboardGrid.resizedWithHeight` | {label} resized to {span} of {columns} columns, {height} pixels tall. | —                          |

- Formatting: none; numbers are integers placed in the messages.

## Responsive

- Container queries: `@container/dashboard-grid`; one column below `@3xl` (876 px), `columns` from `@3xl`. An item spans `min(span, current columns)`.
- Narrow (≤ 640 px or a narrow container): one card a row at full width; reordering still works, span changes take effect once the board is wide again.
- Touch: dragging needs a pointer; the keyboard map is the alternative.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use for a read-only dashboard: four cards on a 12-column board. The page owns the layout: the order, and the span and height of each card.

File: `examples/dashboard-grid/default.vue`

### Editing

Use when people arrange their own dashboard. Edit layout turns on the drag handle and resize corner of every card. Drag a card onto another to move it, or drag its corner to resize it; on the keyboard, the arrows on a handle move the card and the arrows on a corner resize it. Each change is announced, and Reset layout restores the default.

File: `examples/dashboard-grid/editing.vue`
