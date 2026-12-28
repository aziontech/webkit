---
name: gauge-chart
category: chart
structure: monolithic
status: implemented
spec_version: 13
template: 2
checksum: 3cee3677681a8f5c584dcba152f698718699cc90e5f234d3e97f7fd0f5c3413a
created: 2026-11-11
last_updated: 2026-12-28
---

# GaugeChart — Component Spec

## Purpose

Use GaugeChart for one value against a known range with thresholds; for threshold lines or bands inside a Chart use Chart.Reference, and for one headline metric with a delta use StatTile. Both thresholds share one model, `ChartThreshold`.

One reading against a known range, drawn as a half-circle dial with the value under the arc and the scale ends beside it. Bands (thresholds) name what the value means and color the arc. It shares the chart palette, the loading, empty and error surface and the `ChartCard` naming with the rest of the chart family, and is rendered in-house SVG.

## When to use

- A utilization or ratio with a fixed range: CPU, memory, cache hit ratio, quota used.
- A latency or score against a target, where bands (healthy, busy, critical) carry the meaning.
- A headline reading on a detail page or in a dashboard card, beside the time series that explains it.

## When NOT to use

- A number with a change against a period and a trend: use `stat-tile`.
- A value over time: use `chart` (line or area).
- Progress of a task toward done: use `progress`.
- Several readings to compare with each other: use `bar-list` or `chart` with horizontal bars; dials side by side compare badly.

## Related

- `stat-tile`: one figure with a delta and a sparkline, for a KPI row.
- `chart-card`: the box a dashboard gauge sits in; the gauge takes its accessible name from the card title.
- `progress`: completion of a task, not a reading.

## Best practices

- Give the range that means something for the reading (0 to 100 for a ratio, 0 to the quota for usage); the dial is meaningless without it.
- Add bands only when the range has agreed limits (a quota, an SLO, a CPU ceiling); without them the arc draws in `--chart-series-1`, the default chart color, and the reading carries no judgment.
- Name every band (`label`) so the value is read with its meaning, not only with a color.
- Use status severities for bands (`success`, `warning`, `danger`) and the findings levels (`severity-critical` … `severity-info`) only when the reading is a severity.
- Put the unit in `formatValue` (`74%`, `92 ms`) and what is measured in `label`. A unit word after a space (`92 ms`) is set apart in the muted sans text face, so the display figure face never turns it into capitals.

## Usage

```vue
<script setup>
  import GaugeChart from '@aziontech/ui/gauge-chart'

</script>

<template>
  <GaugeChart
    :value="74"
    label="Cache hit ratio"
    :format-value="(value) => `${value}%`"
  />
</template>
```

With bands, when the reading means a state (the arc takes the color of the band the value falls in):

```vue
<script setup>
  import GaugeChart from '@aziontech/ui/gauge-chart'

  const thresholds = [
    { value: 0, severity: 'success', label: 'Healthy' },
    { value: 70, severity: 'warning', label: 'Busy' },
    { value: 90, severity: 'danger', label: 'Critical' }
  ]
</script>

<template>
  <GaugeChart
    :value="74"
    label="CPU usage"
    :thresholds="thresholds"
    :format-value="(value) => `${value}%`"
  />
</template>
```

**Docs tag and page JSON** (rule `azion-ui-content-channels`). The same data renders from a docs page as a tag (`DocMarkdown`, braced attribute values are JSON) and from the site's page JSON as the `GaugeChart` scene a band draws by name (a `console-showcase-section` with `variant: "diagram"` in its `scene` slot):

```mdx
<GaugeChart aria-label="Cache hit ratio" value={74} label="Cache hit ratio, %" />
```

```json
{ "component": "GaugeChart", "props": { "value": 74, "label": "Cache hit ratio, %" } }
```

The function props (`formatValue`) and the events stay Vue.

## Props

