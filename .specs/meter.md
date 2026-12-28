---
name: meter
category: chart
structure: monolithic
status: implemented
stability: preview
spec_version: 3
template: 2
checksum: 337295f46c934ae9181194dcdc3b12cb0fd071e3e877cfaf3a0a55ca02a0a49d
created: 2026-12-07
last_updated: 2026-12-28
---

# Meter — Component Spec

## Purpose

Use Meter for one reading inside a known range: storage used against a limit, a plan's usage against what it includes, a goal against its target. It never finishes and can go past its limit. The progress of a task is a Progress, and a reading shown as a dial in a chart card is a GaugeChart.

## When to use

- A quota or limit: storage, requests, data transfer, tokens, database size.
- A goal against its target, coloured by how close it is.
- A reading in a table cell or a list row, where a dial is too big.

## When NOT to use

- The progress of a task that ends (an upload, a build): use `progress`.
- A reading that leads a dashboard card, with loading, empty and error states: use `gauge-chart`.
- Shares of a whole across several rows: use `bar-list`.

## Related

- `progress`: the state of work toward completion, announced as a progress bar.
- `gauge-chart`: the same reading and bands drawn as a dial in the chart family.
- `bar-list`: ranked shares of a total.

## Best practices

- Pass the reading and the limit on the same scale (`:value="7.2e9" :max="10e9"`) and format both with `formatValue`; don't convert to a percentage yourself.
- Give it a `label` when it stands alone. In a table cell, leave the label out and pass `aria-label`; the column header names the reading for sighted users.
- Use `thresholds` for the warning and danger bands, with a `label` on each band, so the colour and the spoken text agree.
- A value past `max` is real data: the fill stops at the end of the track and the text keeps the real number.

## Usage

```vue
<script setup>
  import Meter from '@aziontech/ui/meter'
</script>

<template>
  <Meter
    label="Storage used"
    :value="7.2"
    :max="10"
  />
</template>
```

## Props

| Prop          | Type                             | Default         | Required | JSDoc                                                                                                    |
| ------------- | -------------------------------- | --------------- | -------- | -------------------------------------------------------------------------------------------------------- |
| `value`       | `number`                         | `0`             | false    | The reading, on the scale of `min` to `max`. A value past `max` fills the track and keeps its real text. |
| `min`         | `number`                         | `0`             | false    | Start of the range.                                                                                      |
| `max`         | `number`                         | `100`           | false    | End of the range: the limit, quota or target.                                                            |
| `label`       | `string`                         | `''`            | false    | Visible name of the reading, shown above the bar with the value; it also names the meter.                |
| `description` | `string`                         | `''`            | false    | Supporting line under the bar: what the limit is, or what happens when it is reached.                    |
| `thresholds`  | `ChartThreshold[]`               | `[]`            | false    | Bands from low to high; the fill takes the color of the band the value falls in.                         |
| `formatValue` | `(value: number) => string`      | `formatCompact` | false    | Formats the reading and the limit, for example as bytes.                                                 |
| `size`        | `'small' \| 'medium' \| 'large'` | `'medium'`      | false    | Bar height: 4, 8 or 12 pixels.                                                                           |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`, `over` (the reading is past `max`).
- `data-size` mirrors the `size` prop: `small` | `medium` | `large`, on the root and the track.
- `data-severity` is the severity of the band the reading falls in (`neutral` | `info` | `success` | `warning` | `danger`), absent below the first band.
- `data-over` is present while the reading is past `max`; the value text turns to the danger text colour.

## Motion & Animations

| Trigger | Animation / Transition                                        | Token | Reduced-motion fallback |
| ------- | ------------------------------------------------------------- | ----- | ----------------------- |
| _none_  | The fill does not animate: a reading is not work in progress. | —     | —                       |

## Tokens

| Region             | Token (TOKENS.md)                                                     |
| ------------------ | --------------------------------------------------------------------- |
| fill               | `var(--chart-series-1)`                                               |
| fill (band)        | the band's chart status token (`thresholdToken`, as in `gauge-chart`) |
| track              | `var(--bg-placeholder)`                                               |
| label              | `var(--text-default)`                                                 |
| value, description | `var(--text-muted)`; past the limit `var(--text-danger)`              |
| shape              | `var(--shape-flat)`                                                   |

## Theme gaps

_None._

## Accessibility (WCAG 2.2 AA)

- Non-interactive: the meter is not focusable and takes no keyboard input.
- ARIA: the track has `role="meter"` with `aria-valuemin`, `aria-valuemax`, `aria-valuenow` (clamped to the range) and `aria-valuetext` ("7.2 GB of 10 GB", plus the band label when one applies), so the real value past the limit is still read.
- Name: the visible `label` names it through `aria-labelledby`; with no label it takes the consumer's `aria-label` or `aria-labelledby`, and with neither the locale name (`meter.label`).
- The visible value text is `aria-hidden`, so the reading is not announced twice; `description` is linked with `aria-describedby`.
- Contrast ≥3:1 between the fill and the track; the colour is never the only signal, since the band label is in the spoken text and the value is in the visible text.

## Internationalization

- Strings from the locale catalog: `meter.label` (the fallback name), `meter.valueOf` ("{value} of {max}") and `meter.valueWithStatus`, in en, pt-BR and es.
- The default `formatValue` formats numbers in the active locale; a custom `formatValue` owns its own locale.

## Right-to-left

- The fill grows from the inline start (`start-0`), so it starts at the right under `dir="rtl"`; the label and value swap sides with the flex row.
- The value is a `bdi`, so `7.2 GB of 10 GB` keeps its order in a right-to-left page.

## Responsive

- The meter fills the width of its container and the label truncates before the value wraps, so it fits a table cell at 390 px.

## Performance

- No chart runtime, no observers and no animation; it imports only the chart `lib` helpers shared with `gauge-chart`.

## Examples

- Default
- Warning: a quota at 81% under bands from 75% warning and 90% danger.
- Danger: a quota at 96% under the same bands.
- Sizes: one comparison file rendering `small`, `medium`, `large`.
- OverLimit: a reading past its limit (the state example for `data-over`).
- In table: a small meter named by `aria-label` in each row of a bucket list. Justified because the table cell without a visible label is one of the two main uses and changes how the meter is named.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
