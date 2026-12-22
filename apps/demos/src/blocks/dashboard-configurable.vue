<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import type { BarListItem } from '@aziontech/ui/bar-list'
  import Button from '@aziontech/ui/button'
  import type { ChartSeries } from '@aziontech/ui/chart'
  import DashboardGrid, { type DashboardGridLayoutItem } from '@aziontech/ui/dashboard-grid'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import Subheader from '@aziontech/ui/subheader'
  import { computed, nextTick, ref } from 'vue'

  import { CONFIGURABLE_COPY, type ConfigurableCopy } from './dashboard-configurable.configurable-copy'
  import { useDashboardConfigurable } from './dashboard-configurable.use-dashboard-configurable'
  import DashboardCard from './dashboard-configurable-dashboard-card.vue'
  import LayoutControls from './dashboard-configurable-layout-controls.vue'

  /** A card on the grid. */
  export type ConfigurableDashboardCardId =
    | 'requests'
    | 'regions'
    | 'transfer'
    | 'errors'
    | 'sources'
    | 'latency'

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
    /** Why the period could not load; one danger alert under the heading shows it with Try again and every card shows a quiet band. */
    error?: string
    /**
     * Level of the Traffic overview title. At 1 the dashboard is a page with its own boundary; at 2 it is a
     * section of the page that holds it, takes that page's column and keeps the default layout, with no Edit layout.
     */
    headingLevel?: 1 | 2
    /** Copy that replaces the English defaults, key by key. */
    labels?: ConfigurableDashboardLabels
  }

  const props = withDefaults(defineProps<ConfigurableDashboardProps>(), {
    periods: undefined,
    series: undefined,
    sources: undefined,
    loading: false,
    error: '',
    headingLevel: 1,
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
  const layoutEditable = computed(() => props.headingLevel === 1)
  const boardEditing = computed(() => layoutEditable.value && editing.value)

  const onMove = async (event: MouseEvent, id: string, step: -1 | 1) => {
    const button = event.currentTarget
    moveCard(id, step)
    await nextTick()
    if (!(button instanceof HTMLButtonElement)) return
    const target = button.disabled
      ? button.parentElement?.querySelector<HTMLElement>('button:enabled')
      : button
    target?.focus()
  }
</script>

<template>
  <div
    data-block="dashboard/dashboard-configurable"
    :data-page="headingLevel === 1 ? '' : null"
    class="flex flex-col data-[page]:layout-boundary data-[page]:flex-1"
  >
    <div class="layout-column flex min-h-full min-w-0 flex-1 flex-col gap-(--layout-group-gap)">
      <PageHeader
        v-if="headingLevel === 1"
        :title="copy.title"
        :description="copy.description"
      />
      <Subheader
        v-else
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
        class="flex-1"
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
        v-if="!nothing && layoutEditable"
        v-model:editing="editing"
        :customized="customized"
        :labels="labels"
        @reset="reset"
      />

      <DashboardGrid
        v-if="!nothing"
        v-model:layout="layout"
        :editing="boardEditing"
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
            :editing="boardEditing"
            :loading="loading"
            :error="error"
            :periods="periods"
            :labels="labels"
            :series="seriesOf(card.id)"
            :sources="sources"
            :format-value="formatterOf(card.id)"
            @move="(event: MouseEvent, step: -1 | 1) => onMove(event, card.id, step)"
          />
        </DashboardGrid.Item>
      </DashboardGrid>
    </div>
  </div>
</template>
