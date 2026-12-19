---
title: "Spark Chart"
description: "A word-sized chart: one series drawn as an area, a line or bars, with no axes, grid, legend or tooltip, filling the width of its container at a fixed height."
import: "@aziontech/ui/spark-chart"
structure: monolithic
stability: ga
url: https://design.azion.run/components/spark-chart
md_url: https://design.azion.run/components/spark-chart.md
json_url: https://design.azion.run/components/spark-chart.json
---

# Spark Chart

> A word-sized chart: one series drawn as an area, a line or bars, with no axes, grid, legend or tooltip, filling the width of its container at a fixed height. It shows the shape of a recent history next to a number (in a stat tile, a table row or a marquee card) where a full `chart` would be too much.

- Import: `import SparkChart from '@aziontech/ui/spark-chart'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [spark-chart.json](spark-chart.json)

## Usage

```vue
<script setup>
  import SparkChart from '@aziontech/ui/spark-chart'
</script>

<template>
  <SparkChart :values="[310, 290, 340, 380, 360, 420, 410, 470, 450, 520, 500, 560]" />
</template>
```

**Three ways in**. The same data renders from a docs page as a tag (`DocMarkdown`, braced attribute values are JSON) and from the site's page JSON as the `SparkChart` scene a band draws by name (a `console-showcase-section` with `variant: "diagram"` in its `scene` slot):

```mdx
<SparkChart aria-label="Requests per minute" values={[310, 290, 340]} />
```

```json
{ "component": "SparkChart", "props": { "values": [310, 290, 340] } }
```

The function props (`formatValue`) and the events stay Vue. `DocMarkdown` and the scene registry load the component as an async chunk, so neither grows unless a page uses it.

## When to use

- The shape of a metric's recent history beside its current value: requests in the last hour, latency over the day.
- Rows of comparable items, each with its own trend: one SparkChart per row of a list or table.
- The trend inside a `stat-tile`, which draws its `trend` through this component.

## When not to use

- The reader needs exact values, a time axis or several series: use `chart`.
- A ranking across categories: use `bar-list`.
- Up/down status over discrete periods: use `tracker`.

## Do

- Pair it with the number it describes; a spark alone has no scale and says nothing exact.
- Use the same buckets as the chart behind it, about twelve to thirty points.
- Leave `fromZero` off for prices and latencies, where the shape matters more than the magnitude; turn it on for counts that are meaningful from zero.
- Give it an `ariaLabel` only when it stands without a nearby number; otherwise keep it decorative.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `kind` is now `type`.

## Related

- [stat-tile](stat-tile.md): the KPI tile that renders its sparkline with SparkChart.
- [chart](chart.md): the full history with axes, tooltip and legend.
- [tracker](tracker.md): a strip of status blocks rather than a measured shape.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `values` | `(number \| null)[]` | `[]` | The series, oldest first; null leaves a gap. |
| `type` | `'area' \| 'line' \| 'bar'` | `'area'` | Mark drawn for the series. |
| `color` | `ChartColor` | `1` | Hue of the mark: a categorical slot (1–8), `other`, or a status. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Height: 32, 48 or 64 pixels. Width follows the container. |
| `fromZero` | `boolean` | `false` | Starts the value range at zero instead of the lowest value; bars always start at zero. |
| `ariaLabel` | `string` | `''` | Accessible name; when set the chart is an image, when empty it is decorative. |

## States

- Visual states: `default`, `empty` (no finite value, renders nothing at its reserved height)
- `data-type`: `area` | `line` | `bar`
- `data-size`: `small` | `medium` | `large`
- Lines and area edges are linear segments with round joins and caps; 2px stroke; the area fill fades from the hue to transparent. Bars have a 1px rounded data end and a 1px gap between them; a negative value runs down from the zero line, so its rounded end is its bottom and it grows from the zero line on entrance (`data-negative`).

- Its root carries `data-plain-ground`: it is content that must sit on a plain ground, so a `Texture` beside it hides itself, and the texture-backdrop check blocks placing it on a textured band (a texture is a backdrop for text only).

## Accessibility

- With `ariaLabel` the SVG is `role="img"` named by it; without, it is `aria-hidden` and the number beside it carries the information.
- Not focusable; no keyboard map.
- The mark clears 3:1 against the chart surfaces in both themes (the `--chart-*` role guarantees it).

## Right-to-left

- The series runs from the inline start: the oldest value sits at the start edge, so under `dir="rtl"` the line, area and bars are mirrored (the first value on the right), as in `chart` and `tracker`. A rising metric reads as rising next to its own chart in both directions. The direction is read from the nearest `dir` (`useDirection`).

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Types

#### Default

The shape of a metric's recent history beside its current value: an area spark of twelve points, `type="area"` (the default). It fills the width of its container, so the frame sets the width.

File: `examples/spark-chart/default.vue`

#### Line

The same series drawn as a line: `type="line"` strokes one path with no fill, and a null value breaks it.

File: `examples/spark-chart/line.vue`

#### Bar

The same series drawn as bars: `type="bar"` draws one bar per value, always from zero, and a null value leaves no bar.

File: `examples/spark-chart/bar.vue`

### Sizes

#### Sizes

The whole scale side by side: `small`, `medium` (the default) and `large`, 32, 48 and 64 pixels tall.

File: `examples/spark-chart/sizes.vue`

### Compositions

#### Cards

A list of marquee rows: the name, a small area spark, the current value and the signed change. The spark stays decorative because the value beside it carries the number; its color says whether the change is good for that metric, so falling threats and latency read as success.

File: `examples/spark-chart/cards.vue`

#### Markdown

For a docs page: the same data written as a `<SparkChart values={[…]} />` tag, which `DocMarkdown` turns into a real `SparkChart`. The attribute values are JSON, so a docs author copies them from the props or a page entry and never imports the component.

File: `examples/spark-chart/markdown.vue`

#### Page JSON

For the marketing site: the same data in the page JSON. `SparkChart` is a scene, so a band places it by name in its `scene` slot (here `console-showcase-section` with `variant: "diagram"`) and `SitePage` renders the entry with no code.

File: `examples/spark-chart/page-entry.vue`
