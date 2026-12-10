<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import type { BarListItem } from '@aziontech/ui/bar-list'
  import Button from '@aziontech/ui/button'
  import type { ChartSeries } from '@aziontech/ui/chart'
  import DashboardGrid, { type DashboardGridLayoutItem } from '@aziontech/ui/dashboard-grid'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import { computed, ref } from 'vue'

  import { CONFIGURABLE_COPY, type ConfigurableCopy } from './configurable-copy'
  import DashboardCard from './parts/dashboard-card.vue'
  import LayoutControls from './parts/layout-controls.vue'
  import { useDashboardConfigurable } from './use-dashboard-configurable'

  /** A card on the grid. */
  export type ConfigurableDashboardCardId =
    'requests' | 'regions' | 'transfer' | 'errors' | 'sources' | 'latency'

  /** A card that draws series. */
  export type ConfigurableDashboardChartId = Exclude<ConfigurableDashboardCardId, 'sources'>

  /** The series of each chart card, by card; a card left out shows its empty state. */
  export type ConfigurableDashboardSeries = Partial<
    Record<ConfigurableDashboardChartId, ChartSeries[]>
  >

  /** Copy that replaces the English defaults, key by key. */
  export type ConfigurableDashboardLabels = Partial<ConfigurableCopy>

  export interface ConfigurableDashboardProps {
    /** The interval names of the time charts, oldest first. Left out, the sample renders. */
    periods?: string[]
    /** The series of each chart card. Left out, the sample renders. */
    series?: ConfigurableDashboardSeries
    /** The services ranked in Top sources. Left out, the sample renders. */
    sources?: BarListItem[]
    /** The period is loading: every card shows its skeleton. */
    loading?: boolean
    /** Why the period could not load, after the name of each card in its danger alert. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: ConfigurableDashboardLabels
  }

  const props = withDefaults(defineProps<ConfigurableDashboardProps>(), {
    periods: undefined,
    series: undefined,
    sources: undefined,
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
  }>()

  const layoutModel = defineModel<DashboardGridLayoutItem[]>('layout')
  const editing = defineModel<boolean>('editing', { default: false })

  const copy = computed<ConfigurableCopy>(() => ({ ...CONFIGURABLE_COPY, ...props.labels }))

  const {
    layout,
    periods,
    sources,
    nothing,
    customized,
    announcement,
    cardOf,
    seriesOf,
    formatterOf,
    reset,
    moveCard
  } = useDashboardConfigurable(
    () => props,
    layoutModel,
    () => copy.value
  )

  const activeIndex = ref<number | null>(null)
</script>

<template>
  <div
    data-block="dashboard/dashboard-configurable"
    class="layout-boundary"
  >
    <div class="layout-column flex min-w-0 flex-col gap-(--layout-group-gap)">
      <PageHeader
        :title="copy.title"
        :description="copy.description"
      />
      <Alert
        v-if="error"
        severity="danger"
        :label="copy.loadError(error)"
        :action-label="copy.retry"
        data-testid="dashboard-configurable__error"
        @action="(event: MouseEvent) => emit('retry', event)"
      />
      <EmptyState
        v-if="nothing"
        bordered
        icon="az az-chart-bar"
        :title="copy.emptyTitle"
        :description="copy.emptyDescription"
        data-testid="dashboard-configurable__empty"
      >
        <template #actions>
          <Button
            :label="copy.createApplication"
            icon="az az-plus"
            size="medium"
            href="/applications/new"
          />
        </template>
      </EmptyState>

      <LayoutControls
        v-if="!nothing"
        v-model:editing="editing"
        :customized="customized"
        :labels="labels"
        @reset="reset"
      />

      <DashboardGrid
        v-if="!nothing"
        v-model:layout="layout"
        :editing="editing"
        :aria-label="copy.gridLabel"
        :min-span="3"
        :max-span="12"
        :min-height="280"
        :max-height="720"
      >
        <DashboardGrid.Item
          v-for="(card, index) in layout"
          :key="card.id"
          :item-id="card.id"
          :label="cardOf(card.id).title"
        >
          <DashboardCard
            v-model:active-index="activeIndex"
            :card="cardOf(card.id)"
            :span="card.span"
            :first="index === 0"
            :last="index === layout.length - 1"
            :editing="editing"
            :loading="loading"
            :error="error"
            :periods="periods"
            :labels="labels"
            :series="seriesOf(card.id)"
            :sources="sources"
            :format-value="formatterOf(card.id)"
            @move="(_event: MouseEvent, step: -1 | 1) => moveCard(card.id, step)"
          />
        </DashboardGrid.Item>
      </DashboardGrid>

      <p
        class="sr-only"
        aria-live="polite"
      >
        {{ announcement }}
      </p>
    </div>
  </div>
</template>
