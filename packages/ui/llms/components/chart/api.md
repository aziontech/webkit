# Chart API

> The sections of [Chart](../chart.md) this page holds in full: props, events and slots, the API of each part.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `series` | `ChartSeries[]` | `[]` | Series to plot, each `{ id, name, values, color?, dashed? }`. The first eight take the fixed categorical slots in order; the rest fold into Other. |
| `labels` | `ChartLabel[]` | `[]` | One category label per index: a string, a number, or a Date. |
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | Value axis direction. Horizontal lays categories down the side, for ordered bars. |
| `labelScale` | `'category' \| 'linear'` | `'category'` | How categories sit along their axis. `linear` places numeric or Date labels by value, for scatter plots and uneven time buckets. |
| `min` | `number` | `0` | Floor of the value axis. Marks grow from one baseline. |
| `max` | `number` | `undefined` | Ceiling of the value axis. When absent, the nice ceiling of the visible data. |
| `cap` | `number` | `8` | Series kept before the rest fold into Other. |
| `otherLabel` | `string` | `''` | Name of the folded series. Empty uses the locale catalog (`Other`). |
| `formatValue` | `(value: number) => string` | `formatCompact` | Formats ticks, tooltip values and legend totals. |
| `formatLabel` | `(label: ChartLabel) => string` | `formatLabel` | Formats category labels on the axis and in the tooltip. |
| `timeZone` | `string` | `''` | IANA time zone the default label format prints Date labels in. Empty prints UTC on the server and in the first client render, then the runtime's zone. |
| `height` | `number` | `240` | Minimum plot height in pixels; the plot grows to fill a taller container. |
| `loading` | `boolean` | `false` | Renders a Skeleton sized to the plot and suppresses interaction. |
| `refetching` | `boolean` | `false` | Holds the previous render while new data loads; only the marks dim, the axis labels, value labels and legend keep full contrast. |
| `error` | `string` | `''` | Error message; when set, the failed placeholder (danger label, message, Try again) replaces the marks. |
| `emptyTitle` | `string` | `''` | Title of the empty state shown when no series has a value. Empty uses the locale catalog (`No data available`). |
| `emptyDescription` | `string` | `''` | Supporting line under the empty title: why the range is empty, or what to do next. |
| `tableView` | `boolean` | `false` | Shows the data table in place of the marks. The table is always present for assistive tech. |
| `ariaLabel` | `string` | `''` | Accessible name of the chart when it is not inside a ChartCard with a title. |

