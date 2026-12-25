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

  import { ANALYTICS_COPY, type AnalyticsCopy } from './dashboard-analytics.analytics-copy'
  import {
    copyQuery,
    exportCsv,
    hiddenForStatusForm,
    metricFormatters,
    seriesColumns,
    seriesRows,
    statusForms
  } from './dashboard-analytics.analytics-report'
  import {
    type Breakdown,
    breakdownQuery,
    metricPeriods,
    metricProducts,
    type Period,
    type Product,
    sampleMetricsFilters,
    statusClassProperties,
    timeQuery
  } from './dashboard-analytics.metrics-data'
  import {
    type MetricsEventsFilters,
    type MetricsPageData,
    useMetricsFigures
  } from './dashboard-analytics.metrics-figures'
  import MetricCard from './dashboard-analytics-metric-card.vue'
  import PeriodHeader from './dashboard-analytics-period-header.vue'
  import SearchTable from './dashboard-analytics-search-table.vue'
  import SeriesChart from './dashboard-analytics-series-chart.vue'
  import TileList from './dashboard-analytics-tile-list.vue'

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
    /** Why the figures could not load; one danger Alert with Try again under the header. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<AnalyticsCopy>
  }

  const props = withDefaults(defineProps<MetricsPageProps>(), {
    products: undefined,
    periods: undefined,
    data: undefined,
    filterProperties: undefined,
    customRange: true,
    loading: false,
    error: '',
    labels: () => ({})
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

  const { formatNumber, locale } = useLocale()
  const formatters = metricFormatters(formatNumber, () => locale.value)
  const queries = ref<Record<string, PropertyFilterQuery>>({})
  const activeIndex = ref<number | null>(null)

  const copy = computed<AnalyticsCopy>(() => ({ ...ANALYTICS_COPY, ...props.labels }))
  const productList = computed(() => props.products ?? metricProducts(copy.value))
  const periodList = computed(() => props.periods ?? metricPeriods(copy.value))
  const filterFields = computed(() => props.filterProperties ?? sampleMetricsFilters(copy.value))
  const classProperties = computed(() => statusClassProperties(copy.value))
  const statusFormOptions = computed(() => statusForms(copy.value))

  const blankData: MetricsPageData = { labels: [], tiles: {}, panels: {}, breakdowns: {} }

  const figures = useMetricsFigures({
    products: () => productList.value,
    periods: () => periodList.value,
    data: () => props.data ?? (props.loading || props.error ? blankData : undefined),
    product: activeProduct,
    view,
    period,
    formatters,
    range: () => range.value,
    customPeriod: () => ({
      label: copy.value.customRange,
      comparison: copy.value.previousRange
    })
  })
  const {
    currentPeriod,
    product: currentProduct,
    currentView,
    labels: axis,
    tiles,
    panels,
    breakdowns
  } = figures
  const firstLoad = computed(() => props.loading && props.data === undefined)
  const refetching = computed(() => props.loading && props.data !== undefined)

  const viewOptions = computed<ToggleGroupOption[]>(
    () => currentProduct.value.views?.map(({ id, label }) => ({ label, value: id })) ?? []
  )

  type PanelCard = (typeof panels.value)[number]

  const statusForm = ref('bar')
  const hidden = ref<Record<string, string[]>>({})
  watch(
    [statusForm, () => panels.value.find((panel) => panel.id === 'status')?.series ?? []],
    ([form, series]) => (hidden.value['status'] = hiddenForStatusForm(form, series)),
    { immediate: true }
  )

  const sectionLabel = computed(() =>
    copy.value.productSection(
      currentProduct.value.label,
      currentView.value?.label ?? '',
      currentPeriod.value.label
    )
  )

  const selectProduct = (value: TabsValue | null) => {
    activeProduct.value = String(value ?? currentProduct.value.id)
    activeIndex.value = null
    view.value = 'overview'
  }

  const selectView = (value: string | number | undefined) => {
    view.value = value === undefined ? 'overview' : String(value)
    activeIndex.value = null
  }

  const viewEvents = (event: MouseEvent) =>
    emit('view-events', event, {
      product: currentProduct.value.id,
      view: view.value,
      period: period.value,
      range: period.value === 'custom' ? range.value : null,
      filters: filters.value
    })

  const filename = (id: string) =>
    `${currentProduct.value.id}-${id}-${currentPeriod.value.value}.csv`

  const exportBlocked = (rows: readonly unknown[]) =>
    props.loading || props.error !== '' || rows.length === 0

  const onPanelOption = (panel: PanelCard, value: string | number) => {
    if (value === 'query') {
      copyQuery(
        timeQuery(
          currentProduct.value.dataset,
          panel.measure ?? currentProduct.value.measure,
          currentPeriod.value,
          panel.groupBy
        ),
        copy.value
      )
      return
    }
    exportCsv(
      filename(panel.id),
      seriesColumns(panel.series, copy.value),
      seriesRows(panel.series, axis.value),
      copy.value
    )
  }

  const onBreakdownOption = (breakdown: Breakdown, value: string | number) => {
    if (value === 'query') {
      copyQuery(breakdownQuery(currentProduct.value, breakdown, currentPeriod.value), copy.value)
      return
    }
    exportCsv(
      filename(breakdown.id),
      breakdown.columns.map((column) => ({
        id: column.id ?? '',
        header: String(column.header ?? '')
      })),
      figures.breakdownRows(breakdown),
      copy.value
    )
  }
</script>

<template>
  <div
    data-block="dashboard/dashboard-analytics"
    class="@container/dashboard layout-boundary"
  >
    <div class="layout-column flex min-w-0 flex-col gap-(--layout-group-gap)">
      <PeriodHeader
        v-model:period="period"
        v-model:range="range"
        :title="copy.realTimeMetrics"
        :description="currentProduct.description"
        :options="periodList"
        :custom-range="customRange"
        :refetching="refetching"
        :labels="labels"
      />

      <Alert
        v-if="error"
        severity="danger"
        :label="copy.productLoadError(currentProduct.label, error)"
        :action-label="copy.retry"
        data-testid="metrics-page__error"
        @action="(event: MouseEvent) => emit('retry', event)"
      />

      <div class="-mx-(--layout-boundary-inline)">
        <PageTabs
          :model-value="currentProduct.id"
          @update:model-value="selectProduct"
        >
          <Tabs.Trigger
            v-for="entry in productList"
            :key="entry.id"
            :value="entry.id"
            :label="entry.label"
          />
        </PageTabs>
      </div>

      <div
        class="flex min-w-0 flex-wrap items-start gap-(--spacing-sm)"
        data-testid="metrics-page__filters"
      >
        <ToggleGroup
          v-if="viewOptions.length > 1"
          :model-value="view"
          :options="viewOptions"
          size="medium"
          :aria-label="copy.productDashboards(currentProduct.label)"
          @update:model-value="selectView"
        />
        <PropertyFilter
          v-if="filterFields.length"
          v-model:query="filters"
          :properties="filterFields"
          :free-text="false"
          :aria-label="copy.filterProductMetrics(currentProduct.label)"
          :placeholder="copy.filterMetricsPlaceholder"
          class="min-w-0 flex-1 basis-(--container-2xs)"
        />
        <Button
          :label="copy.viewInEvents"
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
          :key="currentProduct.id"
          :tiles="tiles"
          :comparison="currentPeriod.comparison"
          :columns="4"
          variant="sans"
          :loading="firstLoad"
          :error="error"
        />

        <div
          class="grid grid-cols-1 gap-(--spacing-md) [--chart-grid-columns:1] @min-[64rem]/dashboard:grid-cols-12 @min-[64rem]/dashboard:[--chart-grid-columns:12]"
        >
          <MetricCard
            v-for="panel in panels"
            :key="`${currentProduct.id}-${panel.id}`"
            :span="6"
            :title="panel.title"
            :hint="panel.hint"
            :aggregation="panel.aggregation"
            fit="sm"
            :expandable="false"
            :forms="panel.id === 'status' ? statusFormOptions : []"
            :form="panel.id === 'status' ? statusForm : ''"
            :query-disabled="panel.queryable === false"
            :export-disabled="exportBlocked(panel.series)"
            :error="error"
            :labels="labels"
            @update:form="(value) => panel.id === 'status' && (statusForm = value)"
            @select="(_event, value) => onPanelOption(panel, value)"
          >
            <SeriesChart
              v-model:active-index="activeIndex"
              v-model:hidden-series="hidden[panel.id]"
              :series="panel.series"
              :categories="axis"
              :format-value="formatters[panel.format]"
              :bar="panel.id === 'status' ? statusForm !== 'line' : panel.form === 'stacked'"
              stacked
              :shape="panel.form === 'line' ? 'line' : 'area'"
              :total="!panel.rate"
              :loading="firstLoad"
              :refetching="refetching"
              :empty-title="copy.emptyTitle"
              :empty-description="copy.productEmptyDescription"
            />
          </MetricCard>

          <MetricCard
            v-for="breakdown in breakdowns"
            :key="`${currentProduct.id}-${breakdown.id}`"
            :span="12"
            :title="breakdown.title"
            :hint="breakdown.hint"
            fit="sm"
            :expandable="false"
            :export-disabled="exportBlocked(figures.breakdownRows(breakdown))"
            :error="error"
            :labels="labels"
            @select="(_event, value) => onBreakdownOption(breakdown, value)"
          >
            <SearchTable
              v-model:query="queries[breakdown.id]"
              :rows="figures.breakdownRows(breakdown)"
              :columns="breakdown.columns"
              :filter-label="breakdown.search"
              :format-count="formatters.count"
              :filter-properties="breakdown.classes ? classProperties : []"
              :loading="firstLoad"
              :empty-title="copy.emptyTitle"
              :empty-description="copy.productEmptyDescription"
              :labels="labels"
            />
          </MetricCard>
        </div>
      </section>
    </div>
  </div>
</template>
