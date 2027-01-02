<script setup lang="ts">
  import Chart, { type ChartRange, type ChartSeries } from '@aziontech/ui/chart'
  import IconButton from '@aziontech/ui/icon-button'
  import Skeleton from '@aziontech/ui/skeleton'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, useId } from 'vue'

  import { EVENTS_EXPLORER_COPY, type EventsExplorerCopy } from './view-events-explorer.events-explorer-copy'
  import type { EventsExplorerSummary } from './view-events-explorer.vue'

  export interface LogSummaryProps {
    /** Skeletons hold the numbers and the chart. */
    loading: boolean
    /** There is no room to spare: the numbers take one line. */
    short?: boolean
    /** The chart starts hidden, one press away. */
    folded?: boolean
    /** The numbers above the chart. */
    summary: EventsExplorerSummary
    /** The share of errors, as the Errors number reads it out. */
    errorShareLabel: string
    /** One stacked series per group of status. */
    series: ChartSeries[]
    /** Start of each bar. */
    periods: Date[]
    /** Writes a bar start on the axis. */
    formatLabel: (value: unknown) => string
    /** Name of the chart. */
    chartLabel: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<EventsExplorerCopy>
  }

  const props = withDefaults(defineProps<LogSummaryProps>(), {
    short: false,
    folded: false,
    labels: () => ({})
  })

  /** The reader shows or hides the chart; while unset it follows the room there is. */
  const chartOpen = defineModel<boolean>('chartOpen', { default: undefined as never })

  const emit = defineEmits<{
    'select-range': [span: ChartRange | null]
  }>()

  defineSlots<{
    /** Controls before the numbers, such as the fields panel toggle. */
    leading?(): unknown
  }>()
  const copy = computed<EventsExplorerCopy>(() => ({ ...EVENTS_EXPLORER_COPY, ...props.labels }))

  const { formatNumber } = useLocale()

  const chartId = useId()
  const chartShown = computed<boolean>(() => chartOpen.value ?? !props.folded)
  const toggleHint = computed(() =>
    chartShown.value ? copy.value.hideChart : copy.value.showChart
  )

  const FACT_CLASS =
    'flex flex-col group-data-short/summary:flex-row group-data-short/summary:items-baseline group-data-short/summary:gap-(--spacing-2xs)'
</script>

<template>
  <section
    :data-short="short || null"
    :class="[
      'group/summary flex shrink-0 flex-col gap-(--spacing-xs)',
      'border-b border-(--border-default) px-(--spacing-md) py-(--spacing-sm) in-data-contained:px-(--spacing-lg) in-data-narrow:px-(--spacing-lg) data-short:py-(--spacing-2xs)'
    ]"
  >
    <div class="flex min-w-0 items-end gap-(--spacing-md) group-data-short/summary:items-center">
      <slot name="leading" />
      <dl
        class="m-0 flex min-w-0 flex-1 flex-wrap items-end gap-x-(--spacing-xl) gap-y-(--spacing-xs) group-data-short/summary:gap-x-(--spacing-lg) group-data-short/summary:gap-y-0"
      >
        <div :class="FACT_CLASS">
          <dt class="text-label-sm text-(--text-muted)">{{ copy.summaryEvents }}</dt>
          <dd
            class="m-0 text-heading-xs tabular-nums group-data-short/summary:text-label-md text-(--text-default)"
          >
            <Skeleton
              v-if="loading"
              width="4rem"
              height="1.5rem"
            />
            <template v-else><bdi>{{ formatNumber(summary.total) }}</bdi></template>
          </dd>
        </div>
        <div :class="FACT_CLASS">
          <dt class="text-label-sm text-(--text-muted)">{{ copy.summaryErrors }}</dt>
          <dd
            class="m-0 text-heading-xs tabular-nums group-data-short/summary:text-label-md text-(--text-default) data-raised:text-(--text-danger)"
            :data-raised="summary.errors ? true : null"
          >
            <Skeleton
              v-if="loading"
              width="3rem"
              height="1.5rem"
            />
            <template v-else>
              <span aria-hidden="true"><bdi>{{ formatNumber(summary.errors) }}</bdi></span>
              <span class="sr-only">{{
                copy.errorsAriaLabel(summary.errors, errorShareLabel, formatNumber(summary.errors))
              }}</span>
            </template>
          </dd>
        </div>
        <div :class="FACT_CLASS">
          <dt class="text-label-sm text-(--text-muted)">
            {{ short ? copy.avgRequestTimeShort : copy.avgRequestTime }}
          </dt>
          <dd
            class="m-0 text-heading-xs tabular-nums group-data-short/summary:text-label-md text-(--text-default)"
          >
            <Skeleton
              v-if="loading"
              width="4rem"
              height="1.5rem"
            />
            <bdi
              v-else
              dir="ltr"
              data-testid="log-summary__request-time"
              >{{
                summary.avgRequestTimeMs === null
                  ? '—'
                  : formatNumber(summary.avgRequestTimeMs, {
                      style: 'unit',
                      unit: 'millisecond',
                      unitDisplay: 'short'
                    })
              }}</bdi
            >
          </dd>
        </div>
      </dl>
      <Tooltip
        :content="toggleHint"
        class="shrink-0"
      >
        <IconButton
          icon="az az-chart-bar"
          variant="outline"
          size="medium"
          :aria-label="copy.chartToggleAriaLabel"
          :aria-expanded="chartShown"
          :aria-controls="chartId"
          data-testid="log-summary__chart-toggle"
          @click="chartOpen = !chartShown"
        />
      </Tooltip>
    </div>

    <div
      :id="chartId"
      :hidden="!chartShown"
      class="min-w-0"
    >
      <Skeleton
        v-if="loading && chartShown"
        height="5rem"
      />
      <Chart
        v-else-if="chartShown"
        :range="null"
        :series="series"
        :labels="periods"
        :format-label="formatLabel"
        :height="80"
        :aria-label="chartLabel"
        @update:range="(span: ChartRange | null) => emit('select-range', span)"
      >
        <Chart.Axis
          type="x"
          :ticks="3"
        />
        <Chart.Brush />
        <Chart.Bar
          type="histogram"
          stacked
        />
        <Chart.Crosshair />
        <Chart.Legend />
        <Chart.Tooltip total>
          <template #footer>{{ copy.chartTooltipFooter }}</template>
        </Chart.Tooltip>
      </Chart>
    </div>
  </section>
</template>