Two-way values (`v-model:activeIndex`, `v-model:hiddenSeries`, `v-model:range`) are in [v-model](../chart.md#v-model).

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `point-click` | `(event: MouseEvent \| KeyboardEvent, point: ChartPoint)` | Click or tap on the plot, or Enter / Space on the focused chart, at the active index (a tap with no active index uses the point under the finger). A drag that selected a span with a `Chart.Brush` does not fire it, as Enter on a drafted span does not. `point` carries the index, the label and every visible series value. |
| `legend-toggle` | `(event: MouseEvent, series: ChartSeries)` | A legend entry toggled; `series` is the consumer's own series object. |
| `retry` | `(event: MouseEvent)` | The Try again button of the failed placeholder was pressed. The button shows only while `error` is set and the consumer listens to this event; refetch here. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The parts: Grid, Axis, Brush, Line, Area, Bar, Scatter, Reference, Crosshair, Tooltip, Legend, in paint order. |
| `empty` | — | Replaces the label card of the empty placeholder. |
| `empty-actions` | — | Actions on the label card of the empty placeholder, such as a Clear filters button or a setup link. Ignored when `empty` replaces it. |
| `error` | — | Replaces the label card of the failed placeholder. |

The root `chart.vue` renders a `<figure>` with a CSS grid: the plot cell (every SVG part, the tooltip and the hit layer stacked in one cell) and the legend row under it. It provides a context (`injection-key.ts` + `composables/use-chart-context.ts`) holding the normalized series (slot, color token, total, hidden flag), the labels, the measured plot box and its insets, the value scale and ticks, the category positions and bandwidth, `activeIndex`, the emphasized series, the `entered` flag that drives the entrance transitions, the formatters, and the functions `setActiveIndex`, `toggleSeries`, `setEmphasized`, `registerMark` and `registerAxis`. Every part throws a clear error when used outside `<Chart>`. The root carries `data-slot="chart"`, and `./chart` exports `useChartContext` (it throws outside `Chart`) and the `ChartContext` type, so an app can write its own context-aware part.

- `chart.vue`: the root: data model, scales, states, keyboard and pointer model, announcements, table twin.

## Chart.Area

Import: `import ChartArea from '@aziontech/ui/chart-area'`

a 10% wash plus a 2px edge per selected series; stacked when asked.
- Props: `ids?: string[]` (default `[]`), `stacked?: boolean` (default `false`), `curve?: 'linear' | 'monotone'` (default `'linear'`).
- Events: _none_.
- Slots: _none_.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ids` | `string[]` | `[]` | Ids of the series drawn as areas; empty draws every visible series. |
| `stacked` | `boolean` | `false` | Stacks the areas on top of each other instead of overlapping them. |
| `curve` | `'linear' \| 'monotone'` | `'linear'` | Edge interpolation between points. |

## Chart.Axis

Import: `import ChartAxis from '@aziontech/ui/chart-axis'`

one axis: tick labels in `.text-label-sm` / `var(--chart-label)`, the baseline rule in `var(--chart-axis)`. Registers itself so the root reserves its inset.
- Props: `type: 'x' | 'y'` (required, which axis), `ticks?: number` (default `6`, the most category labels drawn; the rest are thinned).
- Events: _none_.
- Slots: _none_.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `type` | `'x' \| 'y'` |  | **Required.** Which axis this is: the category axis or the value axis, by orientation. |
| `ticks` | `number` | `6` | The most category labels drawn; the rest are thinned. |

## Chart.Bar

Import: `import ChartBar from '@aziontech/ui/chart-bar'`

bars at most 24px thick, a rounded data end and a square baseline, a 2px surface gap between touching bars; grouped or stacked; horizontal when the root is horizontal. `type="histogram"` draws solid columns instead: each column fills its category band less a 1px gap, stacked segments touch with no surface gap, both ends are square, and the value axis ends at the tallest column (no nice-ceiling headroom) unless the root sets `max`.
- Props: `ids?: string[]` (default `[]`), `stacked?: boolean` (default `false`), `showLabels?: boolean` (default `false`, the formatted value at each bar end on a `var(--bg-surface)` halo, so a gridline never crosses it, for ordered bars), `type?: 'default' | 'histogram'` (default `'default'`, `histogram` for event volume over contiguous time buckets).
- Events: _none_.
- Slots: _none_.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ids` | `string[]` | `[]` | Ids of the series drawn as bars; empty draws every visible series. |
| `stacked` | `boolean` | `false` | Stacks the series in one bar per category instead of grouping them side by side. |
| `showLabels` | `boolean` | `false` | Draws the formatted value at each bar end, for ordered bars. |
| `type` | `'default' \| 'histogram'` | `'default'` | Bar form. `histogram` fills each category band less 1px, stacks segments with no gap, squares both ends and ends the value axis at the tallest column, for event volume over time buckets. |

## Chart.Brush

Import: `import ChartBrush from '@aziontech/ui/chart-brush'`

turns on range selection and paints the selected span as a band in `var(--bg-selected)` edged with `var(--border-selected)`. Drag across the plot, or Shift + arrows then Enter; the root reports the span through `v-model:range`. A mouse click (no drag) selects its one bucket, as Enter does; a touch drag starts only once the finger crosses into another category, so a tap selects nothing; the click that ends a drag across buckets fires no `point-click`.
- Props: _none_.
- Events: _none_ (the span flows through the root's `v-model:range`).
- Slots: _none_.

## Chart.Crosshair

Import: `import ChartCrosshair from '@aziontech/ui/chart-crosshair'`

the hairline at the active index in `var(--chart-crosshair)`.
- Props: _none_.
- Events: _none_.
- Slots: _none_.

## Chart.Grid

Import: `import ChartGrid from '@aziontech/ui/chart-grid'`

hairline gridlines at the value ticks in `var(--chart-grid)`.
- Props: _none_.
- Events: _none_.
- Slots: _none_.

## Chart.Legend

Import: `import ChartLegend from '@aziontech/ui/chart-legend'`

one toggle button per series (`aria-pressed`), a square key in the series color (the same key for every mark type; a dashed series gets a dashed stroke key, so solid and dashed lines of one color stay apart), the name, and the series total. Hover and focus emphasize the series; the other keys dim with their marks. Renders nothing for a single series.
- Props: `total?: boolean` (default `false`: show each series total beside its name, the same name as `Chart.Tooltip`'s `total`). The legend buttons draw 24 px but take pointer input over 40 px (a transparent `before:` hit area); on a coarse pointer they grow to 44 px tall, since wrapped rows would overlap a hit area (TT01).
- Events: _none_ (toggles flow through the root's `legend-toggle` and `v-model:hiddenSeries`).
- Slots: _none_.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `total` | `boolean` | `false` | Shows each series total beside its name (the same name as ChartTooltip). |

## Chart.Line

Import: `import ChartLine from '@aziontech/ui/chart-line'`

one 2px line per selected series, round joins, a marker (r 4, 2px `var(--bg-surface)` ring) on every series at the active index. A series with `dashed: true` (`ChartSeries.dashed`) draws a `6 4` dash and fades in instead of drawing in; use it for a forecast or the incomplete tail of the data, next to a solid series of the same measure. `Chart.Area` dashes its top edge the same way.
- Props: `ids?: string[]` (default `[]`: every visible series), `curve?: 'linear' | 'monotone'` (default `'linear'`), `markers?: boolean` (default `false`, a marker on every point, not only the active one).
- Events: _none_.
- Slots: _none_.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ids` | `string[]` | `[]` | Ids of the series drawn as lines; empty draws every visible series. |
| `curve` | `'linear' \| 'monotone'` | `'linear'` | Line interpolation between points. |
| `markers` | `boolean` | `false` | Draws a marker on every point, not only at the active index. |

## Chart.Reference

Import: `import ChartReference from '@aziontech/ui/chart-reference'`

a reference on the value axis, or on the category axis with `index`: a dashed 1px line across the plot at `value`, or a band between `from` and `to` (a 12% wash of the tone with dashed edges). Horizontal in a vertical chart, vertical in a horizontal one. The `label` sits at the inline end of a line (above it, below it when the line is near the top) or inside the top of a band, in `.text-label-sm` on a `var(--bg-surface)` halo. A band label moves above the band (or below it) when a shown series crosses the label's corner at the last category, so the data line never runs through it; it stays inside when no place is clear. The reference registers with the root, so the value axis extends to show a line or band above the data unless the root sets `max`, and the chart summary reads it (`Rate limit at 1.5K.`). A reference outside the axis domain is not drawn; a band is clipped to the plot. With `index` (and no `value`, `from` or `to`) it marks one category instead: the last bucket with complete data, a deploy, a cut-over: a dashed line across the value axis at that category (vertical in a vertical chart), labelled at the top of the plot on its inline-end side; it does not extend the value axis, and the summary reads it at the category label (`Complete data at 14:10.`).
- Props: `value?: number` (default `undefined`: the line position), `from?: number` and `to?: number` (default `undefined`, the band bounds, in either order; used when `value` is unset), `index?: number` (default `undefined`: the category index marked on the category axis; used when `value`, `from` and `to` are unset), `label?: string` (default `''`), `severity?: ChartThresholdSeverity` (`'neutral'`, a status `'success' | 'warning' | 'danger' | 'info'`, or a findings level `'severity-critical'` … `'severity-info'`; default `'neutral'`: `neutral` draws in `var(--chart-label)`, a status in its `var(--chart-status-*)` role, a findings level in `var(--severity-*)`). It is the severity map of `ChartThreshold`, the type GaugeChart bands use, so a gauge band and a reference line never disagree. Use Chart.Reference for threshold lines or bands inside a Chart; use GaugeChart bands for a single reading.
- Events: _none_.
- Slots: _none_.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `number` | `undefined` | Value the reference line is drawn at. Leave unset and set `from` and `to` for a band. |
| `from` | `number` | `undefined` | One bound of a reference band, used when `value` is unset. |
| `to` | `number` | `undefined` | The other bound of a reference band, used when `value` is unset. |
| `index` | `number` | `undefined` | Category index the reference marks on the category axis, such as the last bucket with complete data; a line across the value axis, used when `value`, `from` and `to` are unset. |
| `label` | `string` | `''` | Name of the reference, drawn at the end of the line or inside the band and read in the chart summary. |
| `severity` | `ChartThresholdSeverity` | `'neutral'` | Colour of the line, band and label: neutral, the status that crossing it means, or a findings level; the same tone as a GaugeChart band. |

## Chart.Scatter

Import: `import ChartScatter from '@aziontech/ui/chart-scatter'`

one dot per value (r 4, a 1.5px `var(--bg-surface)` ring), r 6 at the active index; no connecting line. With `labelScale="linear"` the dots sit at their label value, so it reads as a scatter plot.
- Props: `ids?: string[]` (default `[]`).
- Events: _none_.
- Slots: _none_.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ids` | `string[]` | `[]` | Ids of the series drawn as dots; empty draws every visible series. |

## Chart.Tooltip

Import: `import ChartTooltip from '@aziontech/ui/chart-tooltip'`

the readout for the active index, inside the figure (never teleported): a header with the label, divided edge to edge from the rows, then every visible series with a 2px line key, its name, and its value at the end of the row in tabular figures. Raised surface `var(--chart-tooltip-bg)` with a `var(--chart-tooltip-border)` edge; flips to the other side past the middle of the plot, and is shifted in when that side lacks room, so the box never runs past the chart's edges (on a phone the label and the keys stay whole). With `total`, a Total row under a hairline in `var(--chart-tooltip-border)` sums the visible series at the active index (empty values count as zero) in the same value format; the `footer` slot adds a hint line under the rows, also divided edge to edge, such as what a click on the plot does.
- Props: `total?: boolean` (default `false`: a Total row summing the visible series under the rows).
- Events: _none_.
- Slots: `footer` (a hint line under the rows, in `.text-body-sm` / `var(--chart-tooltip-muted)`; the tooltip is `aria-hidden`, so the same hint must also be reachable elsewhere, such as the chart `ariaLabel`).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `total` | `boolean` | `false` | Adds a Total row that sums the visible series at the active index. |
