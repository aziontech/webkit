<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import type { ChartLabel, ChartSeries } from '@aziontech/ui/chart'
  import Hint from '@aziontech/ui/hint'
  import type { PropertyFilterQuery } from '@aziontech/ui/property-filter'
  import StatTile from '@aziontech/ui/stat-tile'
  import StatTileGroup from '@aziontech/ui/stat-tile-group'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, ref, watchEffect } from 'vue'

  import {
    changeVariation,
    figureFormatters,
    hostColumns,
    textQuery,
    trafficCards,
    trafficFigures,
    trafficQuery
  } from './dashboard-analytics.analytics-cards'
  import { ANALYTICS_COPY, type AnalyticsCopy } from './dashboard-analytics.analytics-copy'
  import {
    chartForms,
    comparedPeriod,
    comparedPeriods,
    fixedFormatter,
    hiddenForStatusForm,
    periodSlug,
    runCardOption,
    seriesRows,
    statusForms
  } from './dashboard-analytics.analytics-report'
  import {
    sampleChanges,
    sampleCountries,
    sampleHosts,
    sampleIntervals,
    sampleKpis,
    sampleRange,
    sampleRequestSeries,
    sampleStatusSeries
  } from './dashboard-analytics.sample'
  import ExpandedDialog from './dashboard-analytics-expanded-dialog.vue'
  import ExpandedTable from './dashboard-analytics-expanded-table.vue'
  import MetricCard from './dashboard-analytics-metric-card.vue'
  import PeriodHeader from './dashboard-analytics-period-header.vue'
  import SearchTable from './dashboard-analytics-search-table.vue'
  import SeriesChart from './dashboard-analytics-series-chart.vue'

  /** The four figures of the KPI row, in the order they render. */
  export type AnalyticsDashboardKpiId =
    | 'requests'
    | 'data-transferred'
    | 'success-rate'
    | 'status-5xx'

  /** The measured part of one KPI tile. */
  export interface AnalyticsDashboardKpi {
    /** The figure for the period; null reads as a dash. */
    value: number | null
    /** Change against the previous period, in percent; null hides the delta. */
    delta: number | null
    /** The sparkline, one value per interval, null for an interval with no data; empty hides it. */
    trend: (number | null)[]
  }

  /** The KPI figures by tile; a tile left out reads as a dash. */
  export type AnalyticsDashboardKpis = Partial<
    Record<AnalyticsDashboardKpiId, AnalyticsDashboardKpi>
  >

  /** Requests from one country of origin. */
  export interface AnalyticsDashboardCountry {
    /** Country name, the bar label. */
    country: string
    /** Requests from it in the period. */
    requests: number
  }

  /** One row of the Top hosts table. */
  export interface AnalyticsDashboardHost {
    /** Stable row key. */
    id: string
    /** The hostname that served the requests. */
    host: string
    /** The service behind the host. */
    service: string
    /** Requests served in the period. */
    requests: number
  }

  /** Change of each time-series total against the previous period, in percent. */
  export interface AnalyticsDashboardChanges {
    /** Change of the Requests over time total; null hides the tag. */
    requests: number | null
    /** Change of the Status codes total; null hides the tag. */
    statusCodes: number | null
  }

  /** The window the period covers, as ISO timestamps, written into each copied query. */
  export interface AnalyticsDashboardRange {
    /** Start of the window. */
    begin: string
    /** End of the window. */
    end: string
  }

  /** A card that opens in the expanded dialog. */
  export type AnalyticsDashboardCardId = 'requests' | 'status-codes' | 'countries' | 'hosts'

  /** The block's copy (titles, hints, column headers, menus, toasts, empty states); any key replaces the English default. */
  export type AnalyticsDashboardLabels = Partial<AnalyticsCopy>

  export interface AnalyticsDashboardProps {
    /** The KPI figures for the period. Left out, the sample renders. */
    kpis?: AnalyticsDashboardKpis
    /** One label per interval of the two time series: a string, a number or a Date. */
    intervals?: ChartLabel[]
    /** Series of the Requests over time card, one value per interval. */
    requestSeries?: ChartSeries[]
    /** Series of the Status codes card, one per status class. */
    statusSeries?: ChartSeries[]
    /** Rows of the Requests by country card, top countries first. */
    countries?: AnalyticsDashboardCountry[]
    /** Rows of the Top hosts table. */
    hosts?: AnalyticsDashboardHost[]
    /** Change tags in the headers of the two time-series cards. */
    changes?: AnalyticsDashboardChanges
    /** The window of the period, written into the queries the card menus copy. */
    range?: AnalyticsDashboardRange
    /** The card whose expanded dialog is open on first render; empty opens none. */
    defaultExpanded?: AnalyticsDashboardCardId | ''
    /** The figures for the period are loading; every tile, chart and the table hold a skeleton. */
    loading?: boolean
    /** Why the period could not load; one danger alert under the heading shows it with Try again and every card shows a quiet band. */
    error?: string
    /** The period is reloading over figures already shown: the data stays and every chart holds its previous render at reduced opacity. */
    refetching?: boolean
    /** The free-text filter token Top hosts opens with. */
    defaultSearch?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: AnalyticsDashboardLabels
  }

  const props = withDefaults(defineProps<AnalyticsDashboardProps>(), {
    kpis: undefined,
    intervals: undefined,
    requestSeries: undefined,
    statusSeries: undefined,
    countries: undefined,
    hosts: undefined,
    changes: undefined,
    range: undefined,
    defaultExpanded: '',
    loading: false,
    error: '',
    refetching: false,
    defaultSearch: '',
    labels: () => ({})
  })

  const emit = defineEmits<{ retry: [event: MouseEvent] }>()

  const period = defineModel<string>('period', { default: '24h' })

  const copy = computed<AnalyticsCopy>(() => ({ ...ANALYTICS_COPY, ...props.labels }))
  const periods = computed(() => comparedPeriods(copy.value))
  const cards = computed(() => trafficCards(copy.value))
  const hostTableColumns = computed(() => hostColumns(copy.value))
  const forms = computed(() => ({
    requests: chartForms(copy.value),
    'status-codes': statusForms(copy.value)
  }))

  const currentPeriod = computed(() => comparedPeriod(periods.value, period.value))

  const failed = computed(() => props.error !== '')
  const blank = computed(() => props.loading || failed.value)
  const fallback = <T>(value: T | undefined, sample: T, empty: T): T =>
    value ?? (blank.value ? empty : sample)

  const kpiValues = computed(() => fallback(props.kpis, sampleKpis, {}))
  const figures = computed(() =>
    trafficFigures(copy.value).map((definition) => ({
      ...definition,
      ...(kpiValues.value[definition.id] ?? { value: null, delta: null, trend: [] })
    }))
  )

  const intervalLabels = computed(() => fallback(props.intervals, sampleIntervals, []))
  const requests = computed(() => fallback(props.requestSeries, sampleRequestSeries, []))
  const statusCodes = computed(() => fallback(props.statusSeries, sampleStatusSeries, []))
  const countryRows = computed(() => fallback(props.countries, sampleCountries, []))
  const countryLabels = computed(() => countryRows.value.map((row) => row.country))
  const countryRequests = computed<ChartSeries[]>(() => {
    const values = countryRows.value.map((row) => row.requests)
    return values.length ? [{ id: 'requests', name: copy.value.requestsByCountry, values }] : []
  })
  const hosts = computed(() => fallback(props.hosts, sampleHosts, []))
  const range = computed(() => props.range ?? sampleRange)

  const { formatNumber, locale } = useLocale()
  const fixed = fixedFormatter(formatNumber)

  const changes = computed(() =>
    fallback(props.changes, sampleChanges, { requests: null, statusCodes: null })
  )

  const formatters = figureFormatters(formatNumber, () => locale.value)

  const requestsForm = ref('line')
  const statusForm = ref('bar')
  const statusHidden = ref<string[]>([])
  watchEffect(() => {
    statusHidden.value = hiddenForStatusForm(statusForm.value, statusCodes.value)
  })
  const activeIndex = ref<number | null>(null)
  const query = ref<PropertyFilterQuery>(textQuery(props.defaultSearch))

  const cardRows: Record<AnalyticsDashboardCardId, () => object[]> = {
    requests: () => seriesRows(requests.value, intervalLabels.value),
    'status-codes': () => seriesRows(statusCodes.value, intervalLabels.value),
    countries: () => countryRows.value,
    hosts: () => hosts.value
  }
  const cardEmpty = (id: AnalyticsDashboardCardId) =>
    ({ requests, 'status-codes': statusCodes, countries: countryRows, hosts })[id].value.length ===
    0

  const card = (id: AnalyticsDashboardCardId) => ({
    title: cards.value[id].label,
    hint: cards.value[id].description,
    blank: blank.value,
    exportDisabled: blank.value || cardEmpty(id),
    error: props.error,
    labels: props.labels
  })

  const empty = computed(() => ({
    emptyTitle: copy.value.emptyTitle,
    emptyDescription: copy.value.emptyDescription
  }))

  const expanded = ref(props.defaultExpanded !== '')
  const expandedId = ref<AnalyticsDashboardCardId>(props.defaultExpanded || 'requests')
  const expandedReport = computed(() => cards.value[expandedId.value])

  const openExpanded = (id: AnalyticsDashboardCardId) => {
    expandedId.value = id
    expanded.value = true
  }

  const onCardOption = (id: AnalyticsDashboardCardId, value: string | number) => {
    const report = cards.value[id]
    runCardOption(
      value,
      {
        query: trafficQuery(report, range.value),
        filename: `${id}-${periodSlug(currentPeriod.value)}.csv`,
        columns: report.columns,
        rows: cardRows[id]
      },
      copy.value
    )
  }

  const expandedForm = computed({
    get: () => (expandedId.value === 'status-codes' ? statusForm.value : requestsForm.value),
    set: (value: string) => {
      if (expandedId.value === 'status-codes') statusForm.value = value
      else requestsForm.value = value
    }
  })
