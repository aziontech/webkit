<script setup lang="ts">
  import Chart, { type ChartRange, type ChartSeries } from '@aziontech/ui/chart'
  import Skeleton from '@aziontech/ui/skeleton'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { EVENTS_EXPLORER_COPY, type EventsExplorerCopy } from './view-events-explorer.events-explorer-copy'
  import type { EventsExplorerSummary } from './view-events-explorer.vue'

  export interface LogSummaryProps {
    /** Skeletons hold the numbers and the chart. */
    loading: boolean
    /** The numbers above the chart. */
    summary: EventsExplorerSummary
    /** The share of errors, as the Errors number reads it out. */
    errorShareLabel: string
    /** One stacked series per level. */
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

  const props = withDefaults(defineProps<LogSummaryProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    'select-range': [span: ChartRange | null]
  }>()

  defineSlots<{
    /** Controls before the numbers, such as the fields panel toggle. */
    leading?(): unknown
  }>()
  const copy = computed<EventsExplorerCopy>(() => ({ ...EVENTS_EXPLORER_COPY, ...props.labels }))

  const { formatNumber } = useLocale()
</script>

<template>
  <section
    class="flex shrink-0 flex-col gap-(--spacing-xs) border-b border-(--border-default) px-(--spacing-md) py-(--spacing-sm)"
  >
    <div class="flex flex-wrap items-end gap-(--spacing-md)">
      <slot name="leading" />
      <dl class="flex flex-wrap items-end gap-(--spacing-xl)">
        <div class="flex flex-col">
          <dt class="text-label-sm text-(--text-muted)">{{ copy.summaryEvents }}</dt>
          <dd class="m-0 text-heading-xs tabular-nums text-(--text-default)">
            <Skeleton
              v-if="loading"
              width="4rem"
              height="1.5rem"
            />
            <template v-else><bdi>{{ formatNumber(summary.total) }}</bdi></template>
          </dd>
        </div>
        <div class="flex flex-col">
          <dt class="text-label-sm text-(--text-muted)">{{ copy.summaryErrors }}</dt>
          <dd
            class="m-0 text-heading-xs tabular-nums text-(--text-default) data-raised:text-(--text-danger)"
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
        <div class="flex flex-col">
          <dt class="text-label-sm text-(--text-muted)">{{ copy.avgRequestTime }}</dt>
          <dd class="m-0 text-heading-xs tabular-nums text-(--text-default)">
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
    </div>

    <Skeleton
      v-if="loading"
      height="5rem"
    />
    <Chart
      v-else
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
  </section>
</template>