| Prop               | Type                             | Default         | Required | JSDoc                                                                                                                       |
| ------------------ | -------------------------------- | --------------- | -------- | --------------------------------------------------------------------------------------------------------------------------- |
| `value`            | `number \| null`                 | `null`          | false    | The reading. Null or absent renders the empty state.                                                                        |
| `min`              | `number`                         | `0`             | false    | Start of the scale.                                                                                                         |
| `max`              | `number`                         | `100`           | false    | End of the scale.                                                                                                           |
| `label`            | `string`                         | `''`            | false    | Caption under the reading: what is measured, or the unit.                                                                   |
| `thresholds`       | `ChartThreshold[]`               | `[]`            | false    | Bands from low to high; the arc takes the color of the band the value falls in, and each band start is marked on the track. |
| `formatValue`      | `(value: number) => string`      | `formatCompact` | false    | Formats the reading and the scale ends.                                                                                     |
| `size`             | `'small' \| 'medium' \| 'large'` | `'medium'`      | false    | Width of the dial: 160, 224 or 288 pixels.                                                                                  |
| `loading`          | `boolean`                        | `false`         | false    | Renders a Skeleton sized to the dial.                                                                                       |
| `refetching`       | `boolean`                        | `false`         | false    | Holds the previous reading while new data loads; only the arc dims, the text keeps full contrast.                           |
| `error`            | `string`                         | `''`            | false    | Error message; when set, the failed placeholder (danger label, message, Try again) replaces the dial.                       |
| `emptyTitle`       | `string`                         | `''`            | false    | Title of the empty state shown when there is no reading. Empty uses the locale catalog (`No data available`).               |
| `emptyDescription` | `string`                         | `''`            | false    | Supporting line under the empty title: why there is no reading, or what to do next.                                         |
| `ariaLabel`        | `string`                         | `''`            | false    | Accessible name of the meter when it is not inside a ChartCard with a title.                                                |

`ChartThreshold` is `{ value: number; severity: ChartThresholdSeverity; label?: string }`, with `ChartThresholdSeverity` = `'neutral' | ChartSemanticSeverity | ChartSeverity`; it is the same type `Chart.Reference` takes its `severity` from, so a band and a reference line read one severity map (`neutral` draws in `var(--chart-label)`, a status in `var(--chart-status-*)`, a findings level in `var(--severity-*)`).

## Events

| Event   | Payload               | Notes                                                                                                                                                        |
| ------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `retry` | `(event: MouseEvent)` | The Try again button of the failed placeholder was pressed. The button shows only while `error` is set and the consumer listens to this event; refetch here. |

## Slots

| Slot            | Scope                                             | Notes                                               |
| --------------- | ------------------------------------------------- | --------------------------------------------------- |
| `value`         | `{ value: number; text: string; status: string }` | Replaces the reading and caption under the arc.     |
| `empty`         | —                                                 | Replaces the label card of the empty placeholder.   |
| `empty-actions` | —                                                 | Actions on the label card of the empty placeholder. |
| `error`         | —                                                 | Replaces the label card of the failed placeholder.  |

## States

- Load states of the chart family: every state keeps the component's box, so nothing moves when data lands or fails. `loading` draws a Skeleton of the content. Empty draws a gray placeholder in the shape of the dial (a half ring) (`--chart-series-other` at 40% opacity, decorative and hidden from assistive tech) under a label card: `emptyTitle`, the optional `emptyDescription` and the `empty-actions`. A failed load (`error`, `data-error`) is never shown as empty: the same placeholder carries a danger label (Could not load) with the `error` message under it in a `role="alert"` region, and a secondary Try again button when the consumer listens to `retry`. The `empty` and `error` slots replace the label card; the placeholder stays. The dial's 15:8 box is a minimum for these states and the half ring fills only the room the label card leaves, so an empty state is as tall as the loading Skeleton; when the label card (title, message and Try again) is taller than the box, the box grows to hold it, so the card and its button are never clipped. Not enough data: a gauge shows one reading, so it is either there or empty. No match: a filter or search that matches nothing is the empty state with its own copy (a no-match `emptyTitle` such as No requests match these filters, and a Clear filters action in `empty-actions`).
- Visual states: `default`, `loading` (Skeleton at the dial ratio), `error` (failed placeholder), `empty` (gray placeholder), `refetching` (the dial SVG at 60% opacity; the value, label and range text stay at full contrast, because text at 60% opacity misses WCAG 2.1 AA)
- `data-loading`, `data-error`, `data-empty`, `data-refetching` on the root; priority loading, then error, then empty, then the dial
- `data-size`: `small` | `medium` | `large`
- `data-severity` on the meter: the severity of the band the value falls in
- `data-entered` on the arc flips after two animation frames to run its entrance

- Its root carries `data-plain-ground`: it is content that must sit on a plain ground, so a `Texture` beside it hides itself, and the texture-backdrop check blocks placing it on a textured band (a texture is a backdrop for text only).

## Motion & Animations

