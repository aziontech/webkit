---
title: Chart
description: "A cartesian chart (lines, areas, stacked areas, bars, mixed bars and lines, and scatter dots over one category axis) composed from parts the consumer places by hand."
import: "@aziontech/ui/chart"
structure: composition
stability: ga
url: https://design.azion.run/components/chart
md_url: https://design.azion.run/components/chart.md
json_url: https://design.azion.run/components/chart.json
---

# Chart

> A cartesian chart (lines, areas, stacked areas, bars, mixed bars and lines, and scatter dots over one category axis) composed from parts the consumer places by hand. The root owns the data model (series + labels), the scales, the hover/keyboard state and the loading / empty / error surface; each part (`Chart.Grid`, `Chart.Axis`, `Chart.Brush`, `Chart.Line`, `Chart.Area`, `Chart.Bar`, `Chart.Scatter`, `Chart.Reference`, `Chart.Crosshair`, `Chart.Tooltip`, `Chart.Legend`) reads that state through context, so the consumer wires nothing. Rendering is in-house SVG and every color comes from the `--chart-*` role, so a chart re-themes with no per-theme code and adds no charting dependency.

- Import (dot notation): `import Chart from '@aziontech/ui/chart'`
- Root only (tree-shakeable): `import ChartRoot from '@aziontech/ui/chart-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [chart.json](chart.json)

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Common mistakes](#common-mistakes) · [Related](#related) · [API](#api) · [v-model](#v-model) · [States](#states) · [Accessibility](#accessibility) · [Right-to-left](#right-to-left) · [Responsive](#responsive) · [Internationalization](#internationalization) · [Examples](#examples)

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

**Three ways in**. The same data renders from a docs page and from the site's page JSON. The marks are tags inside the `<Chart>` tag (`<ChartGrid />`, `<ChartAxis />`, `<ChartArea />`, `<ChartBar />`, `<ChartLine />`, `<ChartScatter />`, `<ChartReference />`, `<ChartCrosshair />`, `<ChartTooltip />`, `<ChartLegend />`), and the scene's `children` in page JSON; `Chart.Brush` stays Vue, because the range it selects is app state.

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

## When to use

- A measure over time: requests, threats, bandwidth per bucket, as one or more lines or areas.
- Comparing magnitudes across ordered categories (top countries, attack families) as vertical or horizontal bars.
- Parts of a total over time (allowed / blocked / logged) as stacked areas or stacked bars.
- Any chart that must read the same as Azion Console Real-Time Metrics: crosshair, one tooltip listing every series, legend toggles, totals.
- Two measures of one unit where one is the total and one a part: requests as bars, cached requests as a line (mixed).
- How one measure spreads against another (response time by object size) as scatter dots on a `linear` label scale.
- A volume histogram that filters a log or a table to a time span: add `Chart.Brush` and read `v-model:range`.
- A measure against the limit it must stay under or the range it should stay in: a quota, an SLO, an alert threshold, a normal band: add `Chart.Reference` with a `value` (a line) or `from` and `to` (a band).

## When not to use

- A single headline number with a delta: use `stat-tile`.
- Share of a small whole (six slices or fewer) with the total in the center: use `donut-chart`.
- More than about seven classes that all carry meaning: use `table`; color stops separating past the eight series slots.
- Two measures on different scales: two charts side by side; this component never draws a second value axis.
- One reading against its range (CPU, cache hit ratio): use `gauge-chart`.
- Values by country or location: use `map-chart`.

## Do

- Pass series in a stable order: the slot follows the series position, so color follows the entity. A filter that hides a series keeps the others' colors.
- Keep one value axis. Index two measures to a common base or split them into two charts.
- Let the legend carry identity for two or more series; a single series needs no legend, its title names it.
- Leave `color` unset by default: each series takes the next categorical slot (`--chart-series-1` … `-8`) in order, and the palette follows the theme. Most series name an entity (a host, a country, a metric), not a state.
- Set a status `color` only when the series itself means a state, and keep it to that series: blocked requests or an error rate take `color: 'danger'`, while the series around it keep their categorical slots. Never reuse a status color as series 4.
- Color a series that counts one severity level with `color: 'severity-critical'` (`-high`, `-medium`, `-low`, `-info`) so stacked bars and legends match the `SeverityTag` in the table below the chart.
- Keep filters and the time range in one row above the dashboard, never inside a chart.
- While data reloads, set `refetching` so the previous marks hold at reduced opacity instead of flashing a skeleton. Only the SVG marks dim (`data-[refetching]:[&_svg]:opacity-60`); legend values and other text stay at full contrast, because text at 60% opacity drops `--text-muted` under 4.5:1 (2.78:1 light, 3.14:1 dark).
- Place `Chart.Brush` before the marks so the selection band sits under them. The page owns what a range means: bind `range` to `null` and filter on `update:range` when the data changes with the selection.
- Use `labelScale="linear"` only with numeric or Date labels; keep `category` for buckets that are evenly spaced.
- Name every `Chart.Reference` with a `label` (`SLO 300 ms`, `Quota`): the label is drawn at the inline end of the line and read in the chart summary, so the limit never rests on a dashed line alone. Color it with a `severity` only when crossing it means that state (`danger` for a hard limit, `warning` for an alert threshold); a plain target stays `neutral`. Place a labelled `Chart.Reference` after the series it frames: parts paint in order, so the label's canvas halo then sits over the line instead of under it, and the band's light tint does not hide the line.
- Place a band (`from` + `to`) before the marks so it sits under them, and a line after the marks so it stays readable over them.
- Draw event volume over contiguous time buckets (a log's histogram, requests per minute) with `Chart.Bar type="histogram"`: solid columns that touch, segments without gaps, the tallest column at the top. Keep the default bars for separate categories that are compared one against another.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- On `Chart.Axis`: `kind` is now `type`.
- On `Chart.Bar`: `labeled` is now `showLabels`.
- On `Chart.Bar`: `kind` is now `type`.

## Related

- [chart-card](chart-card.md): the box a dashboard chart sits in: title, description, controls, drag and resize.
- [donut-chart](donut-chart.md): part-to-whole at a glance, sharing this chart's palette, legend and states.
- [stat-tile](stat-tile.md): one figure with a delta and a sparkline, for a KPI row above the charts.
- [table](table.md): the exact numbers; a chart's own table view is the accessible twin, a `table` is the primary surface.

## API

### Props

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
| `refetching` | `boolean` | `false` | Holds the previous render at reduced opacity while new data loads. |
| `error` | `string` | `''` | Error message; when set, the failed placeholder (danger label, message, Try again) replaces the marks. |
| `emptyTitle` | `string` | `''` | Title of the empty state shown when no series has a value. Empty uses the locale catalog (`No data available`). |
| `emptyDescription` | `string` | `''` | Supporting line under the empty title: why the range is empty, or what to do next. |
| `tableView` | `boolean` | `false` | Shows the data table in place of the marks. The table is always present for assistive tech. |
| `ariaLabel` | `string` | `''` | Accessible name of the chart when it is not inside a ChartCard with a title. |

Two-way values (`v-model:activeIndex`, `v-model:hiddenSeries`, `v-model:range`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `point-click` | `(event: MouseEvent \| KeyboardEvent, point: ChartPoint)` | Click or tap on the plot, or Enter / Space on the focused chart, at the active index (a tap with no active index uses the point under the finger). A drag that selected a span with a `Chart.Brush` does not fire it, as Enter on a drafted span does not. `point` carries the index, the label and every visible series value. |
| `legend-toggle` | `(event: MouseEvent, series: ChartSeries)` | A legend entry toggled; `series` is the consumer's own series object. |
| `retry` | `(event: MouseEvent)` | The Try again button of the failed placeholder was pressed. The button shows only while `error` is set and the consumer listens to this event; refetch here. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The parts: Grid, Axis, Brush, Line, Area, Bar, Scatter, Reference, Crosshair, Tooltip, Legend, in paint order. |
| `empty` | — | Replaces the label card of the empty placeholder. |
| `empty-actions` | — | Actions on the label card of the empty placeholder, such as a Clear filters button or a setup link. Ignored when `empty` replaces it. |
| `error` | — | Replaces the label card of the failed placeholder. |

### Parts

Props, events and slots of each part: [chart/api.md](chart/api.md).

- `Chart.Area`: `@aziontech/ui/chart-area`
- `Chart.Axis`: `@aziontech/ui/chart-axis`
- `Chart.Bar`: `@aziontech/ui/chart-bar`
- `Chart.Brush`: `@aziontech/ui/chart-brush`
- `Chart.Crosshair`: `@aziontech/ui/chart-crosshair`
- `Chart.Grid`: `@aziontech/ui/chart-grid`
- `Chart.Legend`: `@aziontech/ui/chart-legend`
- `Chart.Line`: `@aziontech/ui/chart-line`
- `Chart.Reference`: `@aziontech/ui/chart-reference`
- `Chart.Scatter`: `@aziontech/ui/chart-scatter`
- `Chart.Tooltip`: `@aziontech/ui/chart-tooltip`

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:activeIndex` | `number \| null` | `null` | `update:activeIndex` | The category index under the pointer or keyboard focus. Bind it to sync crosshairs across charts. |
| `v-model:hiddenSeries` | `string[]` | `[]` | `update:hiddenSeries` | Ids of series the legend has hidden. A hidden series keeps its color slot. |
| `v-model:range` | `[number, number] \| null` | `null` | `update:range` | The selected span of category indexes, first to last, when a `Chart.Brush` is placed. |

