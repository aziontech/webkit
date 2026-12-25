<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import type { BarListItem } from '@aziontech/ui/bar-list'
  import BarList from '@aziontech/ui/bar-list'
  import Button from '@aziontech/ui/button'
  import Chart, { type ChartSeries } from '@aziontech/ui/chart'
  import ConfigProvider from '@aziontech/ui/config-provider'
  import EmptyState from '@aziontech/ui/empty-state'
  import Hint from '@aziontech/ui/hint'
  import PageHeader from '@aziontech/ui/page-header'
  import type { PropertyFilterQuery } from '@aziontech/ui/property-filter'
  import Select from '@aziontech/ui/select'
  import type { SeverityTagSeverity } from '@aziontech/ui/severity-tag'
  import StatTile from '@aziontech/ui/stat-tile'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, ref } from 'vue'

  import { ALERTS_COPY, type AlertsCopy } from './dashboard-alerts.alerts-copy'
  import {
    sampleAlerts,
    sampleEntities,
    sampleKpis,
    sampleNow,
    sampleOpenByLevel,
    samplePeriods,
    sampleSeries,
    sampleTypes
  } from './dashboard-alerts.sample'
  import AlertsCard from './dashboard-alerts-alerts-card.vue'
  import EntityTable from './dashboard-alerts-entity-table.vue'
  import OpenAlertTable from './dashboard-alerts-open-alert-table.vue'
  import OpenBySeverity from './dashboard-alerts-open-by-severity.vue'

  /** A summary tile. */
  export type AlertsDashboardMetric = 'open' | 'critical-high' | 'raised' | 'false-positives'

  /** The figure a summary tile shows. */
  export interface AlertsDashboardKpi {
    /** The figure for the period; null reads as a dash. */
    value: number | null
    /** Percent change against the previous period; null hides the delta. */
    delta: number | null
  }

  /** The figures of the summary tiles, by metric; a metric left out reads as a dash. */
  export type AlertsDashboardKpis = Partial<Record<AlertsDashboardMetric, AlertsDashboardKpi>>

  /** One row of Open by severity. */
  export interface AlertsDashboardLevelCount {
    /** The severity level. */
    id: SeverityTagSeverity
    /** Open alerts at this level. */
    count: number
  }

  /** One row of Highest risk. */
  export interface AlertsDashboardEntity {
    /** Stable key. */
    id: string
    /** The user, device or service account. */
    name: string
    /** What kind of entity it is, shown as a neutral tag. */
    type: string
    /** Risk score from 0 to 100. */
    score: number
    /** The severity of its worst open alert. */
    level: SeverityTagSeverity
    /** How many alerts name it and are open. */
    alerts: number
  }

  /** Where an open alert stands. */
  export type AlertsDashboardAlertStatus = 'open' | 'investigating'

  /** One row of Open alerts. */
  export interface AlertsDashboardAlert {
    /** Stable key. */
    id: string
    /** The severity level. */
    level: SeverityTagSeverity
    /** Sort key of the level, 5 for critical down to 1 for info. */
    rank: number
    /** What raised it. */
    title: string
    /** The entity it names. */
    entity: string
    /** When it was opened, as an ISO 8601 string or a Date; the table formats it for the locale. */
    opened: string | Date
    /** Where it stands. */
    status: AlertsDashboardAlertStatus
  }

  /** Copy that replaces the English defaults, key by key. */
  export type AlertsDashboardLabels = Partial<AlertsCopy>

  export interface AlertsDashboardProps {
    /** The summary tile figures. Left out, the sample renders. */
    kpis?: AlertsDashboardKpis
    /** The days of Alerts per day, one per point of each series. Left out, the sample renders. */
    periods?: string[]
    /** Alerts per day, one series per severity level. Left out, the sample renders. */
    series?: ChartSeries[]
    /** Open alerts by severity level. Left out, the sample renders. */
    openByLevel?: AlertsDashboardLevelCount[]
    /** Alerts raised in the period, by type. Left out, the sample renders. */
    types?: BarListItem[]
    /** The entities with the highest risk score. Left out, the sample renders. */
    entities?: AlertsDashboardEntity[]
    /** Every open alert, most severe first. Left out, the sample renders. */
    alerts?: AlertsDashboardAlert[]
    /** The moment the Opened times count from. Left out, the sample clock with the sample alerts, the real clock with your alerts. */
    now?: Date
    /** Shows a filter by severity, alert, entity and status above Open alerts, bound to v-model:query. */
    filterable?: boolean
    /** The period is loading: every region shows its skeleton. */
    loading?: boolean
    /** Why the period could not load; one danger alert under the heading shows it with Try again and every region shows a quiet band. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: AlertsDashboardLabels
  }

  const props = withDefaults(defineProps<AlertsDashboardProps>(), {
    kpis: undefined,
    periods: undefined,
    series: undefined,
    openByLevel: undefined,
    types: undefined,
    entities: undefined,
    alerts: undefined,
    now: undefined,
    filterable: false,
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
  }>()

  const period = defineModel<string>('period', { default: '30d' })
  const query = defineModel<PropertyFilterQuery>('query', {
    default: () => ({ tokens: [], operation: 'and' })
  })

  type FigureFormat = 'count' | 'percentage'

  const activeIndex = ref<number | null>(null)

  const copy = computed<AlertsCopy>(() => ({ ...ALERTS_COPY, ...props.labels }))

  const periodOptions = computed(() => [
    { value: '7d', label: copy.value.last7Days },
    { value: '30d', label: copy.value.last30Days },
    { value: '90d', label: copy.value.last90Days }
  ])

  const periodPhrase = computed(() => {
    const nouns: Record<string, string> = {
      '7d': copy.value.last7DaysNoun,
      '30d': copy.value.last30DaysNoun,
      '90d': copy.value.last90DaysNoun
    }
    return nouns[period.value] ?? copy.value.thisPeriod
  })

  const tiles = computed<
    {
      metric: AlertsDashboardMetric
      label: string
      description: string
      format: FigureFormat
    }[]
  >(() => [
    { metric: 'open', label: copy.value.open, description: copy.value.openHint, format: 'count' },
    {
      metric: 'critical-high',
      label: copy.value.criticalHighOpen,
      description: copy.value.criticalHighOpenHint,
      format: 'count'
    },
    {
      metric: 'raised',
      label: copy.value.raised,
      description: copy.value.raisedHint,
      format: 'count'
    },
    {
      metric: 'false-positives',
      label: copy.value.falsePositives,
      description: copy.value.falsePositivesHint,
      format: 'percentage'
    }
  ])

  const blocked = computed(() => props.loading || props.error !== '')
  const kpis = computed(() => props.kpis ?? (blocked.value ? {} : sampleKpis))
  const chartPeriods = computed(() => props.periods ?? (blocked.value ? [] : samplePeriods))
  const series = computed(() => props.series ?? (blocked.value ? [] : sampleSeries))
  const openByLevel = computed(() => props.openByLevel ?? (blocked.value ? [] : sampleOpenByLevel))
  const types = computed(() => props.types ?? (blocked.value ? [] : sampleTypes))
  const entities = computed(() => props.entities ?? (blocked.value ? [] : sampleEntities))
  const alerts = computed(() => props.alerts ?? (blocked.value ? [] : sampleAlerts))
  const clock = computed(() => props.now ?? (props.alerts || blocked.value ? undefined : sampleNow))

  const nothing = computed(
    () =>
      !blocked.value &&
      series.value.length === 0 &&
      openByLevel.value.every((level) => level.count === 0) &&
      types.value.length === 0 &&
      entities.value.length === 0 &&
      alerts.value.length === 0 &&
      Object.values(kpis.value).every((kpi) => !kpi?.value)
  )

  const { formatNumber } = useLocale()
  const fixed = (value: number, digits: number) =>
    formatNumber(value, { minimumFractionDigits: digits, maximumFractionDigits: digits })

  const compact = (value: number) =>
    formatNumber(value, { notation: 'compact', maximumFractionDigits: 1 })

  const formatters: Record<FigureFormat, (value: number) => string> = {
    count: (value) => compact(value),
    percentage: (value) => `${fixed(value, 0)}%`
  }

  const retry = (event: MouseEvent) => emit('retry', event)
</script>

<template>
  <div
    data-block="dashboard/dashboard-alerts"
    class="@container/dashboard layout-boundary flex flex-1 flex-col"
  >
    <ConfigProvider
      :now="clock"
      class="flex flex-1 flex-col"
    >
      <div class="layout-column flex min-h-full flex-1 flex-col gap-(--layout-group-gap)">
        <PageHeader
          :title="copy.title"
          :description="copy.description"
        >
          <template #actions>
            <div class="shrink-0">
              <Select
                :options="periodOptions"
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
          </template>
        </PageHeader>
        <Alert
          v-if="error"
          severity="danger"
          :label="copy.loadError(error)"
          :action-label="copy.retry"
          data-testid="dashboard-alerts__error"
          @action="retry"
        />

        <section :aria-label="copy.summary">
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
                :format-value="formatters[tile.format]"
                :delta="kpis[tile.metric]?.delta ?? null"
                :delta-label="copy.comparison"
                inverse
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
          icon="az az-bell"
          :title="copy.emptyTitle(periodPhrase)"
          :description="copy.emptyDescription"
          data-testid="dashboard-alerts__empty"
        >
          <template
            v-if="period !== '90d'"
            #actions
          >
            <Button
              :label="copy.showLast90Days"
              variant="outline"
              size="medium"
              @click="period = '90d'"
            />
          </template>
        </EmptyState>

        <div
          v-else
          class="grid grid-cols-1 items-stretch gap-(--spacing-md) [--chart-grid-columns:1] @min-[64rem]/dashboard:grid-cols-12 @min-[64rem]/dashboard:[--chart-grid-columns:12]"
        >
          <AlertsCard
            :span="8"
            :title="copy.alertsPerDay"
            :hint="copy.alertsPerDayHint"
            :error="error"
          >
            <Chart
              v-model:active-index="activeIndex"
              :series="series"
              :labels="chartPeriods"
              :format-value="formatters.count"
              :height="240"
              :empty-title="copy.noAlertsInPeriod"
              :empty-description="copy.alertsPerDayEmpty(periodPhrase)"
              :loading="loading"
            >
              <Chart.Grid />
              <Chart.Axis type="y" />
              <Chart.Axis
                type="x"
                :ticks="6"
              />
              <Chart.Bar stacked />
              <Chart.Crosshair />
              <Chart.Tooltip />
              <Chart.Legend />
            </Chart>
          </AlertsCard>

          <OpenBySeverity
            :levels="openByLevel"
            :loading="loading"
            :error="error"
            :labels="labels"
          />

          <AlertsCard
            :span="4"
            :title="copy.byType"
            :hint="copy.byTypeHint"
            :error="error"
          >
            <BarList
              :items="types"
              :format-value="formatters.count"
              :empty-title="copy.noAlertsInPeriod"
              :loading="loading"
              :aria-label="copy.byTypeList"
            />
          </AlertsCard>

          <AlertsCard
            :span="8"
            :title="copy.highestRisk"
            :hint="copy.highestRiskHint"
            :error="error"
          >
            <EntityTable
              :entities="entities"
              :loading="loading"
              :labels="labels"
            />
          </AlertsCard>

          <AlertsCard
            id="open-alerts"
            :span="12"
            :title="copy.openAlerts"
            :hint="copy.openAlertsHint"
            :error="error"
          >
            <OpenAlertTable
              v-model:query="query"
              :alerts="alerts"
              :filterable="filterable"
              :loading="loading"
              :labels="labels"
            />
          </AlertsCard>
        </div>
      </div>
    </ConfigProvider>
  </div>
</template>
