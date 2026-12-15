---
name: azion-ui-data-viz
description: The token adapter that maps charts onto @aziontech/theme — every series color derived from the --color-* families (never hex), computed tokens re-read on a data-theme change so a canvas re-themes (SVG re-themes for free), and the chart's loading/empty/error surface rendered with Azion UI components. For chart-form and palette theory, use the generic dataviz skill; this skill covers only mapping that onto theme tokens. Use when building or reviewing a chart, dashboard, or KPI tile in an Azion UI app.
status: active
last_updated: 2026-11-26
scope: general
enforced_by: [azion-ui-tokens, azion-ui-component-states, ui-verify]
---

# Skill: azion-ui-data-viz

## Purpose

A chart muddy in one theme, or spinning forever on an empty dataset, is broken the same way a
mis-tokened button is, and Azion Console is an observability product, so charts are a primary
surface, not decoration. This pattern is the **token adapter**: it takes the charting decisions and
realizes them in `@aziontech/theme`. **For chart-form (which form answers which question) and palette
theory (categorical / sequential / diverging, contrast math, color-blind pairing), see the generic
`dataviz` skill; this pattern covers only mapping that onto `@aziontech/theme` tokens**: reaching for
the shipped chart components first (`Chart`, `DonutChart`, `StatTile`, `ChartCard`), taking every
color from the validated `--chart-*` role (never hex, never a hand-picked `--color-*` step),
re-reading computed tokens on a `data-theme` change when a canvas library is unavoidable, and
rendering the chart's loading / empty / error surface with Azion UI components.

## How to use

- [Charts and figures](../azion-ui-data-viz/SKILL.md): apply the token mapping to any chart, dashboard, or KPI tile you build in this
  conversation. Pick the form and the palette **kind** with the generic `dataviz` skill first, then map
  it onto tokens here.
- `/azion-ui-data-viz <file>`: review the file's charts and report, per gap: the quoted line, the token
  problem (off-token color, no theme re-read, missing state, non-tabular figures), and the concrete
  token-mapped fix. Form and palette-kind review belong to the generic `dataviz` skill.

## How to find the components + tokens

Never guess an import path or a hex value. Resolve both from the contract:

- **Chart components first.** `@aziontech/ui/chart` (lines, areas and bars composed from
  `Chart.Grid`, `Chart.Axis`, `Chart.Line`, `Chart.Area`, `Chart.Bar`, `Chart.Crosshair`,
  `Chart.Tooltip`, `Chart.Legend`), `@aziontech/ui/donut-chart`, `@aziontech/ui/stat-tile`
  and `@aziontech/ui/chart-card` already carry the palette, the tooltip, the legend, the keyboard
  model, the table twin and the state surface. Use them before adding a charting library.
  Event volume over time buckets (a log histogram) is `Chart.Bar type="histogram"` (add `stacked`
  for one segment per level): solid columns that touch and end at the busiest bucket. The default
  `Chart.Bar` keeps rounded, gapped bars for separate categories compared one against another.
- **Other components** (`Skeleton`, `EmptyState`, `Alert`, `Card`, `StatusIndicator`): ask the
  **Azion UI MCP**, `suggest_component` in plain words ("empty state", "stat card"), or read the
  `imports` keys in **`node_modules/@aziontech/ui/catalog.json`**. A subpath that is not a key
  there does not exist.
- **Tokens**: the `--chart-*` role in the `tokens` tree of the same **`catalog.json`**, or the human
  catalog in **`node_modules/@aziontech/ui/docs/STYLEGUIDE.md`**. Derive every chart color from
  it: never a raw hex.

## Pick the chart for the question

