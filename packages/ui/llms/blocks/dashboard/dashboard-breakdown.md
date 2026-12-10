# DashboardBreakdown (`dashboard/dashboard-breakdown`)

> A composition dashboard: how a total breaks down into its parts and how that mix moved over time, here the organization’s monthly spend by category. Under a page heading with the period Select and an Export button sits a row of four StatTiles, the total first and then its three largest categories, each with the change against the previous month and a 12-month sparkline; a rise reads as bad, so every tile is `inverse`. Below, a 12-column grid of ChartCards: the stacked Chart of spend by category over 12 months (Area or Bar from a ToggleGroup, crosshair, one tooltip for every category, a legend with range totals) beside a DonutChart of the current month’s split with the total in its center, and a ranked contributors DataTable across the full width: rank, the resource name behind its category glyph, the category Tag, the amount, its share of the total as a Progress with the percentage, and the change against last month as a Tag. Built from `PageHeader`, `StatTile`, `Chart`, `DonutChart`, `ChartCard`, `DataTable`, `Tag`, `Progress`, `Hint`, `ToggleGroup`, `Select`, `DropdownMenu`, `IconButton`, `Button` and `EmptyState`. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main.

- Surface: app
- Source: `blocks/dashboard/dashboard-breakdown/dashboard-breakdown.vue` in `@aziontech/ui`
- MCP: `get_block("dashboard/dashboard-breakdown")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Chart](../../components/chart.md), [ChartCard](../../components/chart-card.md), [DataTable](../../components/data-table.md), [DonutChart](../../components/donut-chart.md), [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Hint](../../components/hint.md), [IconButton](../../components/icon-button.md), [PageHeader](../../components/page-header.md), [Progress](../../components/progress.md), [Select](../../components/select.md), [StatTile](../../components/stat-tile.md), `TableCellCategory`, [Tag](../../components/tag.md), [Toast](../../components/toast.md), [ToggleGroup](../../components/toggle-group.md), `use-locale`, `utils/csv`
- Skills: `azion-ui-data-viz`, `azion-ui-tables`, `azion-ui-states`

## Asked as

composition dashboard; spend breakdown; cost by category; donut chart dashboard; stacked area chart; top contributors; mix over time; painel de composição; gastos por categoria; custos por categoria; total by category over time; spend by category

The page that answers "what is this total made of, and how did the mix move?". The block's example is
the organization's monthly spend: the total and its three largest categories first, then the mix over
12 months, the current month's split, and the resources that drive it, ranked. The same shape fits any
total that breaks down into exclusive parts (storage by type, requests by product, seats by team).

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`.

## When to use

- Use dashboard-breakdown when a total breaks into categories over time.
- One total splits into a small number of exclusive categories (up to six, plus Other).
- The reader needs both the current split and how it changed over time.
- The reader has to find the individual items that drive the largest share.

## When not to use

- The parts are not exclusive or do not sum to the total: use a multi-series line in
  `dashboard/dashboard-analytics` instead of a stack or a donut.
- The reader tracks progress against targets: use `dashboard/dashboard-executive-summary`.
- Changing the plan that drives the spend: use `account/account-change-plan-drawer`.

## Building blocks

### A. Page heading — `PageHeader` (required)

Title `Cost breakdown` with one sentence on what it shows. Its actions hold the period and the export.

### B. Period — `Select` (required)

The header `Select` is `variant="ghost"`: no border until hover, so it shares the header row with the outlined buttons beside it; a header never holds a field outline.

`Last 12 months` or `Last 6 months`, labelled `Period`. It scopes the Spend by category trend and the sparklines; the tiles, Current split and Top contributors always read this month, and say so on screen (a `This month` heading over the tiles and `vs last month` under each figure, short enough for a quarter-width tile), never only in a hint, so the header select is not read as scoping them. The ghost trigger sizes to its label, so it sits next to Export CSV with no gap.

### C. Export — `Button` (optional)

`Export CSV` in the page heading downloads the whole breakdown (spend per category per month, `spend-by-category-last-12-months.csv`). Per-card exports live in each card's menu. Each export confirms with a success toast naming the file, or an error toast when it fails, and is disabled while loading and when the period failed or has no data.

### D. Total and top categories — `StatTile` (required)

Four tiles: `Total spend` first, then the three largest categories. Each shows the change against the
previous month and a 12-month sparkline. A rise in spend is bad, so every tile passes `inverse`.

### E. Metric definitions — `Hint` (required)

Each tile and card title carries a `Hint` (`Everything billed to the organization this month.`).

### F. Cards — `ChartCard` (required)

`Spend by category` and `Current split` share a row; `Top contributors` spans the full width.

### G. Area or Bar — `ToggleGroup` (optional)

Switches the stacked trend between Area and Bar. Labelled `Chart form for Spend by category`. Below the `sm` width the toggle leaves the header, so the card title keeps its width, and Area and Bar become a `Chart form` radio group in the card's More options menu.

### H. More options — `DropdownMenu` (optional)

Per-card secondary actions such as `Export CSV`, behind the more-options button; it downloads that card's rows.

### I. More options trigger — `IconButton` (optional)

Opens the card's `DropdownMenu`. Icon-only, with an `aria-label` that names the card
(`More options for Spend by category`).

