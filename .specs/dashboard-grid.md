---
name: dashboard-grid
category: layout
structure: composition
status: implemented
spec_version: 7
template: 2
checksum: 5d2996e69953ad7b5dc4c8964639703333101ceab8a3f218ffd6dea8c68eab0e
created: 2026-11-11
last_updated: 2026-12-11
---

# DashboardGrid — Component Spec

## Purpose

A configurable dashboard grid: the reader arranges the cards. `DashboardGrid` owns the layout, an array of
`{ id, span, height? }` bound with `v-model:layout`, and lays one `DashboardGrid.Item` per entry on a
column grid that collapses to one column in a narrow container. While `editing`, the `ChartCard`
inside each item shows its drag handle and resize corner, and those handles report to the board
instead of to the page: drag a card onto another or press the arrow keys on its handle to reorder,
drag its corner or press the arrow keys on it to resize. Every move and resize is clamped, written
back to the layout and announced in a polite live region. Taken from Cloudscape's board and board
item, on top of the existing `ChartCard` handles.

## When to use

- A dashboard whose reader chooses the order and the size of its cards, and the product keeps that layout as a preference.
- A grid of cards that must be reorderable from the keyboard and announced to screen readers, not only by mouse.

## When NOT to use

- A fixed dashboard whose layout the product decides → a plain CSS grid of `chart-card`s (see the `dashboard/dashboard-analytics` block).
- Two or three panes whose boundary the reader drags → use `resizable`.
- Reordering the rows of a list or a table → use the table's reorderable rows or `transfer-list`.
- A grid of resources the reader selects, not arranges → use `card-list`.

## Related

- `chart-card` — the card each `DashboardGrid.Item` holds; its `DragHandle` and `ResizeHandle` drive the board.
- `resizable` — split panes with a draggable divider, not a grid of cards.
- `card-list` — a selectable collection of item cards with a fixed layout.
- `page-header` — the title over the board, with the Edit layout and Reset layout actions beside it.

## Best practices

- Keep the layout in the page and persist it wherever the product stores preferences; the board never stores it.
- Offer an explicit Edit layout toggle (`aria-pressed`) and turn `editing` on with it, so handles do not crowd the read-only view.
- Give every `DashboardGrid.Item` a `label` (the card's title): it is the name the live region announces.
- Offer Reset layout once the layout differs from the default.
- Bound the sizes (`min-span`, `max-span`, `min-height`, `max-height`) so no card becomes unreadable.
- A metric widget is a `StatTile` placed directly in the item: the tile is already a framed surface, so wrapping it in a `ChartCard` draws a card inside a card.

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

Tree-shaking alternative — the standalone root and the item from their own entries:

```vue
<script setup>
  import DashboardGrid from '@aziontech/ui/dashboard-grid-root'
  import DashboardGridItem from '@aziontech/ui/dashboard-grid-item'
</script>
```

## Sub-components

The root ships a compound API: `index.ts` attaches `Item` to the root. The board provides its
context (`injection-key.ts`) to every `DashboardGrid.Item`, and each item provides a narrower item context
that `ChartCard` reads when it renders inside one: the card's `draggable` and `resizable` follow the
board's `editing`, its span, height and bounds come from the layout entry, and its handles' moves,
drags and resizes go to the board. `ChartCard` keeps working on its own outside a board.

- `dashboard-grid-item/dashboard-grid-item.vue` — One cell of the grid, an `<li>` that spans the entry's columns (capped at the grid's current column count) and, when the entry has a `height`, that many pixels. It is the drop target while another item is dragged (`data-over` while hovered), registers its `label` for announcements, and returns focus to the handle that moved it.
  - Props: `itemId: string` (required — the `id` of its layout entry), `label?: string` (default `''` — the name the live region announces; empty uses `Item <position>` from the locale catalog).
  - Slot: `default` — the item's content, normally one `ChartCard`.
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

## Props

| Prop        | Type      | Default | Required | JSDoc                                                                                    |
| ----------- | --------- | ------- | -------- | ---------------------------------------------------------------------------------------- |
| `columns`   | `number`  | `12`    | false    | Columns of the grid in a wide container; one column below `@3xl`.                        |
| `minSpan`   | `number`  | `3`     | false    | Fewest columns an item may span.                                                         |
| `maxSpan`   | `number`  | `12`    | false    | Most columns an item may span; capped at `columns`.                                      |
| `minHeight` | `number`  | `240`   | false    | Smallest height in pixels a resize allows.                                               |
| `maxHeight` | `number`  | `960`   | false    | Largest height in pixels a resize allows.                                                |
| `editing`   | `boolean` | `false` | false    | Shows the drag and resize handles of every card and lets the reader rearrange the board. |
| `ariaLabel` | `string`  | `''`    | false    | Accessible name of the list of items. Empty uses the locale catalog (`Dashboard`).       |

## v-model

| Model            | Type                        | Default | Emits           | Notes                                                                                      |
| ---------------- | --------------------------- | ------- | --------------- | ------------------------------------------------------------------------------------------ |
| `v-model:layout` | `DashboardGridLayoutItem[]` | `[]`    | `update:layout` | Order, span and height of every item. The board emits a new array on every move or resize. |

## Events

