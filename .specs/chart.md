---
name: chart
category: chart
structure: composition
status: implemented
checksum: 5249753b6250127157763c8db151d73e85945ca9e0b0f29e7b55a5534cc61952
spec_version: 20
template: 2
created: 2026-10-20
last_updated: 2026-12-22
---

# Chart — Component Spec

## Purpose

A cartesian chart (lines, areas, stacked areas, bars, mixed bars and lines, and scatter dots over one category axis) composed from parts the consumer places by hand. The root owns the data model (series + labels), the scales, the hover/keyboard state and the loading / empty / error surface; each part (`Chart.Grid`, `Chart.Axis`, `Chart.Brush`, `Chart.Line`, `Chart.Area`, `Chart.Bar`, `Chart.Scatter`, `Chart.Reference`, `Chart.Crosshair`, `Chart.Tooltip`, `Chart.Legend`) reads that state through context, so the consumer wires nothing. Rendering is in-house SVG and every color comes from the `--chart-*` role, so a chart re-themes with no per-theme code and adds no charting dependency.

## When to use

- A measure over time: requests, threats, bandwidth per bucket, as one or more lines or areas.
- Comparing magnitudes across ordered categories (top countries, attack families) as vertical or horizontal bars.
- Parts of a total over time (allowed / blocked / logged) as stacked areas or stacked bars.
- Any chart that must read the same as Azion Console Real-Time Metrics: crosshair, one tooltip listing every series, legend toggles, totals.
- Two measures of one unit where one is the total and one a part: requests as bars, cached requests as a line (mixed).
- How one measure spreads against another (response time by object size) as scatter dots on a `linear` label scale.
- A volume histogram that filters a log or a table to a time span: add `Chart.Brush` and read `v-model:range`.
- A measure against the limit it must stay under or the range it should stay in: a quota, an SLO, an alert threshold, a normal band: add `Chart.Reference` with a `value` (a line) or `from` and `to` (a band).

## When NOT to use

- A single headline number with a delta: use `stat-tile`.
- Share of a small whole (six slices or fewer) with the total in the center: use `donut-chart`.
- More than about seven classes that all carry meaning: use `table`; color stops separating past the eight series slots.
- Two measures on different scales: two charts side by side; this component never draws a second value axis.
- One reading against its range (CPU, cache hit ratio): use `gauge-chart`.
- Values by country or location: use `map-chart`.

## Related

- `chart-card`: the box a dashboard chart sits in: title, description, controls, drag and resize.
- `donut-chart`: part-to-whole at a glance, sharing this chart's palette, legend and states.
- `stat-tile`: one figure with a delta and a sparkline, for a KPI row above the charts.
- `table`: the exact numbers; a chart's own table view is the accessible twin, a `table` is the primary surface.

## Best practices