### J. Spend by category — `Chart` (required)

A stacked chart over 12 months, one series per category in the categorical role, with a crosshair, one
tooltip that lists every category for the hovered month, and a legend with range totals. A seventh
category folds into Other; never invent a hue.

### K. Current split — `DonutChart` (required)

This month's split with the total in its center (`This month`). Same category order and colors as the
stacked chart, so the two read as one.

### L. Top contributors — `DataTable` (required)

Rank, the resource behind its category glyph, the category, the amount, its share of the total and the
change against last month. Amounts and shares use tabular numbers and align right.

### M. Empty regions — `EmptyState` (required)

When the whole period is empty, the tiles print `$0` alone, with no chart band (nothing was billed, so zero is the truth and there is no curve to wait for), and
one bordered page-level `EmptyState` (`No spend in this period`, with `Show the last 12 months` when a
shorter period is picked) replaces the cards. When only some regions are empty, each chart and the
table keep their box with an empty state: `No spend in this range` /
`Nothing was billed to the organization in the selected period.`

### N. Category and change — `TableCellCategory` and `Tag` (required)

The category of each contributor is a `TableCellCategory`; its change against last month is a `Tag`. A rise in spend reads
as bad in the change tag too.

### O. Share of total — `Progress` (required)

Each contributor's share as a `Progress` beside the percentage, with an `aria-label` naming the
resource (`web-app share of total`). The bar is a visual aid; the number is the value.

### P. Load failure — `Alert` (required)

When `error` is set, one danger `Alert` under the page heading says `Couldn't load <page>.` followed by the message, with Retry, which emits `retry`. Every region keeps its header and shows a quiet gray band in place of its content, with no words: the one page alert carries the message (OD-1129-10), and each tile shows a dash over a neutral `Couldn't load` band, so one failed request reads as one problem instead of a wall of red banners.

## Data

The block takes its figures and records through props and emits every action; it fetches nothing. `BreakdownDashboardProps` and the record types (`BreakdownDashboardKpis`, `BreakdownDashboardContributor`) are exported from `dashboard-breakdown.vue`, and `sample.ts` holds the sample year the block renders when a data prop is left out (and never while `loading` or `error` is set).

| Prop             | Type                              | What it does                                                                                                                           |
| ---------------- | --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `kpis`           | `BreakdownDashboardKpis`          | The value, delta and sparkline of each tile, by metric (`total`, `compute`, `database`, `storage`). A metric left out reads as a dash. |
| `periods`        | `string[]`                        | The months of Spend by category, one per point of each series.                                                                         |
| `series`         | `ChartSeries[]`                   | Monthly spend, one series per category. `[]` shows the chart's empty state.                                                            |
| `split`          | `ChartSeries[]`                   | This month's spend by category, one value per series, for the donut.                                                                   |
| `contributors`   | `BreakdownDashboardContributor[]` | The Top contributors rows. `[]` shows No spend in this range.                                                                          |
| `loading`        | `boolean`                         | The period is loading; every tile, both charts and the table show their skeleton, and the exports disable.                             |
| `error`          | `string`                          | Why the period could not load; one danger `Alert` under the heading shows it with Retry, and the regions show a quiet gray band        |
| `labels`         | `BreakdownDashboardLabels`        | Copy that replaces the English defaults, key by key.                                                                                   |
| `v-model:period` | `string`                          | The selected period (`12m`, `6m`, `ytd`); default `12m`. Refetch when it changes.                                                      |

| Event           | Payload         | When                                                                                                             |
| --------------- | --------------- | ---------------------------------------------------------------------------------------------------------------- |
| `retry`         | `(event)`       | Retry in the page's error alert.                                                                                 |
| `export`        | `(event, card)` | Export CSV in the header (`spend-by-category`) or a card menu; the block downloads the CSV of the data it shows. |
| `update:period` | `(value)`       | The reader picked another period.                                                                                |

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import DashboardBreakdown from './dashboard-breakdown.vue'

  const period = ref('12m')
  const { data, pending, error, refresh } = useSpendBreakdown(period)
</script>

<template>
  <DashboardBreakdown
    v-model:period="period"
    :kpis="data?.kpis ?? {}"
    :periods="data?.periods ?? []"
    :series="data?.series ?? []"
    :split="data?.split ?? []"
    :contributors="data?.contributors ?? []"
    :loading="pending"
    :error="error ? 'Check your connection and retry.' : ''"
    @retry="refresh"
  />
