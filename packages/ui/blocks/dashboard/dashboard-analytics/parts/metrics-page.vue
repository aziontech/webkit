<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import type { DateRangeValue } from '@aziontech/ui/date-range-picker'
  import PageTabs from '@aziontech/ui/page-tabs'
  import PropertyFilter, {
    type FilteringProperty,
    type PropertyFilterQuery
  } from '@aziontech/ui/property-filter'
  import Tabs, { type TabsValue } from '@aziontech/ui/tabs'
  import ToggleGroup, { type ToggleGroupOption } from '@aziontech/ui/toggle-group'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, ref, watch } from 'vue'

  import {
    copyQuery,
    exportCsv,
    hiddenForStatusForm,
    metricFormatters,
    seriesColumns,
    seriesRows,
    statusForms
  } from '../analytics-report'
  import {
    type Breakdown,
    breakdownQuery,
    type Period,
    periods as samplePeriods,
    type Product,
    products as sampleProducts,
    sampleMetricsFilters,
    statusClasses,
    timeQuery
  } from '../metrics-data'
  import {
    type MetricsEventsFilters,
    type MetricsPageData,
    useMetricsFigures
  } from '../metrics-figures'
  import MetricCard from './metric-card.vue'
  import PeriodHeader from './period-header.vue'
  import SearchTable from './search-table.vue'
  import SeriesChart from './series-chart.vue'
  import TileList from './tile-list.vue'

  export interface MetricsPageProps {
    /** The product tabs, each with its tiles, panels and dashboards. Left out, the sample products. */
    products?: Product[]
    /** The periods of the Period Select. Left out, Last hour to Last 30 days. */
    periods?: Period[]
    /** What the page loaded for the product, dashboard and period on screen. Left out, seeded sample figures. */
    data?: MetricsPageData
    /** Fields the filter bar offers; empty hides the bar. Left out, the sample domain, status and country fields. */
    filterProperties?: FilteringProperty[]
    /** Adds Custom range to the Period Select, bound to v-model:range. */
    customRange?: boolean
    /** The figures are loading: tiles, charts and tables hold a Skeleton. */
    loading?: boolean
    /** Why the figures could not load; one danger Alert with Retry under the header. */
    error?: string
  }

  const props = withDefaults(defineProps<MetricsPageProps>(), {
    products: () => sampleProducts,
    periods: () => samplePeriods,
    data: undefined,
    filterProperties: () => sampleMetricsFilters,
    customRange: true,
    loading: false,
    error: ''
  })

  const emit = defineEmits<{
    'view-events': [event: MouseEvent, filters: MetricsEventsFilters]
    retry: [event: MouseEvent]
  }>()

  const activeProduct = defineModel<string>('product', { default: 'applications' })
  const view = defineModel<string>('view', { default: 'overview' })
  const period = defineModel<string>('period', { default: '24h' })
  const range = defineModel<DateRangeValue | null>('range', { default: null })
  const filters = defineModel<PropertyFilterQuery>('filters', {
    default: () => ({ tokens: [], operation: 'and' })
  })

  const formatters = metricFormatters(useLocale().formatNumber)
  const searches = ref<Record<string, string>>({})
  const classes = ref<Record<string, string>>({})
  const activeIndex = ref<number | null>(null)

  const blankData: MetricsPageData = { labels: [], tiles: {}, panels: {}, breakdowns: {} }

  const figures = useMetricsFigures({
    products: () => props.products,
    periods: () => props.periods,
    data: () => props.data ?? (props.loading || props.error ? blankData : undefined),
    product: activeProduct,
    view,
    period,
    classes,
    formatters
  })
  const { currentPeriod, product, currentView, labels, tiles, panels, breakdowns } = figures

  const viewOptions = computed<ToggleGroupOption[]>(
    () => product.value.views?.map(({ id, label }) => ({ label, value: id })) ?? []
  )

  type PanelCard = (typeof panels.value)[number]

  const statusForm = ref('bar')
  const hidden = ref<Record<string, string[]>>({})
  watch(
    [statusForm, () => panels.value.find((panel) => panel.id === 'status')?.series ?? []],
    ([form, series]) => (hidden.value['status'] = hiddenForStatusForm(form, series)),
    { immediate: true }
  )

  const periodLabel = computed(() =>
    period.value === 'custom' ? 'Custom range' : currentPeriod.value.label
  )
  const sectionLabel = computed(
    () =>
      `${product.value.label} metrics, ${currentView.value ? `${currentView.value.label}, ` : ''}${periodLabel.value}`
  )

  const selectProduct = (value: TabsValue | null) => {
    activeProduct.value = String(value ?? product.value.id)
    activeIndex.value = null
    view.value = 'overview'
  }

  const selectView = (value: string | number | undefined) => {
    view.value = value === undefined ? 'overview' : String(value)
    activeIndex.value = null
  }

  const viewEvents = (event: MouseEvent) =>
    emit('view-events', event, {
      product: product.value.id,
      view: view.value,
      period: period.value,
      range: period.value === 'custom' ? range.value : null,
      filters: filters.value
    })

  const filename = (id: string) => `${product.value.id}-${id}-${currentPeriod.value.value}.csv`

  const onPanelOption = (panel: PanelCard, value: string | number) => {
    if (value === 'query') {
      copyQuery(timeQuery(product.value.dataset, product.value.measure, currentPeriod.value))
      return
    }
    exportCsv(
      filename(panel.id),
      seriesColumns(panel.series),
      seriesRows(panel.series, labels.value)
    )
  }

  const onBreakdownOption = (breakdown: Breakdown, value: string | number) => {
    if (value === 'query') {
      copyQuery(breakdownQuery(product.value, breakdown, currentPeriod.value))
      return
    }
    exportCsv(
      filename(breakdown.id),
      breakdown.columns.map((column) => ({
        id: column.id ?? '',
        header: String(column.header ?? '')
      })),
      figures.breakdownRows(breakdown)
    )
  }
