---
title: "Donut Chart"
description: "A part-to-whole chart drawn as a ring (donut) or a disc (pie): one slice per series, the total in the center, a legend beside it."
import: "@aziontech/ui/donut-chart"
structure: monolithic
stability: ga
url: https://design.azion.run/components/donut-chart
md_url: https://design.azion.run/components/donut-chart.md
json_url: https://design.azion.run/components/donut-chart.json
---

# Donut Chart

> A part-to-whole chart drawn as a ring (donut) or a disc (pie): one slice per series, the total in the center, a legend beside it. The legend is at least 14 rem and at most `--container-3xs` (256 px) wide, so each value stays next to its name on a wide card, and when the ring and a 14 rem legend do not fit side by side (a phone, every size) the legend wraps under the ring instead of truncating its names. It shares the cartesian chart's data model, palette, legend behavior and loading / empty / error surface, so a dashboard reads as one system. Each slice is the sum of its series values, so a time series passes straight in as its share of the range.

- Import: `import DonutChart from '@aziontech/ui/donut-chart'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, Generative UI, docs pages (MDX), site pages (page JSON)
- API as JSON: [donut-chart.json](donut-chart.json)

## Usage

```vue
<script setup>
  import DonutChart from '@aziontech/ui/donut-chart'

  const series = [
    { id: 'us', name: 'United States', values: [48200] },
    { id: 'gb', name: 'United Kingdom', values: [31600] },
    { id: 'de', name: 'Germany', values: [18900] }
  ]
</script>

<template>
  <DonutChart
    :series="series"
    total-label="Blocked threats"
    aria-label="Top WAF threat requests by country"
  />
</template>
```

**Docs tag and page JSON** (rule `azion-ui-content-channels`). The same data renders from a docs page as a tag (`DocMarkdown`, braced attribute values are JSON) and from the site's page JSON as the `DonutChart` scene a band draws by name (a `console-showcase-section` with `variant: "diagram"` in its `scene` slot):

```mdx
<DonutChart aria-label="Threats by country" series={[{ "id": "us", "name": "United States", "values": [48210] }]} />
```

```json
{ "component": "DonutChart", "props": { "series": [{ "id": "us", "name": "United States", "values": [48210] }] } }
```

The function props (`formatValue`) and the events stay Vue.

## When to use

- Share of a small whole at a glance: top countries by blocked threats, traffic by protocol, cache hit versus miss.
- A dashboard card where the total is the headline and the split is the context.

## When not to use

- Comparing close values or more than six slices: use `chart` with horizontal bars; angles are hard to compare.
- Two slices: use `stat-tile` with the ratio; a two-slice pie says less than the number.
- Change over time: use `chart`.

## Do

- Keep it to six slices or fewer; the seventh and beyond fold into Other automatically.
- Order series by size so the largest slice starts at the top.
- Use the center for the total and let hover or focus swap it to the active slice.
- Pair it with the bar form of the same data when exact ranks matter (the console's country pie plus ordered bar).

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `kind` is now `type`.

## Related

- [chart](chart.md): the cartesian sibling; same series model, so a dataset moves between them without reshaping.
- [chart-card](chart-card.md): the box a dashboard donut sits in.
- [stat-tile](stat-tile.md): the total alone, with a delta.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `series` | `ChartSeries[]` | `[]` | One slice per series; a slice is the sum of its values. The first six take the categorical slots, the rest fold into Other. |
| `type` | `'donut' \| 'pie'` | `'donut'` | Ring or solid disc. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Diameter of the ring: 128, 176 or 240 pixels. |
| `cap` | `number` | `6` | Slices kept before the rest fold into Other. |
| `otherLabel` | `string` | `''` | Name of the folded slice. Empty uses the locale catalog (`Other`). |
| `totalLabel` | `string` | `''` | Caption under the total in the center. Empty uses the locale catalog (`Total`). |
| `formatValue` | `(value: number) => string` | `formatCompact` | Formats the center value and legend values. |
| `loading` | `boolean` | `false` | Renders a circular Skeleton and suppresses interaction. |
| `refetching` | `boolean` | `false` | Holds the previous render while new data loads; only the ring dims, the center and legend text keep full contrast. |
| `error` | `string` | `''` | Error message; when set, the failed placeholder (danger label, message, Try again) replaces the ring. |
| `emptyTitle` | `string` | `''` | Title of the empty state shown when every slice is zero. Empty uses the locale catalog (`No data available`). |
| `emptyDescription` | `string` | `''` | Supporting line under the empty title: why the range is empty, or what to do next. |
| `tableView` | `boolean` | `false` | Shows the data table in place of the ring. The table is always present for assistive tech. |
| `ariaLabel` | `string` | `''` | Accessible name of the chart. |

Two-way values (`v-model:activeIndex`, `v-model:hiddenSeries`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `slice-click` | `(event: MouseEvent \| KeyboardEvent, series: ChartSeries)` | Click on a slice, or Enter / Space on the focused chart; `series` is the consumer's own series object. |
| `legend-toggle` | `(event: MouseEvent, series: ChartSeries)` | A legend entry toggled. |
| `retry` | `(event: MouseEvent)` | The Try again button of the failed placeholder was pressed. The button shows only while `error` is set and the consumer listens to this event; refetch here. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `center` | `{ total: number; active: ChartSeries | null }` \| Replaces the center readout. |
| `empty` | — | Replaces the label card of the empty placeholder. |
| `empty-actions` | — | Actions on the label card of the empty placeholder, such as a Clear filters button or a setup link. Ignored when `empty` replaces it. |
| `error` | — | Replaces the label card of the failed placeholder. |

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:activeIndex` | `number \| null` | `null` | `update:activeIndex` | The slice under the pointer or keyboard focus. An index with no slice reads as none. |
| `v-model:hiddenSeries` | `string[]` | `[]` | `update:hiddenSeries` | Ids of slices the legend has hidden. |

