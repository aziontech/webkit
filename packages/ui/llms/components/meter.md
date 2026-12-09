# Meter

> Use Meter for one reading inside a known range: storage used against a limit, a plan's usage against what it includes, a goal against its target. It never finishes and can go past its limit. The progress of a task is a Progress, and a reading shown as a dial in a chart card is a GaugeChart.

- Import: `import Meter from '@aziontech/ui/meter'`
- Category: chart · Surface: app · Structure: monolithic
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [meter.json](meter.json)

## When to use

- A quota or limit: storage, requests, data transfer, tokens, database size.
- A goal against its target, coloured by how close it is.
- A reading in a table cell or a list row, where a dial is too big.

## Do

- Pass the reading and the limit on the same scale (`:value="7.2e9" :max="10e9"`) and format both with `formatValue`; don't convert to a percentage yourself.
- Give it a `label` when it stands alone. In a table cell, leave the label out and pass `aria-label`; the column header names the reading for sighted users.
- Use `thresholds` for the warning and danger bands, with a `label` on each band, so the colour and the spoken text agree.
- A value past `max` is real data: the fill stops at the end of the track and the text keeps the real number.

## Don’t

- The progress of a task that ends (an upload, a build) → use `progress`.
- A reading that leads a dashboard card, with loading, empty and error states → use `gauge-chart`.
- Shares of a whole across several rows → use `bar-list`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [progress](progress.md) — the state of work toward completion, announced as a progress bar.
- [gauge-chart](gauge-chart.md) — the same reading and bands drawn as a dial in the chart family.
- [bar-list](bar-list.md) — ranked shares of a total.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `value` | `number` | `0` | false | The reading, on the scale of `min` to `max`. A value past `max` fills the track and keeps its real text. |
| `min` | `number` | `0` | false | Start of the range. |
| `max` | `number` | `100` | false | End of the range: the limit, quota or target. |
| `label` | `string` | `''` | false | Visible name of the reading, shown above the bar with the value; it also names the meter. |
| `description` | `string` | `''` | false | Supporting line under the bar: what the limit is, or what happens when it is reached. |
| `thresholds` | `ChartThreshold[]` | `[]` | false | Bands from low to high; the fill takes the color of the band the value falls in. |
| `formatValue` | `(value: number) => string` | `formatCompact` | false | Formats the reading and the limit, for example as bytes. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | false | Bar height: 4, 8 or 12 pixels. |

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
- Contrast ≥3:1 between the fill and the track; the colour is never the only signal, since the band label is in the spoken text and the value is in the visible text.

## Right-to-left

- The fill grows from the inline start (`start-0`), so it starts at the right under `dir="rtl"`; the label and value swap sides with the flex row.

## Internationalization

- Strings from the locale catalog: `meter.label` (the fallback name), `meter.valueOf` ("{value} of {max}") and `meter.valueWithStatus`, in en, pt-BR and es.
- The default `formatValue` formats numbers in the active locale; a custom `formatValue` owns its own locale.

## Responsive

- The meter fills the width of its container and the label truncates before the value wraps, so it fits a table cell at 390 px.

## Examples

### Default

```vue
<script setup>
  import Meter from '@aziontech/ui/meter'

  const bytes = (value) => `${(value / 1e9).toLocaleString('en', { maximumFractionDigits: 1 })} GB`
</script>

<template>
  <Meter
    class="max-w-md"
    label="Storage used"
    :value="7.2e9"
    :max="10e9"
    :format-value="bytes"
    description="The account limit is 10 GB. Uploads fail once the bucket is full."
  />
</template>
```

### Thresholds

```vue
<script setup>
  import Meter from '@aziontech/ui/meter'

  const bands = [
    { value: 75, severity: 'warning', label: 'Near the limit' },
    { value: 90, severity: 'danger', label: 'At the limit' }
  ]
  const quotas = [
    { label: 'Requests this month', value: 42 },
    { label: 'Data transfer', value: 81 },
    { label: 'Function invocations', value: 96 },
    { label: 'AI tokens', value: 112 }
  ]
  const percent = (value) => `${value}%`
</script>

<template>
  <div class="flex max-w-md flex-col gap-(--spacing-md)">
    <Meter
      v-for="quota in quotas"
      :key="quota.label"
      :label="quota.label"
      :value="quota.value"
      :thresholds="bands"
      :format-value="percent"
    />
  </div>
</template>
```

### Sizes

```vue
<script setup>
  import Meter from '@aziontech/ui/meter'
</script>

<template>
  <div class="flex max-w-md flex-col gap-(--spacing-md)">
    <Meter
      v-for="size in ['small', 'medium', 'large']"
      :key="size"
      :label="`Size ${size}`"
      :value="60"
      :size="size"
    />
  </div>
</template>
```
