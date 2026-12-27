---
title: "Stat Tile"
description: "Use StatTile to show one headline metric (figure, delta, sparkline) in product UI; the strip of related metrics is a StatTileGroup, one value against a range with thresholds is a GaugeChart, and a money amount on its…"
import: "@aziontech/ui/stat-tile"
structure: monolithic
stability: ga
url: https://design.azion.run/components/stat-tile
md_url: https://design.azion.run/components/stat-tile.md
json_url: https://design.azion.run/components/stat-tile.json
---

# Stat Tile

> Use StatTile to show one headline metric (figure, delta, sparkline) in product UI; the strip of related metrics is a StatTileGroup, one value against a range with thresholds is a GaugeChart, and a money amount on its own is a CurrencyAmount. A KPI tile: a label, one big figure that counts up into place with an optional muted unit, an optional delta `Tag` against a named period, and an optional sparkline that bleeds to the tile's edges along its bottom.

- Import: `import StatTile from '@aziontech/ui/stat-tile'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [stat-tile.json](stat-tile.json)

The delta reads good or bad for the metric, not merely up or down: `inverse` flips the polarity for metrics where a rise is bad (threats, errors, latency). A row of tiles sits above a dashboard's charts; without a `trend` the tile is the figure alone, the shape a usage strip uses. Inside a `StatTileGroup` the tiles become the cells of one card, split by dividers, with the delta aligned to the cell's end. `variant` picks the figure face: `mono` (the big-number mono figure of a usage strip) or `sans` (the large heading figure of a traffic summary).

## Usage

```vue
<script setup>
  import StatTile from '@aziontech/ui/stat-tile'
</script>

<template>
  <StatTile
    label="Blocked threats"
    :value="48210"
    :delta="12.4"
    delta-label="vs previous 24 hours"
    inverse
    :trend="[310, 290, 340, 380, 360, 420, 410, 470, 450, 520, 500, 560]"
  />