- Pass series in a stable order: the slot follows the series position, so color follows the entity. A filter that hides a series keeps the others' colors.
- Keep one value axis. Index two measures to a common base or split them into two charts.
- Let the legend carry identity for two or more series; a single series needs no legend, its title names it.
- Leave `color` unset by default: each series takes the next categorical slot (`--chart-series-1` … `-8`) in order, and the palette follows the theme. Most series name an entity (a host, a country, a metric), not a state.
- Set a status `color` only when the series itself means a state, and keep it to that series: blocked requests or an error rate take `color: 'danger'`, while the series around it keep their categorical slots. Never reuse a status color as series 4.
- Color a series that counts one severity level with `color: 'severity-critical'` (`-high`, `-medium`, `-low`, `-info`) so stacked bars and legends match the `SeverityTag` in the table below the chart.
- Keep filters and the time range in one row above the dashboard, never inside a chart.
- While data reloads, set `refetching` so the previous marks hold at reduced opacity instead of flashing a skeleton. Only the marks dim: an SVG part that draws text (`Chart.Axis`, `Chart.Bar`, `Chart.Reference`) carries `data-text` and dims everything in it but the text instead of itself. Axis labels, bar value labels, reference labels, legend values and other text stay at full contrast, because text at 60% opacity drops `--text-muted` under 4.5:1 (2.78:1 light, 3.14:1 dark).
- Place `Chart.Brush` before the marks so the selection band sits under them. The page owns what a range means: bind `range` to `null` and filter on `update:range` when the data changes with the selection.
- Use `labelScale="linear"` only with numeric or Date labels; keep `category` for buckets that are evenly spaced.
- Name every `Chart.Reference` with a `label` (`SLO 300 ms`, `Quota`): the label is drawn at the inline end of the line and read in the chart summary, so the limit never rests on a dashed line alone. Color it with a `severity` only when crossing it means that state (`danger` for a hard limit, `warning` for an alert threshold); a plain target stays `neutral`. Place a labelled `Chart.Reference` after the series it frames: parts paint in order, so the label's canvas halo then sits over the line instead of under it, and the band's light tint does not hide the line.
- Place a band (`from` + `to`) without a label before the marks so it sits under them, and a line after the marks so it stays readable over them.
- Draw event volume over contiguous time buckets (a log's histogram, requests per minute) with `Chart.Bar type="histogram"`: solid columns that touch, segments without gaps, the tallest column at the top. Keep the default bars for separate categories that are compared one against another.

## Usage

```vue
<script setup>
  import Chart from '@aziontech/ui/chart'

  const labels = ['14:00', '14:05', '14:10', '14:15', '14:20', '14:25']
  const series = [
    { id: 'allowed', name: 'WAF requests allowed', values: [1200, 1350, 1280, 1500, 1460, 1610] },
    { id: 'blocked', name: 'WAF requests blocked', values: [320, 410, 380, 520, 470, 430] },
    { id: 'threat', name: 'WAF requests threat', values: [80, 95, 70, 120, 110, 90] }
  ]
</script>

<template>
  <Chart
    :series="series"
    :labels="labels"
    aria-label="Threats vs requests"
  >
    <Chart.Grid />
    <Chart.Axis type="y" />
    <Chart.Axis type="x" />
    <Chart.Brush />
    <Chart.Area :ids="['allowed']" />
    <Chart.Bar :ids="['threat']" />
    <Chart.Line :ids="['blocked']" />
    <Chart.Scatter :ids="['threat']" />
    <Chart.Reference
      :value="1500"
      label="Rate limit"
      severity="danger"
    />
    <Chart.Crosshair />
    <Chart.Tooltip />
    <Chart.Legend total />
  </Chart>
</template>
```

Tree-shaking alternative: the standalone root plus only the parts a chart uses:

```vue
<script setup>
  import Chart from '@aziontech/ui/chart-root'
  import ChartLine from '@aziontech/ui/chart-line'
  import ChartAxis from '@aziontech/ui/chart-axis'
</script>
```

**Three ways in** (decision RV-C2-1, rule `azion-ui-content-channels`). The same data renders from a docs page and from the site's page JSON. The marks are tags inside the `<Chart>` tag (`<ChartGrid />`, `<ChartAxis />`, `<ChartArea />`, `<ChartBar />`, `<ChartLine />`, `<ChartScatter />`, `<ChartReference />`, `<ChartCrosshair />`, `<ChartTooltip />`, `<ChartLegend />`), and the scene's `children` in page JSON; `Chart.Brush` stays Vue, because the range it selects is app state.

```mdx
<Chart aria-label="Requests" labels={["14:00", "14:05"]} series={[{ "id": "requests", "name": "Requests", "values": [1460, 1610] }]}>
  <ChartAxis type="x" />
  <ChartLine ids={["requests"]} />
</Chart>
```

```json
{
  "component": "Chart",
  "props": { "labels": ["14:00", "14:05"], "series": [{ "id": "requests", "name": "Requests", "values": [1460, 1610] }] },
  "children": [{ "component": "ChartAxis", "props": { "type": "x" } }, { "component": "ChartLine", "props": { "ids": ["requests"] } }]
}
```

The JSON is a scene a band draws by name (a `console-showcase-section` with `variant: "diagram"` in its `scene` slot). The function props (`formatValue`) and the events stay Vue. `DocMarkdown` and the scene registry load the component as an async chunk, so neither grows unless a page uses it.

## Sub-components

The root `chart.vue` renders a `<figure>` with a CSS grid: the plot cell (every SVG part, the tooltip and the hit layer stacked in one cell) and the legend row under it. It provides a context (`injection-key.ts` + `composables/use-chart-context.ts`) holding the normalized series (slot, color token, total, hidden flag), the labels, the measured plot box and its insets, the value scale and ticks, the category positions and bandwidth, `activeIndex`, the emphasized series, the `entered` flag that drives the entrance transitions, the formatters, and the functions `setActiveIndex`, `toggleSeries`, `setEmphasized`, `registerMark` and `registerAxis`. Every part throws a clear error when used outside `<Chart>`. The root carries `data-slot="chart"`, and `./chart` exports `useChartContext` (it throws outside `Chart`) and the `ChartContext` type, so an app can write its own context-aware part (`CODE_QUALITY.md` § 3.5).

- `chart.vue`: the root: data model, scales, states, keyboard and pointer model, announcements, table twin.
- `chart-grid/chart-grid.vue`: hairline gridlines at the value ticks in `var(--chart-grid)`.
  - Props: _none_.
  - Events: _none_.
  - Slots: _none_.
- `chart-axis/chart-axis.vue`: one axis: tick labels in `.text-label-sm` / `var(--chart-label)`, the baseline rule in `var(--chart-axis)`. Registers itself so the root reserves its inset.
  - Props: `type: 'x' | 'y'` (required, which axis), `ticks?: number` (default `6`, the most category labels drawn; the rest are thinned).
  - Events: _none_.
  - Slots: _none_.
- `chart-line/chart-line.vue`: one 2px line per selected series, round joins, a marker (r 4, 2px `var(--bg-surface)` ring) on every series at the active index. A series with `dashed: true` (`ChartSeries.dashed`) draws a `6 4` dash and fades in instead of drawing in; use it for a forecast or the incomplete tail of the data, next to a solid series of the same measure. `Chart.Area` dashes its top edge the same way.
  - Props: `ids?: string[]` (default `[]`: every visible series), `curve?: 'linear' | 'monotone'` (default `'linear'`), `markers?: boolean` (default `false`, a marker on every point, not only the active one).
  - Events: _none_.
  - Slots: _none_.
- `chart-area/chart-area.vue`: a 10% wash plus a 2px edge per selected series; stacked when asked.
  - Props: `ids?: string[]` (default `[]`), `stacked?: boolean` (default `false`), `curve?: 'linear' | 'monotone'` (default `'linear'`).
  - Events: _none_.
  - Slots: _none_.
- `chart-bar/chart-bar.vue`: bars at most 24px thick, a rounded data end and a square baseline, a 2px surface gap between touching bars; grouped or stacked; horizontal when the root is horizontal. `type="histogram"` draws solid columns instead: each column fills its category band less a 1px gap, stacked segments touch with no surface gap, both ends are square, and the value axis ends at the tallest column (no nice-ceiling headroom) unless the root sets `max`.
  - Props: `ids?: string[]` (default `[]`), `stacked?: boolean` (default `false`), `showLabels?: boolean` (default `false`, the formatted value at each bar end on a `var(--bg-surface)` halo, so a gridline never crosses it, for ordered bars), `type?: 'default' | 'histogram'` (default `'default'`, `histogram` for event volume over contiguous time buckets).
  - Events: _none_.
  - Slots: _none_.
- `chart-scatter/chart-scatter.vue`: one dot per value (r 4, a 1.5px `var(--bg-surface)` ring), r 6 at the active index; no connecting line. With `labelScale="linear"` the dots sit at their label value, so it reads as a scatter plot.
  - Props: `ids?: string[]` (default `[]`).
  - Events: _none_.
  - Slots: _none_.
- `chart-brush/chart-brush.vue`: turns on range selection and paints the selected span as a band in `var(--bg-selected)` edged with `var(--border-selected)`. Drag across the plot, or Shift + arrows then Enter; the root reports the span through `v-model:range`. A mouse click (no drag) selects its one bucket, as Enter does; a touch drag starts only once the finger crosses into another category, so a tap selects nothing; the click that ends a drag across buckets fires no `point-click`.
  - Props: _none_.
  - Events: _none_ (the span flows through the root's `v-model:range`).
  - Slots: _none_.
- `chart-reference/chart-reference.vue`: a reference on the value axis, or on the category axis with `index`: a dashed 1px line across the plot at `value`, or a band between `from` and `to` (a 12% wash of the tone with dashed edges). Horizontal in a vertical chart, vertical in a horizontal one. The `label` sits at the inline end of a line (above it, below it when the line is near the top) or inside the top of a band, in `.text-label-sm` on a `var(--bg-surface)` halo. A band label moves above the band (or below it) when a shown series crosses the label's corner at the last category, so the data line never runs through it; it stays inside when no place is clear. The reference registers with the root, so the value axis extends to show a line or band above the data unless the root sets `max`, and the chart summary reads it (`Rate limit at 1.5K.`). A reference outside the axis domain is not drawn; a band is clipped to the plot. With `index` (and no `value`, `from` or `to`) it marks one category instead: the last bucket with complete data, a deploy, a cut-over: a dashed line across the value axis at that category (vertical in a vertical chart), labelled at the top of the plot on its inline-end side; it does not extend the value axis, and the summary reads it at the category label (`Complete data at 14:10.`).
  - Props: `value?: number` (default `undefined`: the line position), `from?: number` and `to?: number` (default `undefined`, the band bounds, in either order; used when `value` is unset), `index?: number` (default `undefined`: the category index marked on the category axis; used when `value`, `from` and `to` are unset), `label?: string` (default `''`), `severity?: ChartThresholdSeverity` (`'neutral'`, a status `'success' | 'warning' | 'danger' | 'info'`, or a findings level `'severity-critical'` … `'severity-info'`; default `'neutral'`: `neutral` draws in `var(--chart-label)`, a status in its `var(--chart-status-*)` role, a findings level in `var(--severity-*)`). It is the severity map of `ChartThreshold`, the type GaugeChart bands use, so a gauge band and a reference line never disagree. Use Chart.Reference for threshold lines or bands inside a Chart; use GaugeChart bands for a single reading.
  - Events: _none_.
  - Slots: _none_.
- `chart-crosshair/chart-crosshair.vue`: the hairline at the active index in `var(--chart-crosshair)`.
  - Props: _none_.
  - Events: _none_.
  - Slots: _none_.
- `chart-tooltip/chart-tooltip.vue`: the readout for the active index, inside the figure (never teleported): a header with the label, divided edge to edge from the rows, then every visible series with a 2px line key, its name, and its value at the end of the row in tabular figures. Raised surface `var(--chart-tooltip-bg)` with a `var(--chart-tooltip-border)` edge; flips to the other side past the middle of the plot, and is shifted in when that side lacks room, so the box never runs past the chart's edges (on a phone the label and the keys stay whole). With `total`, a Total row under a hairline in `var(--chart-tooltip-border)` sums the visible series at the active index (empty values count as zero) in the same value format; the `footer` slot adds a hint line under the rows, also divided edge to edge, such as what a click on the plot does.
  - Props: `total?: boolean` (default `false`: a Total row summing the visible series under the rows).
  - Events: _none_.
  - Slots: `footer` (a hint line under the rows, in `.text-body-sm` / `var(--chart-tooltip-muted)`; the tooltip is `aria-hidden`, so the same hint must also be reachable elsewhere, such as the chart `ariaLabel`).
- `chart-legend/chart-legend.vue`: one toggle button per series (`aria-pressed`), a square key in the series color (the same key for every mark type; a dashed series gets a dashed stroke key, so solid and dashed lines of one color stay apart), the name, and the series total. Hover and focus emphasize the series; the other keys dim with their marks. Renders nothing for a single series.
  - Props: `total?: boolean` (default `false`: show each series total beside its name, the same name as `Chart.Tooltip`'s `total`). The legend buttons draw 24 px but take pointer input over 40 px (a transparent `before:` hit area); on a coarse pointer they grow to 44 px tall, since wrapped rows would overlap a hit area (TT01).
  - Events: _none_ (toggles flow through the root's `legend-toggle` and `v-model:hiddenSeries`).
  - Slots: _none_.

<!-- Resulting layout:

  packages/ui/src/components/chart/
  ├── lib/                        (pure TS: scale, ticks, path, stack, format, series, types)
  └── chart/
      ├── chart.vue
      ├── index.ts                (Object.assign: Grid, Axis, Line, Area, Bar, Crosshair, Tooltip, Legend)
      ├── injection-key.ts
      ├── composables/use-chart-context.ts
      ├── chart-grid/chart-grid.vue
      ├── chart-axis/chart-axis.vue
      ├── chart-line/chart-line.vue
      ├── chart-area/chart-area.vue
      ├── chart-bar/chart-bar.vue
      ├── chart-scatter/chart-scatter.vue
      ├── chart-brush/chart-brush.vue
      ├── chart-reference/chart-reference.vue
      ├── chart-crosshair/chart-crosshair.vue
      ├── chart-tooltip/chart-tooltip.vue
      └── chart-legend/chart-legend.vue
-->

## Props

| Prop               | Type                            | Default         | Required | JSDoc                                                                                                                                                  |
| ------------------ | ------------------------------- | --------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `series`           | `ChartSeries[]`                 | `[]`            | false    | Series to plot, each `{ id, name, values, color?, dashed? }`. The first eight take the fixed categorical slots in order; the rest fold into Other.     |
| `labels`           | `ChartLabel[]`                  | `[]`            | false    | One category label per index: a string, a number, or a Date.                                                                                           |
| `orientation`      | `'vertical' \| 'horizontal'`    | `'vertical'`    | false    | Value axis direction. Horizontal lays categories down the side, for ordered bars.                                                                      |
| `labelScale`       | `'category' \| 'linear'`        | `'category'`    | false    | How categories sit along their axis. `linear` places numeric or Date labels by value, for scatter plots and uneven time buckets.                       |
| `min`              | `number`                        | `0`             | false    | Floor of the value axis. Marks grow from one baseline.                                                                                                 |
| `max`              | `number`                        | `undefined`     | false    | Ceiling of the value axis. When absent, the nice ceiling of the visible data.                                                                          |
| `cap`              | `number`                        | `8`             | false    | Series kept before the rest fold into Other.                                                                                                           |
| `otherLabel`       | `string`                        | `''`            | false    | Name of the folded series. Empty uses the locale catalog (`Other`).                                                                                    |
| `formatValue`      | `(value: number) => string`     | `formatCompact` | false    | Formats ticks, tooltip values and legend totals.                                                                                                       |
| `formatLabel`      | `(label: ChartLabel) => string` | `formatLabel`   | false    | Formats category labels on the axis and in the tooltip.                                                                                                |
| `timeZone`         | `string`                        | `''`            | false    | IANA time zone the default label format prints Date labels in. Empty prints UTC on the server and in the first client render, then the runtime's zone. |
| `height`           | `number`                        | `240`           | false    | Minimum plot height in pixels; the plot grows to fill a taller container.                                                                              |
| `loading`          | `boolean`                       | `false`         | false    | Renders a Skeleton sized to the plot and suppresses interaction.                                                                                       |
| `refetching`       | `boolean`                       | `false`         | false    | Holds the previous render while new data loads; only the marks dim, the axis labels, value labels and legend keep full contrast.                       |
| `error`            | `string`                        | `''`            | false    | Error message; when set, the failed placeholder (danger label, message, Try again) replaces the marks.                                                 |
| `emptyTitle`       | `string`                        | `''`            | false    | Title of the empty state shown when no series has a value. Empty uses the locale catalog (`No data available`).                                        |
| `emptyDescription` | `string`                        | `''`            | false    | Supporting line under the empty title: why the range is empty, or what to do next.                                                                     |
| `tableView`        | `boolean`                       | `false`         | false    | Shows the data table in place of the marks. The table is always present for assistive tech.                                                            |
| `ariaLabel`        | `string`                        | `''`            | false    | Accessible name of the chart when it is not inside a ChartCard with a title.                                                                           |

## v-model

| Model                  | Type                       | Default | Emits                 | Notes                                                                                                                                                 |
| ---------------------- | -------------------------- | ------- | --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model:activeIndex`  | `number \| null`           | `null`  | `update:activeIndex`  | The category index under the pointer or keyboard focus. Bind it to sync crosshairs across charts. An index with no category reads as no active index. |
| `v-model:hiddenSeries` | `string[]`                 | `[]`    | `update:hiddenSeries` | Ids of series the legend has hidden. A hidden series keeps its color slot.                                                                            |
| `v-model:range`        | `[number, number] \| null` | `null`  | `update:range`        | The selected span of category indexes, first to last, when a `Chart.Brush` is placed.                                                                 |

## Events

| Event           | Payload                                                   | Notes                                                                                                                                                                                                                                                                                                                           |
| --------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `point-click`   | `(event: MouseEvent \| KeyboardEvent, point: ChartPoint)` | Click or tap on the plot, or Enter / Space on the focused chart, at the active index (a tap with no active index uses the point under the finger). A drag that selected a span with a `Chart.Brush` does not fire it, as Enter on a drafted span does not. `point` carries the index, the label and every visible series value. |
| `legend-toggle` | `(event: MouseEvent, series: ChartSeries)`                | A legend entry toggled; `series` is the consumer's own series object.                                                                                                                                                                                                                                                           |
| `retry`         | `(event: MouseEvent)`                                     | The Try again button of the failed placeholder was pressed. The button shows only while `error` is set and the consumer listens to this event; refetch here.                                                                                                                                                                    |

## Slots

| Slot            | Scope | Notes                                                                                                                                 |
| --------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `default`       | —     | The parts: Grid, Axis, Brush, Line, Area, Bar, Scatter, Reference, Crosshair, Tooltip, Legend, in paint order.                        |
| `empty`         | —     | Replaces the label card of the empty placeholder.                                                                                     |
| `empty-actions` | —     | Actions on the label card of the empty placeholder, such as a Clear filters button or a setup link. Ignored when `empty` replaces it. |
| `error`         | —     | Replaces the label card of the failed placeholder.                                                                                    |

## States

- Load states of the chart family (decision R1-L7-1, roadmap 1.11): every state keeps the chart's box, so nothing moves when data lands or fails. `loading` draws a Skeleton of the plot. Empty (`data-empty`) draws a gray placeholder in the shape of the plot (a soft line for a vertical chart, ranked bars for a horizontal one) (`--chart-series-other` at 40% opacity, decorative and hidden from assistive tech) under a label card: `emptyTitle`, the optional `emptyDescription` and the `empty-actions`. A filter that matches nothing is the same state with its own copy (a no-match `emptyTitle` and a Clear filters action). A failed load (`error`, `data-error`) is never shown as empty: the same placeholder carries a danger label, Couldn't load, with the `error` message under it in a `role="alert"` region, and a secondary Try again button when the consumer listens to `retry`. The `empty` and `error` slots replace the label card; the placeholder stays. Not enough data: one labelled value still draws (one bar, one dot), so the chart has no separate not-enough-data state; a trend too short to read belongs to `spark-chart` inside a `stat-tile`. No match: a filter or search that matches nothing is the empty state with its own copy (a no-match `emptyTitle` such as No requests match these filters, and a Clear filters action in `empty-actions`).
- Visual states: `default`, `loading` (Skeleton), `error` (failed placeholder), `empty` (gray placeholder of the plot under the title, the optional description and actions, filling the plot height), `refetching` (marks at 60% opacity, every label at full contrast), `table-view`, `active` (an index is hovered or focused)
- `data-loading`, `data-error`, `data-empty`, `data-refetching`, `data-table-view`, `data-active` on the root mirror the state; priority loading, then error, then empty, then marks
- `data-orientation`: `vertical` | `horizontal`
- `data-label-scale`: `category` | `linear`
- `data-brushing` on the root and the brush layer while a span is being dragged or extended from the keyboard
- `data-entered` on each mark flips after two animation frames to run its entrance transition
- `data-dimmed` on a series when another series is emphasized from the legend
- Reflow: the visually hidden table twin sits inside an `sr-only` box so its intrinsic width never adds horizontal overflow at 320 px.
- Server render and hydration: the default label format prints Date labels in `timeZone`. With no `timeZone` it prints UTC on the server and in the first client render, so the axis, tooltip title and summary match, and switches to the runtime's zone on mount. Midnight detection (day labels against clock labels) uses the same zone.
- Default Date label format follows the span and spacing of the Date labels, in the chart's locale: labels within one day print the time (`14:00`), and midnight prints the day (`Nov 9`); a sub-day series that spans several days prints the day at midnight and the day with the time elsewhere (`Nov 10, 04:00`), so every tick and tooltip title names its day; daily buckets print the day (`Nov 9`); monthly buckets print the month (`Nov`). The year is added when the labels cross a calendar year. A custom `formatLabel` replaces all of this.

- Its root carries `data-plain-ground`: it is content that must sit on a plain ground, so a `Texture` beside it hides itself, and the texture-backdrop check blocks placing it on a textured band (a texture is a backdrop for text only, RV-T2-1).

## Motion & Animations

| Trigger                           | Animation / Transition                                                                                                                                         | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback                         |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------- |
| line and area edge entrance       | `transition-all duration-slow-02 ease-productive-entrance`, `pathLength="1"`, dash offset 1 to 0 on `data-entered`, staggered per series by `transition-delay` | `slow-02` · `productive-entrance`                      | `motion-reduce:transition-none` (drawn at once) |
| area wash entrance                | `transition-opacity duration-slow-01 ease-productive-entrance`, opacity 0 to 1 on `data-entered`                                                               | `slow-01` · `productive-entrance`                      | `motion-reduce:transition-none`                 |
| bar entrance                      | `transition duration-slow-01 ease-productive-entrance`, grows from the baseline on `data-entered`                                                              | `slow-01` · `productive-entrance`                      | `motion-reduce:transition-none`                 |
| crosshair and tooltip follow      | `transition duration-fast-02 ease-productive-entrance`                                                                                                         | `fast-02` · `productive-entrance`                      | `motion-reduce:transition-none`                 |
| legend emphasis dim, refetch hold | `transition-opacity duration-moderate-01`                                                                                                                      | `moderate-01`                                          | `motion-reduce:transition-none`                 |

The entrance is a composition assembling on first paint with a per-series stagger, so it is the `data-entered` transition recipe from the animation-add skill, not a catalog keyframe. No component-local `@keyframes`.

## Tokens

| Region                         | Token (TOKENS.md)                                                                                                                                                    |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| series 1 to 8                  | `var(--chart-series-1)` … `var(--chart-series-8)`                                                                                                                    |
| folded series                  | `var(--chart-series-other)`                                                                                                                                          |
| status series                  | `var(--chart-status-danger)`, `var(--chart-status-success)`, `var(--chart-status-warning)`, `var(--chart-status-info)`                                               |
| severity series                | `var(--severity-critical)`, `var(--severity-high)`, `var(--severity-medium)`, `var(--severity-low)`, `var(--severity-info)`                                          |
| gridlines                      | `var(--chart-grid)`                                                                                                                                                  |
| axis rule                      | `var(--chart-axis)`                                                                                                                                                  |
| tick labels                    | `var(--chart-label)`, `.text-label-sm`                                                                                                                               |
| brush band                     | `var(--bg-selected)`, `var(--border-selected)`                                                                                                                       |
| crosshair                      | `var(--chart-crosshair)`                                                                                                                                             |
| reference line, band and label | `var(--chart-label)` (neutral), `var(--chart-status-success)`, `-warning`, `-danger`, `-info`, `var(--severity-*)` (findings levels); label halo `var(--bg-surface)` |
| tooltip surface                | `var(--chart-tooltip-bg)`, `var(--chart-tooltip-text)`, `var(--chart-tooltip-muted)`, `var(--chart-tooltip-border)`                                                  |
| tooltip label and series names | `.text-label-md`                                                                                                                                                     |
| tooltip values                 | `.text-label-code-md`                                                                                                                                                |
| tooltip total label and hint   | `.text-label-md`, `.text-body-sm`                                                                                                                                    |
| marker ring                    | `var(--bg-surface)`                                                                                                                                                  |
| tooltip and legend shape       | `var(--shape-control)`                                                                                                                                               |
| spacing                        | `var(--spacing-xs)`, `var(--spacing-sm)`                                                                                                                             |
| focus                          | `var(--ring-color)`                                                                                                                                                  |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up                                       |
| -------------- | ------------------- | ----------------------------------------------- |
| _none_         | —                   | The `--chart-*` role ships with this component. |

## Accessibility (WCAG 2.1 AA)

- Root is a `<figure>` named by `ariaLabel` or by the enclosing ChartCard title (`aria-labelledby`) and described by its ChartCard description or a generated summary.
- The plot cell is one tab stop: `role="group"` with `aria-roledescription="chart"`. Keyboard map: Left / Right (Up / Down when horizontal) move the active index, Home / End jump to the ends, Up / Down (Left / Right when horizontal) move the focus from series to series so the announcement reads only that series and the others dim, Enter / Space fire `point-click`, Escape clears the draft span, then the focused series, then the active index, then the range. Escape is taken only while there is something to clear, so an idle chart leaves the key to the Dialog or Drawer around it. With a `Chart.Brush`: Shift with the index keys extends a span from the active index, Enter commits it (or the active index alone) to `v-model:range`. The tooltip follows keyboard focus exactly as it follows the pointer: a draft span, a focused series and a reading set from the keyboard clear when focus leaves the plot; a reading set by the pointer or by a synced chart, and a committed range, stay.
- The span is announced through the page's one polite live region (`useAnnouncer`) while it is drawn (`Selecting from … to …`) and once committed (`Selected from … to …`).
- The label and every visible series value at the active index are announced through the page's one polite live region (`useAnnouncer`). When charts share `v-model:activeIndex`, only the chart whose pointer or keyboard moved the index announces; a chart that follows the index stays silent.
- A data table twin (labels by series) is always rendered, visually hidden unless `tableView`; every value is reachable without hover. Above 1,000 categories the hidden twin keeps an even sample of at most 1,000 rows (the first and last category included) so a 10k-point chart mounts within its runtime budget; every value stays reachable with the arrow keys and the announcements, and `tableView` shows every row.
- Every SVG part is `aria-hidden`; a `Chart.Reference` reaches assistive tech through the chart summary, which appends each reference (`Rate limit at 1.5K.`, `Normal range from 200 to 400.`); identity never rests on color alone: the legend names each series and the tooltip pairs each value with its name.
- Legend entries are buttons with `aria-pressed`, at least 24px tall.
- Visible focus: `focus-ring` on the plot and every legend button.
- Series colors clear 3:1 on the chart surfaces and on the tooltip in both themes (pinned by `packages/theme/test/chart-role.test.mjs`).
- `motion-reduce:transition-none` on every transition.
- Forced colors: SVG marks keep their series colours (Chromium does not force `fill`/`stroke`); the legend key keeps its colour too (`forced-color-adjust: none`), so the legend still maps names to series (`src/test/forced-colors-charts.test.ts`).

## Internationalization

| Key                       | English source                             | Override prop         |
| ------------------------- | ------------------------------------------ | --------------------- |
| `chart.emptyTitle`        | `No data available`                        | `emptyTitle`          |
| `chart.noData`            | `no data`                                  | —                     |
| `chart.label`             | `Label`                                    | —                     |
| `chart.roleDescription`   | `chart`                                    | —                     |
| `chart.summary`           | `{seriesCount} over {pointCount}{range}.`  | `ariaLabel` (caption) |
| `chart.seriesCount`       | `{count} series` (plural)                  | —                     |
| `chart.pointCount`        | `{count} points` (plural: `{count} point`) | —                     |
| `chart.summaryRange`      | `, from {from} to {to}`                    | —                     |
| `chart.otherSeries`       | `Other`                                    | `otherLabel`          |
| `chart.rangeDraft`        | `Selecting from {from} to {to}`            | —                     |
| `chart.rangeSelected`     | `Selected from {from} to {to}`             | —                     |
| `chart.total`             | `Total`                                    | —                     |
| `chart.reference`         | `Reference`                                | `label` (Reference)   |
| `chart.referenceLine`     | `{label} at {value}.`                      | —                     |
| `chart.referenceBand`     | `{label} from {from} to {to}.`             | —                     |
| `chart.referenceCategory` | `{label} at {at}.`                         | —                     |

- Formatting: `Intl.NumberFormat` (compact values) and `Intl.DateTimeFormat` (Date labels, in `timeZone`) with the locale from `ConfigProvider`.

## Right-to-left

- Layout: the category axis runs from the right (index 0 at the inline start), the value axis and its labels sit at the right edge, horizontal bars grow from the right and round their left end. SVG coordinates are physical, so the parts mirror by computing positions, and the SVG text layers set `direction="ltr"` so `text-anchor` stays physical; the tooltip is placed with a physical `left` for the same reason. The legend wraps with logical flow.
- Icons: none.
- Keyboard: ArrowLeft moves to the next index under rtl and ArrowRight to the previous (`logicalArrowKey`); series focus keeps Up / Down.
- User data: series names and labels render as given; no `bdi`.

## Responsive

- Container queries: none; the plot measures its own box and fills its container (`height` is a minimum).
- Narrow (≤ 640 px or a narrow container): category labels thin to the width they have, with one stride for the whole axis (every n-th label from the first), so the kept labels stay evenly spaced; the legend wraps. A numeric `linear` axis draws round ticks (1, 2, 2.5 or 5 × 10ⁿ apart) inside the data range instead of the data's own values. A linear label that would pass the chart's edge ends at its tick instead of centring on it.
- Touch: legend buttons 44 px tall on a coarse pointer; with a brush the plot sets `touch-action: pan-y`, so a horizontal drag selects and a vertical drag scrolls the page. A tap (touch or pen) sets the active index under the finger, so the tooltip and crosshair show and stay after the finger lifts (a pen that only hovers clears its reading when it leaves); a tap outside the plot clears it, and the tap's click fires `point-click` for that point. With a `Chart.Brush`, a tap does not select: a finger starts a span only once it crosses into another category, so reading one bucket's tooltip never filters to it. Hover-only readings are also reachable from the keyboard and in the table twin.
- Reflow: no horizontal scroll at 320 px; the hidden twin sits in an `sr-only` box.

## Performance

- Bundle budget: `chart` 27.34 KB, `chart-root` 17.41 KB, `chart-scatter` 1.75 KB, `chart-brush` 0.98 KB, `chart-reference` 2.3 KB gzip (`.size-limit.json`).
- Runtime budget: a 10k-point line mounts within the chart perf budget; the hidden twin samples to 1,000 rows. `Chart.Scatter` with 10k points mounts and moves the active index within `chart-scatter-10k` (the active point is one overlay dot per series, so the dot list never re-renders on a move), and `Chart.Bar` with 1k categories × 3 series within `chart-bar-1k-x3`; both in `perf-budgets.json`. Moving the active index re-renders only the active marks: each mark keeps its `ids` until their content changes (an inline `:ids` array no longer rebuilds the scales on every render of the chart), the hidden twin is memoized, a line without `markers` looks its active point up by index, and a numeric axis whose positions ascend finds the point under the pointer by binary search. `chart-10k-hover` (three 10k-point series, 40 moves) holds this to its budget.
- Heavy parts: none; in-house SVG, no chart dependency.

## Examples

The stories share one WAF fixture so every canvas tells the same story.

- Default: the Threats vs requests chart on the default categorical palette (no series sets `color`): area plus two lines, grid, axes, crosshair, tooltip, legend.
- SeverityColors: a count per findings level on the severity ramp.
- StatusColors: a blocked series in `danger` beside an allowed series on its slot.
- Bars: the same series as grouped bars.
- StackedAreas: stacked areas of allowed / blocked / logged.
- StackedBars: stacked bars of allowed / blocked / logged.
- Horizontal: ordered horizontal bars with value labels (top countries).
- Mixed: requests as bars and cached requests as a line on one axis.
- Scatter: response time by object size on a linear label scale.
- Threshold: p95 latency with an SLO reference line in `danger` and the normal range as a band (`Chart.Reference`).
- TooltipTotal: the event-volume histogram, its tooltip with a Total row and a footer hint (`Chart.Tooltip total` + `#footer`).
- MultiSeries: ten hosts, so the ninth and tenth fold into Other; legend with totals.
- Brush: a stacked event-volume histogram (`Chart.Bar type="histogram" stacked`) whose selected span filters a log.
- Loading: `loading`.
- Empty: nothing in the range, with its own copy.
- NoMatch: filters that match nothing, with a Clear filters action.
- ErrorState: `error` set; Try again shows because the example listens to `retry`.
- Refetching: `refetching`, the previous render held, only the marks dim.
- TableView: `tableView`, the accessible twin made visible.

Justification: a chart has no `type` / `size` axis; its axes are the mark form and the four mutually exclusive data states, and each state is its own story per the component-states rule.

- Markdown: the same data as a `<Chart>` tag rendered by `DocMarkdown`. Justified: the docs channel (RV-C2-1).
- Page JSON: the same data as a `Chart` scene in a `console-showcase-section` entry rendered by `SitePage`, with the JSON shown. Justified: the site channel (RV-C2-1).

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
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
