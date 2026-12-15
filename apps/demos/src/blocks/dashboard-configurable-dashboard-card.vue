<script setup lang="ts">
  import BarList, { type BarListItem } from '@aziontech/ui/bar-list'
  import Chart, { type ChartSeries } from '@aziontech/ui/chart'
  import ChartCard from '@aziontech/ui/chart-card'
  import DonutChart from '@aziontech/ui/donut-chart'
  import Hint from '@aziontech/ui/hint'
  import IconButton from '@aziontech/ui/icon-button'
  import InputGroup from '@aziontech/ui/input-group-root'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { CONFIGURABLE_COPY, type ConfigurableCopy } from './dashboard-configurable.configurable-copy'
  import type { ConfigurableDashboardCard } from './dashboard-configurable.use-dashboard-configurable'

  export interface DashboardCardProps {
    /** What the card shows. */
    card: ConfigurableDashboardCard
    /** Columns the card spans, of 12. */
    span: number
    /** The card is first in the layout, so Move up is disabled. */
    first?: boolean
    /** The card is last in the layout, so Move down is disabled. */
    last?: boolean
    /** The layout is being edited. */
    editing?: boolean
    /** The period is loading. */
    loading?: boolean
    /** Why the period could not load; the card shows a quiet gray band. */
    error?: string
    /** The interval names of a time chart, oldest first. */
    periods?: string[]
    /** The series the chart draws. */
    series?: ChartSeries[]
    /** The services a bar list ranks. */
    sources?: BarListItem[]
    /** Formats a value of the card. */
    formatValue: (value: number) => string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ConfigurableCopy>
  }

  const props = withDefaults(defineProps<DashboardCardProps>(), {
    first: false,
    last: false,
    editing: false,
    loading: false,
    error: '',
    periods: () => [],
    series: () => [],
    sources: () => [],
    labels: () => ({})
  })

  const emit = defineEmits<{
    move: [event: MouseEvent, step: -1 | 1]
  }>()

  const activeIndex = defineModel<number | null>('activeIndex', { default: null })

  const copy = computed<ConfigurableCopy>(() => ({ ...CONFIGURABLE_COPY, ...props.labels }))
</script>

<template>
  <ChartCard>
    <ChartCard.Header>
      <span class="contents @max-3xl/dashboard-grid:hidden">
        <ChartCard.DragHandle :aria-label="copy.moveCard(card.title)" />
      </span>
      <span class="inline-flex min-w-0 items-center gap-(--spacing-2xs)">
        <ChartCard.Title>{{ card.title }}</ChartCard.Title>
        <Hint :content="card.hint" />
      </span>
      <ChartCard.Action v-if="editing">
        <span class="contents @max-3xl/dashboard-grid:hidden">
          <Tag
            :label="span + '/12'"
            severity="neutral"
            size="small"
            icon="az az-move-horizontal"
          />
        </span>
        <div class="shrink-0 @3xl/dashboard-grid:hidden">
          <InputGroup size="small">
            <IconButton
              icon="az az-arrow-up"
              variant="ghost"
              size="small"
              :aria-label="copy.moveCardUp(card.title)"
              :disabled="first"
              @click="(event: MouseEvent) => emit('move', event, -1)"
            />
            <IconButton
              icon="az az-arrow-down"
              variant="ghost"
              size="small"
              :aria-label="copy.moveCardDown(card.title)"
              :disabled="last"
              @click="(event: MouseEvent) => emit('move', event, 1)"
            />
          </InputGroup>
        </div>
      </ChartCard.Action>
    </ChartCard.Header>
    <ChartCard.Content>
      <div
        v-if="error"
        data-slot="unavailable-band"
        aria-hidden="true"
        class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
      />
      <DonutChart
        v-else-if="card.kind === 'donut'"
        :series="series"
        :format-value="formatValue"
        :empty-title="copy.cardEmptyTitle"
        :empty-description="copy.cardEmptyDescription"
        :loading="loading"
        :aria-label="card.title"
      />
      <BarList
        v-else-if="card.kind === 'bar-list'"
        :items="sources"
        sort="descending"
        :format-value="formatValue"
        :empty-title="copy.cardEmptyTitle"
        :loading="loading"
        :aria-label="card.title"
      />
      <Chart
        v-else
        v-model:active-index="activeIndex"
        :series="series"
        :labels="periods"
        :format-value="formatValue"
        :empty-title="copy.cardEmptyTitle"
        :empty-description="copy.cardEmptyDescription"
        :loading="loading"
      >
        <Chart.Grid />
        <Chart.Axis type="y" />
        <Chart.Axis type="x" />
        <Chart.Bar
          v-if="card.kind === 'bar'"
          stacked
        />
        <Chart.Area v-else-if="card.kind === 'area'" />
        <Chart.Line v-else />
        <Chart.Crosshair />
        <Chart.Tooltip />
        <Chart.Legend
          v-if="series.length > 1"
          total
        />
      </Chart>
    </ChartCard.Content>
    <ChartCard.ResizeHandle :aria-label="copy.resizeCard(card.title)" />
  </ChartCard>
</template>
