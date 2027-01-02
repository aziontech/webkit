<script setup lang="ts">
  import { computed, defineComponent, h } from 'vue'

  import { useChartContext } from '../../components/chart/chart/composables/use-chart-context'
  import Chart from '../../components/chart/chart/index'
  import { type ChartSeries } from '../../components/chart/lib'
  import StatTile from '../../components/chart/stat-tile/stat-tile.vue'
  import type { MockupCursorTarget } from '../../components/content/console-mockup/composables/use-mockup-cursor'
  import { useMockupFrames } from '../../components/content/console-mockup/composables/use-mockup-frames'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import { useLocale } from '../../composables/use-locale'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'RealTimeEventsVolumeFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the pointer reads the volume bars toward the error spike while it is, and back after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hovered: false })

  const { formatNumber } = useLocale()

  const BUCKET_COUNT = 32
  const BUCKET_MS = 45 * 60 * 1000
  const WINDOW_START = Date.UTC(2026, 9, 15, 14, 20)
  const SPIKE = 27
  const WOBBLE = [3, -2, 5, 0, -4, 2, 6, -1]

  const BUCKETS = Array.from({ length: BUCKET_COUNT }, (_, index) => {
    const total =
      Math.round(18 + 58 * (index / (BUCKET_COUNT - 1)) ** 1.4) +
      WOBBLE[index % WOBBLE.length] +
      (index === SPIKE ? 34 : 0)
    const error = Math.round(total * (index === SPIKE ? 0.46 : 0.18))
    const warning = Math.round(total * 0.27)
    const debug = Math.round(total * 0.08)
    return { total, error, warning, info: total - error - warning - debug, debug }
  })

  const LABELS = BUCKETS.map((_, index) => new Date(WINDOW_START + index * BUCKET_MS))

  const SERIES = computed<ChartSeries[]>(() => [
    {
      id: 'error',
      name: t('consoleMockup.error'),
      values: BUCKETS.map((b) => b.error),
      color: 'danger'
    },
    {
      id: 'warning',
      name: t('consoleMockup.warning'),
      values: BUCKETS.map((b) => b.warning),
      color: 'warning'
    },
    {
      id: 'info',
      name: t('consoleMockup.info'),
      values: BUCKETS.map((b) => b.info),
      color: 'info'
    },
    {
      id: 'debug',
      name: t('consoleMockup.debug'),
      values: BUCKETS.map((b) => b.debug),
      color: 'other'
    }
  ])

  const TOTAL = BUCKETS.reduce((sum, bucket) => sum + bucket.total, 0)
  const ERRORS = BUCKETS.reduce((sum, bucket) => sum + bucket.error, 0)
  const REQUEST_TIME = 518

  interface Frame {
    cursor: MockupCursorTarget
    hovered: number | null
    forward: number
    back: number
  }

  const bar = (index: number, y = 0.55): MockupCursorTarget => ({ key: `bar-${index}`, x: 0.5, y })

  const FRAMES: Frame[] = [
    { cursor: bar(14, 1.9), hovered: null, forward: 0, back: 0 },
    { cursor: bar(17), hovered: 17, forward: 220, back: 420 },
    { cursor: bar(21), hovered: 21, forward: 300, back: 280 },
    { cursor: bar(24), hovered: 24, forward: 300, back: 280 },
    { cursor: bar(SPIKE), hovered: SPIKE, forward: 320, back: 280 }
  ]

  const ANCHORS = [...new Set(FRAMES.map((entry) => Number(entry.cursor.key.slice(4))))]

  const BarAnchors = defineComponent({
    name: 'RealTimeEventsBarAnchors',
    setup() {
      const chart = useChartContext()
      return () => {
        const { bandwidth, position } = chart.category.value
        const { top, height } = chart.plot.value
        return ANCHORS.map((index) =>
          h('span', {
            key: index,
            'data-cursor': `bar-${index}`,
            'aria-hidden': 'true',
            class: 'pointer-events-none absolute',
            style: {
              left: `${position(index) - bandwidth / 2}px`,
              top: `${top}px`,
              width: `${bandwidth}px`,
              height: `${height}px`
            }
          })
        )
      }
    }
  })

  const { frame } = useMockupFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered
  })

  const activeIndex = computed(() => frame.value.hovered)

  const milliseconds = (value: number) => `${formatNumber(value)} ms`
</script>

<template>
  <MockupFragment
    class="[--console-mockup-fade-start:84%]"
    :active="active"
    stage-class="flex flex-col gap-(--spacing-sm) py-(--spacing-xs)"
    :cursor="frame.cursor"
    cursor-name="Jane"
  >
    <ConsoleMockupShellItem :order="0">
      <div class="grid grid-cols-3 gap-(--spacing-xs)">
        <StatTile
          :label="t('consoleMockup.events')"
          :value="TOTAL"
          :format-value="formatNumber"
        />
        <StatTile
          :label="t('consoleMockup.errors')"
          :value="ERRORS"
          :format-value="formatNumber"
        />
        <StatTile
          :label="t('consoleMockup.avgRequestTime')"
          :value="REQUEST_TIME"
          :format-value="milliseconds"
        />
      </div>
    </ConsoleMockupShellItem>

    <ConsoleMockupShellItem :order="1">
      <Chart
        :series="SERIES"
        :labels="LABELS"
        :active-index="activeIndex"
        time-zone="UTC"
        :height="120"
      >
        <Chart.Axis
          type="x"
          :ticks="3"
        />
        <Chart.Bar
          type="histogram"
          stacked
        />
        <Chart.Tooltip total />
        <BarAnchors />
      </Chart>
    </ConsoleMockupShellItem>
  </MockupFragment>
</template>