## States

- Load states of the chart family: every state keeps the chart's box, so nothing moves when data lands or fails. `loading` draws a Skeleton of the plot. Empty (`data-empty`) draws a gray placeholder in the shape of the ring (`--chart-series-other` at 40% opacity, decorative and hidden from assistive tech) under a label card: `emptyTitle`, the optional `emptyDescription` and the `empty-actions`. A filter that matches nothing is the same state with its own copy (a no-match `emptyTitle` and a Clear filters action). A failed load (`error`, `data-error`) is never shown as empty: the same placeholder carries a danger label, Could not load, with the `error` message under it in a `role="alert"` region, and a secondary Try again button when the consumer listens to `retry`. The `empty` and `error` slots replace the label card; the placeholder stays. Not enough data: one slice is a full ring and still reads as data, so there is no separate not-enough-data state. No match: a filter or search that matches nothing is the empty state with its own copy (a no-match `emptyTitle` such as No requests match these filters, and a Clear filters action in `empty-actions`).
- Visual states: `default`, `loading` (circular Skeleton), `error` (failed placeholder), `empty` (gray ring placeholder under the title, the optional description and actions, holding the ring's footprint), `refetching` (the ring SVG at 60% opacity; the center and the legend stay at full contrast, because text at 60% opacity misses WCAG 2.1 AA), `table-view`, `active` (a slice hovered or focused)
- `data-type`: `donut` | `pie`; `data-size`: `small` | `medium` | `large`
- `data-loading`, `data-error`, `data-empty`, `data-refetching`, `data-table-view` mirror the state
- `data-entered` on each slice flips after two animation frames to run the sweep
- `data-active` on the active slice, `data-dimmed` on the others
- Reflow: the visually hidden table twin sits inside an `sr-only` box so its intrinsic width never adds horizontal overflow at 320 px.

- Its root carries `data-plain-ground`: it is content that must sit on a plain ground, so a `Texture` beside it hides itself, and the texture-backdrop check blocks placing it on a textured band (a texture is a backdrop for text only).

## Accessibility

- Root is a `<figure>`; the ring is one tab stop, `role="group"` with `aria-roledescription="chart"`, named by `ariaLabel`, else by the enclosing ChartCard title (`aria-labelledby`); inside a ChartCard with a description it is also described by that description, before its own summary.
- Keyboard map: Left / Right (or Up / Down) move between slices, with Left and Right swapped under `dir="rtl"` (`logicalArrowKey`, as `chart`, `tracker` and `map-chart`), Home / End jump, Enter / Space fire `slice-click`, Escape clears the active slice. Escape is taken only while there is something to clear, so an idle chart leaves the key to the Dialog or Drawer around it. A reading set from the keyboard clears when focus leaves; one set by the pointer or by a synced chart stays.
- Legend entries draw 24 px but take pointer input over 40 px (a transparent `before:` hit area); on a coarse pointer they grow to 44 px tall, since stacked rows would overlap a hit area (TT01).
- Touch: a tap on a slice fires `slice-click` and keeps the slice active after the finger lifts, until a tap outside the ring; a mouse or a hovering pen clears it on leave.
- The active slice name, value and share are announced through the page's one polite live region (`useAnnouncer`), only while this chart's own pointer or keyboard set the slice.
- A data table twin is always rendered, visually hidden unless `tableView`.
- The ring SVG is `aria-hidden`; the legend names every slice with its value and share, so identity never rests on color.
- Legend entries are buttons with `aria-pressed`, at least 24px tall; visible focus ring (`focus-ring`).

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Types

#### Default

Start here for the share of a small whole: blocked threats by country as a ring (`type="donut"`, the default) with the total in the center. Hover a slice, or focus the ring and use the arrow keys, to swap the center to that country.

File: `examples/donut-chart/default.vue`

#### Pie

Use `type="pie"` when the share matters and the total does not: a solid disc with no center readout.

File: `examples/donut-chart/pie.vue`

### Sizes

#### Sizes

Compare the three ring diameters side by side: `small` 128, `medium` 176 (the default) and `large` 240 pixels.

File: `examples/donut-chart/sizes.vue`

### States

#### Loading

Use while the first response loads: a circular Skeleton the size of the ring.

File: `examples/donut-chart/loading.vue`

#### Empty

Use when every slice is zero: a gray ring placeholder holds the ring footprint under a neutral label. Say why the range is empty.

File: `examples/donut-chart/empty.vue`

#### No match

Use when filters match nothing. It is the empty state with its own copy: a no-match title and a Clear filters action in `empty-actions`.

File: `examples/donut-chart/no-match.vue`

#### Error

Use when the request failed. The gray ring carries a danger Could not load label with the cause, and Try again shows because the page listens to `retry`; a failed load is never drawn as an empty ring.

File: `examples/donut-chart/error.vue`

#### Refetching

Use `refetching` while a new range loads over a ring already on screen: the previous ring holds and only its slices dim, so the total and the legend keep their full contrast, and the figure is marked busy for assistive tech.

File: `examples/donut-chart/refetching.vue`

### Compositions

#### Markdown

Use to put the same data in a docs page: `DocMarkdown` turns a `<DonutChart series={[…]} />` tag into a real `DonutChart`. The attribute values are JSON, so a docs author copies them from the props or a page entry and never imports the component.

File: `examples/donut-chart/markdown.vue`

#### Page JSON

Use to put the same data in the marketing site's page JSON: `DonutChart` is a scene, so a band places it by name in its `scene` slot (here `console-showcase-section` with `variant: "diagram"`) and `SitePage` renders the entry with no code.

File: `examples/donut-chart/page-entry.vue`
