<script setup lang="ts">
  import Hint from '@aziontech/ui/hint'
  import PageHeader from '@aziontech/ui/page-header'
  import Select from '@aziontech/ui/select'
  import StatTile from '@aziontech/ui/stat-tile'
  import Tag, { type TagSeverity } from '@aziontech/ui/tag'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, ref } from 'vue'

  import { HEALTH_SCORE_COPY, type HealthScoreCopy } from './dashboard-health-score.health-score-copy'
  import { type RealUserVital, sampleFractions, sampleTrends, sampleVitals } from './dashboard-health-score.sample'

  export interface RealUserPageProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HealthScoreCopy>
  }

  const props = withDefaults(defineProps<RealUserPageProps>(), {
    labels: () => ({})
  })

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

  const period = ref('24h')

  const periodLabel = (value: string) =>
    periods.value.find((entry) => entry.value === value)?.label ?? copy.value.last24Hours

  const windowLabel = computed(() => periodLabel(period.value))

  const trends = computed(() =>
    sampleTrends.map((panel) => {
      const [min, max] = panel.range
      const values = sampleFractions(`${panel.label}:${period.value}`, 24).map(
        (u) => Math.round((min + u * (max - min)) * 100) / 100
      )
      return { ...panel, values, latest: values.at(-1) ?? null }
    })
  )

  const median = (values: number[]) => {
    const sorted = [...values].sort((a, b) => a - b)
    const middle = Math.floor(sorted.length / 2)
    return sorted.length % 2 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2
  }

  const figures = computed(() =>
    sampleVitals.map((vital) => {
      const values = trends.value.find((panel) => panel.id === vital.id)?.values ?? []
      if (!values.length) return { ...vital, value: null }
      const total = values.reduce((sum, value) => sum + value, 0)
      return { ...vital, value: vital.id === 'sessions' ? total : median(values) }
    })
  )

  const rating = (
    vital: Omit<RealUserVital, 'value'> & { value: number | null }
  ): { label: string; severity: TagSeverity } | null => {
    if (!vital.thresholds || vital.value === null) return null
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
            v-for="panel in trends"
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
