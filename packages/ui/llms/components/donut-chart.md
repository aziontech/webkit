# Donut Chart

> A part-to-whole chart drawn as a ring (donut) or a disc (pie): one slice per series, the total in the center, a legend beside it. It shares the cartesian chart's data model, palette, legend behavior and loading / empty / error surface, so a dashboard reads as one system. Each slice is the sum of its series values, so a time series passes straight in as its share of the range.

- Import: `import DonutChart from '@aziontech/ui/donut-chart'`
- Category: chart · Surface: app · Structure: monolithic
- API as JSON: [donut-chart.json](donut-chart.json)

## When to use

- Share of a small whole at a glance: top countries by blocked threats, traffic by protocol, cache hit versus miss.
- A dashboard card where the total is the headline and the split is the context.

## Do

- Keep it to six slices or fewer; the seventh and beyond fold into Other automatically.
- Order series by size so the largest slice starts at the top.
- Use the center for the total and let hover or focus swap it to the active slice.
- Pair it with the bar form of the same data when exact ranks matter (the console's country pie plus ordered bar).

## Don’t

- Comparing close values or more than six slices → use `chart` with horizontal bars; angles are hard to compare.
- Two slices → use `stat-tile` with the ratio; a two-slice pie says less than the number.
- Change over time → use `chart`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [chart](chart.md) — the cartesian sibling; same series model, so a dataset moves between them without reshaping.
- [chart-card](chart-card.md) — the box a dashboard donut sits in.
- [stat-tile](stat-tile.md) — the total alone, with a delta.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `series` | `ChartSeries[]` | `[]` | false | One slice per series; a slice is the sum of its values. The first six take the categorical slots, the rest fold into Other. |
| `type` | `'donut' \| 'pie'` | `'donut'` | false | Ring or solid disc. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | false | Diameter of the ring: 128, 176 or 240 pixels. |
| `cap` | `number` | `6` | false | Slices kept before the rest fold into Other. |
| `otherLabel` | `string` | `''` | false | Name of the folded slice. Empty uses the locale catalog (`Other`). |
| `totalLabel` | `string` | `''` | false | Caption under the total in the center. Empty uses the locale catalog (`Total`). |
| `formatValue` | `(value: number) => string` | `formatCompact` | false | Formats the center value and legend values. |
| `loading` | `boolean` | `false` | false | Renders a circular Skeleton and suppresses interaction. |
| `refetching` | `boolean` | `false` | false | Holds the previous render at reduced opacity while new data loads. |
| `error` | `string` | `''` | false | Error message; when set, the failed placeholder (danger label, message, Try again) replaces the ring. |
| `emptyTitle` | `string` | `''` | false | Title of the empty state shown when every slice is zero. Empty uses the locale catalog (`No data available`). |
| `emptyDescription` | `string` | `''` | false | Supporting line under the empty title: why the range is empty, or what to do next. |
| `tableView` | `boolean` | `false` | false | Shows the data table in place of the ring. The table is always present for assistive tech. |
| `ariaLabel` | `string` | `''` | false | Accessible name of the chart. |
| `activeIndex` | `number \| null` | `null` | false | Two-way value (`v-model:activeIndex`). |
| `hiddenSeries` | `string[]` | `() => []` | false | Two-way value (`v-model:hiddenSeries`). |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `slice-click` | `(event: MouseEvent \| KeyboardEvent, series: ChartSeries)` | Click on a slice, or Enter / Space on the focused chart; `series` is the consumer's own series object. |
| `legend-toggle` | `(event: MouseEvent, series: ChartSeries)` | A legend entry toggled. |
| `retry` | `(event: MouseEvent)` | The Try again button of the failed placeholder was pressed. The button shows only while `error` is set and the consumer listens to this event; refetch here. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `center` | `{ total: number; active: ChartSeries | null }` \| Replaces the center readout. |
| `empty` | — | Replaces the label card of the empty placeholder. |
| `empty-actions` | — | Actions on the label card of the empty placeholder, such as a Clear filters button or a setup link. Ignored when `empty` replaces it. |
| `error` | — | Replaces the label card of the failed placeholder. |

## v-model

| Model                  | Type             | Default | Emits                 | Notes                                          |
| ---------------------- | ---------------- | ------- | --------------------- | ---------------------------------------------- |
| `v-model:activeIndex`  | `number \| null` | `null`  | `update:activeIndex`  | The slice under the pointer or keyboard focus. |
| `v-model:hiddenSeries` | `string[]`       | `[]`    | `update:hiddenSeries` | Ids of slices the legend has hidden.           |

## States

- Load states of the chart family (decision R1-L7-1, roadmap 1.11): every state keeps the chart's box, so nothing moves when data lands or fails. `loading` draws a Skeleton of the plot. Empty (`data-empty`) draws a gray placeholder in the shape of the ring (`--chart-series-other` at 40% opacity, decorative and hidden from assistive tech) under a label card: `emptyTitle`, the optional `emptyDescription` and the `empty-actions`. A filter that matches nothing is the same state with its own copy (a no-match `emptyTitle` and a Clear filters action). A failed load (`error`, `data-error`) is never shown as empty: the same placeholder carries a danger label, Couldn't load, with the `error` message under it in a `role="alert"` region, and a secondary Try again button when the consumer listens to `retry`. The `empty` and `error` slots replace the label card; the placeholder stays. Not enough data: one slice is a full ring and still reads as data, so there is no separate not-enough-data state. No match: a filter or search that matches nothing is the empty state with its own copy (a no-match `emptyTitle` such as No requests match these filters, and a Clear filters action in `empty-actions`).
- Visual states: `default`, `loading` (circular Skeleton), `error` (failed placeholder), `empty` (gray ring placeholder under the title, the optional description and actions, holding the ring's footprint), `refetching`, `table-view`, `active` (a slice hovered or focused)
- `data-type`: `donut` | `pie`; `data-size`: `small` | `medium` | `large`
- `data-loading`, `data-error`, `data-empty`, `data-refetching`, `data-table-view` mirror the state
- `data-entered` on each slice flips after two animation frames to run the sweep
- `data-active` on the active slice, `data-dimmed` on the others
- Reflow: the visually hidden table twin sits inside an `sr-only` box so its intrinsic width never adds horizontal overflow at 320 px.

- Its root carries `data-plain-ground`: it is content that must sit on a plain ground, so a `Texture` beside it hides itself, and the texture-backdrop check blocks placing it on a textured band (a texture is a backdrop for text only, RV-T2-1).

## Accessibility

- Root is a `<figure>`; the ring is one tab stop, `role="group"` with `aria-roledescription="chart"`, named by `ariaLabel`.
- Keyboard map: Left / Right (or Up / Down) move between slices, with Left and Right swapped under `dir="rtl"` (`logicalArrowKey`, as `chart`, `tracker` and `map-chart`), Home / End jump, Enter / Space fire `slice-click`, Escape clears.
- Legend entries draw 24 px but take pointer input over 40 px (a transparent `before:` hit area); on a coarse pointer they grow to 44 px tall, since stacked rows would overlap a hit area (TT01).
- The active slice name, value and share are announced through the page's one polite live region (`useAnnouncer`).
- A data table twin is always rendered, visually hidden unless `tableView`.
- The ring SVG is `aria-hidden`; the legend names every slice with its value and share, so identity never rests on color.
- Legend entries are buttons with `aria-pressed`, at least 24px tall; visible focus ring `focus-visible:ring-(--ring-color)`.
- `motion-reduce:transition-none` on every transition.

## Examples

### Default

```vue
<script setup>
  import DonutChart from '@aziontech/ui/donut-chart'

  const series = [
    {
      id: 'United States',
      name: 'United States',
      values: [48210]
    },
    {
      id: 'United Kingdom',
      name: 'United Kingdom',
      values: [31620]
    },
    {
      id: 'Germany',
      name: 'Germany',
      values: [18930]
    },
    {
      id: 'India',
      name: 'India',
      values: [12480]
    },
    {
      id: 'Netherlands',
      name: 'Netherlands',
      values: [9370]
    },
    {
      id: 'Singapore',
      name: 'Singapore',
      values: [6120]
    }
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

### Types

```vue
<script setup>
  import DonutChart from '@aziontech/ui/donut-chart'

  const series = [
    {
      id: 'United States',
      name: 'United States',
      values: [48210]
    },
    {
      id: 'United Kingdom',
      name: 'United Kingdom',
      values: [31620]
    },
    {
      id: 'Germany',
      name: 'Germany',
      values: [18930]
    },
    {
      id: 'India',
      name: 'India',
      values: [12480]
    },
    {
      id: 'Netherlands',
      name: 'Netherlands',
      values: [9370]
    },
    {
      id: 'Singapore',
      name: 'Singapore',
      values: [6120]
    }
  ]
</script>

<template>
  <div class="flex flex-wrap gap-(--spacing-xl)">
    <DonutChart
      :series="series"
      type="donut"
      total-label="Blocked threats"
      aria-label="Donut"
    />
    <DonutChart
      :series="series"
      type="pie"
      aria-label="Pie"
    />
  </div>
</template>
```

### Sizes

```vue
<script setup>
  import DonutChart from '@aziontech/ui/donut-chart'

  const series = [
    {
      id: 'United States',
      name: 'United States',
      values: [48210]
    },
    {
      id: 'United Kingdom',
      name: 'United Kingdom',
      values: [31620]
    },
    {
      id: 'Germany',
      name: 'Germany',
      values: [18930]
    },
    {
      id: 'India',
      name: 'India',
      values: [12480]
    },
    {
      id: 'Netherlands',
      name: 'Netherlands',
      values: [9370]
    },
    {
      id: 'Singapore',
      name: 'Singapore',
      values: [6120]
    }
  ]
</script>

<template>
  <div class="flex flex-col gap-(--spacing-xl)">
    <DonutChart
      :series="series"
      size="small"
      aria-label="Small"
    />
    <DonutChart
      :series="series"
      size="medium"
      aria-label="Medium"
    />
    <DonutChart
      :series="series"
      size="large"
      aria-label="Large"
    />
  </div>
</template>
```
