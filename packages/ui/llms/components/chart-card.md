---
title: "Chart Card"
description: "Use ChartCard as the frame of a chart on a dashboard; for one box of other content use Card, and for a collection of records as cards use CardList."
import: "@aziontech/ui/chart-card"
structure: composition
stability: ga
url: https://design.azion.run/components/chart-card
md_url: https://design.azion.run/components/chart-card.md
json_url: https://design.azion.run/components/chart-card.json
---

# Chart Card

> Use ChartCard as the frame of a chart on a dashboard; for one box of other content use Card, and for a collection of records as cards use CardList. The box a dashboard chart lives in: a header with the title, the description and a controls zone, a content area padded or flush, an optional footer, and two optional handles that let the person move the card and resize it on a dashboard grid. The span (grid columns) and height are two-way models applied through custom properties, so the consumer's grid lays cards out with no script, and the reorder state stays with the page that owns the grid.

- Import (dot notation): `import ChartCard from '@aziontech/ui/chart-card'`
- Root only (tree-shakeable): `import ChartCardRoot from '@aziontech/ui/chart-card-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, Generative UI
- API as JSON: [chart-card.json](chart-card.json)

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Related](#related) · [API](#api) · [v-model](#v-model) · [States](#states) · [Accessibility](#accessibility) · [Right-to-left](#right-to-left) · [Examples](#examples)

## Usage

```vue
<script setup>
  import { ref } from 'vue'
  import ChartCard from '@aziontech/ui/chart-card'

  const span = ref(6)
  const height = ref(552)
</script>

<template>
  <div class="grid grid-cols-12 gap-(--spacing-md)">
    <ChartCard
      v-model:span="span"
      v-model:height="height"
      draggable
      resizable
    >
      <ChartCard.Header>
        <ChartCard.DragHandle />
        <ChartCard.Title>Threats vs requests</ChartCard.Title>
        <ChartCard.Action>Sum</ChartCard.Action>
      </ChartCard.Header>
      <ChartCard.Description
        >Requests WAF analyzed, split into blocked, logged and allowed.</ChartCard.Description
      >
      <ChartCard.Content>Chart goes here</ChartCard.Content>
      <ChartCard.Footer>Last 24 hours</ChartCard.Footer>
      <ChartCard.ResizeHandle />
    </ChartCard>
  </div>
</template>
```

Tree-shaking alternative:

```vue
<script setup>
  import ChartCard from '@aziontech/ui/chart-card-root'
  import ChartCardHeader from '@aziontech/ui/chart-card-header'
  import ChartCardContent from '@aziontech/ui/chart-card-content'