</script>

<template>
  <div class="layout-boundary">
    <div class="layout-column flex min-w-0 flex-col gap-(--layout-group-gap)">
      <PeriodHeader
        v-model:period="period"
        v-model:range="range"
        title="Real-time metrics"
        :description="product.description"
        :options="periods"
        :custom-range="customRange"
        :refetching="loading && data !== undefined"
      />

      <Alert
        v-if="error"
        severity="danger"
        :label="`Couldn't load ${product.label} metrics. ${error}`"
        action-label="Retry"
        data-testid="metrics-page__error"
        @action="(event: MouseEvent) => emit('retry', event)"
      />

      <PageTabs
        :model-value="product.id"
        @update:model-value="selectProduct"
      >
        <Tabs.Trigger
          v-for="entry in products"
          :key="entry.id"
          :value="entry.id"
          :label="entry.label"
        />
      </PageTabs>

      <div
        class="flex min-w-0 flex-wrap items-start gap-(--spacing-sm)"
        data-testid="metrics-page__filters"
      >
        <ToggleGroup
          v-if="viewOptions.length > 1"
          :model-value="view"
          :options="viewOptions"
          size="medium"
          :aria-label="`${product.label} dashboards`"
          @update:model-value="selectView"
        />
        <PropertyFilter
          v-if="filterProperties.length"
          v-model="filters"
          :properties="filterProperties"
          :free-text="false"
          :aria-label="`Filter ${product.label} metrics`"
          placeholder="Filter by domain, status or country"
          class="min-w-0 flex-1 basis-(--container-2xs)"
        />
        <Button
          label="View in Events"
          variant="outline"
          size="medium"
          class="ms-auto"
          data-testid="metrics-page__view-events"
          @click="viewEvents"
        />
      </div>

      <section
        :aria-label="sectionLabel"
        class="flex min-w-0 flex-col gap-(--layout-group-gap)"
      >
        <TileList
          :key="product.id"
          :tiles="tiles"
          :comparison="currentPeriod.comparison"
          :columns="4"
          variant="sans"
          :loading="loading && data === undefined"
          :error="error"
        />

        <div
          class="grid grid-cols-1 gap-(--spacing-md) [--chart-grid-columns:1] lg:grid-cols-12 lg:[--chart-grid-columns:12]"
        >
          <MetricCard
            v-for="panel in panels"
            :key="`${product.id}-${panel.id}`"
            :span="6"
            :title="panel.title"
            :hint="panel.hint"
            :aggregation="panel.aggregation"
            fit="sm"
            :expandable="false"
            :forms="panel.id === 'status' ? statusForms : []"
            :form="panel.id === 'status' ? statusForm : ''"
            @update:form="(value) => panel.id === 'status' && (statusForm = value)"
            @select="(_event, value) => onPanelOption(panel, value)"
          >
            <SeriesChart
              v-model:active-index="activeIndex"
              v-model:hidden-series="hidden[panel.id]"
              :series="panel.series"
              :labels="labels"
              :format-value="formatters[panel.format]"
              :bar="panel.id === 'status' ? statusForm !== 'line' : panel.form === 'stacked'"
              stacked
              :shape="panel.form === 'line' ? 'line' : 'area'"
              :total="!panel.rate"
              :loading="loading && data === undefined"
              :refetching="loading && data !== undefined"
              empty-title="No traffic yet"
              empty-description="Metrics appear here once this product serves requests."
            />
          </MetricCard>

          <MetricCard
            v-for="breakdown in breakdowns"
            :key="`${product.id}-${breakdown.id}`"
            :span="12"
            :title="breakdown.title"
            :hint="breakdown.hint"
            fit="sm"
            :expandable="false"
            @select="(_event, value) => onBreakdownOption(breakdown, value)"
          >
            <SearchTable
              v-model:search="searches[breakdown.id]"
              v-model:filter="classes[breakdown.id]"
              :rows="figures.breakdownRows(breakdown)"
              :columns="breakdown.columns"
              :search-label="breakdown.search"
              :format-count="formatters.count"
              :filters="breakdown.classes ? statusClasses : []"
              :filter-label="`Filter ${breakdown.title.toLowerCase()} by status class`"
              :loading="loading && data === undefined"
            />
          </MetricCard>
        </div>
      </section>
    </div>
  </div>
</template>