## States

- Load states of the chart family: every state keeps the chart's box, so nothing moves when data lands or fails. `loading` draws a Skeleton of the plot. Empty (`data-empty`) draws a gray placeholder in the shape of the plot (a soft line for a vertical chart, ranked bars for a horizontal one) (`--chart-series-other` at 40% opacity, decorative and hidden from assistive tech) under a label card: `emptyTitle`, the optional `emptyDescription` and the `empty-actions`. A filter that matches nothing is the same state with its own copy (a no-match `emptyTitle` and a Clear filters action). A failed load (`error`, `data-error`) is never shown as empty: the same placeholder carries a danger label, Couldn't load, with the `error` message under it in a `role="alert"` region, and a secondary Try again button when the consumer listens to `retry`. The `empty` and `error` slots replace the label card; the placeholder stays. Not enough data: one labelled value still draws (one bar, one dot), so the chart has no separate not-enough-data state; a trend too short to read belongs to `spark-chart` inside a `stat-tile`. No match: a filter or search that matches nothing is the empty state with its own copy (a no-match `emptyTitle` such as No requests match these filters, and a Clear filters action in `empty-actions`).
- Visual states: `default`, `loading` (Skeleton), `error` (failed placeholder), `empty` (gray placeholder of the plot under the title, the optional description and actions, filling the plot height), `refetching` (marks at reduced opacity), `table-view`, `active` (an index is hovered or focused)
- `data-loading`, `data-error`, `data-empty`, `data-refetching`, `data-table-view`, `data-active` on the root mirror the state; priority loading, then error, then empty, then marks
- `data-orientation`: `vertical` | `horizontal`
- `data-label-scale`: `category` | `linear`
- `data-brushing` on the root and the brush layer while a span is being dragged or extended from the keyboard
- `data-entered` on each mark flips after two animation frames to run its entrance transition
- `data-dimmed` on a series when another series is emphasized from the legend
- Reflow: the visually hidden table twin sits inside an `sr-only` box so its intrinsic width never adds horizontal overflow at 320 px.
- Server render and hydration: the default label format prints Date labels in `timeZone`. With no `timeZone` it prints UTC on the server and in the first client render, so the axis, tooltip title and summary match, and switches to the runtime's zone on mount. Midnight detection (day labels against clock labels) uses the same zone.
- Default Date label format follows the span and spacing of the Date labels, in the chart's locale: labels within one day print the time (`14:00`), and midnight prints the day (`Nov 9`); a sub-day series that spans several days prints the day at midnight and the day with the time elsewhere (`Nov 10, 04:00`), so every tick and tooltip title names its day; daily buckets print the day (`Nov 9`); monthly buckets print the month (`Nov`). The year is added when the labels cross a calendar year. A custom `formatLabel` replaces all of this.

