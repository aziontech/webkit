<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import { type BarListItem } from '@aziontech/ui/bar-list'
  import { type ChartLabel, type ChartSeries } from '@aziontech/ui/chart'
  import { type FilterMenuModel } from '@aziontech/ui/filter-menu'
  import PageHeader from '@aziontech/ui/page-header'
  import { computed, ref, watch } from 'vue'

  import SwitcherCharts from './parts/switcher-charts.vue'
  import SwitcherControls from './parts/switcher-controls.vue'
  import SwitcherFigures from './parts/switcher-figures.vue'
  import { sampleViewData, sampleViews } from './sample'
  import { SWITCHER_COPY, type SwitcherCopy } from './switcher-copy'
  import { useDashboardSwitcher } from './use-dashboard-switcher'

  /** The period a platform view reads. */
  export type DashboardSwitcherPeriod = '1h' | '24h' | '7d' | '30d'
  /** The quarter a view with its own period reads. */
  export type DashboardSwitcherQuarter = 'q2' | 'q3' | 'q4'
  /** How a figure is formatted. */
  export type DashboardSwitcherFormat = 'count' | 'bytes' | 'ms' | 'percent' | 'usd'
  /** How the main chart draws its series. */
  export type DashboardSwitcherMarkForm = 'area' | 'bar' | 'line'

  /** One key figure of a view. */
  export interface DashboardSwitcherFigure {
    /** Stable key, matched in the figure values. */
    id: string
    /** Tile label. */
    label: string
    /** Definition shown in the hint. */
    hint: string
    /** How the value is formatted. */
    format: DashboardSwitcherFormat
    /** A rise is bad. */
    inverse?: boolean
  }

  /** One dashboard in the switcher. */
  export interface DashboardSwitcherView {
    /** Stable key, the selected value. */
    value: string
    /** Name in the switcher. */
    label: string
    /** Group in the switcher. */
    group: string
    /** The view reads quarters instead of the shared period. */
    ownPeriod?: boolean
    /** The key figures. */
    figures: DashboardSwitcherFigure[]
    /** The main chart. */
    chart: {
      title: string
      hint: string
      form: DashboardSwitcherMarkForm
      format: DashboardSwitcherFormat
    }
    /** The breakdown card. */
    breakdown: { title: string; hint: string; format: DashboardSwitcherFormat }
  }

  /** The value of one key figure. */
  export interface DashboardSwitcherFigureValue {
    /** The figure; null shows a dash. */
    value: number | null
    /** Change against the previous period, in percent; null hides it. */
    delta: number | null
    /** The figure over the period, for the sparkline, null for an interval with no data. */
    trend: (number | null)[]
  }

  /** The data of the selected view for the period. */
  export interface DashboardSwitcherData {
    /** Figure values by figure id; a missing id shows a dash. */
    figures: Record<string, DashboardSwitcherFigureValue>
    /** One label per point of the chart. */
    labels: ChartLabel[]
    /** The chart series. */
    series: ChartSeries[]
    /** The breakdown bars. */
    breakdown: BarListItem[]
  }

  /** Copy that replaces the English defaults, key by key. */
  export type DashboardSwitcherLabels = Partial<SwitcherCopy>

  export interface DashboardSwitcherProps {
    /** The dashboards in the switcher. Left out, the sample views render. */
    views?: DashboardSwitcherView[]
    /** The data of the selected view. Left out, the sample renders. */
    data?: DashboardSwitcherData
    /** A request is in flight: with no data it is the first load, with data a refresh. */
    loading?: boolean
    /** Why the view could not load; one danger alert under the heading shows it with Retry and every card shows a quiet band. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: DashboardSwitcherLabels
  }

  const props = withDefaults(defineProps<DashboardSwitcherProps>(), {
    views: undefined,
    data: undefined,
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
  }>()

  const view = defineModel<string>('view', { default: 'traffic' })
  const period = defineModel<DashboardSwitcherPeriod>('period', { default: '24h' })
  const quarter = defineModel<DashboardSwitcherQuarter>('quarter', { default: 'q4' })

  const copy = computed<SwitcherCopy>(() => ({ ...SWITCHER_COPY, ...props.labels }))

  const views = computed(() => props.views ?? sampleViews)
  const active = computed(
    () => views.value.find((entry) => entry.value === view.value) ?? views.value[0]
  )
  const data = computed<DashboardSwitcherData | null>(
    () =>
      props.data ??
      (props.loading || props.error || !active.value
        ? null
        : sampleViewData(active.value.value, period.value, quarter.value))
  )
  const firstLoad = computed(() => props.loading && data.value === null)
  const refetching = computed(() => props.loading && data.value !== null)

  const groups = computed(() =>
    [...new Set(views.value.map((entry) => entry.group))].map((label) => ({
      label,
      views: views.value.filter((entry) => entry.group === label)
    }))
  )
  const filters = ref<FilterMenuModel>({ period: [period.value] })
  const { quarters, filterFields, periodInfo, formatters } = useDashboardSwitcher({
    period,
    filters,
    copy: () => copy.value
  })

  const activeIndex = ref<number | null>(null)
  watch(view, () => {
    activeIndex.value = null
  })
</script>

<template>
  <div
    data-block="dashboard/dashboard-switcher"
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
        data-testid="dashboard-switcher__error"
        @action="(event: MouseEvent) => emit('retry', event)"
      />

      <SwitcherControls
        v-model:view="view"
        v-model:quarter="quarter"
        v-model:filters="filters"
        :groups="groups"
        :own-period="Boolean(active?.ownPeriod)"
        :filter-fields="filterFields"
        :quarters="quarters"
        :refetching="refetching"
        :labels="labels"
        @refresh="(event: MouseEvent) => emit('refresh', event)"
      />

      <section
        v-if="active"
        :key="active.value"
        :aria-label="active.label"
        :aria-busy="loading || undefined"
        class="flex min-w-0 flex-col gap-(--spacing-md)"
      >
        <SwitcherFigures
          :figures="active.figures"
          :values="data?.figures ?? null"
          :formatters="formatters"
          :delta-label="active.ownPeriod ? copy.comparisonQuarter : periodInfo.comparison"
          :loading="firstLoad"
          :error="error"
          :labels="labels"
        />

        <SwitcherCharts
          v-model:active-index="activeIndex"
          :chart="active.chart"
          :breakdown="active.breakdown"
          :data="data"
          :formatters="formatters"
          :error="error"
          :loading="firstLoad"
          :refetching="refetching"
          :labels="labels"
        />
      </section>
    </div>
  </div>
</template>