| The question                                                     | Use                                                       | Not                                                                  |
| ---------------------------------------------------------------- | --------------------------------------------------------- | -------------------------------------------------------------------- |
| How a value changes over time                                    | `Chart` with `Chart.Line` or `Chart.Area`                 | a `DonutChart` of time buckets                                       |
| Separate categories compared                                     | `Chart` with `Chart.Bar`                                  | a line between unrelated categories                                  |
| Event volume per time bucket (a log histogram)                   | `Chart.Bar type="histogram"`                              | gapped bars                                                          |
| Parts of a whole, up to about five                               | `DonutChart`                                              | a donut with ten slices (use `BarList`)                              |
| A ranked top list (top paths, top countries)                     | `BarList`                                                 | a `Table` with hand-drawn bars                                       |
| A value inside a fixed range (CPU, quota, cache hit rate)        | `GaugeChart`                                              | a `DonutChart` with one slice                                        |
| How much of a limit is used, in a row or a card (storage, quota) | `Meter`                                                   | a `GaugeChart` in a table cell, or a `Progress` (that tracks a task) |
| A metric by country                                              | `MapChart`                                                | `NetworkMap` (that is the Azion network map)                         |
| The recent shape of a metric beside its number, in a row         | `SparkChart`                                              | a full `Chart` squeezed into a cell                                  |
| Uptime or status day by day                                      | `Tracker`                                                 | a row of hand-coloured boxes                                         |
| How much happened each day of a year (contributions)             | `ContributionGraph`                                       | a `Tracker` or a grid of hand-coloured boxes                         |
| One headline number, with its change                             | `StatTile` (several in one card: `StatTileGroup`)         | a `Card` with a large number typed in                                |
| A chart with its title, period and actions on a dashboard        | `ChartCard` (in a `DashboardGrid` when widgets rearrange) | a `Card` composed by hand around a chart                             |

## Map the palette kind onto the `--chart-*` role

The generic `dataviz` skill decides the palette **kind**; the role already realizes each one,
validated for color-vision separation and 3:1 contrast in both themes:

- **Categorical** (distinct series, no order): `--chart-series-1` … `--chart-series-8`, in a fixed
  order that is the same in both themes. A ninth series folds into `--chart-series-other`; never
  generate or reuse a hue.
- **Severity never takes a series slot.** A severity scale (critical, high, medium, low) is coloured
  with `--severity-*` (or `--chart-status-*` for a state), never with `--chart-series-*`, and a series
  never borrows a severity colour. `--severity-high` and `--chart-series-4` are both orange: the
  design owner accepted that look (2026-11-16), so a "High" bar next to series 4 stays as it is:
  the legend and the label tell them apart. Do not move either token or re-order the series to
  avoid it.
- **Sequential** (magnitude, e.g. a heatmap): `--chart-sequential-1` (lowest) … `--chart-sequential-7`.
- **Diverging** (+/- around a midpoint): `--chart-diverging-negative` (orange), `--chart-diverging-neutral`,
  `--chart-diverging-positive` (blue). A scale with more than one step per side adds the intermediate
  steps, ordered from the negative end to the positive end: `-negative`, `-negative-2`, `-negative-3`,
  `-neutral`, `-positive-3`, `-positive-2`, `-positive` (seven steps; use three or seven, never a
  hand-mixed shade).
- **Status** (`--chart-status-success` / `-warning` / `-danger` / `-info`): only for a series whose
  color MEANS a state: blocked requests, an error rate. Never borrow one as a categorical accent, or a
  green series reads as "healthy" when it just means "series 3".
- **Chrome**: `--chart-grid`, `--chart-axis`, `--chart-label`, `--chart-crosshair`, and the inverse
  tooltip `--chart-tooltip-bg` / `--chart-tooltip-text` / `--chart-tooltip-muted`.
- **Gridlines are fainter than borders.** Draw the lines behind the marks with `--chart-grid`,
  never `--border-default` or `--border-muted`: it keeps half the card border's contrast, so the
  grid recedes behind the data. The zero baseline and axis ticks use `--chart-axis` (full border
  strength). A custom SVG or canvas chart reads the same two tokens; do not lower a border with
  `opacity` or `color-mix()` to fake a gridline.

```ts chart-colors.ts
// The Azion UI components assign these for you. A custom SVG mark passes the var() straight to
// fill / stroke — it re-themes for free.
const SERIES = [1, 2, 3, 4, 5, 6, 7, 8].map((slot) => `var(--chart-series-${slot})`)

// Canvas libraries can't read CSS vars — resolve computed values, and RE-READ on data-theme
// change so the canvas repaints in the new theme (see /azion-ui-theming-dark-mode).
const read = (v: string) => getComputedStyle(document.documentElement).getPropertyValue(v).trim()
const seriesColors = () => SERIES.map((s) => read(s.slice(4, -1)))
```

## Other palettes — the console API sets the variables, Azion UI ships one

