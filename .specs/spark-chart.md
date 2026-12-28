---
name: spark-chart
category: chart
structure: monolithic
status: implemented
spec_version: 5
created: 2026-11-10
last_updated: 2026-12-28
checksum: 9d7d03ead70799e73aa1454c42fd7ac5f0d7670e47f291e23bf95cec9053a70b
---

# SparkChart — Component Spec

## Purpose

A word-sized chart: one series drawn as an area, a line or bars, with no axes, grid, legend or tooltip, filling the width of its container at a fixed height. It shows the shape of a recent history next to a number (in a stat tile, a table row or a marquee card) where a full `chart` would be too much.

## When to use

- The shape of a metric's recent history beside its current value: requests in the last hour, latency over the day.
- Rows of comparable items, each with its own trend: one SparkChart per row of a list or table.
- The trend inside a `stat-tile`, which draws its `trend` through this component.

## When NOT to use

- The reader needs exact values, a time axis or several series: use `chart`.
- A ranking across categories: use `bar-list`.
- Up/down status over discrete periods: use `tracker`.

## Related

- `stat-tile`: the KPI tile that renders its sparkline with SparkChart.
- `chart`: the full history with axes, tooltip and legend.
- `tracker`: a strip of status blocks rather than a measured shape.

## Best practices

- Pair it with the number it describes; a spark alone has no scale and says nothing exact.
- Use the same buckets as the chart behind it, about twelve to thirty points.
- Leave `fromZero` off for prices and latencies, where the shape matters more than the magnitude; turn it on for counts that are meaningful from zero.
- Give it an `ariaLabel` only when it stands without a nearby number; otherwise keep it decorative.

## Usage

```vue
<script setup>
  import SparkChart from '@aziontech/ui/spark-chart'
</script>

<template>
  <SparkChart :values="[310, 290, 340, 380, 360, 420, 410, 470, 450, 520, 500, 560]" />
</template>
```

**Docs tag and page JSON** (rule `azion-ui-content-channels`). The same data renders from a docs page as a tag (`DocMarkdown`, braced attribute values are JSON) and from the site's page JSON as the `SparkChart` scene a band draws by name (a `console-showcase-section` with `variant: "diagram"` in its `scene` slot):

```mdx
<SparkChart aria-label="Requests per minute" values={[310, 290, 340]} />
```

```json
{ "component": "SparkChart", "props": { "values": [310, 290, 340] } }
```

## Props

| Prop        | Type                             | Default    | Required | JSDoc                                                                                  |
| ----------- | -------------------------------- | ---------- | -------- | -------------------------------------------------------------------------------------- |
| `values`    | `(number \| null)[]`             | `[]`       | false    | The series, oldest first; null leaves a gap.                                           |
| `type`      | `'area' \| 'line' \| 'bar'`      | `'area'`   | false    | Mark drawn for the series.                                                             |
| `color`     | `ChartColor`                     | `1`        | false    | Hue of the mark: a categorical slot (1–8), `other`, or a status.                       |
| `size`      | `'small' \| 'medium' \| 'large'` | `'medium'` | false    | Height: 32, 48 or 64 pixels. Width follows the container.                              |
| `fromZero`  | `boolean`                        | `false`    | false    | Starts the value range at zero instead of the lowest value; bars always start at zero. |
| `ariaLabel` | `string`                         | `''`       | false    | Accessible name; when set the chart is an image, when empty it is decorative.          |

## Events

_No events: a spark is a glyph; wrap it in a link or button to make it interactive._

## Slots

_No slots._

## States

- Visual states: `default`, `empty` (no finite value, renders nothing at its reserved height)
- `data-type`: `area` | `line` | `bar`
- `data-size`: `small` | `medium` | `large`
- Lines and area edges are linear segments with round joins and caps; 2px stroke; the area fill fades from the hue to transparent. Bars have a 1px rounded data end and a 1px gap between them; a negative value runs down from the zero line, so its rounded end is its bottom and it grows from the zero line on entrance (`data-negative`).

- Its root carries `data-plain-ground`: it is content that must sit on a plain ground, so a `Texture` beside it hides itself, and the texture-backdrop check blocks placing it on a textured band (a texture is a backdrop for text only).

## Motion & Animations

| Trigger              | Animation / Transition                                                                                         | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| -------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| line / area entrance | `transition-all duration-slow-02 ease-productive-entrance`, `pathLength="1"` on `data-entered` | `slow-02` · `productive-entrance`                      | `motion-reduce:transition-none` |
| area fill entrance   | `transition-opacity duration-slow-01 ease-productive-entrance` on `data-entered`                               | `slow-01` · `productive-entrance`                      | `motion-reduce:transition-none` |
| bar entrance         | `transition-transform duration-slow-01 ease-productive-entrance` from the baseline on `data-entered`             | `slow-01` · `productive-entrance`                      | `motion-reduce:transition-none` |

## Tokens

| Region | Token (TOKENS.md)                                                                                                                                                                                                         |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| mark   | the `color` role (`var(--chart-series-1)` … `var(--chart-series-8)`, `var(--chart-series-other)`, `var(--chart-status-success)`, `var(--chart-status-warning)`, `var(--chart-status-danger)`, `var(--chart-status-info)`) |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.2 AA)

- With `ariaLabel` the SVG is `role="img"` named by it; without, it is `aria-hidden` and the number beside it carries the information.
- Not focusable; no keyboard map.
- The mark clears 3:1 against the chart surfaces in both themes (the `--chart-*` role guarantees it).

## Right-to-left

- The series runs from the inline start: the oldest value sits at the start edge, so under `dir="rtl"` the line, area and bars are mirrored (the first value on the right), as in `chart` and `tracker`. A rising metric reads as rising next to its own chart in both directions. The direction is read from the nearest `dir` (`useDirection`).

## Examples

- Default: an area spark (`type="area"`, the default).
- Line: `type="line"`.
- Bar: `type="bar"`.
- Sizes: composite: `small`, `medium`, `large`.
- Cards: a list of marquee rows (name, SparkChart, value, delta); justified because a spark is only legible beside its number, and this is the reference composition.
- Markdown: the same data as a `<SparkChart>` tag rendered by `DocMarkdown`. Justified: the docs channel.
- Page JSON: the same data as a `SparkChart` scene in a `console-showcase-section` entry rendered by `SitePage`, with the JSON shown. Justified: the site channel.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
