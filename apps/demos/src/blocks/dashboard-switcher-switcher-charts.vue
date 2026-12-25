<script setup lang="ts">
  import BarList from '@aziontech/ui/bar-list'
  import Chart from '@aziontech/ui/chart'
  import ChartCard from '@aziontech/ui/chart-card'
  import Hint from '@aziontech/ui/hint'
  import { computed } from 'vue'

  import { SWITCHER_COPY, type SwitcherCopy } from './dashboard-switcher.switcher-copy'
  import type { DashboardSwitcherFormatters } from './dashboard-switcher.use-dashboard-switcher'
  import type { DashboardSwitcherData, DashboardSwitcherView } from './dashboard-switcher.vue'

  export interface SwitcherChartsProps {
    /** The main chart of the selected view. */
    chart: DashboardSwitcherView['chart']
    /** The breakdown card of the selected view. */
    breakdown: DashboardSwitcherView['breakdown']
    /** The data of the selected view; null before it loads. */
    data: DashboardSwitcherData | null
    /** One formatter per figure format. */
    formatters: DashboardSwitcherFormatters
    /** Why the view could not load; the cards show a quiet gray band. */
    error: string
    /** The first load is in flight. */
    loading: boolean
    /** A refresh is in flight over data already shown. */
    refetching: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<SwitcherCopy>
  }

  const props = withDefaults(defineProps<SwitcherChartsProps>(), {
    labels: () => ({})
  })

  const activeIndex = defineModel<number | null>('activeIndex', { default: null })

  const copy = computed<SwitcherCopy>(() => ({ ...SWITCHER_COPY, ...props.labels }))
</script>

<template>
  <div
    class="grid grid-cols-1 gap-(--spacing-md) [--chart-grid-columns:1] @min-[64rem]/dashboard:grid-cols-12 @min-[64rem]/dashboard:[--chart-grid-columns:12]"
  >
    <ChartCard :span="8">
      <ChartCard.Header>
        <span class="inline-flex min-w-0 items-center gap-(--spacing-2xs)">
          <ChartCard.Title>{{ chart.title }}</ChartCard.Title>
          <Hint :content="chart.hint" />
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
          v-model:active-index="activeIndex"
          :series="data?.series ?? []"
          :labels="data?.labels ?? []"
          :format-value="formatters[chart.format]"
          time-zone="UTC"
          :loading="loading"
          :refetching="refetching"
          :empty-title="copy.chartEmptyTitle"
          :empty-description="copy.chartEmptyDescription"
        >
          <Chart.Grid />
          <Chart.Axis type="y" />
          <Chart.Axis type="x" />
          <Chart.Bar
            v-if="chart.form === 'bar'"
            stacked
          />
          <Chart.Area v-else-if="chart.form === 'area'" />
          <Chart.Line v-else />
          <Chart.Crosshair />
          <Chart.Tooltip :total="(data?.series.length ?? 0) > 1" />
          <Chart.Legend total />
        </Chart>
      </ChartCard.Content>
    </ChartCard>

    <ChartCard :span="4">
      <ChartCard.Header>
        <span class="inline-flex min-w-0 items-center gap-(--spacing-2xs)">
          <ChartCard.Title>{{ breakdown.title }}</ChartCard.Title>
          <Hint :content="breakdown.hint" />
        </span>
      </ChartCard.Header>
      <ChartCard.Content>
        <div
          v-if="error"
          data-slot="unavailable-band"
          aria-hidden="true"
          class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
        />
        <BarList
          v-else
          :items="data?.breakdown ?? []"
          :format-value="formatters[breakdown.format]"
          :loading="loading"
          :empty-title="copy.chartEmptyTitle"
          :aria-label="breakdown.title"
        />
      </ChartCard.Content>
    </ChartCard>
  </div>
</template>
