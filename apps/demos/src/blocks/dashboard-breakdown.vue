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

  import { BREAKDOWN_COPY, type BreakdownCopy } from './dashboard-breakdown.breakdown-copy'
  import {
    sampleContributors,
    sampleKpis,
    samplePeriods,
    sampleSeries,
    sampleSplit
  } from './dashboard-breakdown.sample'
  import ContributorsTable from './dashboard-breakdown-contributors-table.vue'
  import SpendCard from './dashboard-breakdown-spend-card.vue'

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
    /** Why the period could not load; one danger alert under the heading shows it with Try again and every card shows a quiet band. */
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
  <div
    data-block="dashboard/dashboard-breakdown"
    class="@container/dashboard layout-boundary flex flex-1 flex-col"
  >
    <div class="layout-column flex min-h-full flex-1 flex-col gap-(--spacing-lg)">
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
        <ul
          class="grid grid-cols-1 gap-(--spacing-md) @min-[40rem]/dashboard:grid-cols-2 @min-[80rem]/dashboard:grid-cols-4"
        >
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
        class="flex-1"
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
        class="grid grid-cols-1 gap-(--spacing-md) [--chart-grid-columns:1] @min-[64rem]/dashboard:grid-cols-12 @min-[64rem]/dashboard:[--chart-grid-columns:12]"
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
