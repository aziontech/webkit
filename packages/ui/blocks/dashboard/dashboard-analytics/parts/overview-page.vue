<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, ref, watch } from 'vue'

  import { ANALYTICS_COPY, type AnalyticsCopy } from '../analytics-copy'
  import {
    chartForms,
    hiddenForStatusForm,
    metricFormatters,
    runCardOption,
    seriesColumns,
    seriesRows,
    statusForms
  } from '../analytics-report'
  import {
    metricPeriods,
    overviewHighlights,
    overviewSummary,
    type Period,
    timeQuery
  } from '../metrics-data'
  import { type OverviewPageData, tileFigure } from '../metrics-figures'
  import ExpandedDialog from './expanded-dialog.vue'
  import MetricCard from './metric-card.vue'
  import PeriodHeader from './period-header.vue'
  import SeriesChart from './series-chart.vue'
  import TileList from './tile-list.vue'

  export interface OverviewPageProps {
    /** What the page loaded for the period on screen: `labels`, `tiles` by tile id and `panels` by card id. Left out, the tiles read as dashes and the cards show their empty state. */
    data?: OverviewPageData
    /** The periods of the Period Select. Left out, Last hour to Last 30 days. */
    periods?: Period[]
    /** The figures are reloading after a Refresh; every chart holds its previous render at reduced opacity. */
    refetching?: boolean
    /** The first load of the period; every card holds a skeleton. */
    loading?: boolean
    /** Why the period could not load, shown in an alert with Try again; the figures read as dashes. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<AnalyticsCopy>
  }

  const props = withDefaults(defineProps<OverviewPageProps>(), {
    data: () => ({ labels: [], tiles: {}, panels: {} }),
    periods: undefined,
    refetching: false,
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    /** Try again was pressed in the error alert. */
    retry: [event: MouseEvent]
  }>()

  const period = defineModel<string>('period', { default: '24h' })

  const { formatNumber, locale } = useLocale()
  const formatters = metricFormatters(formatNumber, () => locale.value)

  const copy = computed<AnalyticsCopy>(() => ({ ...ANALYTICS_COPY, ...props.labels }))
  const periodList = computed(() => props.periods ?? metricPeriods(copy.value))
  const highlights = computed(() => overviewHighlights(copy.value))

  const blocked = computed(() => props.loading || Boolean(props.error))

  const activeIndex = ref<number | null>(null)
  const forms = ref<Record<string, string>>(
    Object.fromEntries(
      highlights.value.map((highlight) => [
        highlight.id,
        highlight.form === 'stacked' ? 'bar' : 'line'
      ])
    )
  )
  const hidden = ref<Record<string, string[]>>(
    Object.fromEntries(highlights.value.map((highlight) => [highlight.id, []]))
  )
  const formsOf = (id: string) => (id === 'status' ? statusForms : chartForms)(copy.value)
  const expanded = ref(false)
  const expandedId = ref(highlights.value[0]?.id ?? '')

  const currentPeriod = computed(
    () =>
      periodList.value.find((entry) => entry.value === period.value) ??
      periodList.value[1] ??
      periodList.value[0]!
  )

  const tiles = computed(() =>
    overviewSummary(copy.value).map((tile) => ({
      ...tile,
      ...tileFigure(props.data, tile.id),
      formatValue: formatters[tile.format]
    }))
  )

  const cards = computed(() =>
    highlights.value.map((highlight) => ({
      ...highlight,
      series: props.data.panels[highlight.id] ?? []
    }))
  )

  watch(
    [() => forms.value['status'], () => props.data.panels['status'] ?? []] as const,
    ([form, series]) => {
      hidden.value['status'] = hiddenForStatusForm(form ?? '', series)
    },
    { immediate: true }
  )

  type HighlightCard = (typeof cards.value)[number]

  const expandedCard = computed(
    () => cards.value.find((card) => card.id === expandedId.value) ?? cards.value[0]!
  )

  const openExpanded = (id: string) => {
    expandedId.value = id
    expanded.value = true
  }

  const onCardOption = (card: HighlightCard, value: string | number) =>
    runCardOption(
      value,
      {
        query: timeQuery(card.dataset, card.measure, currentPeriod.value, card.groupBy),
        filename: `${card.id}-${currentPeriod.value.value}.csv`,
        columns: seriesColumns(card.series, copy.value),
        rows: () => seriesRows(card.series, props.data.labels)
      },
      copy.value
    )