</script>

<template>
  <div
    data-block="dashboard/dashboard-analytics"
    class="@container/dashboard layout-boundary"
  >
    <div class="layout-column flex min-w-0 flex-col gap-(--layout-group-gap)">
      <PeriodHeader
        v-model:period="period"
        :title="copy.title"
        :description="copy.description"
        :options="periods"
        :labels="labels"
        :refetching="refetching"
      />
      <Alert
        v-if="error"
        severity="danger"
        :label="copy.loadError(error)"
        :action-label="copy.retry"
        data-testid="dashboard-analytics__error"
        @action="(event: MouseEvent) => emit('retry', event)"
      />
      <div
        :data-updating="refetching || undefined"
        class="data-[updating]:[&_[data-testid$=__sparkline]]:opacity-60"
      >
        <StatTileGroup
          :aria-label="copy.keyFigures"
          :aria-busy="refetching || undefined"
        >
          <StatTile
            v-for="figure in figures"
            :key="figure.id"
            variant="sans"
            :label="figure.label"
            :value="figure.value"
            :format-value="formatters[figure.format]"
            :delta="figure.delta"
            :delta-label="currentPeriod.comparison"
            :inverse="figure.inverse"
            :trend="figure.trend"
            :loading="loading"
            :error="error"
          >
            <template #aside>
              <Hint :content="figure.description" />
            </template>
          </StatTile>
        </StatTileGroup>
      </div>

      <div
        class="grid grid-cols-1 gap-(--spacing-md) [--chart-grid-columns:1] @min-[64rem]/dashboard:grid-cols-12 @min-[64rem]/dashboard:[--chart-grid-columns:12]"
      >
        <MetricCard
          v-model:form="requestsForm"
          :span="12"
          v-bind="card('requests')"
          :variation="changeVariation(changes.requests, fixed)"
          :forms="forms.requests"
          wide
          @expand="openExpanded('requests')"
          @select="(_event, value) => onCardOption('requests', value)"
        >
          <SeriesChart
            v-model:active-index="activeIndex"
            :series="requests"
            :categories="intervalLabels"
            :format-value="formatters.count"
            :bar="requestsForm === 'bar'"
            shape="area"
            :loading="loading"
            :refetching="refetching"
            v-bind="empty"
          />
        </MetricCard>

        <MetricCard
          v-model:form="statusForm"
          :span="6"
          v-bind="card('status-codes')"
          :variation="changeVariation(changes.statusCodes, fixed)"
          :forms="forms['status-codes']"
          @expand="openExpanded('status-codes')"
          @select="(_event, value) => onCardOption('status-codes', value)"
        >
          <SeriesChart
            v-model:active-index="activeIndex"
            v-model:hidden-series="statusHidden"
            :series="statusCodes"
            :categories="intervalLabels"
            :format-value="formatters.count"
            :bar="statusForm !== 'line'"
            stacked
            :loading="loading"
            :refetching="refetching"
            v-bind="empty"
          />
        </MetricCard>

        <MetricCard
          :span="6"
          v-bind="card('countries')"
          @expand="openExpanded('countries')"
          @select="(_event, value) => onCardOption('countries', value)"
        >
          <SeriesChart
            ranking
            :series="countryRequests"
            :categories="countryLabels"
            :format-value="formatters.count"
            :height="240"
            :loading="loading"
            :refetching="refetching"
            v-bind="empty"
          />
        </MetricCard>

        <MetricCard
          :span="12"
          v-bind="card('hosts')"
          wide
          @expand="openExpanded('hosts')"
          @select="(_event, value) => onCardOption('hosts', value)"
        >
          <SearchTable
            v-model:query="query"
            :rows="hosts"
            :columns="hostTableColumns"
            :filter-label="copy.filterHosts"
            :labels="labels"
            :format-count="formatters.count"
            :loading="loading"
            :aria-busy="refetching || undefined"
            v-bind="empty"
          />
        </MetricCard>
      </div>
    </div>
    <ExpandedDialog
      v-model:open="expanded"
      v-model:form="expandedForm"
      :title="expandedReport.label"
      :description="expandedReport.description"
      :forms="expandedId in forms ? forms[expandedId as keyof typeof forms] : []"
      :labels="labels"
    >
      <SeriesChart
        key="chart-1"
        v-if="expandedId === 'requests'"
        :series="requests"
        :categories="intervalLabels"
        :format-value="formatters.count"
        :bar="requestsForm === 'bar'"
        shape="area"
        :height="420"
        :refetching="refetching"
        :aria-label="expandedReport.label"
        v-bind="empty"
      />
      <SeriesChart
        key="chart-2"
        v-else-if="expandedId === 'status-codes'"
        v-model:hidden-series="statusHidden"
        :series="statusCodes"
        :categories="intervalLabels"
        :format-value="formatters.count"
        :bar="statusForm !== 'line'"
        stacked
        :height="420"
        :refetching="refetching"
        :aria-label="expandedReport.label"
        v-bind="empty"
      />
      <SeriesChart
        key="chart-3"
        v-else-if="expandedId === 'countries'"
        ranking
        :series="countryRequests"
        :categories="countryLabels"
        :format-value="formatters.count"
        :height="420"
        :refetching="refetching"
        :aria-label="expandedReport.label"
        v-bind="empty"
      />
      <ExpandedTable
        v-else
        :rows="hosts"
        :columns="hostTableColumns"
        :format-count="formatters.count"
        v-bind="empty"
      />
    </ExpandedDialog>
  </div>
</template>
