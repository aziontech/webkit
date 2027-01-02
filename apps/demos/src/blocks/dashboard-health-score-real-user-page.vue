<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Hint from '@aziontech/ui/hint'
  import PageHeader from '@aziontech/ui/page-header'
  import Select from '@aziontech/ui/select'
  import StatTile from '@aziontech/ui/stat-tile'
  import Tag, { type TagSeverity } from '@aziontech/ui/tag'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { HEALTH_SCORE_COPY, type HealthScoreCopy } from './dashboard-health-score.health-score-copy'
  import { type RealUserTrends, type RealUserVital, realUserVitals } from './dashboard-health-score.real-user-vitals'

  export interface RealUserPageProps {
    /** The values of each figure over the period, one per interval. A figure left out reads as a dash. */
    trends?: RealUserTrends
    /** The first load of the period; every card holds a skeleton. */
    loading?: boolean
    /** Why the period could not load, shown in an alert with Try again; the figures read as dashes. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HealthScoreCopy>
  }

  const props = withDefaults(defineProps<RealUserPageProps>(), {
    trends: () => ({}),
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** Try again was pressed in the error alert. */
    retry: [event: MouseEvent]
  }>()

  const period = defineModel<string>('period', { default: '24h' })

  const copy = computed<HealthScoreCopy>(() => ({ ...HEALTH_SCORE_COPY, ...props.labels }))

  const periods = computed(() => [
    { value: '1h', label: copy.value.lastHour },
    { value: '24h', label: copy.value.last24Hours },
    { value: '7d', label: copy.value.last7Days },
    { value: '30d', label: copy.value.last30Days }
  ])

  const { formatNumber } = useLocale()

  const formatFixed = (decimals: number) => (value: number) =>
    formatNumber(value, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    })

  const formatLatest = (value: number) =>
    value >= 100
      ? formatNumber(Math.round(value))
      : formatNumber(value, { minimumFractionDigits: 2, maximumFractionDigits: 2 })

  const periodLabel = (value: string) =>
    periods.value.find((entry) => entry.value === value)?.label ?? copy.value.last24Hours

  const windowLabel = computed(() => periodLabel(period.value))

  const recorded = (values: (number | null)[]) =>
    values.filter((value): value is number => value !== null)

  const median = (values: number[]) => {
    const sorted = [...values].sort((a, b) => a - b)
    const middle = Math.floor(sorted.length / 2)
    return sorted.length % 2 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2
  }

  const figureOf = (vital: RealUserVital, values: number[]) => {
    if (!values.length) return null
    return vital.id === 'sessions' ? values.reduce((sum, value) => sum + value, 0) : median(values)
  }

  const figures = computed(() =>
    realUserVitals(copy.value).map((vital) => {
      const values = props.trends[vital.id] ?? []
      return {
        ...vital,
        values,
        value: figureOf(vital, recorded(values)),
        latest: values.at(-1) ?? null
      }
    })
  )

  const rating = (
    vital: RealUserVital & { value: number | null }
  ): { label: string; severity: TagSeverity } | null => {
    if (props.loading || props.error || !vital.thresholds || vital.value === null) return null
    const [good, poor] = vital.thresholds
    if (vital.value <= good) return { label: copy.value.ratingGood, severity: 'success' }
    if (vital.value <= poor)
      return { label: copy.value.ratingNeedsImprovement, severity: 'warning' }
    return { label: copy.value.ratingPoor, severity: 'danger' }
  }

  const trendTitle = (panel: { id: string; label: string }) =>
    panel.id === 'sessions' ? copy.value.perHour(panel.label) : copy.value.hourlyMedian(panel.label)
</script>

<template>
  <div
    data-block="dashboard/dashboard-health-score"
    class="@container/dashboard layout-boundary"
  >
    <div class="layout-column flex min-w-0 flex-col gap-(--layout-group-gap)">
      <PageHeader
        :title="copy.realUserTitle"
        :description="copy.realUserDescription"
      >
        <template #actions>
          <Select
            :options="periods"
            v-model="period"
            size="medium"
            :display-value="periodLabel"
          >
            <Select.Trigger :aria-label="copy.period" />
            <Select.Content />
          </Select>
        </template>
      </PageHeader>
      <Alert
        v-if="error"
        severity="danger"
        :label="copy.loadError(error)"
        :action-label="copy.retry"
        data-testid="real-user-page__error"
        @action="(event: MouseEvent) => emit('retry', event)"
      />

      <section
        :aria-label="copy.realUserTimings(windowLabel)"
        class="@container/vitals flex min-w-0 flex-col gap-(--layout-group-gap)"
      >
        <ul
          class="grid grid-cols-1 gap-(--spacing-md) @xl/vitals:grid-cols-2 @6xl/vitals:grid-cols-4"
        >
          <li
            v-for="vital in figures"
            :key="vital.id"
            class="flex min-w-0 flex-col"
          >
            <StatTile
              variant="sans"
              :label="vital.label"
              :value="vital.value"
              :unit="vital.unit"
              :format-value="formatFixed(vital.decimals)"
              :loading="loading"
              :error="error"
            >
              <template #aside>
                <Tag
                  v-if="rating(vital)"
                  :label="rating(vital)!.label"
                  :severity="rating(vital)!.severity"
                  size="small"
                />
                <Hint :content="vital.description" />
              </template>
            </StatTile>
          </li>
        </ul>

        <ul class="grid grid-cols-1 gap-(--spacing-md) @min-[48rem]/dashboard:grid-cols-2">
          <li
            v-for="panel in figures"
            :key="panel.id"
            class="flex min-w-0 flex-col"
          >
            <StatTile
              variant="sans"
              :label="trendTitle(panel)"
              :value="panel.latest"
              :unit="panel.unit"
              :format-value="formatLatest"
              :trend="panel.values"
              :loading="loading"
              :error="error"
            >
              <template #aside>
                <span class="shrink-0 text-label-sm text-(--text-muted)">{{
                  copy.latestWindow
                }}</span>
              </template>
            </StatTile>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