- Its root carries `data-plain-ground`: it is content that must sit on a plain ground, so a `Texture` beside it hides itself, and the texture-backdrop check blocks placing it on a textured band (a texture is a backdrop for text only).

## Accessibility

- Root is a `<figure>` named by `ariaLabel` or by the enclosing ChartCard title (`aria-labelledby`) and described by its ChartCard description or a generated summary.
- The plot cell is one tab stop: `role="group"` with `aria-roledescription="chart"`. Keyboard map: Left / Right (Up / Down when horizontal) move the active index, Home / End jump to the ends, Up / Down (Left / Right when horizontal) move the focus from series to series so the announcement reads only that series and the others dim, Enter / Space fire `point-click`, Escape clears the draft span, then the focused series, then the active index, then the range. With a `Chart.Brush`: Shift with the index keys extends a span from the active index, Enter commits it (or the active index alone) to `v-model:range`. The tooltip follows keyboard focus exactly as it follows the pointer.
- The span is announced through the page's one polite live region (`useAnnouncer`) while it is drawn (`Selecting from … to …`) and once committed (`Selected from … to …`).
- The label and every visible series value at the active index are announced through the page's one polite live region (`useAnnouncer`).
- A data table twin (labels by series) is always rendered, visually hidden unless `tableView`; every value is reachable without hover. Above 1,000 categories the hidden twin keeps an even sample of at most 1,000 rows (the first and last category included) so a 10k-point chart mounts within its runtime budget; every value stays reachable with the arrow keys and the announcements, and `tableView` shows every row.
- Every SVG part is `aria-hidden`; a `Chart.Reference` reaches assistive tech through the chart summary, which appends each reference (`Rate limit at 1.5K.`, `Normal range from 200 to 400.`); identity never rests on color alone: the legend names each series and the tooltip pairs each value with its name.
- Legend entries are buttons with `aria-pressed`, at least 24px tall.
- Series colors clear 3:1 on the chart surfaces and on the tooltip in both themes (pinned by `packages/theme/test/chart-role.test.mjs`).

