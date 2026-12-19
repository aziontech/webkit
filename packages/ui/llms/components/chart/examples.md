# Chart examples

> Every example of [Chart](../chart.md).

Each example ships in `@aziontech/ui`: open its file for the code.

On this page: [Default](#default) · [Severities](#severities) · [Statuses](#statuses) · [Types](#types) · [States](#states) · [Content](#content) · [Behavior](#behavior) · [Compositions](#compositions)

## Default

Start here for a measure over time: the Threats vs requests chart, with allowed requests as an area and blocked and threat requests as lines. Lines and areas share a point scale, so mix them freely. No series sets a color, so each takes the next categorical slot in order and the palette follows the theme. Hover, or focus the plot and use the arrow keys, to read every series at one point.

File: `examples/chart/default.vue`

## Severities

### Severity colors

Use when each series counts one findings level. Each level takes its color from the severity ramp (`color: 'severity-critical'`, `-high`, `-medium`, `-low`), so its bars match the SeverityTag of the same level in a findings table. Any other series stays on the categorical slots.

File: `examples/chart/severity-colors.vue`

## Statuses

### Status colors

Use when one series means a state. Set a color only then: blocked requests take `color: 'danger'`, while allowed keeps its categorical slot. Any other series stays on the categorical slots.

File: `examples/chart/status-colors.vue`

## Types

### Bars

Use grouped bars to compare the same series at each category. Any bar switches the category axis to bands, so every mark sits on a band center.

File: `examples/chart/bars.vue`

### Stacked areas

Use stacked areas for parts of a total over time, when the trend of the total matters more than each bucket.

File: `examples/chart/stacked-areas.vue`

### Stacked bars

Use stacked bars for parts of a total in each bucket. Stacked bars keep a 2px surface gap between segments and round only the top of each column.

File: `examples/chart/stacked-bars.vue`

### Horizontal

Use ordered horizontal bars with the value at each bar end for a top-N list. One series means one color for every bar; bar length already carries the magnitude.

File: `examples/chart/horizontal.vue`

### Mixed

Use bars and a line on one value axis when one measure is the total and the other a part of it: requests as bars, the part served from cache as a line. The bar sets the axis to bands, so the line points sit on the bar centers.

File: `examples/chart/mixed.vue`

### Scatter

Use dots with no connecting line, on a linear label scale, to show how one measure spreads against another: each object size sits at its own distance along the axis, so the spacing reads as the measure it is.

File: `examples/chart/scatter.vue`

## States

### Loading

Use while the first response loads: a Skeleton fills the plot.

File: `examples/chart/loading.vue`

### Empty

Use when no series has a value: a gray placeholder of the plot fills the plot height under a neutral label and the dashboard keeps its rhythm. Name the reason in the copy, here nothing in the range. When a source is not set up yet, say so and put the setup action in `empty-actions`.

File: `examples/chart/empty.vue`

### No match

Use when filters match nothing. It is the empty state with its own copy: a no-match title and a Clear filters action in `empty-actions`.

File: `examples/chart/no-match.vue`

### Error state

Use when the request failed. The gray placeholder of the plot carries a danger Couldn't load label with the cause, and Try again shows because the page listens to `retry`; it is never drawn as an empty chart. The card around it keeps its title and controls.

File: `examples/chart/error-state.vue`

### Refetching

Use while a new range loads. The previous render holds instead of flashing a skeleton, and only the marks dim: the axis labels and the legend keep their full contrast.

File: `examples/chart/refetching.vue`

### Table view

Use to show the exact numbers in place of the marks: the accessible twin of the chart, made visible, with every label by every series. It is always present for assistive tech.

File: `examples/chart/table-view.vue`

## Content

### Threshold

Use to show a measure against its limits: p95 latency with the normal range as a neutral band under the line and the SLO as a danger line over it. The value axis grows to show the SLO above the data, and the chart summary reads both references.

File: `examples/chart/threshold.vue`

### Tooltip total

Use when the tooltip should sum the series, as for event volume by level. The tooltip adds a Total row that sums the visible levels in the bucket and a footer hint that says what a click or a drag on the plot does.

File: `examples/chart/tooltip-total.vue`

## Behavior

### Multi series

Use when there are more series than color slots: of ten hosts, the first eight take the eight series slots in order and the last two fold into Other, so no hue is ever generated or reused. Toggle a host in the legend: the others keep their colors.

File: `examples/chart/multi-series.vue`

### Brush

Use when a histogram filters a log or a table to a time span. `Chart.Bar type="histogram" stacked` draws solid columns that touch, with no gap between levels and the busiest bucket at the top. Drag across the plot, or hold Shift with the arrow keys and press Enter, to select a span. The chart reports it through v-model:range; the page filters to it. Escape clears it.

File: `examples/chart/brush.vue`

## Compositions

### Markdown

Use to put the same data in a docs page: `DocMarkdown` turns a `<Chart labels={[…]} series={[…]}>` tag into a real `Chart`, and the tags inside it (`<ChartGrid />`, `<ChartAxis type="x" />`, `<ChartLine ids={[…]} />` …) are its marks, as `Chart.Grid`, `Chart.Axis` and `Chart.Line` are in Vue. The attribute values are JSON.

File: `examples/chart/markdown.vue`

### Page JSON

Use to put the same data in the marketing site's page JSON: `Chart` is a scene, and its marks are the scene's `children` (`ChartGrid`, `ChartAxis`, `ChartArea`, `ChartLine` …, each a scene with its own `props`). A band places it by name in its `scene` slot (here `console-showcase-section` with `variant: "diagram"`) and `SitePage` renders the entry with no code.

File: `examples/chart/page-entry.vue`