</script>

<template>
  <div
    data-block="dashboard/dashboard-analytics"
    class="@container/dashboard layout-boundary"
  >
    <div class="layout-column flex min-w-0 flex-col gap-(--layout-group-gap)">
      <PeriodHeader
        v-model:period="period"
        :title="copy.realTimeMetrics"
        :description="copy.overviewDescription"
        :options="periodList"
        refreshable
        :refetching="refetching"
        :labels="labels"
        @refresh="(event: MouseEvent) => emit('refresh', event)"
      />
      <Alert
        v-if="error"
        severity="danger"
        :label="copy.loadError(error)"
        :action-label="copy.retry"
        data-testid="overview-page__error"
        @action="(event: MouseEvent) => emit('retry', event)"
      />

      <section
        :aria-label="copy.overviewSection(currentPeriod.label)"
        class="flex min-w-0 flex-col gap-(--layout-group-gap)"
      >
        <TileList
          :tiles="tiles"
          :comparison="currentPeriod.comparison"
          :columns="6"
          variant="sans"
          :loading="loading"
          :error="error"
        />

        <div
          class="grid grid-cols-1 gap-(--spacing-md) [--chart-grid-columns:1] @min-[64rem]/dashboard:grid-cols-12 @min-[64rem]/dashboard:[--chart-grid-columns:12]"
        >
          <MetricCard
            v-for="card in cards"
            :key="card.id"
            v-model:form="forms[card.id]"
            :span="6"
            :title="card.title"
            :hint="card.hint"
            :forms="formsOf(card.id)"
            fit="xl"
            :export-disabled="blocked || card.series.length === 0"
            :blank="blocked"
            :error="error"
            :footer-label="copy.openDashboard(card.product)"
            :footer-href="card.href"
            :labels="labels"
            @expand="openExpanded(card.id)"
            @select="(_event, value) => onCardOption(card, value)"
          >
            <SeriesChart
              v-model:active-index="activeIndex"
              v-model:hidden-series="hidden[card.id]"
              :series="card.series"
              :categories="data.labels"
              :format-value="formatters[card.format]"
              :bar="forms[card.id] !== 'line'"
              :stacked="card.series.length > 1"
              :shape="card.form === 'area' ? 'area' : 'line'"
              :loading="loading"
              :refetching="refetching"
              :empty-title="copy.emptyTitle"
              :empty-description="copy.overviewEmptyDescription"
            />
          </MetricCard>
        </div>
      </section>
    </div>

    <ExpandedDialog
      v-model:open="expanded"
      v-model:form="forms[expandedCard.id]"
      :title="expandedCard.title"
      :description="expandedCard.hint"
      :forms="formsOf(expandedCard.id)"
      :labels="labels"
    >
      <SeriesChart
        v-model:hidden-series="hidden[expandedCard.id]"
        :series="expandedCard.series"
        :categories="data.labels"
        :format-value="formatters[expandedCard.format]"
        :bar="forms[expandedCard.id] !== 'line'"
        :stacked="expandedCard.series.length > 1"
        :shape="expandedCard.form === 'area' ? 'area' : 'line'"
        :height="420"
        :aria-label="expandedCard.title"
        :empty-title="copy.emptyTitle"
        :empty-description="copy.overviewEmptyDescription"
      />
    </ExpandedDialog>
  </div>
</template>
