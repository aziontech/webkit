---
title: Meter
description: "Use Meter for one reading inside a known range: storage used against a limit, a plan's usage against what it includes, a goal against its target."
import: "@aziontech/ui/meter"
structure: monolithic
stability: preview
url: https://design.azion.run/components/meter
md_url: https://design.azion.run/components/meter.md
json_url: https://design.azion.run/components/meter.json
---

# Meter

> Use Meter for one reading inside a known range: storage used against a limit, a plan's usage against what it includes, a goal against its target. It never finishes and can go past its limit. The progress of a task is a Progress, and a reading shown as a dial in a chart card is a GaugeChart.

- Import: `import Meter from '@aziontech/ui/meter'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app
- Stability: preview. The API may still change in a minor release, named in the changelog, until it is marked GA.
- API as JSON: [meter.json](meter.json)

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

## When to use

- A quota or limit: storage, requests, data transfer, tokens, database size.
- A goal against its target, coloured by how close it is.
- A reading in a table cell or a list row, where a dial is too big.

## When not to use

- The progress of a task that ends (an upload, a build): use `progress`.
- A reading that leads a dashboard card, with loading, empty and error states: use `gauge-chart`.
- Shares of a whole across several rows: use `bar-list`.

## Do

- Pass the reading and the limit on the same scale (`:value="7.2e9" :max="10e9"`) and format both with `formatValue`; don't convert to a percentage yourself.
- Give it a `label` when it stands alone. In a table cell, leave the label out and pass `aria-label`; the column header names the reading for sighted users.
- Use `thresholds` for the warning and danger bands, with a `label` on each band, so the colour and the spoken text agree.
- A value past `max` is real data: the fill stops at the end of the track and the text keeps the real number.

## Related

- [progress](progress.md): the state of work toward completion, announced as a progress bar.
- [gauge-chart](gauge-chart.md): the same reading and bands drawn as a dial in the chart family.
- [bar-list](bar-list.md): ranked shares of a total.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `number` | `0` | The reading, on the scale of `min` to `max`. A value past `max` fills the track and keeps its real text. |
| `min` | `number` | `0` | Start of the range. |
| `max` | `number` | `100` | End of the range: the limit, quota or target. |
| `label` | `string` | `''` | Visible name of the reading, shown above the bar with the value; it also names the meter. |
| `description` | `string` | `''` | Supporting line under the bar: what the limit is, or what happens when it is reached. |
| `thresholds` | `ChartThreshold[]` | `[]` | Bands from low to high; the fill takes the color of the band the value falls in. |
| `formatValue` | `(value: number) => string` | `formatCompact` | Formats the reading and the limit, for example as bytes. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Bar height: 4, 8 or 12 pixels. |

## States

- Visual states: `default`, `over` (the reading is past `max`).
- `data-size` mirrors the `size` prop: `small` | `medium` | `large`, on the root and the track.
- `data-severity` is the severity of the band the reading falls in (`neutral` | `info` | `success` | `warning` | `danger`), absent below the first band.
- `data-over` is present while the reading is past `max`; the value text turns to the danger text colour.

## Accessibility

- Non-interactive: the meter is not focusable and takes no keyboard input.
- ARIA: the track has `role="meter"` with `aria-valuemin`, `aria-valuemax`, `aria-valuenow` (clamped to the range) and `aria-valuetext` ("7.2 GB of 10 GB", plus the band label when one applies), so the real value past the limit is still read.
- Name: the visible `label` names it through `aria-labelledby`; with no label it takes the consumer's `aria-label` or `aria-labelledby`, and with neither the locale name (`meter.label`).
- The visible value text is `aria-hidden`, so the reading is not announced twice; `description` is linked with `aria-describedby`.

## Right-to-left

- The fill grows from the inline start (`start-0`), so it starts at the right under `dir="rtl"`; the label and value swap sides with the flex row.
- The value is a `bdi`, so `7.2 GB of 10 GB` keeps its order in a right-to-left page.

## Responsive

- The meter fills the width of its container and the label truncates before the value wraps, so it fits a table cell at 390 px.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

A reading against a limit with no bands, such as the storage a bucket uses against the account limit, with the value formatted as bytes.

File: `examples/meter/default.vue`

### Severities

#### Warning

A plan quota near its limit: with bands from 75% warning and from 90% danger, a reading of 81% takes the warning fill. Below the first band, under 75%, the fill keeps the default blue.

File: `examples/meter/warning.vue`

#### Danger

A plan quota at its limit: with the same bands, a reading of 96% takes the danger fill.

File: `examples/meter/danger.vue`

### Sizes

#### Sizes

All bar heights stacked: `small` (4 pixels) for a table row, `medium` (8, the default) and `large` (12).

File: `examples/meter/sizes.vue`

### States

#### Over limit

A reading over its limit: the fill takes the whole track, the value keeps its real number (112%) in the danger text color.

File: `examples/meter/over-limit.vue`

### Compositions

#### In table

A small meter with no visible label in each row of a bucket list, named by `aria-label`, with the used amount beside it in the same column, so the two columns fit a phone.

File: `examples/meter/in-table.vue`
