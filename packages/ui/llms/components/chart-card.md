# Chart Card

> Use ChartCard as the frame of a chart on a dashboard; for one box of other content use Card, and for a collection of records as cards use CardList. The box a dashboard chart lives in: a header with the title, the description and a controls zone, a content area padded or flush, an optional footer, and two optional handles that let the person move the card and resize it on a dashboard grid. The span (grid columns) and height are two-way models applied through custom properties, so the consumer's grid lays cards out with no script, and the reorder state stays with the page that owns the grid.

- Import: `import ChartCardRoot from '@aziontech/ui/chart-card-root'`
- Compound import (dot notation, not tree-shakeable): `import ChartCard from '@aziontech/ui/chart-card'`
- Category: chart · Surface: app · Structure: composition
- API as JSON: [chart-card.json](chart-card.json)

## When to use

- Every chart on a metrics dashboard, so title, description, menu and size read the same everywhere.
- A dashboard the person arranges: drag a card to reorder it, drag a corner to make it wider or taller.

## Do

- Put the aggregation tag (Sum, Average) and the variation tag in `ChartCard.Action`, before the menu.
- Keep filters and the time range above the grid, never inside a card.
- Use `:padded="false"` content for a plot that should run edge to edge, padded (the default) for everything else.
- Give the page's grid `--chart-grid-columns` per breakpoint so a 6-column card never overflows a 1-column phone layout.
- Persist `span` and `height` with the dashboard layout; they are plain numbers.

## Don’t

- A KPI figure → use `stat-tile`, which is its own surface.
- A general content card with no chart → use `card`.
- A chart inline in a page section with its own heading → render `chart` alone.
- A table, a log or a form panel on a dashboard that is not a chart → use `card` (composed in a `dashboard-grid` item for span and height); a grid of draggable, resizable cards → let `dashboard-grid` / `dashboard-grid-item` own the span, the height and their bounds.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [chart](chart.md), `donut-chart` — what goes inside the content area; a chart inside a card takes its accessible name from the card title.
- [card](card.md) — the general-purpose card; ChartCard shares its surface tokens.
- [dropdown-menu](dropdown-menu.md) — the "More options" menu (Copy query, Export CSV) composed into the controls zone.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `draggable` | `boolean` | `false` | false | Shows the drag handle and lets the card be dragged to a new position. |
| `resizable` | `boolean` | `false` | false | Shows the resize handle. |
| `minSpan` | `number` | `3` | false | Fewest grid columns the card may span. |
| `maxSpan` | `number` | `12` | false | Most grid columns the card may span. |
| `minHeight` | `number` | `240` | false | Smallest height in pixels the resize handle allows. |
| `maxHeight` | `number` | `960` | false | Largest height in pixels the resize handle allows. |
| `ariaLabel` | `string` | `''` | false | Accessible name of the card when it has no title. |
| `span` | `number` | `6` | false | Two-way value (`v-model:span`). |
| `height` | `number \| undefined` | `undefined` | false | Two-way value (`v-model:height`). |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `move` | `(event: KeyboardEvent, direction: 'up' \| 'down' \| 'left' \| 'right')` | An arrow key on the drag handle; the page moves the card in its own order. |
| `drag-start` | `(event: DragEvent)` | Native drag began from the handle; the page records the source. |
| `drag-end` | `(event: DragEvent)` | Native drag ended, dropped or cancelled. |
| `resize-start` | `(event: PointerEvent)` | A pointer resize began on the handle. |
| `resize-end` | `(event: PointerEvent \| KeyboardEvent)` | A resize finished: pointer released, or a keyboard nudge committed. A keyboard step emits only `resize-end` (no `resize-start`): pair the two only for pointer resizes, or treat each lone `resize-end` as one committed step. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The parts: Header, Description, Content, Footer, ResizeHandle. |

## Sub-component imports

- `@aziontech/ui/chart-card-content`
- `@aziontech/ui/chart-card-controls`
- `@aziontech/ui/chart-card-description`
- `@aziontech/ui/chart-card-drag-handle`
- `@aziontech/ui/chart-card-footer`
- `@aziontech/ui/chart-card-header`
- `@aziontech/ui/chart-card-resize-handle`
- `@aziontech/ui/chart-card-title`

## Sub-components

The root `chart-card.vue` renders a `div` with `role="group"` and the card surface (a group, not a `section`, so a dashboard of many cards does not bury the page landmarks; the header and footer rows are plain `div`s for the same reason, since a `header` or `footer` outside a sectioning element is a page banner or contentinfo). It provides a context (`injection-key.ts` + `composables/use-chart-card-context.ts`) holding the test id, the title and description ids (picked up by a nested `chart` for `aria-labelledby` / `aria-describedby`), `draggable`, `resizable`, the span and height bounds, the current span and height, and the functions `armDrag`, `move`, `startResize`, `resizeTo` and `endResize`. Every part throws a clear error when used outside `<ChartCard>`.