Azion UI ships a single chart palette (the `--chart-*` token values) and no alternates. A product that
lets a customer pick a palette (the Azion console API) re-colours a dashboard by setting the palette
variables on the dashboard's root element; every chart inside reads them by inheritance. Never add a
palette to `@aziontech/theme` or hand-pick colours per chart.

- **Settable**: `--chart-series-1` … `--chart-series-8`, `--chart-sequential-1` … `--chart-sequential-7`,
  `--chart-diverging-negative` / `-negative-2` / `-negative-3` / `-neutral` / `-positive-3` / `-positive-2` /
  `-positive`. **Fixed**: `--chart-series-other`,
  `--chart-status-*`, `--severity-*`, grid, axis, label, crosshair and tooltip.
- A palette sets a **light and a dark** value for every variable it sets, and every series value
  passes the default's checks: 3:1 and APCA Lc 30 on `--bg-surface`, `--bg-canvas` and
  `--chart-tooltip-bg`, eight distinct colours, the same hue family in both themes.
- At most eight series: a ninth folds into `--chart-series-other`; a palette never adds a slot.
- On an Azion UI tag (a chart, a dashboard grid, a page component), set them as a static `style`, an object-literal `:style` or `[--chart-series-1:…]`
  classes; `azion-ui/no-style-override` allows exactly these variables and nothing else
  (`CHART_PALETTE_VARIABLES`). The contract is `azion-ui-tokens.md` § "Chart palettes".

```vue cache-chart.vue
<script setup lang="ts">
  import DonutChart from '@aziontech/ui/donut-chart'

  const palette = ['var(--color-violet-600)', 'var(--color-green-700)']
  const series = [
    { id: 'cached', name: 'Cached', values: [48210] },
    { id: 'origin', name: 'Origin', values: [9370] }
  ]
</script>

<template>
  <DonutChart
    :style="{ '--chart-series-1': palette[0], '--chart-series-2': palette[1] }"
    :series="series"
    total-label="Requests"
    aria-label="Requests by source"
  />
</template>
```

## States — a chart is a data-backed view

A chart fetches, so it owns the full state surface, rendered **in the chart's own box** (never a
blank rectangle): **loading**: `Skeleton` sized to the chart area, reserving the layout so it doesn't
reflow; **empty**: `EmptyState` ("No requests in this window", + a range/filter action); **error**:
a `Alert severity="danger"` with what failed and a retry. The trigger comes from the consuming app's
data layer; Azion UI ships the rendering of each state. Full matrix in [Loading, empty and error states](../azion-ui-states/SKILL.md).

## Numbers — tabular figures, deltas read good or bad

**`tabular-nums`** on every figure that stacks in a column or updates in place, so digits don't jitter.
A delta's color encodes GOOD/BAD for the metric, not merely up/down: a rising threat count is bad
even though the arrow points up. `StatTile` does this for you: pass `inverse` on every metric where
a rise is bad.

```vue metrics-page.vue
<script setup lang="ts">
  import StatTile from '@aziontech/ui/stat-tile'
</script>

<template>
  <div class="grid grid-cols-3 gap-(--spacing-md)">
    <StatTile
      label="Requests"
      :value="3400000"
      :delta="12.4"
      delta-label="vs previous 24 hours"
    />
    <StatTile
      label="Cache hit ratio"
      :value="96.2"
      :delta="0.8"
      delta-label="vs previous 24 hours"
    />
    <StatTile
      label="Error rate"
      :value="0.42"
      :delta="0.3"
      delta-label="vs previous 24 hours"
      inverse
    />
  </div>
</template>
```

### KPI strips — one card, `StatTileGroup`

An overview's usage row, and a dashboard's KPI row over its charts (`dashboard/dashboard-analytics`),
reads as **one card split into cells**, not as separate tiles. Put the tiles in a `StatTileGroup`: it
draws the card and the dividers, stacks the cells in a narrow box and puts them in one row in a wide
one, keeps every cell of a row the same height when one tile has no change figure or no sparkline, and
each tile aligns its delta to the end of its cell. Never hand-build the
card, the grid or the `nth-child` dividers.

```vue overview-page.vue
<script setup lang="ts">
  import StatTile from '@aziontech/ui/stat-tile'
  import StatTileGroup from '@aziontech/ui/stat-tile-group'
</script>

<template>
  <StatTileGroup aria-label="Usage">
    <StatTile
      label="Data transferred"
      :value="842"
      unit="GB"
      :delta="12.4"
    />
    <StatTile
      label="Requests / second"
      :value="1240"
      unit="/s"
      :delta="3.8"
    />
    <StatTile
      label="Data offload"
      :value="70"
      unit="%"
      :delta="-1.5"
    />
  </StatTileGroup>
</template>
```

