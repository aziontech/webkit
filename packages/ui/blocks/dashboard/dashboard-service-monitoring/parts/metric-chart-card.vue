<script setup lang="ts">
  import Chart from '@aziontech/ui/chart'
  import ChartCard from '@aziontech/ui/chart-card'
  import Hint from '@aziontech/ui/hint'

  import type { ServiceMonitoringSeriesData } from '../dashboard-service-monitoring.vue'

  export interface MetricChartCardProps {
    /** Card title. */
    title: string
    /** One sentence on what the chart measures. */
    hint: string
    /** The lines of the chart over the window. */
    data: ServiceMonitoringSeriesData
    /** Formats a value of the chart. */
    formatValue: (value: number) => string
    /** What the chart shows before any traffic. */
    emptyDescription: string
    /** The metrics for the window are loading. */
    loading?: boolean
    /** Why the metrics could not load; the card shows a quiet gray band. */
    error?: string
  }

  withDefaults(defineProps<MetricChartCardProps>(), {
    loading: false,
    error: ''
  })
</script>

<template>
  <ChartCard :span="12">
    <ChartCard.Header>
      <span class="inline-flex min-w-0 items-center gap-(--spacing-2xs)">
        <ChartCard.Title>{{ title }}</ChartCard.Title>
        <Hint :content="hint" />
      </span>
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
        :series="data.series"
        :labels="data.labels"
        :format-value="formatValue"
        empty-title="No traffic yet"
        :empty-description="emptyDescription"
        :loading="loading"
      >
        <Chart.Grid />
        <Chart.Axis type="y" />
        <Chart.Axis type="x" />
        <Chart.Line />
        <Chart.Crosshair />
        <Chart.Tooltip />
        <Chart.Legend />
      </Chart>
    </ChartCard.Content>
  </ChartCard>
</template>