</script>
```

## When to use

- Every chart on a metrics dashboard, so title, description, menu and size read the same everywhere.
- A dashboard the person arranges: drag a card to reorder it, drag a corner to make it wider or taller.

## When not to use

- A KPI figure: use `stat-tile`, which is its own surface.
- A general content card with no chart: use `card`.
- A chart inline in a page section with its own heading: render `chart` alone.
- A table, a log or a form panel on a dashboard that is not a chart: use `card` (composed in a `dashboard-grid` item for span and height); a grid of draggable, resizable cards: let `dashboard-grid` / `dashboard-grid-item` own the span, the height and their bounds.

## Do

- Put the aggregation tag (Sum, Average) and the variation tag in `ChartCard.Action`, before the menu.
- Keep filters and the time range above the grid, never inside a card.
- Use `:padded="false"` content for a plot that should run edge to edge, padded (the default) for everything else.
- Give the page's grid `--chart-grid-columns` per breakpoint so a 6-column card never overflows a 1-column phone layout.
- Persist `span` and `height` with the dashboard layout; they are plain numbers.

## Related

- [chart](chart.md), `donut-chart`, `map-chart`, `gauge-chart`, `tracker`: what goes inside the content area; a chart inside a card takes its accessible name from the card title when it has no `ariaLabel`.
- [card](card.md): the general-purpose card; ChartCard shares its surface tokens.
- [dropdown-menu](dropdown-menu.md): the "More options" menu (Copy query, Download CSV) composed into the controls zone.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `draggable` | `boolean` | `false` | Shows the drag handle and lets the card be dragged to a new position. |
| `resizable` | `boolean` | `false` | Shows the resize handle. |
| `minSpan` | `number` | `3` | Fewest grid columns the card may span. |
| `maxSpan` | `number` | `12` | Most grid columns the card may span. |
| `minHeight` | `number` | `240` | Smallest height in pixels the resize handle allows. |
| `maxHeight` | `number` | `960` | Largest height in pixels the resize handle allows. |
| `ariaLabel` | `string` | `''` | Accessible name of the card when it has no title. |

Two-way values (`v-model:span`, `v-model:height`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `move` | `(event: MouseEvent \| KeyboardEvent, direction: 'up' \| 'down' \| 'left' \| 'right')` | An arrow key on the drag handle, or a step picked in its menu (`up` for earlier, `down` for later); the page moves the card in its own order. |
| `drag-start` | `(event: DragEvent)` | Native drag began from the handle; the page records the source. |
| `drag-end` | `(event: DragEvent)` | Native drag ended, dropped or cancelled. |
| `resize-start` | `(event: PointerEvent)` | A pointer resize began on the handle: the press moved at least 4 px. |
| `resize-end` | `(event: MouseEvent \| KeyboardEvent)` | A resize finished: pointer released, or a keyboard nudge or a menu step committed. A keyboard or menu step emits only `resize-end` (no `resize-start`): pair the two only for pointer resizes, or treat each lone `resize-end` as one committed step. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The parts: Header, Description, Content, Footer, ResizeHandle. |

The root `chart-card.vue` renders a `div` with `role="group"` and the card surface (a group, not a `section`, so a dashboard of many cards does not bury the page landmarks; the header and footer rows are plain `div`s for the same reason, since a `header` or `footer` outside a sectioning element is a page banner or contentinfo). It provides a context (`injection-key.ts` + `composables/use-chart-card-context.ts`) holding the test id, the title and description ids (picked up by a nested `chart` for `aria-labelledby` / `aria-describedby`), `draggable`, `resizable`, the span and height bounds, the current span and height, and the functions `armDrag`, `move`, `startResize`, `resizeTo` and `endResize`. Every part throws a clear error when used outside `<ChartCard>`. The root carries `data-slot="chart-card"`, and `./chart-card` exports `useChartCardContext` (it throws outside `ChartCard`) and the `ChartCardContext` type, so an app can write its own context-aware part.

- `chart-card.vue`: the root: surface, span and height models, native drag arming, resize bookkeeping.

### ChartCard.Content

Import: `import ChartCardContent from '@aziontech/ui/chart-card-content'`

the body; fills the remaining height.
- Props: `padded?: boolean` (default `true`: the inner padding; `false` for an edge-to-edge plot, the same name and polarity as `card`).
- Events: _none_.
- Slots: `default`: the chart.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `padded` | `boolean` | `true` | Inner padding; off for an edge-to-edge plot (the same name as Card). |

### ChartCard.Action

Import: `import ChartCardControls from '@aziontech/ui/chart-card-controls'`

the trailing zone of the header for tags and the options menu. Attached to the root as `ChartCard.Action` (shadcn's CardAction); imported alone from `@aziontech/ui/chart-card-controls`.
- Props: _none_.
- Events: _none_.
- Slots: `default`: the consumer's tags, buttons and dropdown.

### ChartCard.Description

Import: `import ChartCardDescription from '@aziontech/ui/chart-card-description'`

one line of context under the header (`.text-body-sm`, `var(--text-muted)`), whose id describes the chart inside.
- Props: _none_.
- Events: _none_.
- Slots: `default`: plain-text description.

### ChartCard.DragHandle

Import: `import ChartCardDragHandle from '@aziontech/ui/chart-card-drag-handle'`

a grip button that arms native drag on the card while pressed; arrow keys emit the root's `move`. Renders nothing unless the root is `draggable`.
- Props: `ariaLabel?: string` (default `''`; empty reads `Move` plus the card title, or the locale catalog's `Move card` when the card has no title). The handle is described by the key hint (`Use the arrow keys to move the card.`) and shows the move glyph (`az az-move`).
- Events: _none_ (flows through the root's `move`, `drag-start`, `drag-end`).
- Slots: _none_.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ariaLabel` | `string` | `''` | Accessible name of the handle. Empty reads Move plus the card title, or `Move card` without one. |

### ChartCard.Footer

Import: `import ChartCardFooter from '@aziontech/ui/chart-card-footer'`

an optional row under the content, hairline above it.
- Props: _none_.
- Events: _none_.
- Slots: `default`: period, source, or a link.

### ChartCard.Header

Import: `import ChartCardHeader from '@aziontech/ui/chart-card-header'`

the header row, at least 56px tall, hairline under it.
- Props: _none_.
- Events: _none_.
- Slots: `default`: handle, title and controls in reading order.

### ChartCard.ResizeHandle

Import: `import ChartCardResizeHandle from '@aziontech/ui/chart-card-resize-handle'`

