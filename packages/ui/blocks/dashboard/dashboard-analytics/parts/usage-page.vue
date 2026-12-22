<script setup lang="ts">
  import type { TableColumn } from '@aziontech/ui/data-table'
  import type { PropertyFilterQuery } from '@aziontech/ui/property-filter'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { formatBytes } from '@aziontech/ui/utils/format-bytes'
  import { computed, ref } from 'vue'

  import { ANALYTICS_COPY, type AnalyticsCopy } from '../analytics-copy'
  import {
    chartForms,
    comparedPeriod,
    comparedPeriods,
    fixedFormatter,
    metricQuery,
    periodSlug,
    runCardOption,
    seriesRows
  } from '../analytics-report'
  import {
    sampleUsageComparison,
    sampleUsageFigures,
    sampleUsageProjects,
    sampleUsageRanking
  } from '../sample'
  import ExpandedDialog from './expanded-dialog.vue'
  import ExpandedTable from './expanded-table.vue'
  import MetricCard, { type MetricCardVariation } from './metric-card.vue'
  import PeriodHeader from './period-header.vue'
  import SearchTable from './search-table.vue'
  import SeriesChart from './series-chart.vue'
  import TileList from './tile-list.vue'

  type CardId = 'comparison' | 'projects' | 'usage'

  export interface UsagePageProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<AnalyticsCopy>
  }

  const props = withDefaults(defineProps<UsagePageProps>(), { labels: () => ({}) })

  const copy = computed<AnalyticsCopy>(() => ({ ...ANALYTICS_COPY, ...props.labels }))
  const periods = computed(() => comparedPeriods(copy.value))
  const forms = computed(() => chartForms(copy.value))

  const period = ref('24h')
  const current = computed(() => comparedPeriod(periods.value, period.value))

  const { formatNumber, locale } = useLocale()
  const fixed = fixedFormatter(formatNumber)
  const formatCount = (value: number) =>
    formatNumber(value, { notation: 'compact', maximumFractionDigits: 1 })
  const formatUsageBytes = (value: number) => formatBytes(value, locale.value)

  const tiles = sampleUsageFigures.map((figure) => ({
    ...figure,
    formatValue: figure.unit === 'bytes' ? formatUsageBytes : formatCount
  }))
  const comparison = sampleUsageComparison
  const ranking = sampleUsageRanking
  const rows = sampleUsageProjects
  const empty = computed(() => ({
    emptyTitle: copy.value.noUsageTitle,
    emptyDescription: copy.value.noUsageDescription
  }))

  const rise = (comparison.delta ?? 0) > 0
  const variation: MetricCardVariation | null =
    comparison.delta === null
      ? null
      : {
          label: (rise ? '+' : '') + fixed(comparison.delta, 2) + '%',
          severity: rise ? 'success' : 'danger',
          icon: rise ? 'az az-arrow-up-right rtl:-scale-x-100' : 'az az-arrow-down-right'
        }

  const column = (id: string, header: string, align: 'start' | 'end'): TableColumn => ({
    id,
    accessorKey: id,
    header,
    align,
    sortable: true,
    principal: id === 'project'
  })
  const columns = computed<TableColumn[]>(() => [
    column('project', copy.value.project, 'start'),
    column('requests', copy.value.requests, 'end'),
    column('dataTransferred', copy.value.dataTransferred, 'end')
  ])

  const form = ref('line')
  const activeIndex = ref<number | null>(null)
  const projectFilter = ref<PropertyFilterQuery>({ tokens: [], operation: 'and' })

  const query = (measure: string, limit: number, groupBy: string[], orderBy: string) =>
    metricQuery({
      dataset: 'workloadMetrics',
      measure,
      limit,
      groupBy,
      orderBy,
      begin: '2026-11-13T00:00:00',
      end: '2026-11-13T23:59:59'
    })

  const reports = computed(() => ({
    comparison: {
      label: copy.value.comparisonReport,
      description: copy.value.comparisonReportHint,
      query: query('bytesSent', 10000, ['ts'], 'ts_ASC'),
      columns: [
        { id: 'ts', header: copy.value.time },
        { id: 'current', header: copy.value.thisPeriod },
        { id: 'previous', header: copy.value.previousPeriod }
      ],
      rows: () => seriesRows(comparison.series, comparison.labels)
    },
    projects: {
      label: copy.value.projectsReport,
      description: copy.value.projectsReportHint,
      query: query('bytesSent', 10, ['configurationId'], 'sum_DESC'),
      columns: [
        { id: 'project', header: copy.value.project },
        { id: 'dataTransferred', header: copy.value.dataTransferred }
      ],
      rows: () =>
        ranking.labels.map((project, index) => ({
          project,
          dataTransferred: ranking.series[0]?.values[index] ?? ''
        }))
    },
    usage: {
      label: copy.value.usageReport,
      description: copy.value.usageReportHint,
      query: query('requests', 1000, ['configurationId'], 'sum_DESC'),
      columns: [
        { id: 'project', header: copy.value.project },
        { id: 'requests', header: copy.value.requests },
        { id: 'dataTransferred', header: copy.value.dataTransferred }
      ],
      rows: () => rows
    }
  }))

  const expanded = ref(false)
  const expandedId = ref<CardId>('comparison')
  const expandedReport = computed(() => reports.value[expandedId.value])

  const openExpanded = (id: CardId) => {
    expandedId.value = id
    expanded.value = true
  }

  const onCardOption = (id: CardId, value: string | number) =>
    runCardOption(
      value,
      { ...reports.value[id], filename: `${id}-${periodSlug(current.value)}.csv` },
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
        :title="copy.dataUsage"
        :description="copy.dataUsageDescription"
        :options="periods"
        :labels="labels"
      />
      <TileList
        :tiles="tiles"
        :comparison="current.comparison"
        :columns="3"
        variant="sans"
      />

      <div
        class="grid grid-cols-1 gap-(--spacing-md) [--chart-grid-columns:1] @min-[64rem]/dashboard:grid-cols-12 @min-[64rem]/dashboard:[--chart-grid-columns:12]"
      >
        <MetricCard
          v-model:form="form"
          :span="12"
          :title="reports.comparison.label"
          :hint="reports.comparison.description"
          :variation="variation"
          :forms="forms"
          wide
          :labels="labels"
          @expand="openExpanded('comparison')"
          @select="(_event, value) => onCardOption('comparison', value)"
        >
          <SeriesChart
            v-model:active-index="activeIndex"
            :series="comparison.series"
            :categories="comparison.labels"
            :format-value="formatUsageBytes"
            :bar="form === 'bar'"
            stacked
            v-bind="empty"
          />
        </MetricCard>

        <MetricCard
          :span="6"
          :title="reports.projects.label"
          :hint="reports.projects.description"
          :labels="labels"
          @expand="openExpanded('projects')"
          @select="(_event, value) => onCardOption('projects', value)"
        >
          <SeriesChart
            ranking
            :series="ranking.series"
            :categories="ranking.labels"
            :format-value="formatUsageBytes"
            :height="256"
            v-bind="empty"
          />
        </MetricCard>

        <MetricCard
          :span="6"
          :title="reports.usage.label"
          :hint="reports.usage.description"
          :labels="labels"
          @expand="openExpanded('usage')"
          @select="(_event, value) => onCardOption('usage', value)"
        >
          <SearchTable
            v-model:query="projectFilter"
            :rows="rows"
            :columns="columns"
            :filter-label="copy.filterProjects"
            :labels="labels"
            :format-count="formatCount"
            :format-bytes="formatUsageBytes"
            v-bind="empty"
          />
        </MetricCard>
      </div>
    </div>
    <ExpandedDialog
      v-model:open="expanded"
      v-model:form="form"
      :title="expandedReport.label"
      :description="expandedReport.description"
      :forms="expandedId === 'comparison' ? forms : []"
      :labels="labels"
    >
      <SeriesChart
        key="chart-1"
        v-if="expandedId === 'comparison'"
        :series="comparison.series"
        :categories="comparison.labels"
        :format-value="formatUsageBytes"
        :bar="form === 'bar'"
        stacked
        :height="420"
        :aria-label="expandedReport.label"
        v-bind="empty"
      />
      <SeriesChart
        key="chart-2"
        v-else-if="expandedId === 'projects'"
        ranking
        :series="ranking.series"
        :categories="ranking.labels"
        :format-value="formatUsageBytes"
        :height="420"
        :aria-label="expandedReport.label"
        v-bind="empty"
      />
      <ExpandedTable
        v-else
        :rows="rows"
        :columns="columns"
        :format-count="formatCount"
        :format-bytes="formatUsageBytes"
        v-bind="empty"
      />
    </ExpandedDialog>
  </div>
</template>