</template>
```

**Three ways in**. The same data renders from a docs page as a tag (`DocMarkdown`, braced attribute values are JSON) and from the site's page JSON as the `StatTile` scene a band draws by name (a `console-showcase-section` with `variant: "diagram"` in its `scene` slot):

```mdx
<StatTile label="Blocked threats" value={48210} delta={12.4} />
```

```json
{ "component": "StatTile", "props": { "label": "Blocked threats", "value": 48210, "delta": 12.4 } }
```

The function props (`formatValue`) and the events stay Vue. `DocMarkdown` and the scene registry load the component as an async chunk, so neither grows unless a page uses it.

## When to use

- The headline numbers of a dashboard: total requests, blocked threats, cache hit ratio, error rate.
- A single value whose change matters more than its history; the sparkline adds the shape of that history.

## When not to use

- The history itself is the point: use `chart`.
- A share of a whole: use `donut-chart`.
- Marketing figures on a site band: use `stats`.

## Do

- Name the comparison period in `deltaLabel` ("vs previous 24 hours"); a bare percentage is ambiguous.
- Set `inverse` on every metric where a rise is bad, so a growing threat count reads as a regression.
- Keep the label in sentence case with no trailing colon.
- Put the unit in `unit` ("GB", "ms", "%"), not inside `formatValue`, so it reads muted beside the figure.
- Leave `trend` out for a strip of figures with no history; the tile then has no chart band. In a row where some tiles have a trend, the others draw the gray placeholder band by themselves; do not fake a trend for them.
- Give the sparkline the same buckets as the chart below it, about twelve points.
- For a KPI strip that reads as one band (an overview's usage row), put the tiles in a `StatTileGroup`; do not hand-build the card, the grid or the dividers. Separate tiles are for figures that stand alone.
- Use `variant="mono"` (default) for usage figures with a delta, `variant="sans"` for a summary row of plain figures (requests, data transferred, error rate) above its charts. Keep one variant per row.
- Pass the delta as the raw percentage (`12.4`); the tile prints at most two decimals and drops trailing zeros (`+12.4%`, `+3%`).
- When the metric is itself a rate (cache hit ratio, error rate), pass the difference of the two rates with `deltaUnit="points"`: the tile prints `+2 pp` and reads "+2 percentage points", so a move from 80% to 82% is not misread as a 2% relative rise.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `kind` is now `variant`.

## Related

- [chart](chart.md): the full history behind a tile.
- [chart-card](chart-card.md): the box for a chart; a tile is its own small surface and does not sit in one.
- [stats](stats.md): the marketing figure band, with no delta and no live data.
- [spark-chart](spark-chart.md): the sparkline the tile draws its `trend` with; use it alone for a trend beside a number in a list or table.
- [tag](tag.md): the delta renders as a `Tag`; the empty band's "No data" is a `Tag` too.
- [stat-tile-group](stat-tile-group.md): one card split into cells, one per tile: the KPI strip of an overview.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Metric name, in sentence case. Fallback for the default slot. |
| `value` | `number \| null` | `null` | The current value. It counts up from the previous value on change; null renders a dash. |
| `formatValue` | `(value: number) => string` | `formatCompact` | Formats the figure. |
| `variant` | `'mono' \| 'sans'` | `'mono'` | Figure face: `mono` is the big-number mono figure, `sans` the large heading figure. |
| `unit` | `string` | `''` | Unit read after the figure, smaller and in a muted sans tone. Empty hides it. |
| `delta` | `number \| null` | `null` | Signed change against the named period, in percent, printed with at most two decimals and no trailing zeros. Null hides the delta. |
| `deltaUnit` | `'percent' \| 'points'` | `'percent'` | What the delta counts: a relative change in percent, or an absolute change of a rate in percentage points (pp), as a cache hit ratio moving from 80% to 82% is +2 pp. |
| `deltaLabel` | `string` | `''` | The comparison period, read after the delta. |
| `inverse` | `boolean` | `false` | A rise is bad for this metric; flips the delta between success and danger. |
| `trend` | `(number \| null)[]` | `[]` | Sparkline values, oldest first. Under two points draws a gray placeholder curve; empty leaves the figure alone unless a sibling in its group draws a band. |
| `loading` | `boolean` | `false` | Renders Skeleton lines in place of the figure, delta and sparkline. |
| `error` | `string` | `''` | Why the value failed to load. When set, the tile shows a dash and a neutral band that says it could not load, never No data. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Replaces the label text. |
| `aside` | — | Trailing content beside the label, such as an info icon or a menu. |

## States

- Load states (ST-BAND, roadmap 1.11): the tile keeps its box in every state. `loading` draws Skeleton lines and keeps a band given a `trend`; empty (`value` null) draws a dash, over the placeholder band marked No data when the tile or its group draws bands; not enough data (a trend under two points) draws the placeholder band marked Not enough data; a failed load (`error`) draws a dash over the band marked Could not load (or beside the figure when neither the tile nor its group draws a band), never No data, neutral because the page's one danger `Alert` explains it and offers Try again. No match: a tile has no filter; a page filter that matches nothing is a null `value`, the empty state.
- Visual states: `default`, `loading` (Skeleton), `error`, `empty value`, `not enough data`. A tile never shows a band without a graph: the band under the figure (48px, `data-band`) draws the sparkline when `trend` has two or more points, and otherwise a gray placeholder curve (`spark-chart` `color="other"` at 40% opacity, a fixed gentle wave drawn from zero so it sits low, decorative and hidden from assistive tech) with a centred `Tag` that says why: `not-enough-data` ("Not enough data", neutral) when the value is there but the trend has under two points; `no-data` ("No data", neutral) when `value` is null and the tile has a `trend` (or a sibling in its group shows a band), under the dash; `error` ("Could not load", neutral, because the danger `Alert` that explains the failure and offers Try again belongs to the page) when `error` is set, over a dash, with the delta and the sparkline hidden, `data-error` set and the figure's accessible text reading "Could not load." followed by the `error` message; `loading` (the curve with no label) while `loading`, and `loading` wins over `error`.
- When the band shows: for every kind when `trend` is not empty, `no-data` included: a chartless tile whose `value` is null reads as a dash and keeps its height, never a band that grows it (a tile with no `trend` that fails, alone or in a group with no bands, keeps its height: a dash and the Could not load `Tag` in its delta slot) (a tile that is loading keeps its band when it is given a `trend`, so nothing moves when the data lands; pass a row of nulls while loading). An empty `trend` leaves the figure alone, the shape of a usage strip. Inside a `StatTileGroup` a tile with no band still renders its placeholder band hidden, and shows it (`data-band-row`) as soon as any cell in the group shows a band (counted by the group, no `:has`), so a mixed row keeps every label and figure on one line. The figure block is top-aligned in every tile.
- Why a placeholder curve (reverses FR07): a cell without a graph in a row of graphs reads as broken, and a band that comes and goes moves the row. The curve is the reference systems' chart-shaped placeholder (Carbon Charts skeletons, Infragistics skeleton charts, Dynatrace chart states, Preline chart-shaped empty states); it is gray, faint and always labelled, so it does not read as data.
- The delta `Tag` severity follows the trend: `success` when good, `danger` when bad, `neutral` when flat
- `data-loading` mirrors `loading`; `data-variant` mirrors `variant` (`mono` | `sans`)
- `data-grouped` is set when the tile sits in a `StatTileGroup` (injected, no prop): the tile drops its own border, radius and surface, draws its end and bottom edges as the cell dividers, and aligns the delta to the end of the figure row
- `data-carded` is a fallback, not a placement to build: a tile never sits in a `ChartCard` (it is its own small surface). If one is placed there anyway, outside a group, the tile sets `data-carded` (injected, no prop) and drops its border, radius and surface, so the frame never doubles
- `data-trend` on the delta: `good` | `bad` | `flat`, `flat` when the change rounds to zero
- Server render and hydration: the first render shows the final figure on the server and in the browser, so the two match and the HTML carries the value. The count-up from 0 starts on mount (skipped under `prefers-reduced-motion`); later changes count up from the previous value. The figure box keeps the final figure's width (an invisible copy of it sizes the box), so the count-up never rewraps the row or moves the sparkline.

- Its root carries `data-plain-ground`: it is content that must sit on a plain ground, so a `Texture` beside it hides itself, and the texture-backdrop check blocks placing it on a textured band (a texture is a backdrop for text only).

## Accessibility

- The tile is a `role="group"` named by its label (`aria-labelledby`), not a region landmark, so a strip of KPI tiles adds no landmarks.
- The animated figure and its unit are `aria-hidden`; a visually hidden copy holds the final formatted value with its unit, so assistive tech never reads a ticking number.
- The delta pairs an arrow icon and a signed value with its period, and a visually hidden word (better / worse), so its meaning never rests on color. A points delta hides the `pp` abbreviation from assistive tech and reads the unit in full (`statTile.pointsSpoken`, "percentage points"; the visible abbreviation is `statTile.points`).
- The sparkline and the placeholder curve are decorative `spark-chart`s (`aria-hidden`); the figure, the delta and the band's `Tag` (Not enough data, No data, Could not load) carry the information.
- Proportional figures on the big number; `tabular-nums` on the delta.
- Right-to-left: the figure with its unit and the signed delta are left-to-right isolates (`dir="ltr"`), so `110 GB` and `+10.5%` keep their order inside a right-to-left page.
- Text contrast at least 4.5:1 in both themes.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

A metric with its change and its recent history, in `variant="mono"` (the default), the big-number mono figure of a usage strip. Blocked threats rose 12.4 percent; a rise in threats is bad, so the tile sets `inverse` and the delta reads as a regression.

File: `examples/stat-tile/default.vue`

#### Sans

`variant="sans"` draws the large heading figure of a traffic summary. In both variants the unit is smaller, muted and sans.

File: `examples/stat-tile/sans.vue`

### Severities

#### Good delta

A good rise: with no `inverse`, a rise reads as success. Name the comparison period with `delta-label`.

File: `examples/stat-tile/good-delta.vue`

#### Flat delta

A flat change: a delta that rounds to zero reads as neutral.

File: `examples/stat-tile/flat-delta.vue`

### States

#### Loading

While the value loads: a Skeleton line holds the place of the figure and the delta; a tile with a trend keeps a gray placeholder curve in its band so nothing moves when the data lands.

File: `examples/stat-tile/loading.vue`

#### Empty

No value for the range: a dash, announced as No value. A tile with no `trend` stays at the height of a chartless tile; a tile given a row of nulls keeps its band, a gray placeholder curve marked No data, so it stays as tall as its charted neighbours. Leave out the delta rather than showing a zero.

File: `examples/stat-tile/empty.vue`

#### Error

The value failed to load: a dash, announced as Could not load with the reason. A tile with no `trend` keeps the height of a chartless tile; a tile with a trend keeps its band as a neutral gray curve marked Could not load, never No data, so a failed request never reads as an empty range.

File: `examples/stat-tile/error.vue`

#### Not enough data

The trend has fewer than two points: the band draws a gray placeholder curve marked Not enough data instead of a single dot, and the figure stays where a sparkline tile has it.

File: `examples/stat-tile/not-enough-data.vue`

### Content

#### Without delta

A figure with no change to report, such as a count of data centers: leave `delta` out and the tile shows the figure alone.

File: `examples/stat-tile/without-delta.vue`

### Behavior

#### Count up

When the value changes on the page: press Refresh to count the figure up from its previous value. Reduced motion renders the final value at once. Timer driven, so it is excluded from visual regression; Default is its static sibling.

File: `examples/stat-tile/count-up.vue`

### Compositions

#### Markdown

For a docs page: the same data written as a `<StatTile value={48210} />` tag, which `DocMarkdown` turns into a real `StatTile`. The attribute values are JSON, so a docs author copies them from the props or a page entry and never imports the component.

File: `examples/stat-tile/markdown.vue`

#### Page JSON

For the marketing site: the same data in the page JSON. `StatTile` is a scene, so a band places it by name in its `scene` slot (here `console-showcase-section` with `variant: "diagram"`) and `SitePage` renders the entry with no code.

File: `examples/stat-tile/page-entry.vue`
