<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import type { BarListItem } from '@aziontech/ui/bar-list'
  import Button from '@aziontech/ui/button'
  import type { ChartSeries } from '@aziontech/ui/chart'
  import DashboardGrid, { type DashboardGridLayoutItem } from '@aziontech/ui/dashboard-grid'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import Subheader from '@aziontech/ui/subheader'
  import { computed, ref } from 'vue'

  import { useDashboardConfigurable } from './dashboard-configurable.use-dashboard-configurable'
  import DashboardCard from './dashboard-configurable-dashboard-card.vue'
  import LayoutControls from './dashboard-configurable-layout-controls.vue'

  /** A card on the grid. */
  export type ConfigurableDashboardCardId =
    'requests' | 'regions' | 'transfer' | 'errors' | 'sources' | 'latency'

  /** A card that draws series. */
  export type ConfigurableDashboardChartId = Exclude<ConfigurableDashboardCardId, 'sources'>

  /** The series of each chart card, by card; a card left out shows its empty state. */
  export type ConfigurableDashboardSeries = Partial<
    Record<ConfigurableDashboardChartId, ChartSeries[]>
  >

  export interface ConfigurableDashboardProps {
    /** The interval labels of the time charts. Left out, the sample renders. */
    labels?: string[]
    /** The series of each chart card. Left out, the sample renders. */
    series?: ConfigurableDashboardSeries
    /** The services ranked in Top sources. Left out, the sample renders. */
    sources?: BarListItem[]
    /** The period is loading: every card shows its skeleton. */
    loading?: boolean
    /** Why the period could not load, after the name of each card in its danger alert. */
    error?: string
    /** Level of the Traffic overview title. At 1 the dashboard is a page with its own boundary; at 2 it is a section of the page that holds it, takes that page's column and keeps the default layout, with no Edit layout. */
    headingLevel?: 1 | 2
  }

  const props = withDefaults(defineProps<ConfigurableDashboardProps>(), {
    labels: undefined,
    series: undefined,
    sources: undefined,
    loading: false,
    error: '',
    headingLevel: 1
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
  }>()

  const layoutModel = defineModel<DashboardGridLayoutItem[]>('layout')
  const editing = defineModel<boolean>('editing', { default: false })

  const {
    layout,
    labels,
    sources,
    nothing,
    customized,
    announcement,
    cardOf,
    seriesOf,
    formatterOf,
    reset,
    moveCard
  } = useDashboardConfigurable(() => props, layoutModel)

  const activeIndex = ref<number | null>(null)
  const layoutEditable = computed(() => props.headingLevel === 1)
  const boardEditing = computed(() => layoutEditable.value && editing.value)
</script>

<template>
  <div
    :data-page="headingLevel === 1 ? '' : null"
    class="flex flex-col data-[page]:layout-boundary data-[page]:flex-1"
  >
    <div class="layout-column flex min-h-full min-w-0 flex-1 flex-col gap-(--layout-group-gap)">
      <PageHeader
        v-if="headingLevel === 1"
        title="Traffic overview"
        description="Requests, regions, errors and response time for the period, in the layout you set."
      />
      <Subheader
        v-else
        title="Traffic overview"
        description="Requests, regions, errors and response time for the period, in the layout you set."
      />
      <Alert
        v-if="error"
        severity="danger"
        :label="`Couldn't load the traffic overview. ${error}`"
        action-label="Retry"
        data-testid="dashboard-configurable__error"
        @action="(event: MouseEvent) => emit('retry', event)"
      />
      <EmptyState
        v-if="nothing"
        bordered
        class="flex-1"
        icon="az az-chart-bar"
        title="No requests yet"
        description="Requests, regions, errors and response time appear here once a service serves its first request."
        data-testid="dashboard-configurable__empty"
      >
        <template #actions>
          <Button
            label="Create application"
            icon="az az-plus"
            size="medium"
            href="/applications/new"
          />
        </template>
      </EmptyState>

      <LayoutControls
        v-if="!nothing && layoutEditable"
        v-model:editing="editing"
        :customized="customized"
        @reset="reset"
      />

      <DashboardGrid
        v-if="!nothing"
        v-model:layout="layout"
        :editing="boardEditing"
        aria-label="Traffic overview cards"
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
            :editing="boardEditing"
            :loading="loading"
            :error="error"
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
