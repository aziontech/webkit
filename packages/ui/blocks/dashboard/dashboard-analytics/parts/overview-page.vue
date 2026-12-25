<script setup lang="ts">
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
    seededFigure,
    seededSeries,
    timeQuery
  } from '../metrics-data'
  import ExpandedDialog from './expanded-dialog.vue'
  import MetricCard from './metric-card.vue'
  import PeriodHeader from './period-header.vue'
  import SeriesChart from './series-chart.vue'
  import TileList from './tile-list.vue'

  export interface OverviewPageProps {
    /** The figures are reloading after a Refresh; every chart holds its previous render at reduced opacity. */
    refetching?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<AnalyticsCopy>
  }

  const props = withDefaults(defineProps<OverviewPageProps>(), {
    refetching: false,
    labels: () => ({})
  })

  const emit = defineEmits<{ refresh: [event: MouseEvent] }>()

  const { formatNumber, locale } = useLocale()
  const formatters = metricFormatters(formatNumber, () => locale.value)

  const copy = computed<AnalyticsCopy>(() => ({ ...ANALYTICS_COPY, ...props.labels }))
  const periods = computed(() => metricPeriods(copy.value))
  const highlights = computed(() => overviewHighlights(copy.value))

  const period = ref('24h')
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
    () => periods.value.find((entry) => entry.value === period.value) ?? periods.value[1]!
  )

  const tiles = computed(() =>
    overviewSummary(copy.value).map((tile) => ({
      ...tile,
      ...seededFigure(
        `overview:${tile.id}:${currentPeriod.value.value}`,
        tile.base,
        currentPeriod.value,
        tile.rate
      ),
      formatValue: formatters[tile.format]
    }))
  )

  const cards = computed(() =>
    highlights.value.map((highlight) => ({
      ...highlight,
      series: seededSeries('overview', highlight.series, currentPeriod.value)
    }))
  )

  watch(
    () => forms.value['status'],
    (form) => {
      const status = highlights.value.find((highlight) => highlight.id === 'status')
      if (status) hidden.value['status'] = hiddenForStatusForm(form ?? '', status.series)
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
        rows: () => seriesRows(card.series, currentPeriod.value.labels)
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
        :options="periods"
        refreshable
        :refetching="refetching"
        :labels="labels"
        @refresh="(event: MouseEvent) => emit('refresh', event)"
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
              :categories="currentPeriod.labels"
              :format-value="formatters[card.format]"
              :bar="forms[card.id] !== 'line'"
              :stacked="card.series.length > 1"
              :shape="card.form === 'area' ? 'area' : 'line'"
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
        :categories="currentPeriod.labels"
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
