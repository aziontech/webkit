<script setup lang="ts">
  import { computed, defineComponent, h } from 'vue'

  import { useChartContext } from '../../components/chart/chart/composables/use-chart-context'
  import Chart from '../../components/chart/chart/index'
  import { type ChartSeries } from '../../components/chart/lib'
  import type { MockupCursorTarget } from '../../components/content/console-mockup/composables/use-mockup-cursor'
  import { useMockupFrames } from '../../components/content/console-mockup/composables/use-mockup-frames'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import Tag from '../../components/content/tag/tag.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'DdosRequestsMetricFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the cursor reads the attack peak off the chart, tooltip included, while it is. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hovered: false })

  const VALUES = [
    1184, 1212, 1236, 1198, 1251, 1274, 1229, 1262, 1305, 1288, 1241, 1276, 1310, 1295, 1268, 1342,
    1318, 1287, 1302, 1336, 1291, 1264, 1309, 18412, 48213, 9640, 1327, 1298, 1315, 1283, 1306
  ]

  const PEAK = VALUES.indexOf(Math.max(...VALUES))

  const SERIES: ChartSeries[] = [
    { id: 'requests', name: 'Edge Requests Total Per Second', values: VALUES, color: 1 }
  ]

  const WINDOW_START = Date.UTC(2026, 9, 16, 14, 0)

  const LABELS = VALUES.map((_, index) => new Date(WINDOW_START + index * 60 * 1000))

  const PeakAnchor = defineComponent({
    name: 'DdosRequestsPeakAnchor',
    setup() {
      const chart = useChartContext()
      return () =>
        h('span', {
          'data-cursor': 'peak',
          'aria-hidden': 'true',
          class: 'pointer-events-none absolute size-2 -translate-1/2',
          style: {
            left: `${chart.category.value.position(PEAK)}px`,
            top: `${chart.valueScale.value(VALUES[PEAK])}px`
          }
        })
    }
  })

  interface Frame {
    cursor: MockupCursorTarget
    tip: boolean
    forward: number
    back: number
  }

  const IDLE: MockupCursorTarget = { key: 'peak', x: 15, y: 10 }
  const PEAK_POINT: MockupCursorTarget = { key: 'peak', x: 0.5, y: 0.5 }

  const FRAMES: Frame[] = [
    { cursor: IDLE, tip: false, forward: 0, back: 0 },
    { cursor: PEAK_POINT, tip: false, forward: 120, back: 160 },
    { cursor: PEAK_POINT, tip: true, forward: 640, back: 420 }
  ]

  const { frame } = useMockupFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered,
    stepOnTouch: true
  })

  const activeIndex = computed(() => (frame.value.tip ? PEAK : null))
</script>

<template>
  <MockupFragment
    shell="legacy"
    class="[--console-mockup-fade-start:86%]"
    :active="active"
    stage-class="py-(--spacing-xs)"
    :cursor="frame.cursor"
    cursor-name="Alex"
  >
    <ConsoleMockupShellItem :order="0">
      <div
        class="flex flex-col gap-(--spacing-sm) rounded-(--shape-card) border border-(--border-default) p-(--spacing-md)"
      >
        <span class="flex items-center gap-(--spacing-xs)">
          <Tag
            icon="az az-azion"
            severity="neutral"
            size="small"
          />
          <span class="truncate text-label-md text-(--text-default)">
            Total Requests per Second
          </span>
        </span>

        <span class="flex flex-col gap-(--spacing-sm)">
          <span class="text-body-xs text-(--text-muted)">
            Average of requests per second made from customers to your domain. Displays the average
            number of requests per second.
          </span>
          <span class="flex">
            <Tag
              :label="t('consoleMockup.sum')"
              icon="az az-calculator"
              severity="info"
              size="small"
            />
          </span>
        </span>

        <ConsoleMockupShellItem :order="1">
          <Chart
            :series="SERIES"
            :labels="LABELS"
            :active-index="activeIndex"
            time-zone="UTC"
            :height="140"
          >
            <Chart.Grid />
            <Chart.Axis type="y" />
            <Chart.Axis type="x" />
            <Chart.Area />
            <Chart.Line />
            <Chart.Crosshair />
            <Chart.Tooltip />
            <PeakAnchor />
          </Chart>
        </ConsoleMockupShellItem>
      </div>
    </ConsoleMockupShellItem>
  </MockupFragment>
</template>