- `chart-card.vue` — the root: surface, span and height models, native drag arming, resize bookkeeping.
- `chart-card-header/chart-card-header.vue` — the header row, at least 56px tall, hairline under it.
  - Props: _none_.
  - Events: _none_.
  - Slots: `default` — handle, title and controls in reading order.
- `chart-card-title/chart-card-title.vue` — the title (`.text-title-sm`), a `div` (not a heading, as shadcn's CardTitle: the card sits under any heading level) whose id names the card and the chart inside.
  - Props: _none_.
  - Events: _none_.
  - Slots: `default` — plain-text title.
- `chart-card-description/chart-card-description.vue` — one line of context under the header (`.text-body-sm`, `var(--text-muted)`), whose id describes the chart inside.
  - Props: _none_.
  - Events: _none_.
  - Slots: `default` — plain-text description.
- `chart-card-controls/chart-card-controls.vue` — the trailing zone of the header for tags and the options menu. Attached to the root as `ChartCard.Action` (shadcn's CardAction); imported alone from `@aziontech/ui/chart-card-controls`.
  - Props: _none_.
  - Events: _none_.
  - Slots: `default` — the consumer's tags, buttons and dropdown.
- `chart-card-drag-handle/chart-card-drag-handle.vue` — a grip button that arms native drag on the card while pressed; arrow keys emit the root's `move`. Renders nothing unless the root is `draggable`.
  - Props: `ariaLabel?: string` (default `''`; empty reads `Move` plus the card title, or the locale catalog's `Move card` when the card has no title). The handle is described by the key hint (`Use the arrow keys to move the card.`) and shows the move glyph (`az az-move`).
  - Events: _none_ (flows through the root's `move`, `drag-start`, `drag-end`).
  - Slots: _none_.
- `chart-card-content/chart-card-content.vue` — the body; fills the remaining height.
  - Props: `padded?: boolean` (default `true` — the inner padding; `false` for an edge-to-edge plot, the same name and polarity as `card`).
  - Events: _none_.
  - Slots: `default` — the chart.
- `chart-card-footer/chart-card-footer.vue` — an optional row under the content, hairline above it.
  - Props: _none_.
  - Events: _none_.
  - Slots: `default` — period, source, or a link.
- `chart-card-resize-handle/chart-card-resize-handle.vue` — the corner grip that resizes the card: pointer drag with pointer capture, arrow keys from the keyboard. A `role="separator"` with `aria-valuenow` / `aria-valuemin` / `aria-valuemax` on the span and `aria-valuetext` naming columns and height. Renders nothing unless the root is `resizable`. Inside a `DashboardGrid` narrower than `@3xl`, where the board is one column and a span changes nothing, it is hidden (`@max-3xl/dashboard-grid:hidden`).
  - Props: `ariaLabel?: string` (default `''`; empty uses the locale catalog, `Resize card` in English).
  - Events: _none_ (flows through the root's `update:span`, `update:height`, `resize-start`, `resize-end`).
  - Slots: _none_.

## v-model

| Model            | Type                  | Default     | Emits           | Notes                                                                                                        |
| ---------------- | --------------------- | ----------- | --------------- | ------------------------------------------------------------------------------------------------------------ |
| `v-model:span`   | `number`              | `6`         | `update:span`   | Grid columns the card spans, applied as `--chart-card-span` and capped by the grid's `--chart-grid-columns`. |
| `v-model:height` | `number \| undefined` | `undefined` | `update:height` | Height in pixels, applied as `--chart-card-height`; absent means the content decides.                        |

## States

- Visual states: `default`, `dragging` (the card dims while it travels), `resizing`, `focus-visible` on each handle
- `data-draggable`, `data-resizable` mirror the props
- `data-dragging` while a native drag runs; `data-resizing` while a pointer resize runs
- `data-flush` on the content is set when the padding is off (`padded` false)
- Responsive: the root is the `@container/chart-card`. The header and footer wrap; the controls stay at the end of the title row, and when they cannot fit beside the title they wrap to a line of their own, still aligned to the end, never stretched to full width under a start-aligned title.

## Accessibility

- The card is a `role="group"` named by its title (`aria-labelledby`) or by `ariaLabel`; it is not a region landmark, so ten cards on a dashboard add no landmarks.
- The drag and resize handles draw 24 px but take pointer input over 40 px (a transparent `before:` hit area 8 px around them), 44 px on a coarse pointer (10 px around them).
- Drag handle: a real `<button>` named "Move" plus the card title ("Move card" without a title), described by the arrow-key hint. Keyboard map: arrow keys emit `move` with the direction; the page reorders and keeps focus on the handle, and the handle announces "Moved to position 2 of 3" through the shared polite live region. Dragging never requires a pointer.
- Resize handle: `role="separator"`, one tab stop, `aria-valuenow` / `aria-valuemin` / `aria-valuemax` on the span and `aria-valuetext` such as "6 of 12 columns, 552 pixels tall". Keyboard map: Left / Right change the span by one column, Up / Down change the height by 24 pixels, Home / End jump to the smallest and largest span, Escape cancels a pointer resize in progress.
- Both handles are at least 24px with a visible focus ring `focus-visible:ring-2 focus-visible:ring-(--ring-color)`.
- `motion-reduce:transition-none` on every transition.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: the drag and resize grips are symmetric and do not mirror.
- Keyboard: the drag handle moves the card one slot with the arrow keys and the resize handle grows (`ArrowRight`) or shrinks (`ArrowLeft`) the column span; both swap under `dir="rtl"` (`logicalArrowKey`).
- Pointer: the resize delta is inverted under `rtl` (`useDirection(handleEl)`), so dragging toward the end edge widens the card.
- User data: chart values keep the number format of the locale.

## Examples

### Default

```vue
<script setup>
  import Chart from '@aziontech/ui/chart'
  import ChartCard from '@aziontech/ui/chart-card'
  import Hint from '@aziontech/ui/hint'

  const labels = [
    '13:05',
    '13:10',
    '13:15',
    '13:20',
    '13:25',
    '13:30',
    '13:35',
    '13:40',
    '13:45',
    '13:50',
    '13:55',
    '14:00'
  ]
  const series = [
    {
      id: 'allowed',
      name: 'WAF requests allowed',
      values: [1210, 1340, 1295, 1480, 1530, 1460, 1610, 1580, 1720, 1690, 1810, 1760]
    },
    {
      id: 'blocked',
      name: 'WAF requests blocked',
      values: [320, 410, 380, 520, 470, 430, 610, 580, 540, 690, 650, 720]
    },
    {
      id: 'threat',
      name: 'WAF requests threat',
      values: [80, 95, 70, 120, 110, 90, 140, 130, 115, 160, 150, 170]
    }
  ]
</script>

<template>
  <ChartCard>
    <ChartCard.Header>
      <span class="inline-flex min-w-0 items-center gap-(--spacing-2xs)">
        <ChartCard.Title>Threats vs requests</ChartCard.Title>
        <Hint content="Requests WAF analyzed, split into blocked, logged and allowed." />
      </span>
    </ChartCard.Header>
    <ChartCard.Content>
      <Chart
        :series="series"
        :labels="labels"
      >
        <Chart.Grid />
        <Chart.Axis type="y" />
        <Chart.Axis type="x" />
        <Chart.Line />
        <Chart.Crosshair />
        <Chart.Tooltip />
        <Chart.Legend total />
      </Chart>
    </ChartCard.Content>
    <ChartCard.Footer>Last hour, 5 minute buckets</ChartCard.Footer>
  </ChartCard>
</template>
```

### Content

```vue
<script setup>
  import Chart from '@aziontech/ui/chart'
  import ChartCard from '@aziontech/ui/chart-card'

  const labels = [
    '13:05',
    '13:10',
    '13:15',
    '13:20',
    '13:25',
    '13:30',
    '13:35',
    '13:40',
    '13:45',
    '13:50',
    '13:55',
    '14:00'
  ]
  const series = [
    {
      id: 'allowed',
      name: 'WAF requests allowed',
      values: [1210, 1340, 1295, 1480, 1530, 1460, 1610, 1580, 1720, 1690, 1810, 1760]
    },
    {
      id: 'blocked',
      name: 'WAF requests blocked',
      values: [320, 410, 380, 520, 470, 430, 610, 580, 540, 690, 650, 720]
    },
    {
      id: 'threat',
      name: 'WAF requests threat',
      values: [80, 95, 70, 120, 110, 90, 140, 130, 115, 160, 150, 170]
    }
  ]
</script>

<template>
  <div class="grid grid-cols-1 gap-(--spacing-lg) lg:grid-cols-2">
    <ChartCard>
      <ChartCard.Header>
        <ChartCard.Title>Padded</ChartCard.Title>
      </ChartCard.Header>
      <ChartCard.Content>
        <Chart
          :series="series"
          :labels="labels"
        >
          <Chart.Grid />
          <Chart.Axis type="y" />
          <Chart.Axis type="x" />
          <Chart.Line />
          <Chart.Crosshair />
          <Chart.Tooltip />
          <Chart.Legend total />
        </Chart>
      </ChartCard.Content>
    </ChartCard>
    <ChartCard>
      <ChartCard.Header>
        <ChartCard.Title>Flush</ChartCard.Title>
      </ChartCard.Header>
      <ChartCard.Content :padded="false">
        <Chart
          :series="series"
          :labels="labels"
        >
          <Chart.Grid />
          <Chart.Axis type="y" />
          <Chart.Axis type="x" />
          <Chart.Line />
          <Chart.Crosshair />
          <Chart.Tooltip />
          <Chart.Legend total />
        </Chart>
      </ChartCard.Content>
    </ChartCard>
  </div>
</template>
```

### WithControls

```vue
<script setup>
  import Chart from '@aziontech/ui/chart'
  import ChartCard from '@aziontech/ui/chart-card'
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import DropdownMenuRoot from '@aziontech/ui/dropdown-menu-root'
  import DropdownMenuTrigger from '@aziontech/ui/dropdown-menu-trigger'
  import Hint from '@aziontech/ui/hint'
  import IconButton from '@aziontech/ui/icon-button'
  import Tag from '@aziontech/ui/tag'
  import { computed, ref } from 'vue'

  const labels = [
    '13:05',
    '13:10',
    '13:15',
    '13:20',
    '13:25',
    '13:30',
    '13:35',
    '13:40',
    '13:45',
    '13:50',
    '13:55',
    '14:00'
  ]
  const series = [
    {
      id: 'xss',
      name: 'WAF requests XSS attacks',
      values: [42, 38, 51, 47, 63, 58, 72, 69, 81, 77, 90, 86]
    }
  ]

  const QUERY = 'sum(waf_requests{attack="xss"}) by (5m)'
  const showMean = ref(false)
  const status = ref('')
  const mean = computed(() => {
    const values = series[0].values
    return Math.round(values.reduce((total, value) => total + value, 0) / values.length)
  })

  const exportCsv = () => {
    const rows = labels.map((label, index) => `${label},${series[0].values[index]}`)
    const blob = new Blob([['Time,XSS attacks', ...rows].join('\r\n')], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = Object.assign(document.createElement('a'), { href: url, download: 'xss.csv' })
    link.click()
    URL.revokeObjectURL(url)
    status.value = 'Exported xss.csv'
  }

  const onSelect = async (event, value) => {
    if (value === 'copy-query') {
      await navigator.clipboard?.writeText(QUERY).catch(() => {})
      status.value = 'Query copied'
    } else if (value === 'export-csv') exportCsv()
    else if (value === 'mean-line') showMean.value = !showMean.value
  }
</script>

<template>
  <ChartCard class="max-w-(--container-3xl)">
    <ChartCard.Header>
      <span class="inline-flex min-w-0 items-center gap-(--spacing-2xs)">
        <ChartCard.Title>Cross-site scripting threats</ChartCard.Title>
        <Hint content="Requests carrying cross-site scripting attacks against your domains." />
      </span>
      <ChartCard.Action>
        <Tag
          label="Sum"
          severity="neutral"
          icon="az az-calculator"
        />
        <Tag
          label="+12.40%"
          severity="danger"
        />
        <DropdownMenuRoot @select="onSelect">
          <DropdownMenuTrigger>
            <IconButton
              variant="ghost"
              size="small"
              icon="az az-ellipsis"
              aria-label="More options"
            />
          </DropdownMenuTrigger>
          <DropdownMenuGroup>
            <DropdownMenuItem
              value="copy-query"
              label="Copy query"
            />
            <DropdownMenuItem
              value="export-csv"
              label="Export CSV"
            />
            <DropdownMenuItem
              value="mean-line"
              label="Show mean line"
              type="checkbox"
              :selected="showMean"
            />
          </DropdownMenuGroup>
        </DropdownMenuRoot>
      </ChartCard.Action>
    </ChartCard.Header>
    <ChartCard.Content>
      <Chart
        :series="series"
        :labels="labels"
      >
        <Chart.Grid />
        <Chart.Axis type="y" />
        <Chart.Axis type="x" />
        <Chart.Line />
        <Chart.Reference
          v-if="showMean"
          :value="mean"
          :label="`Mean ${mean}`"
        />
        <Chart.Crosshair />
        <Chart.Tooltip />
      </Chart>
    </ChartCard.Content>
    <ChartCard.Footer v-if="status">
      <span data-testid="with-controls-status">{{ status }}</span>
    </ChartCard.Footer>
    <span
      role="status"
      class="sr-only"
      >{{ status }}</span
    >
  </ChartCard>
</template>
```
