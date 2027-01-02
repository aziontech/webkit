<script setup lang="ts">
  import { computed } from 'vue'

  import GaugeChart from '../../components/chart/gauge-chart/gauge-chart.vue'
  import { type ChartThreshold } from '../../components/chart/lib'
  import Card from '../../components/content/card/card.vue'
  import { useMockupFrames } from '../../components/content/console-mockup/composables/use-mockup-frames'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import SiteWindow from '../../components/content/console-mockup/parts/site-window.vue'
  import Skeleton from '../../components/feedback/skeleton/skeleton.vue'
  import { useLocale } from '../../composables/use-locale'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'RealTimeMetricsPerformanceScoreFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the site's performance score climbs to 99 as its load times drop while it is, and back after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hovered: false })

  const { formatNumber } = useLocale()

  const ADDRESS = 'www.example.com'

  const BANDS = computed<ChartThreshold[]>(() => [
    { value: 0, severity: 'danger', label: t('consoleMockup.poor') },
    { value: 50, severity: 'warning', label: t('consoleMockup.fair') },
    { value: 90, severity: 'success', label: t('consoleMockup.good') }
  ])

  interface Frame {
    score: number
    paint: number
    firstByte: number
    forward: number
    back: number
  }

  const FRAMES: Frame[] = [
    { score: 62, paint: 3.1, firstByte: 410, forward: 0, back: 0 },
    { score: 74, paint: 2.3, firstByte: 260, forward: 320, back: 260 },
    { score: 86, paint: 1.6, firstByte: 140, forward: 380, back: 260 },
    { score: 94, paint: 1.1, firstByte: 70, forward: 380, back: 260 },
    { score: 99, paint: 0.8, firstByte: 38, forward: 380, back: 260 }
  ]

  const { frame } = useMockupFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered
  })

  const seconds = (value: number) =>
    `${formatNumber(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} s`

  const milliseconds = (value: number) => `${formatNumber(value)} ms`
</script>

<template>
  <MockupFragment
    fade="none"
    :active="active"
  >
    <div class="relative pe-(--spacing-2xl) pb-(--spacing-2xl) pt-(--spacing-xs)">
      <ConsoleMockupShellItem :order="0">
        <SiteWindow :address="ADDRESS">
          <div class="flex flex-col gap-(--spacing-md) p-(--spacing-md)">
            <div class="flex items-center gap-(--spacing-sm)">
              <Skeleton
                variant="circle"
                width="1.25rem"
                height="1.25rem"
                :animated="false"
              />
              <Skeleton
                width="4rem"
                height="0.5rem"
                :animated="false"
              />
              <div class="ms-auto flex gap-(--spacing-xs)">
                <Skeleton
                  v-for="link in 3"
                  :key="link"
                  width="2rem"
                  height="0.5rem"
                  :animated="false"
                />
              </div>
            </div>

            <div class="flex flex-col gap-(--spacing-xs)">
              <Skeleton
                width="72%"
                height="0.875rem"
                :animated="false"
              />
              <Skeleton
                width="52%"
                height="0.875rem"
                :animated="false"
              />
              <Skeleton
                width="44%"
                height="0.5rem"
                :animated="false"
              />
              <Skeleton
                class="mt-(--spacing-2xs)"
                width="5.5rem"
                height="1.5rem"
                :animated="false"
              />
            </div>
          </div>
        </SiteWindow>
      </ConsoleMockupShellItem>

      <ConsoleMockupShellItem
        :order="1"
        class="absolute end-0 bottom-0 w-48"
      >
        <Card class="shadow-(--shadow-md)">
          <template #default>
            <div class="flex min-w-0 flex-col gap-(--spacing-xs)">
              <span class="text-label-md text-(--text-default)">{{
                t('consoleMockup.performanceScore')
              }}</span>

              <GaugeChart
                :value="frame.score"
                :thresholds="BANDS"
                size="small"
              />

              <dl class="m-0 grid grid-cols-2 gap-(--spacing-xs)">
                <div class="flex min-w-0 flex-col">
                  <dt class="truncate text-label-sm text-(--text-muted)">LCP</dt>
                  <dd class="m-0 text-label-code-sm tabular-nums text-(--text-default)">
                    <bdi>{{ seconds(frame.paint) }}</bdi>
                  </dd>
                </div>
                <div class="flex min-w-0 flex-col">
                  <dt class="truncate text-label-sm text-(--text-muted)">TTFB</dt>
                  <dd class="m-0 text-label-code-sm tabular-nums text-(--text-default)">
                    <bdi>{{ milliseconds(frame.firstByte) }}</bdi>
                  </dd>
                </div>
              </dl>
            </div>
          </template>
        </Card>
      </ConsoleMockupShellItem>
    </div>
  </MockupFragment>
</template>