| Event         | Payload                                                                                                      | Notes                                                                                     |
| ------------- | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| `item-move`   | `(event: KeyboardEvent \| DragEvent, payload: { id: string; from: number; to: number })`                     | An item moved, by drop or by the keyboard; zero-based. The drop or key event comes first. |
| `item-resize` | `(event: PointerEvent \| KeyboardEvent, payload: { id: string; span: number; height: number \| undefined })` | A resize ended (pointer up or a resize key on the corner); that event comes first.        |

Both are **notifications next to `v-model:layout`**, not activation events: the model already
carries the new layout, and these say which item changed and how, for an undo toast, an analytics
ping or a save of one row. They are outcomes of a drag or a key, so they carry no DOM event
(`contributing/rules/emits.md`); bind the model for state and these only when you need the delta.

## Slots

| Slot      | Scope | Notes                                                       |
| --------- | ----- | ----------------------------------------------------------- |
| `default` | —     | One `DashboardGrid.Item` per layout entry, in layout order. |

## States

- Visual states: `default`, `editing`; on `DashboardGrid.Item`: `over` (a dragged item hovers it), and the card's own `dragging` / `resizing`
- `data-editing` on the root mirrors `editing`
- `data-over` on `DashboardGrid.Item` while it is the drop target
- `data-item-id` on `DashboardGrid.Item` carries its `itemId`

## Motion & Animations

| Trigger                 | Animation / Transition                      | Token                                                    | Reduced-motion fallback         |
| ----------------------- | ------------------------------------------- | -------------------------------------------------------- | ------------------------------- |
| drop target highlighted | `transition-shadow` on the item's ring      | inline · `duration-fast-02` · `ease-productive-entrance` | `motion-reduce:transition-none` |
| card dragged            | `ChartCard` owns its own opacity transition | component                                                | handled by `ChartCard`          |

## Tokens

| Region            | Token (TOKENS.md)   |
| ----------------- | ------------------- |
| gap between items | `var(--spacing-md)` |
| drop target ring  | `var(--ring-color)` |
| drop target shape | `var(--shape-card)` |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| —              | —                   | none      |

## Accessibility (WCAG 2.1 AA)

- Visible focus: the board adds no focus stop; the `ChartCard` handles carry `focus-visible:ring-2 focus-visible:ring-(--ring-color)`.
- Keyboard map: on a card's drag handle, `ArrowUp` / `ArrowLeft` move the item one place earlier and `ArrowDown` / `ArrowRight` one place later (mirrored under `rtl`); focus stays on the moved handle. On the resize corner, `ArrowLeft` / `ArrowRight` change the span by one column, `ArrowUp` / `ArrowDown` the height by 24 px, `Home` / `End` jump to the span bounds, `Escape` cancels a pointer resize.
- ARIA: the grid is a `<ul role="list">` named by `ariaLabel`; each item is an `<li>`. The page's one polite live region (`useAnnouncer`, `CODE_QUALITY.md` § 3.8) announces each move (`<label> moved to position 2 of 6.`) and each resize (`<label> resized to 6 of 12 columns.`).
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): the board renders no ink of its own; the drop ring uses `--ring-color`.
- `motion-reduce:transition-none` on the drop ring transition.
- Touch target: the handles are the card's; dragging is a pointer gesture with the keyboard as its alternative.

## Internationalization

| Key                               | English source                                                        | Override prop              |
| --------------------------------- | --------------------------------------------------------------------- | -------------------------- |
| `dashboardGrid.label`             | Dashboard                                                             | `ariaLabel`                |
| `dashboardGrid.item`              | Item {position}                                                       | `DashboardGrid.Item label` |
| `dashboardGrid.moved`             | {label} moved to position {position} of {total}.                      | —                          |
| `dashboardGrid.resized`           | {label} resized to {span} of {columns} columns.                       | —                          |
| `dashboardGrid.resizedWithHeight` | {label} resized to {span} of {columns} columns, {height} pixels tall. | —                          |

- Formatting: none; numbers are integers placed in the messages.

## Right-to-left

- Layout: logical utilities only; the grid flows from the inline start, so the first item sits on the right under `rtl`.
- Icons: none of its own.
- Keyboard: the card's handles read arrows logically, so under `rtl` `ArrowLeft` moves an item later and widens it.
- User data: none.

## Responsive

- Container queries: `@container/dashboard-grid`; one column below `@3xl` (876 px), `columns` from `@3xl`. An item spans `min(span, current columns)`.
- Narrow (≤ 640 px or a narrow container): one card a row at full width; reordering still works, span changes take effect once the board is wide again.
- Touch: dragging needs a pointer; the keyboard map is the alternative.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Performance

- Bundle budget: 4.1 KB gzip for `./dashboard-grid` (root and item), 2.85 KB for `./dashboard-grid-root` and 1.75 KB for `./dashboard-grid-item` in `.size-limit.json`.
- Runtime budget: a move or resize re-renders only the board; 24 items reorder within one frame.
- Heavy parts: none.

## Examples

- Default — six cards on a 12-column board, read-only.
- Editing — the same board with `editing` on; the args delta is `editing` only.

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/semantic/animations.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const kindClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond Default + Types + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Types/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