</template>
```

Then delete `sample.ts` and its import.

## Do

- Keep the category order and colors identical across tiles, stacked chart, donut and table.
- Put the total first in the tile row, then the parts.
- Show a percentage next to every share bar.
- Mark spend tiles as `inverse`.

## Don't

- Don't use a donut for more than six slices; fold the tail into Other.
- Don't stack series that overlap or do not sum to the total.
- Don't color categories with status tokens; a category is not a state.
- Don't drop the absolute amount and show only the share.

## Copy

- **Translate or reword through `labels`:** every string lives in `breakdown-copy.ts`; pass `labels` with any key (`{ topContributors: 'Maiores contribuintes' }`) to replace it.
- **Title:** `Cost breakdown`.
- **Description:** `How the organization’s spend splits across categories and the resources that drive it.`
- **Tile labels:** the category name only. `Total spend`, `Compute`, `Database`, `Storage`.
- **Card titles:** `Spend by category`, `Current split`, `Top contributors`.
- **Donut center label:** the period it shows. `This month`.
- **Empty state:** `No spend in this range` / `Nothing was billed to the organization in the selected period.`

## Accessibility

- The period `Select` has `aria-label="Period"`; icon-only controls name their card.
- The donut has an `aria-label` (`Current split`) and its legend lists every category with its value.
- Each `Progress` names its resource; the percentage is visible text, not only the bar.
- Amounts and shares use `tabular-nums`.

## States

- Default: the populated breakdown for the period (`v-model:period`).
- Loading: `loading` is set; every tile, both charts and the table hold their place with a `Skeleton`.
- Empty: nothing billed in the period (every kpi `0` and every list `[]`); tiles print `$0` with no delta or trend, the exports disable, and one page-level `EmptyState` replaces the stacked chart, the donut and the table.
- Error: `error` is set; one danger `Alert` under the heading names what did not load, carries the message and offers Retry; tiles show a dash over a quiet band and every region keeps its header over a quiet gray band

## Related

- `dashboard/dashboard-executive-summary` — targets and trends instead of parts.
- `dashboard/dashboard-analytics` — non-exclusive series as lines.
- `account/account-change-plan-drawer` — where a reader acts on the spend.
- `DonutChart` / `Chart` — share now, mix over time.

## Variants

- `Default` — primary (the code below)
- `Loading` — While the first response loads, every tile, both charts and the table hold their place with a Skeleton, so the grid does not reflow when data arrives.
- `Empty` — Nothing was billed in the selected period. The tiles print $0 with no delta or trend, and one bordered page-level EmptyState, No spend in this period, replaces the stacked chart, the donut and the table.
- `Error` — The request for the period failed: one danger `Alert` under the page heading names what did not load and offers Retry; the tiles read as dashes over a quiet band and every card keeps its header over a quiet gray band with no words.

Each variant is the same screen in another state: `get_block("dashboard/dashboard-breakdown", { variant })`, or the file under `blocks/dashboard/dashboard-breakdown/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Chart, { type ChartSeries } from '@aziontech/ui/chart'
  import DonutChart from '@aziontech/ui/donut-chart'
  import EmptyState from '@aziontech/ui/empty-state'
  import Hint from '@aziontech/ui/hint'
  import PageHeader from '@aziontech/ui/page-header'
  import Select from '@aziontech/ui/select'
  import StatTile from '@aziontech/ui/stat-tile'
  import { toast } from '@aziontech/ui/toast'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { type CsvColumn, downloadCsv, toCsv } from '@aziontech/ui/utils/csv'
  import { computed, ref, useId } from 'vue'

  import { BREAKDOWN_COPY, type BreakdownCopy } from './breakdown-copy'
  import ContributorsTable from './parts/contributors-table.vue'
  import SpendCard from './parts/spend-card.vue'
  import {
    sampleContributors,
    sampleKpis,
    samplePeriods,
    sampleSeries,
    sampleSplit
  } from './sample'

  /** A summary tile. */
  export type BreakdownDashboardMetric = 'total' | 'compute' | 'database' | 'storage'

  /** The figure a summary tile shows. */
  export interface BreakdownDashboardKpi {
    /** Spend this month in USD; null reads as a dash. */
    value: number | null
    /** Percent change against last month; null hides the delta. */
    delta: number | null
    /** Monthly spend over the range, drawn as the tile sparkline, null for an interval with no data. */
    trend: (number | null)[]
  }

  /** The figures of the summary tiles, by metric; a metric left out reads as a dash. */
  export type BreakdownDashboardKpis = Partial<
    Record<BreakdownDashboardMetric, BreakdownDashboardKpi>
  >

  /** One row of Top contributors. */
  export interface BreakdownDashboardContributor {
    /** Stable key. */
    id: string
    /** Position by spend, 1 for the largest. */
    rank: number
    /** The resource name. */
    name: string
    /** Icon class of the resource kind. */
    icon: string
    /** The spend category it bills to. */
    category: string
    /** Spend this month in USD. */
    amount: number
    /** Percent of the total spend. */
    share: number
    /** Percent change against last month. */
    change: number
  }

  /** A card whose data can be exported as CSV. */
  export type BreakdownDashboardCard = 'spend-by-category' | 'current-split' | 'top-contributors'

  /** Copy that replaces the English defaults, key by key. */
  export type BreakdownDashboardLabels = Partial<BreakdownCopy>

  export interface BreakdownDashboardProps {
    /** The summary tile figures. Left out, the sample renders. */
    kpis?: BreakdownDashboardKpis
    /** The months of Spend by category, one per point of each series. Left out, the sample renders. */
    periods?: string[]
    /** Monthly spend, one series per category. Left out, the sample renders. */
    series?: ChartSeries[]
    /** This month's spend by category, one value per series. Left out, the sample renders. */
    split?: ChartSeries[]
    /** The resources that cost the most this month. Left out, the sample renders. */
    contributors?: BreakdownDashboardContributor[]
    /** The period is loading: every tile, chart and the table show their skeleton. */
    loading?: boolean
    /** Why the period could not load, after the name of each card in its danger alert. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: BreakdownDashboardLabels
  }

  const props = withDefaults(defineProps<BreakdownDashboardProps>(), {
    kpis: undefined,
    periods: undefined,
    series: undefined,
    split: undefined,
    contributors: undefined,
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
    export: [event: Event, card: BreakdownDashboardCard]
  }>()

  const period = defineModel<string>('period', { default: '12m' })

  const kpisHeadingId = useId()
  const PLACEHOLDER_TREND: (number | null)[] = [null]
  const tileTrend = (trend?: (number | null)[]) => {
    if (trend?.length) return trend
    return nothing.value ? [] : PLACEHOLDER_TREND
  }

  const copy = computed<BreakdownCopy>(() => ({ ...BREAKDOWN_COPY, ...props.labels }))

  const tiles = computed<
    { metric: BreakdownDashboardMetric; label: string; description: string }[]
  >(() => [
    { metric: 'total', label: copy.value.totalSpend, description: copy.value.totalSpendHint },
    { metric: 'compute', label: copy.value.compute, description: copy.value.computeHint },
    { metric: 'database', label: copy.value.database, description: copy.value.databaseHint },
    { metric: 'storage', label: copy.value.storage, description: copy.value.storageHint }
  ])

  const blocked = computed(() => props.loading || props.error !== '')
  const kpis = computed(() => props.kpis ?? (blocked.value ? {} : sampleKpis))
  const chartPeriods = computed(() => props.periods ?? (blocked.value ? [] : samplePeriods))
  const series = computed(() => props.series ?? (blocked.value ? [] : sampleSeries))
  const split = computed(() => props.split ?? (blocked.value ? [] : sampleSplit))
  const contributors = computed(
    () => props.contributors ?? (blocked.value ? [] : sampleContributors)
  )
  const nothing = computed(
    () =>
      !blocked.value &&
      series.value.length === 0 &&
      split.value.length === 0 &&
      contributors.value.length === 0 &&
      Object.values(kpis.value).every((kpi) => !kpi?.value)
  )
  const exportable = computed(
    () =>
      !blocked.value &&
      (series.value.length > 0 || split.value.length > 0 || contributors.value.length > 0)
  )

  const periodOptions = computed(() => [
    { label: copy.value.last12Months, value: '12m' },
    { label: copy.value.last6Months, value: '6m' },
    { label: copy.value.thisYear, value: 'ytd' }
  ])

  const forms = computed(() => [
    { label: copy.value.area, value: 'area' },
    { label: copy.value.bar, value: 'bar' }
  ])

  const { formatNumber } = useLocale()

  const spendFormat = (value: number) =>
    formatNumber(value, {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1
    })

  const formatters = {
    spend: (value: number) => spendFormat(value)
  }

  const trendForm = ref('area')

  const csvColumns = (headers: Record<string, string>): CsvColumn[] =>
    Object.entries(headers).map(([id, header]) => ({ id, header }))

  interface CsvReport {
    columns: () => CsvColumn[]
    rows: () => object[]
  }

  const reports: Record<BreakdownDashboardCard, CsvReport> = {
    'spend-by-category': {
      columns: () => [
        ...csvColumns({ month: copy.value.csvMonth }),
        ...series.value.map((entry) => ({ id: entry.id, header: entry.name }))
      ],
      rows: () =>
        chartPeriods.value.map((month, index) => ({
          month,
          ...Object.fromEntries(series.value.map((entry) => [entry.id, entry.values[index] ?? '']))
        }))
    },
    'current-split': {
      columns: () => csvColumns({ category: copy.value.csvCategory, amount: copy.value.csvSpend }),
      rows: () =>
        split.value.map((entry) => ({ category: entry.name, amount: entry.values[0] ?? '' }))
    },
    'top-contributors': {
      columns: () =>
        csvColumns({
          rank: copy.value.csvRank,
          name: copy.value.csvResource,
          category: copy.value.csvCategory,
          amount: copy.value.csvSpend,
          share: copy.value.csvShare,
          change: copy.value.csvChange
        }),
      rows: () => contributors.value
    }
  }

  const periodSlug = computed(() =>
    (
      periodOptions.value.find((option) => option.value === period.value)?.label ??
      copy.value.periodFallback
    )
      .toLowerCase()
      .replaceAll(' ', '-')
  )

  const exportCsv = (event: Event, card: BreakdownDashboardCard) => {
    emit('export', event, card)
    const filename = `${card}-${periodSlug.value}.csv`
    try {
      const report = reports[card]
      downloadCsv(filename, toCsv({ columns: report.columns(), rows: report.rows() }))
      toast.success(copy.value.exported, { description: filename })
    } catch {
      toast.error(copy.value.exportFailed, {
        description: copy.value.exportFailedDescription
      })
    }
  }

  const onCardOption = (event: Event, card: BreakdownDashboardCard, value: string | number) => {
    if (value === 'export') exportCsv(event, card)
  }
</script>

<template>
  <div class="layout-boundary">
    <div class="layout-column flex flex-col gap-(--spacing-lg)">
      <PageHeader
        :title="copy.title"
        :description="copy.description"
      >
        <template #actions>
          <div class="shrink-0">
            <Select
              :options="periodOptions"
              variant="ghost"
              v-model="period"
              size="medium"
              :display-value="
                (value) =>
                  periodOptions.find((option) => option.value === value)?.label ?? String(value)
              "
            >
              <Select.Trigger :aria-label="copy.period" />
              <Select.Content />
            </Select>
          </div>
          <Button
            :label="copy.exportCsv"
            icon="az az-download"
            variant="outline"
            size="medium"
            :disabled="!exportable"
            @click="(event: MouseEvent) => exportCsv(event, 'spend-by-category')"
          />
        </template>
      </PageHeader>
      <Alert
        v-if="error"
        severity="danger"
        :label="copy.loadError(error)"
        :action-label="copy.retry"
        data-testid="dashboard-breakdown__error"
        @action="(event: MouseEvent) => emit('retry', event)"
      />

      <section
        :aria-labelledby="kpisHeadingId"
        class="flex min-w-0 flex-col gap-(--layout-group-gap)"
      >
        <h2
          :id="kpisHeadingId"
          class="text-title-sm text-(--text-default)"
        >
          {{ copy.thisMonth }}
        </h2>
        <ul class="grid grid-cols-1 gap-(--spacing-md) sm:grid-cols-2 xl:grid-cols-4">
          <li
            v-for="tile in tiles"
            :key="tile.metric"
            class="flex min-w-0 flex-col"
          >
            <StatTile
              :label="tile.label"
              :value="kpis[tile.metric]?.value ?? null"
              :format-value="formatters.spend"
              :delta="kpis[tile.metric]?.delta ?? null"
              :delta-label="copy.comparison"
              inverse
              :trend="tileTrend(kpis[tile.metric]?.trend)"
              :loading="loading"
              :error="error"
            >
              <template #aside>
                <Hint :content="tile.description" />
              </template>
            </StatTile>
          </li>
        </ul>
      </section>

      <EmptyState
        :heading-level="3"
        v-if="nothing"
        bordered
        icon="az az-chart-bar"
        :title="copy.emptyTitle"
        :description="copy.emptyDescription"
        data-testid="dashboard-breakdown__empty"
      >
        <template
          v-if="period !== '12m'"
          #actions
        >
          <Button
            :label="copy.showLast12Months"
            variant="outline"
            size="medium"
            @click="period = '12m'"
          />
        </template>
      </EmptyState>

      <div
        v-else
        class="grid grid-cols-1 gap-(--spacing-md) [--chart-grid-columns:1] lg:grid-cols-12 lg:[--chart-grid-columns:12]"
      >
        <SpendCard
          v-model:form="trendForm"
          :span="8"
          :title="copy.spendByCategory"
          :hint="copy.spendByCategoryHint"
          :forms="forms"
          :labels="labels"
          :exportable="exportable"
          :error="error"
          @select="(event, value) => onCardOption(event, 'spend-by-category', value)"
        >
          <Chart
            :series="series"
            :labels="chartPeriods"
            :format-value="formatters.spend"
            :empty-title="copy.noSpendInRange"
            :empty-description="copy.noSpendInRangeDescription"
            :loading="loading"
          >
            <Chart.Grid />
            <Chart.Axis type="y" />
            <Chart.Axis type="x" />
            <Chart.Bar
              v-if="trendForm === 'bar'"
              stacked
            />
            <Chart.Area
              v-else
              stacked
            />
            <Chart.Crosshair />
            <Chart.Tooltip />
            <Chart.Legend total />
          </Chart>
        </SpendCard>

        <SpendCard
          :span="4"
          :title="copy.currentSplit"
          :hint="copy.currentSplitHint"
          :exportable="exportable"
          :labels="labels"
          :error="error"
          @select="(event, value) => onCardOption(event, 'current-split', value)"
        >
          <DonutChart
            :series="split"
            :format-value="formatters.spend"
            :total-label="copy.thisMonth"
            :empty-title="copy.noSpendInRange"
            :empty-description="copy.noSpendInRangeDescription"
            :loading="loading"
            :aria-label="copy.currentSplit"
          />
        </SpendCard>

        <SpendCard
          :span="12"
          :title="copy.topContributors"
          :hint="copy.topContributorsHint"
          :exportable="exportable"
          :labels="labels"
          :error="error"
          @select="(event, value) => onCardOption(event, 'top-contributors', value)"
        >
          <ContributorsTable
            :contributors="contributors"
            :loading="loading"
            :labels="labels"
          />
        </SpendCard>
      </div>
    </div>
  </div>
</template>
```

## `sample.ts`

```ts
import type { ChartSeries } from '@aziontech/ui/chart'

import type {
  BreakdownDashboardContributor,
  BreakdownDashboardKpis
} from './dashboard-breakdown.vue'

export const sampleKpis: BreakdownDashboardKpis = {
  total: {
    value: 38500,
    delta: 4.05,
    trend: [27600, 28100, 29000, 29900, 31000, 31700, 32700, 33700, 34700, 35600, 37000, 38500]
  },
  compute: {
    value: 16900,
    delta: 4.32,
    trend: [11800, 12100, 12400, 12900, 13300, 13700, 14200, 14600, 15100, 15500, 16200, 16900]
  },
  database: {
    value: 9400,
    delta: 3.3,
    trend: [7200, 7300, 7500, 7600, 7800, 8000, 8100, 8300, 8600, 8800, 9100, 9400]
  },
  storage: {
    value: 6000,
    delta: 3.45,
    trend: [4100, 4300, 4400, 4600, 4800, 5000, 5100, 5300, 5500, 5600, 5800, 6000]
  }
}

export const samplePeriods: string[] = [
  'Dec',
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov'
]

export const sampleSeries: ChartSeries[] = [
  {
    id: 'compute',
    name: 'Compute',
    values: [11800, 12100, 12400, 12900, 13300, 13700, 14200, 14600, 15100, 15500, 16200, 16900]
  },
  {
    id: 'database',
    name: 'Database',
    values: [7200, 7300, 7500, 7600, 7800, 8000, 8100, 8300, 8600, 8800, 9100, 9400]
  },
  {
    id: 'storage',
    name: 'Storage',
    values: [4100, 4300, 4400, 4600, 4800, 5000, 5100, 5300, 5500, 5600, 5800, 6000]
  },
  {
    id: 'networking',
    name: 'Networking',
    values: [3000, 2900, 3100, 3200, 3400, 3300, 3500, 3700, 3600, 3800, 3900, 4100]
  },
  {
    id: 'monitoring',
    name: 'Monitoring',
    values: [1500, 1500, 1600, 1600, 1700, 1700, 1800, 1800, 1900, 1900, 2000, 2100]
  }
]

export const sampleSplit: ChartSeries[] = [
  {
    id: 'compute',
    name: 'Compute',
    values: [16900]
  },
  {
    id: 'database',
    name: 'Database',
    values: [9400]
  },
  {
    id: 'storage',
    name: 'Storage',
    values: [6000]
  },
  {
    id: 'networking',
    name: 'Networking',
    values: [4100]
  },
  {
    id: 'monitoring',
    name: 'Monitoring',
    values: [2100]
  }
]

export const sampleContributors: BreakdownDashboardContributor[] = [
  {
    id: 'web-app',
    rank: 1,
    name: 'web-app',
    icon: 'az az-server',
    category: 'Compute',
    amount: 6200,
    share: 16.1,
    change: 5.08
  },
  {
    id: 'worker-pool',
    rank: 2,
    name: 'worker-pool',
    icon: 'az az-server',
    category: 'Compute',
    amount: 5900,
    share: 15.3,
    change: 5.36
  },
  {
    id: 'orders-db',
    rank: 3,
    name: 'orders-db',
    icon: 'az az-database',
    category: 'Database',
    amount: 5400,
    share: 14,
    change: 5.88
  },
  {
    id: 'api-service',
    rank: 4,
    name: 'api-service',
    icon: 'az az-server',
    category: 'Compute',
    amount: 4800,
    share: 12.5,
    change: 2.13
  },
  {
    id: 'analytics-warehouse',
    rank: 5,
    name: 'analytics-warehouse',
    icon: 'az az-database',
    category: 'Database',
    amount: 4000,
    share: 10.4,
    change: 0
  },
  {
    id: 'media-files',
    rank: 6,
    name: 'media-files',
    icon: 'az az-folder',
    category: 'Storage',
    amount: 3700,
    share: 9.6,
    change: 8.82
  },
  {
    id: 'public-egress',
    rank: 7,
    name: 'public-egress',
    icon: 'az az-globe',
    category: 'Networking',
    amount: 2600,
    share: 6.8,
    change: 4
  },
  {
    id: 'backups',
    rank: 8,
    name: 'backups',
    icon: 'az az-folder',
    category: 'Storage',
    amount: 2300,
    share: 6,
    change: -4.17
  },
  {
    id: 'logs-pipeline',
    rank: 9,
    name: 'logs-pipeline',
    icon: 'az az-chart-line',
    category: 'Monitoring',
    amount: 2100,
    share: 5.5,
    change: 5
  },
  {
    id: 'load-balancer',
    rank: 10,
    name: 'load-balancer',
    icon: 'az az-globe',
    category: 'Networking',
    amount: 1500,
    share: 3.9,
    change: 7.14
  }
]
```

## `breakdown-copy.ts`

```ts
export const BREAKDOWN_COPY = {
  title: 'Cost breakdown',
  description:
    'How the organization’s spend splits across categories and the resources that drive it.',
  period: 'Period',
  last12Months: 'Last 12 months',
  last6Months: 'Last 6 months',
  thisYear: 'This year',
  periodFallback: 'period',
  exportCsv: 'Export CSV',
  loadError: (error: string) => `Couldn't load the cost breakdown. ${error}`,
  retry: 'Retry',
  exported: 'CSV exported.',
  exportFailed: 'The CSV could not be exported.',
  exportFailedDescription: 'Try again in a moment.',

  thisMonth: 'This month',
  comparison: 'vs last month',
  totalSpend: 'Total spend',
  totalSpendHint: 'Everything billed to the organization this month.',
  compute: 'Compute',
  computeHint: 'Spend on compute this month, the share of the total it carries.',
  database: 'Database',
  databaseHint: 'Spend on database this month, the share of the total it carries.',
  storage: 'Storage',
  storageHint: 'Spend on storage this month, the share of the total it carries.',

  emptyTitle: 'No spend in this period',
  emptyDescription:
    'Nothing was billed to the organization yet. Spend by category, the split and the top contributors fill in once a resource runs.',
  showLast12Months: 'Show the last 12 months',
  noSpendInRange: 'No spend in this range',
  noSpendInRangeDescription: 'Nothing was billed to the organization in the selected period.',

  spendByCategory: 'Spend by category',
  spendByCategoryHint:
    'Monthly spend stacked by category over the period picked in the header; the top edge is the total. Legend totals sum the whole range.',
  area: 'Area',
  bar: 'Bar',
  chartForm: 'Chart form',
  chartFormFor: (title: string) => `Chart form for ${title}`,
  moreOptionsFor: (title: string) => `More options for ${title}`,

  currentSplit: 'Current split',
  currentSplitHint: 'This month’s spend by category, with the total in the center.',

  topContributors: 'Top contributors',
  topContributorsHint:
    'The resources that cost the most this month, their share of the total and the change against last month.',
  rankColumn: 'Rank',
  nameColumn: 'Name',
  categoryColumn: 'Category',
  amountColumn: 'Amount',
  shareColumn: 'Share of total',
  changeColumn: 'Change',
  shareOfTotal: (name: string) => `${name} share of total`,

  csvMonth: 'Month',
  csvCategory: 'Category',
  csvSpend: 'Spend (USD)',
  csvRank: 'Rank',
  csvResource: 'Resource',
  csvShare: 'Share (%)',
  csvChange: 'Change (%)'
}

export type BreakdownCopy = typeof BREAKDOWN_COPY
```

## `parts/contributors-table.vue`

```ts
<script setup lang="ts">
  import DataTable, { type TableColumn } from '@aziontech/ui/data-table'
  import EmptyState from '@aziontech/ui/empty-state'
  import Progress from '@aziontech/ui/progress'
  import TableCellCategory from '@aziontech/ui/table-cell-category'
  import Tag from '@aziontech/ui/tag'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { BREAKDOWN_COPY, type BreakdownCopy } from '../breakdown-copy'
  import type { BreakdownDashboardContributor } from '../dashboard-breakdown.vue'

  export interface ContributorsTableProps {
    /** The resources that cost the most this month. */
    contributors: BreakdownDashboardContributor[]
    /** The rows are loading. */
    loading: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<BreakdownCopy>
  }

  const props = withDefaults(defineProps<ContributorsTableProps>(), { labels: () => ({}) })

  const copy = computed<BreakdownCopy>(() => ({ ...BREAKDOWN_COPY, ...props.labels }))

  const contributorColumns = computed<TableColumn[]>(() => [
    {
      accessorKey: 'rank',
      header: copy.value.rankColumn,
      align: 'start',
      sortable: true,
      minWidth: 64
    },
    {
      accessorKey: 'name',
      header: copy.value.nameColumn,
      align: 'start',
      sortable: true,
      principal: true,
      grow: 2
    },
    {
      accessorKey: 'category',
      header: copy.value.categoryColumn,
      align: 'start',
      sortable: true,
      minWidth: 120
    },
    {
      accessorKey: 'amount',
      header: copy.value.amountColumn,
      align: 'end',
      sortable: true,
      minWidth: 104
    },
    {
      accessorKey: 'share',
      header: copy.value.shareColumn,
      align: 'start',
      sortable: true,
      minWidth: 160
    },
    {
      accessorKey: 'change',
      header: copy.value.changeColumn,
      align: 'end',
      sortable: true,
      minWidth: 104
    }
  ])

  const { formatNumber } = useLocale()
  const fixed = (value: number, digits: number) =>
    formatNumber(value, { minimumFractionDigits: digits, maximumFractionDigits: digits })

  const formatters = {
    amount: (value: number) =>
      formatNumber(value, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }),
    share: (value: number) => `${fixed(value, 1)}%`,
    change: (value: number) => `${value > 0 ? '+' : ''}${fixed(value, 1)}%`
  }