- A `trend` takes `(number | null)[]`: `null` is an interval with no data and draws as a gap. A tile
  whose `value` is `null` shows a dash over a "No data" band, never a made-up curve.
- Pass the delta as the raw percentage (`12.4`): the tile prints at most two decimals and drops
  trailing zeros (`+12.4%`). Put the unit in `unit` (`GB`, `/s`, `%`): it renders smaller, muted and
  sans beside the figure, never in the figure's face.
- `variant` picks the figure face: `mono` (default, the big-number figure of a usage strip) or `sans`
  (the large heading figure of a summary row of plain figures above its charts). One kind per row.

## Theme

Because every color is a token, the chart works in light **and** dark with no per-theme branch. SVG
`var()` marks re-theme automatically; canvas marks only re-theme if you re-read the tokens on a
`data-theme` change (see `/azion-ui-theming-dark-mode`). Verify both.

## Enforcement (honest)

Only the hex ban is machine-checked: the **token lint** blocks any hex / rgb-hsl / Tailwind-palette
literal in a chart's colors, so an off-token series fails the build. The canvas theme re-read, the
state surface, and `tabular-nums` are **review**, not a hook, and form choice, palette kind, contrast,
and anatomy live in the generic `dataviz` skill and are review there. The `/azion-ui-verify` skill
screenshots the chart in light and dark as the paired visual check; use it to confirm the theme claim
above rather than eyeballing one mode.

## Hard rules

- **A filter sits above every chart, metric and list it changes** and changes nothing above it: a
  dashboard's time range or year opens the page band; a series toggle in a chart card header narrows
  that card and what follows it (rule `azion-ui-page-layout`).
- Use `Chart` / `DonutChart` / `StatTile` / `StatTileGroup` / `ChartCard` before a charting library.
- A KPI row that reads as one band is a `StatTileGroup`, never tiles in a hand-built card with dividers.
- Every chart color is a `--chart-*` token: **never** a hex, rgb/hsl, Tailwind-palette literal, or a
  hand-picked `--color-*` step.
- Another palette only re-sets the palette variables on a dashboard root, in both themes; status,
  severity, Other and chrome colours stay fixed, and Azion UI ships no alternate palette.
- SVG marks take the `var()` string directly; canvas marks resolve computed values and **re-read on a
  `data-theme` change** so the canvas repaints in the new theme.
- `--chart-status-*` means status only: never a categorical accent; series slots follow
  declaration order and never cycle.
- Severity never takes a series slot, and a series never takes a severity colour.
- Every chart renders loading, empty, and error inside its own box (`Skeleton` / `EmptyState` /
  `Alert`): no blank async rectangle.
- `tabular-nums` on every figure that stacks in a column or updates in place.
- Pick the form and the palette kind with the generic `dataviz` skill **before** mapping onto tokens.

## Review output

For `/azion-ui-data-viz <file>`, list gaps grouped by chart. Each:

```
✗ TrafficChart.vue:42  stroke="#3b82f6" on the requests series
  token: hex literal — fails the token lint and won't re-theme in dark mode.
  fix: render it with Chart, or map the series to var(--chart-series-1); resolve computed
       values for a canvas and re-read on the data-theme change.

✗ TrafficChart.vue:88  v-if="data.length" with no empty/error branch
  state: Empty + Error missing — a failed or empty range renders a blank canvas.
  fix: Skeleton sized to the chart box while loading; EmptyState + Alert severity="danger" (retry).
```

End with: `charts token-mapped + complete` or `N gaps — fix before ship`.

## How to check it works

- Every color is a `--chart-*` token; the palette kind (chosen with the generic `dataviz` skill)
  is realized via the role; status tokens used for status only.
- SVG marks pass `var()` directly; canvas marks re-read computed tokens on a `data-theme` change.
- Loading (`Skeleton`), empty (`EmptyState`), and error (`Alert`) render in the chart's box.
- `tabular-nums` on every stacked/updating figure.
- Verified in light and dark (`/azion-ui-verify` screenshots both).
- Form and palette chosen with the generic `dataviz` skill before token mapping.