| Trigger                    | Animation / Transition                                                                                 | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback                         |
| -------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ | ----------------------------------------------- |
| arc entrance, value change | `transition-all duration-slow-02 ease-productive-entrance`, dash from 0 to the share on `data-entered` | `slow-02` · `productive-entrance`                      | `motion-reduce:transition-none` (drawn at once) |
| refetch hold               | dial SVG `transition-opacity duration-moderate-01`                                                     | `moderate-01`                                          | `motion-reduce:transition-none`                 |

## Tokens

| Region           | Token (TOKENS.md)                                                                                                                                  |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| track            | `var(--border-muted)`                                                                                                                              |
| arc, no band     | `var(--chart-series-1)`                                                                                                                            |
| arc in a band    | `var(--chart-status-*)`, `var(--severity-*)`                                                                                                       |
| band marks       | `var(--bg-surface)`                                                                                                                                |
| reading          | `.text-big-number-md`, `.text-big-number-sm`, `.text-heading-sm`, `var(--text-default)`; a trailing unit word `.text-body-sm`, `var(--text-muted)` |
| caption and ends | `.text-body-sm`, `.text-label-sm`, `var(--text-muted)`                                                                                             |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up                  |
| -------------- | ------------------- | -------------------------- |
| _none_         | —                   | Uses the `--chart-*` role. |

## Accessibility (WCAG 2.2 AA)

- The dial is `role="meter"` with `aria-valuemin`, `aria-valuemax`, `aria-valuenow` and `aria-valuetext` (the formatted value, then the band name: `93%, Critical`). `aria-valuenow` is clamped to `min`…`max`, as ARIA range roles require, while `aria-valuetext` and the visible figure carry the real reading (an over-quota `130%`).
- Named by `ariaLabel`, else by `label`, else by the enclosing ChartCard title (`aria-labelledby`); described by the range (`Range 0 to 100`).
- The SVG is `aria-hidden`; the meaning never rests on color alone: the band name is read and shown with the value.
- The meter is not focusable: it has no interaction (the value is reachable as text).
- Arc colors clear 3:1 on the surface in both themes (status and series tokens, pinned by the theme chart role test).
- `motion-reduce:transition-none` on every transition.

## Internationalization

| Key                          | English source         | Override prop        |
| ---------------------------- | ---------------------- | -------------------- |
| `gaugeChart.emptyTitle`      | `No data available`    | `emptyTitle`         |
| `gaugeChart.valueWithStatus` | `{value}, {status}`    | `thresholds[].label` |
| `gaugeChart.labelWithStatus` | `{label}, {status}`    | —                    |
| `gaugeChart.range`           | `Range {min} to {max}` | —                    |

- Formatting: `Intl.NumberFormat` compact values with the locale from `ConfigProvider`, unless `formatValue` is passed.

## Right-to-left

- Layout: the dial is mirrored (`scale(-1 1)` on the arc group), so it fills from the inline start; the scale ends swap sides through flex order. Logical utilities only.
- Icons: none.
- Keyboard: none (not interactive).
- User data: the scale ends are `bdi`s, so a formatted value (`0 ms`) keeps its order.

## Responsive

- Container queries: none: the dial takes the container width up to its size (160, 224 or 288 px) and keeps a 15:8 ratio.
- Narrow (≤ 640 px or a narrow container): the dial shrinks with its container; the caption clamps to two lines (one line in `.text-label-sm` at `size="small"`, so it never pushes the value into the arc).
- Touch: no targets.
- Reflow: no horizontal scroll at 320 px.

## Performance

- Bundle budget: the `gauge-chart` entry in `.size-limit.json` (most of it is the shared `Alert`, `EmptyState` and `Skeleton`).
- Runtime budget: none: static.
- Heavy parts: none.

## Examples

- Default: a cache hit ratio with no bands, so the arc takes the first categorical slot.
- Sizes: composite: small, medium and large dials.
- Loading: `loading`, the Skeleton at the dial ratio.
- Empty: a null `value` with `emptyDescription`: the gray half ring.
- Error: `error` with a `retry` listener: the failed placeholder and Try again.
- Refetching: `refetching` over a reading, only the arc dims.
- Bands: CPU usage with three named status bands; the one example with semantic colors.
- Markdown: the same data as a `<GaugeChart>` tag rendered by `DocMarkdown`. Justified: the docs channel.
- Page JSON: the same data as a `GaugeChart` scene in a `console-showcase-section` entry rendered by `SitePage`, with the JSON shown. Justified: the site channel.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
