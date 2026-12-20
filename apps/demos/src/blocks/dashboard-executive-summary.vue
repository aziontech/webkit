<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Chart, { type ChartSeries } from '@aziontech/ui/chart'
  import ChartCard from '@aziontech/ui/chart-card'
  import EmptyState from '@aziontech/ui/empty-state'
  import Hint from '@aziontech/ui/hint'
  import PageHeader from '@aziontech/ui/page-header'
  import Select from '@aziontech/ui/select'
  import StatTile from '@aziontech/ui/stat-tile'
  import Tag, { type TagSeverity } from '@aziontech/ui/tag'
  import { toast } from '@aziontech/ui/toast'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { type CsvColumn, downloadCsv, toCsv } from '@aziontech/ui/utils/csv'
  import { computed, ref } from 'vue'

  import { EXECUTIVE_SUMMARY_COPY, type ExecutiveSummaryCopy } from './dashboard-executive-summary.executive-summary-copy'
  import { scorecardTiles, trendCharts } from './dashboard-executive-summary.executive-summary-metrics'
  import {
    sampleGoals,
    sampleKpis,
    sampleLabels,
    sampleNotes,
    sampleQuarters,
    sampleTrends
  } from './dashboard-executive-summary.sample'
  import CommentaryCard from './dashboard-executive-summary-commentary-card.vue'
  import GoalsCard from './dashboard-executive-summary-goals-card.vue'

  /** A scorecard tile and its twelve-month trend. */
  export type ExecutiveSummaryDashboardMetric =
    | 'revenue'
    | 'active-users'
    | 'retention'
    | 'nps'
    | 'uptime'
    | 'cost-per-request'

  /** How a figure is written. */
  export type ExecutiveSummaryDashboardFormat =
    | 'currency'
    | 'count'
    | 'percentage'
    | 'uptime'
    | 'score'
    | 'cost'

  /** The figure a scorecard tile shows. */
  export interface ExecutiveSummaryDashboardKpi {
    /** The figure for the quarter; null reads as a dash. */
    value: number | null
    /** Percent change against last quarter; null hides the delta. */
    delta: number | null
  }

  /** The scorecard figures, by metric; a metric left out reads as a dash. */
  export type ExecutiveSummaryDashboardKpis = Partial<
    Record<ExecutiveSummaryDashboardMetric, ExecutiveSummaryDashboardKpi>
  >

  /** A labelled status tag. */
  export interface ExecutiveSummaryDashboardStatus {
    /** The tag text. */
    label: string
    /** The tag color. */
    severity: TagSeverity
  }

  /** One row of the quarter goals. */
  export interface ExecutiveSummaryDashboardGoal {
    /** Stable key. */
    id: string
    /** What the goal measures. */
    label: string
    /** Where it stands now. */
    current: number
    /** Where it should end the quarter. */
    target: number
    /** How the current and target figures are written. */
    format: ExecutiveSummaryDashboardFormat
    /** On track, at risk or off track. */
    status: ExecutiveSummaryDashboardStatus
  }

  /** The change tag in a trend card header. */
  export interface ExecutiveSummaryDashboardChange extends ExecutiveSummaryDashboardStatus {
    /** Icon class of the direction arrow. */
    icon: string
  }

  /** The data of one trend card. */
  export interface ExecutiveSummaryDashboardTrend {
    /** One value per month label. */
    values: (number | null)[]
    /** The change over the twelve months; null hides the tag. */
    change: ExecutiveSummaryDashboardChange | null
  }

  /** The trend cards' data, by metric; a metric left out shows its empty state. */
  export type ExecutiveSummaryDashboardTrends = Partial<
    Record<ExecutiveSummaryDashboardMetric, ExecutiveSummaryDashboardTrend>
  >

  /** One note in Commentary. */
  export interface ExecutiveSummaryDashboardNote {
    /** Stable key. */
    id: string
    /** Who wrote it. */
    author: string
    /** The avatar initials. */
    initials: string
    /** The person's photo URL; empty shows the initials. */
    avatar?: string
    /** The author's role. */
    role: string
    /** When it was written, as an ISO date. */
    date: string
    /** The same date, formatted for reading. */
    dateLabel: string
    /** The note itself. */
    body: string
  }

  /** One quarter the picker offers. */
  export interface ExecutiveSummaryDashboardQuarter {
    /** The key the quarter model holds, such as 2026-q3. */
    value: string
    /** The quarter as the reader reads it, in their language. */
    label: string
  }

  /** Copy that replaces the English defaults, key by key. */
  export type ExecutiveSummaryDashboardLabels = Partial<ExecutiveSummaryCopy>

  export interface ExecutiveSummaryDashboardProps {
    /** The scorecard figures. Left out, the sample renders. */
    kpis?: ExecutiveSummaryDashboardKpis
    /** The quarter goals. Left out, the sample renders. */
    goals?: ExecutiveSummaryDashboardGoal[]
    /** The month periods on the x axis of the trend charts. Left out, the sample renders. */
    periods?: string[]
    /** The trend cards' values and change tags. Left out, the sample renders. */
    trends?: ExecutiveSummaryDashboardTrends
    /** The notes from the leads, newest first. Left out, the sample renders. */
    notes?: ExecutiveSummaryDashboardNote[]
    /** The quarters the picker offers, newest first. Left out, the sample quarters show. */
    quarters?: ExecutiveSummaryDashboardQuarter[]
    /** The quarter is loading: every region shows its skeleton. */
    loading?: boolean
    /** Why the quarter could not load; one danger alert under the heading shows it with Try again and every card shows a quiet band. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: ExecutiveSummaryDashboardLabels
  }

  const props = withDefaults(defineProps<ExecutiveSummaryDashboardProps>(), {
    kpis: undefined,
    goals: undefined,
    periods: undefined,
    trends: undefined,
    notes: undefined,
    quarters: undefined,
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
    export: [event: MouseEvent]
  }>()

  const quarter = defineModel<string>('quarter', { default: '2026-q3' })

  const copy = computed<ExecutiveSummaryCopy>(() => ({
    ...EXECUTIVE_SUMMARY_COPY,
    ...props.labels
  }))
  const comparison = computed(() => copy.value.comparison)
  const tiles = computed(() => scorecardTiles(copy.value))
  const activeIndex = ref<number | null>(null)

  const quarters = computed(() => props.quarters ?? sampleQuarters)
  const quarterLabel = (value: string) =>
    quarters.value.find((option) => option.value === value)?.label ?? value
  const quarterName = computed(() => quarterLabel(quarter.value))

  const blocked = computed(() => props.loading || props.error !== '')
  const kpis = computed(() => props.kpis ?? (blocked.value ? {} : sampleKpis))
  const goals = computed(() => props.goals ?? (blocked.value ? [] : sampleGoals))
  const months = computed(() => props.periods ?? (blocked.value ? [] : sampleLabels))
  const trendData = computed(() => props.trends ?? (blocked.value ? {} : sampleTrends))
  const notes = computed(() => props.notes ?? (blocked.value ? [] : sampleNotes))
  const nothing = computed(
    () =>
      !blocked.value &&
      goals.value.length === 0 &&
      notes.value.length === 0 &&
      Object.values(trendData.value).every((trend) => !trend?.values.length) &&
      Object.values(kpis.value).every((kpi) => kpi?.value == null)
  )
  const laterQuarter = computed(() => {
    const index = quarters.value.findIndex((option) => option.value === quarter.value)
    return index > 0 ? quarters.value[index - 1] : undefined
  })
  const showLaterQuarter = () => {
    if (laterQuarter.value) quarter.value = laterQuarter.value.value
  }

  const trendCards = computed(() =>
    trendCharts(copy.value).map((chart) => {
      const data = trendData.value[chart.metric]
      const series: ChartSeries[] = data
        ? [{ id: chart.metric, name: chart.title, values: data.values }]
        : []
      return { ...chart, change: data?.change ?? null, series }
    })
  )

  const exportable = computed(
    () =>
      !blocked.value &&
      (goals.value.length > 0 || Object.values(kpis.value).some((kpi) => kpi?.value != null))
  )

  const { formatNumber } = useLocale()
  const fixed = (value: number, digits: number) =>
    formatNumber(value, { minimumFractionDigits: digits, maximumFractionDigits: digits })

  const compact = (value: number) =>
    formatNumber(value, { notation: 'compact', maximumFractionDigits: 1 })

  const money = (value: number) =>
    formatNumber(value, {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 2
    })

  const formatters: Record<ExecutiveSummaryDashboardFormat, (value: number) => string> = {
    currency: (value) => money(value),
    count: (value) => compact(value),
    percentage: (value) => `${fixed(value, 0)}%`,
    uptime: (value) => `${fixed(value, 2)}%`,
    score: (value) => fixed(value, 0),
    cost: (value) =>
      formatNumber(value, {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 4,
        maximumFractionDigits: 4
      })
  }

  const reportColumns = (): CsvColumn[] =>
    Object.entries({
      section: copy.value.csvSection,
      metric: copy.value.csvMetric,
      value: copy.value.csvValue,
      detail: copy.value.csvDetail
    }).map(([id, header]) => ({ id, header }))

  const reportRows = () => [
    ...tiles.value.map((tile) => {
      const kpi = kpis.value[tile.metric]
      return {
        section: copy.value.csvScorecard,
        metric: tile.label,
        value: kpi?.value == null ? '' : formatters[tile.format](kpi.value),
        detail: kpi?.delta == null ? '' : copy.value.csvDelta(kpi.delta, comparison.value)
      }
    }),
    ...goals.value.map((goal) => ({
      section: copy.value.csvGoals,
      metric: goal.label,
      value: formatters[goal.format](goal.current),
      detail: copy.value.csvTarget(formatters[goal.format](goal.target), goal.status.label)
    }))
  ]

  const exportCsv = (event: MouseEvent) => {
    emit('export', event)
    const filename = `executive-summary-${quarter.value}.csv`
    try {
      downloadCsv(filename, toCsv({ columns: reportColumns(), rows: reportRows() }))
      toast.success(copy.value.exported, { description: filename })
    } catch {
      toast.error(copy.value.exportFailed, { description: copy.value.exportFailedDescription })
    }
  }

  const TRENDS_GRID_CLASS =
    'grid min-w-0 grid-cols-1 gap-(--spacing-md) [--chart-grid-columns:1] @min-[48rem]/dashboard:grid-cols-2 ' +
    '@min-[48rem]/dashboard:[--chart-grid-columns:2] @min-[80rem]/dashboard:col-span-8'
</script>

<template>
  <div
    data-block="dashboard/dashboard-executive-summary"
    class="@container/dashboard layout-boundary flex flex-1 flex-col"
  >
    <div class="layout-column flex min-h-full flex-1 flex-col gap-(--layout-group-gap)">
      <PageHeader
        :title="copy.title"
        :description="copy.description"
      >
        <template #actions>
          <div class="shrink-0">
            <Select
              :options="quarters"
              variant="ghost"
              v-model="quarter"
              size="medium"
              :display-value="(value) => quarterLabel(String(value))"
            >
              <Select.Trigger :aria-label="copy.quarter" />
              <Select.Content />
            </Select>
          </div>
          <Button
            :label="copy.export"
            variant="outline"
            size="medium"
            icon="az az-download"
            :disabled="!exportable"
            @click="exportCsv"
          />
        </template>
      </PageHeader>
      <Alert
        v-if="error"
        severity="danger"
        :label="copy.loadError(error)"
        :action-label="copy.retry"
        data-testid="dashboard-executive-summary__error"
        @action="(event: MouseEvent) => emit('retry', event)"
      />

      <section :aria-label="copy.scorecard">
        <ul
          class="grid grid-cols-1 gap-(--spacing-md) @min-[40rem]/dashboard:grid-cols-2 @min-[64rem]/dashboard:grid-cols-3 @min-[80rem]/dashboard:grid-cols-6"
        >
          <li
            v-for="tile in tiles"
            :key="tile.metric"
            class="flex min-w-0 flex-col"
          >
            <StatTile
              :label="tile.label"
              :value="kpis[tile.metric]?.value ?? null"
              :format-value="formatters[tile.format]"
              :delta="kpis[tile.metric]?.delta ?? null"
              :delta-label="comparison"
              :inverse="tile.inverse"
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
        v-if="nothing"
        bordered
        class="flex-1"
        icon="az az-chart-line"
        :title="copy.emptyTitle(quarterName)"
        :description="copy.emptyDescription"
        data-testid="dashboard-executive-summary__empty"
      >
        <template
          v-if="laterQuarter"
          #actions
        >
          <Button
            :label="copy.showQuarter(laterQuarter.label)"
            variant="outline"
            size="medium"
            @click="showLaterQuarter"
          />
        </template>
      </EmptyState>

      <div
        v-else
        class="grid grid-cols-1 items-start gap-(--spacing-md) @min-[80rem]/dashboard:grid-cols-12"
      >
        <section
          :aria-label="copy.trends"
          :class="TRENDS_GRID_CLASS"
        >
          <ChartCard
            v-for="trend in trendCards"
            :key="trend.metric"
            :span="1"
          >
            <ChartCard.Header>
              <span class="inline-flex min-w-0 items-center gap-(--spacing-2xs)">
                <ChartCard.Title>{{ trend.title }}</ChartCard.Title>
                <Hint :content="trend.description" />
              </span>
              <ChartCard.Action>
                <span
                  v-if="trend.change && !loading"
                  class="text-label-sm text-(--text-muted)"
                  >{{ copy.overMonths(months.length) }}</span
                >
                <Tag
                  v-if="trend.change && !loading"
                  :label="trend.change.label"
                  :severity="trend.change.severity"
                  :icon="trend.change.icon"
                  size="small"
                />
              </ChartCard.Action>
            </ChartCard.Header>
            <ChartCard.Content>
              <div
                v-if="error"
                data-slot="unavailable-band"
                aria-hidden="true"
                class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
              />
              <Chart
                v-else
                v-model:active-index="activeIndex"
                :series="trend.series"
                :labels="months"
                :min="trend.min"
                :format-value="formatters[trend.format]"
                :height="160"
                :empty-title="copy.chartEmptyTitle(quarterName)"
                :empty-description="copy.chartEmptyDescription"
                :loading="loading"
              >
                <Chart.Grid />
                <Chart.Axis type="y" />
                <Chart.Axis
                  type="x"
                  :ticks="4"
                />
                <Chart.Area v-if="trend.mark === 'area'" />
                <Chart.Line v-else />
                <Chart.Crosshair />
                <Chart.Tooltip />
              </Chart>
            </ChartCard.Content>
          </ChartCard>
        </section>

        <div class="flex min-w-0 flex-col gap-(--spacing-md) @min-[80rem]/dashboard:col-span-4">
          <GoalsCard
            :quarter="quarterName"
            :goals="goals"
            :formatters="formatters"
            :loading="loading"
            :error="error"
            :labels="labels"
          />

          <CommentaryCard
            :quarter="quarterName"
            :notes="notes"
            :loading="loading"
            :error="error"
            :labels="labels"
          />
        </div>
      </div>
    </div>
  </div>
</template>