## Right-to-left

- Layout: the category axis runs from the right (index 0 at the inline start), the value axis and its labels sit at the right edge, horizontal bars grow from the right and round their left end. SVG coordinates are physical, so the parts mirror by computing positions, and the SVG text layers set `direction="ltr"` so `text-anchor` stays physical; the tooltip is placed with a physical `left` for the same reason. The legend wraps with logical flow.
- Icons: none.
- Keyboard: ArrowLeft moves to the next index under rtl and ArrowRight to the previous (`logicalArrowKey`); series focus keeps Up / Down.
- User data: series names and labels render as given; no `bdi`.

## Responsive

- Container queries: none; the plot measures its own box and fills its container (`height` is a minimum).
- Narrow (≤ 640 px or a narrow container): category labels thin to the width they have, with one stride for the whole axis (every n-th label from the first), so the kept labels stay evenly spaced; the legend wraps. A numeric `linear` axis draws round ticks (1, 2, 2.5 or 5 × 10ⁿ apart) inside the data range instead of the data's own values.
- Touch: legend buttons 44 px tall on a coarse pointer; with a brush the plot sets `touch-action: pan-y`, so a horizontal drag selects and a vertical drag scrolls the page. A tap (touch or pen) sets the active index under the finger, so the tooltip and crosshair show and stay after the finger lifts; a tap outside the plot clears it, and the tap's click fires `point-click` for that point. With a `Chart.Brush`, a tap does not select: a finger starts a span only once it crosses into another category, so reading one bucket's tooltip never filters to it. Hover-only readings are also reachable from the keyboard and in the table twin.
- Reflow: no horizontal scroll at 320 px; the hidden twin sits in an `sr-only` box.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `chart.emptyTitle` | `No data available` | `emptyTitle` |
| `chart.noData` | `no data` | — |
| `chart.label` | `Label` | — |
| `chart.roleDescription` | `chart` | — |
| `chart.summary` | `{series} series over {points} points{range}.` | `ariaLabel` (caption) |
| `chart.summaryRange` | `, from {from} to {to}` | — |
| `chart.otherSeries` | `Other` | `otherLabel` |
| `chart.rangeDraft` | `Selecting from {from} to {to}` | — |
| `chart.rangeSelected` | `Selected from {from} to {to}` | — |
| `chart.total` | `Total` | — |
| `chart.reference` | `Reference` | `label` (Reference) |
| `chart.referenceLine` | `{label} at {value}.` | — |
| `chart.referenceBand` | `{label} from {from} to {to}.` | — |
| `chart.referenceCategory` | `{label} at {at}.` | — |

- Formatting: `Intl.NumberFormat` (compact values) and `Intl.DateTimeFormat` (Date labels, in `timeZone`) with the locale from `ConfigProvider`.

## Examples

21 examples: Default, Severity colors, Status colors, Bars, Stacked areas, Stacked bars, Horizontal, Mixed, Scatter, Loading, Empty, No match, Error state, Refetching, Table view, Threshold, Tooltip total, Multi series, Brush, Markdown, Page JSON. Each one with its summary and code: [chart/examples.md](chart/examples.md).