</script>

<template>
  <DataTable
    :data="contributors"
    :columns="contributorColumns"
    row-key="id"
    sortable
    density="compact"
    stackable
    bordered
    :loading="loading"
  >
    <template #empty>
      <EmptyState
        size="small"
        icon="az az-chart-bar"
        :title="copy.noSpendInRange"
        :description="copy.noSpendInRangeDescription"
      />
    </template>

    <template #cell-rank="{ row }">
      <span class="tabular-nums text-(--text-muted)">{{ row.rank }}</span>
    </template>

    <template #cell-name="{ row }">
      <div class="flex min-w-0 items-center gap-(--spacing-xs)">
        <i
          :class="row.icon"
          class="shrink-0 text-body-lg text-(--text-muted)"
          aria-hidden="true"
        />
        <span class="truncate">{{ row.name }}</span>
      </div>
    </template>

    <template #cell-category="{ row }">
      <TableCellCategory :label="row.category" />
    </template>

    <template #cell-amount="{ row }">
      <span class="tabular-nums">{{ formatters.amount(row.amount) }}</span>
    </template>

    <template #cell-share="{ row }">
      <div class="flex w-full min-w-0 items-center gap-(--spacing-sm)">
        <div class="w-16 shrink-0">
          <Progress
            :value="row.share"
            size="small"
            :aria-label="copy.shareOfTotal(row.name)"
          />
        </div>
        <span class="tabular-nums">{{ formatters.share(row.share) }}</span>
      </div>
    </template>

    <template #cell-change="{ row }">
      <Tag
        :label="formatters.change(row.change)"
        :severity="row.change > 0 ? 'danger' : row.change < 0 ? 'success' : 'neutral'"
        :icon="
          row.change > 0
            ? 'az az-arrow-up-right rtl:-scale-x-100'
            : row.change < 0
              ? 'az az-arrow-down-right'
              : 'az az-minus'
        "
        size="small"
      />
    </template>
  </DataTable>