the corner grip that resizes the card: pointer drag with pointer capture, arrow keys from the keyboard. A `role="separator"` with `aria-valuenow` / `aria-valuemin` / `aria-valuemax` on the span and `aria-valuetext` naming columns and height. Renders nothing unless the root is `resizable`. Inside a `DashboardGrid` narrower than `@3xl`, where the board is one column and a span changes nothing, it is hidden (`@max-3xl/dashboard-grid:hidden`).
- Props: `ariaLabel?: string` (default `''`; empty uses the locale catalog, `Resize card` in English).
- Events: _none_ (flows through the root's `update:span`, `update:height`, `resize-start`, `resize-end`).
- Slots: _none_.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ariaLabel` | `string` | `''` | Accessible name of the handle. Empty uses the locale catalog (`Resize card`). |

### ChartCard.Title

Import: `import ChartCardTitle from '@aziontech/ui/chart-card-title'`

the title (`.text-title-sm`, wrapping, never truncated), a `div` (not a heading, as shadcn's CardTitle: the card sits under any heading level) whose id names the card and the chart inside.
- Props: _none_.
- Events: _none_.
- Slots: `default`: plain-text title.

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:span` | `number` | `6` | `update:span` | Grid columns the card spans, applied as `--chart-card-span` and capped by the grid's `--chart-grid-columns`. |
| `v-model:height` | `number \| undefined` | `undefined` | `update:height` | Height in pixels, applied as `--chart-card-height`; absent means the content decides. Below `md` and on a coarse pointer it is a minimum height, so a taller legend never clips. |

## States

- Visual states: `default`, `dragging` (the card dims while it travels), `resizing`, `focus-visible` on each handle
- `data-draggable`, `data-resizable` mirror the props
- `data-dragging` while a native drag runs; `data-resizing` while a pointer resize runs
- `data-flush` on the content is set when the padding is off (`padded` false)
- Responsive: the root is the `@container/chart-card`. The header and footer wrap; the controls stay at the end of the title row, and when they cannot fit beside the title they wrap to a line of their own, still aligned to the end, never stretched to full width under a start-aligned title. On a coarse pointer the header keeps 20px between its controls and 16px between its lines, so the touch areas of a `Hint` and a button beside it never overlap. The title is never truncated: it takes its own width and wraps when the card is narrower than it. Below `md` and on a coarse pointer the `height` model is a minimum (`min-height`), so content taller than the chosen height (a legend whose rows are 44 px tall on touch) grows the card instead of being clipped.

## Accessibility

- The card is a `role="group"` named by its title (`aria-labelledby`) or by `ariaLabel`; it is not a region landmark, so ten cards on a dashboard add no landmarks.
- The drag and resize handles draw 24 px but take pointer input over 40 px (a transparent `before:` hit area 8 px around them), 44 px on a coarse pointer (10 px around the drag handle; the resize handle grows inward only, because the card clips at its corner).
- Drag handle: a real `<button>` named "Move" plus the card title ("Move card" without a title), described by the arrow-key hint. Keyboard map: arrow keys emit `move` with the direction; the page reorders and keeps focus on the handle, and the handle announces "Moved to position 2 of 3" through the shared polite live region. Dragging never requires a pointer.
- Resize handle: `role="separator"`, one tab stop, `aria-valuenow` / `aria-valuemin` / `aria-valuemax` on the span and `aria-valuetext` such as "6 of 12 columns, 552 pixels tall". Keyboard map: Left / Right change the span by one column, Up / Down change the height by 24 pixels, Home / End jump to the smallest and largest span, Escape cancels a pointer resize in progress.
- Single clicks (WCAG 2.5.7): a click on the drag handle opens the [handle menu](dropdown-menu.md) (`<testid>__menu`) with Move earlier and Move later, disabled at the ends of the board (among the card's siblings outside a DashboardGrid). A click on the resize corner, or `Space` on it, opens Wider and Narrower (one column) and Taller and Shorter (48 px).
- Both handles are at least 24px with a visible focus ring (`focus-ring`).

## Right-to-left

- Icons: the drag and resize grips are symmetric and do not mirror.
- Keyboard: the drag handle moves the card one slot with the arrow keys and the resize handle grows (`ArrowRight`) or shrinks (`ArrowLeft`) the column span; both swap under `dir="rtl"` (`logicalArrowKey`).
- Pointer: the resize delta is inverted under `rtl` (`useDirection(handleEl)`), so dragging toward the end edge widens the card.
- User data: chart values keep the number format of the locale.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Start here for a chart on a dashboard: a padded card with a title and its info hint, the chart, and a footer naming the range. Padded content suits a chart with axes and a legend. The chart inside takes its accessible name from the card title.

File: `examples/chart-card/default.vue`

### Content

#### With controls

Use when a person needs to change or export what the chart shows. The aggregation and variation tags sit before the options menu. The menu carries Copy query and Download CSV, the two paths a person takes to move this data into another tool, and a Show mean line checkbox item that draws the mean as a `Chart.Reference`; each action confirms itself in the card footer.

File: `examples/chart-card/with-controls.vue`

### Layout

#### Unpadded

Use unpadded content (`:padded="false"`) for an edge-to-edge plot.

File: `examples/chart-card/unpadded.vue`

### Behavior

#### Resizable

Use when a person sizes the cards of their own dashboard. Drag the corner to change the span and the height, click it for the same steps in a menu, or focus it: Left and Right change the span by one column, Up and Down the height by 24 pixels. The description reports the span.

File: `examples/chart-card/resizable.vue`

#### Draggable

Use when a person arranges the cards of their own dashboard: three cards on a 12-column grid. Drag a card by its handle to drop it on another, click the handle for Move earlier and Move later, or focus the handle and use the arrow keys. The page owns the order; the card only reports the gesture.

File: `examples/chart-card/draggable.vue`
