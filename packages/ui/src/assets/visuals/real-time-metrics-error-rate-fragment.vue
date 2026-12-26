<script setup lang="ts">
  import { computed } from 'vue'

  import Chart from '../../components/chart/chart/index'
  import ChartCard from '../../components/chart/chart-card/index'
  import { type ChartLabel, type ChartRange, type ChartSeries } from '../../components/chart/lib'
  import { useMockupFrames } from '../../components/content/console-mockup/composables/use-mockup-frames'
  import { formatSampleAgo } from '../../components/content/console-mockup/lib/sample-time'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import Tag from '../../components/content/tag/tag.vue'
  import Spinner from '../../components/feedback/spinner/spinner.vue'
  import { useLocale } from '../../composables/use-locale'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'RealTimeMetricsErrorRateFragment' })

  const { t, locale } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; new readings stream in until the 5XX spike lands, its window is marked and the investigation starts while it is, and back after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hovered: false })

  const { formatNumber } = useLocale()

  const READINGS = [
    2.4, 1.9, 2.8, 2.2, 3.1, 2.3, 2.7, 2.0, 2.6, 3.3, 2.9, 3.8, 6.4, 14.6, 27.2, 42, 37.5
  ]
  const HOURS = [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0]
  const ALERT = 20
  const ALERT_LABEL = computed(() => t('consoleMockup.alert'))
  const SPIKE: ChartRange = [9, 12]

  interface Frame {
    shift: number
    spike: ChartRange | null
    investigating: boolean
    forward: number
    back: number
  }

  const CALM = { spike: null, investigating: false }

  const FRAMES: Frame[] = [
    { ...CALM, shift: 0, forward: 0, back: 0 },
    { ...CALM, shift: 1, forward: 360, back: 200 },
    { ...CALM, shift: 2, forward: 320, back: 200 },
    { ...CALM, shift: 3, forward: 320, back: 200 },
    { ...CALM, shift: 4, forward: 320, back: 220 },
    { shift: 4, spike: SPIKE, investigating: false, forward: 360, back: 220 },
    { shift: 4, spike: SPIKE, investigating: true, forward: 420, back: 260 }
  ]

  const { frame } = useMockupFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered
  })

  const values = computed(() => READINGS.slice(frame.value.shift, frame.value.shift + HOURS.length))

  const series = computed<ChartSeries[]>(() => [
    { id: 'error-rate', name: t('consoleMockup.errorRate'), values: values.value, color: 'danger' }
  ])

  const peak = computed(() => Math.round(Math.max(...values.value)))

  const percent = (value: number) => `${formatNumber(value, { maximumFractionDigits: 1 })}%`

  const hoursAgo = (label: ChartLabel) =>
    label === 0
      ? t('consoleMockup.now')
      : formatSampleAgo(locale.value, Number(label), 'hour', 'narrow')

  const PEAK_CLASS =
    'text-heading-xs tabular-nums text-(--text-default) data-alert:text-(--text-danger)'

  const RESTING_CLASS =
    'col-start-1 row-start-1 min-w-0 truncate transition-opacity duration-fast-02 ease-productive-entrance data-[state=open]:opacity-0 motion-reduce:transition-none'

  const INVESTIGATING_CLASS =
    'col-start-1 row-start-1 flex min-w-0 items-center gap-(--spacing-xs) text-(--text-default) opacity-0 ' +
    'transition-opacity duration-fast-02 ease-productive-entrance data-[state=open]:opacity-100 motion-reduce:transition-none'
</script>

<template>
  <MockupFragment
    fade="none"
    :active="active"
  >
    <div class="flex flex-col py-(--spacing-xs)">
      <ConsoleMockupShellItem :order="0">
        <ChartCard>
          <ChartCard.Header>
            <Tag
              severity="danger"
              size="small"
              >5XX</Tag
            >
            <ChartCard.Title>/api/checkout</ChartCard.Title>
            <ChartCard.Action>
              <span class="text-body-sm text-(--text-muted)">{{
                t('consoleMockup.lastTwelveHours')
              }}</span>
            </ChartCard.Action>
          </ChartCard.Header>

          <ChartCard.Content>
            <div class="flex min-w-0 flex-col gap-(--spacing-xs)">
              <p class="flex items-baseline gap-(--spacing-2xs)">
                <span class="text-body-sm text-(--text-muted)">{{
                  t('consoleMockup.errorRateUpTo')
                }}</span>
                <span
                  :data-alert="peak >= ALERT || null"
                  :class="PEAK_CLASS"
                  ><bdi>{{ percent(peak) }}</bdi></span
                >
              </p>

              <Chart
                :series="series"
                :labels="HOURS"
                :min="0"
                :max="50"
                :height="128"
                :range="frame.spike"
                :format-value="percent"
                :format-label="hoursAgo"
              >
                <Chart.Grid />
                <Chart.Axis type="y" />
                <Chart.Axis
                  type="x"
                  :ticks="4"
                />
                <Chart.Brush />
                <Chart.Reference
                  :value="ALERT"
                  severity="warning"
                  :label="ALERT_LABEL"
                />
                <Chart.Area />
                <Chart.Line />
              </Chart>
            </div>
          </ChartCard.Content>

          <ChartCard.Footer>
            <div class="grid min-w-0 flex-1">
              <span
                :data-state="frame.investigating ? 'open' : 'closed'"
                :class="RESTING_CLASS"
                >{{ t('consoleMockup.alertAboveForMinutes') }}</span
              >
              <span
                :data-state="frame.investigating ? 'open' : 'closed'"
                :class="INVESTIGATING_CLASS"
              >
                <Spinner
                  v-if="frame.investigating"
                  class="size-4"
                />
                <span class="truncate">{{ t('consoleMockup.investigatingEvents') }}</span>
              </span>
            </div>
          </ChartCard.Footer>
        </ChartCard>
      </ConsoleMockupShellItem>
    </div>
  </MockupFragment>
</template>