</template>
```

## `parts/spend-card.vue`

```ts
<script setup lang="ts">
  import ChartCard from '@aziontech/ui/chart-card'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import Hint from '@aziontech/ui/hint'
  import IconButton from '@aziontech/ui/icon-button'
  import ToggleGroup, { type ToggleGroupOption } from '@aziontech/ui/toggle-group'
  import { computed } from 'vue'

  import { BREAKDOWN_COPY, type BreakdownCopy } from '../breakdown-copy'
  import { useNarrowViewport } from '../composables/use-narrow-viewport'

  export interface SpendCardProps {
    /** Columns of the 12-column grid the card spans. */
    span: number
    /** The card title; its lower case names the card in the error alert. */
    title: string
    /** One sentence on what the card shows. */
    hint: string
    /** The chart forms of the header toggle; empty hides it. */
    forms?: ToggleGroupOption[]
    /** Export CSV can run. */
    exportable: boolean
    /** Why the period could not load; shows a danger alert with Retry. */
    error: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<BreakdownCopy>
  }

  const props = withDefaults(defineProps<SpendCardProps>(), {
    forms: () => [],
    labels: () => ({})
  })

  const emit = defineEmits<{
    select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  const form = defineModel<string>('form', { default: '' })

  defineSlots<{ default(): unknown }>()

  const copy = computed<BreakdownCopy>(() => ({ ...BREAKDOWN_COPY, ...props.labels }))

  const narrow = useNarrowViewport('(width < 40rem)')

  const FORM_PREFIX = 'form:'

  const onSelect = (event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue) => {
    const picked =
      typeof value === 'string' && value.startsWith(FORM_PREFIX)
        ? props.forms.find((option) => `${FORM_PREFIX}${option.value}` === value)
        : undefined
    if (picked) form.value = String(picked.value)
    else emit('select', event, value)
  }
</script>

<template>
  <ChartCard :span="span">
    <ChartCard.Header>
      <span class="inline-flex min-w-0 flex-1 items-center gap-(--spacing-2xs)">
        <ChartCard.Title>{{ title }}</ChartCard.Title>
        <Hint :content="hint" />
      </span>
      <ChartCard.Action>
        <div
          v-if="forms.length"
          class="hidden sm:flex"
        >
          <ToggleGroup
            v-model="form"
            :options="forms"
            size="small"
            :aria-label="copy.chartFormFor(title)"
          />
        </div>
        <DropdownMenu
          side="bottom"
          align="end"
          @select="onSelect"
        >
          <DropdownMenu.Trigger>
            <IconButton
              icon="az az-ellipsis"
              variant="ghost"
              size="small"
              :aria-label="copy.moreOptionsFor(title)"
            />
          </DropdownMenu.Trigger>
          <DropdownMenu.Group
            v-if="narrow && forms.length"
            :label="copy.chartForm"
          >
            <DropdownMenu.Item
              v-for="option in forms"
              :key="String(option.value)"
              type="radio"
              :value="`${FORM_PREFIX}${option.value}`"
              :label="String(option.label ?? option.value)"
              :selected="form === String(option.value)"
            />
          </DropdownMenu.Group>
          <DropdownMenu.Group>
            <DropdownMenu.Item
              value="export"
              :label="copy.exportCsv"
              :disabled="!exportable"
            />
          </DropdownMenu.Group>
        </DropdownMenu>
      </ChartCard.Action>
    </ChartCard.Header>
    <ChartCard.Content>
      <div
        v-if="error"
        data-slot="unavailable-band"
        aria-hidden="true"
        class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
      />
      <slot v-else />
    </ChartCard.Content>
  </ChartCard>
</template>
```

## `composables/use-narrow-viewport.ts`

```ts
import { computed, type ComputedRef, onMounted, onScopeDispose, ref } from 'vue'

export function useNarrowViewport(query: string): ComputedRef<boolean> {
  const narrow = ref(false)
  let media: MediaQueryList | null = null
  const onChange = (event: MediaQueryListEvent) => {
    narrow.value = event.matches
  }
  onMounted(() => {
    media = globalThis.matchMedia?.(query) ?? null
    if (!media) return
    narrow.value = media.matches
    media.addEventListener('change', onChange)
  })
  onScopeDispose(() => media?.removeEventListener('change', onChange))
  return computed(() => narrow.value)
}
```
