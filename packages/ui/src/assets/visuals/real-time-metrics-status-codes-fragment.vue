<script setup lang="ts">
  import { computed } from 'vue'

  import Chart from '../../components/chart/chart/index'
  import ChartCard from '../../components/chart/chart-card/index'
  import { type ChartLabel, type ChartSeries, type ChartSlot } from '../../components/chart/lib'
  import { useMockupFrames } from '../../components/content/console-mockup/composables/use-mockup-frames'
  import { formatSampleDate } from '../../components/content/console-mockup/lib/sample-time'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import StatusCode from '../../components/content/status-code/status-code.vue'
  import DataTable from '../../components/data/data-table/data-table.vue'
  import { useLocale } from '../../composables/use-locale'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'RealTimeMetricsStatusCodesFragment' })

  const { t, locale } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the crosshair reads the week from Monday to the Thursday peak while it is, and back after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hovered: false })

  const { formatNumber } = useLocale()

  const DAYS = computed(() =>
    [12, 13, 14, 15, 16].map((day) =>
      formatSampleDate(locale.value, Date.UTC(2026, 9, day), 'weekday')
    )
  )
  const HOURS = ['00:00', '06:00', '12:00', '18:00']

  const LABELS = computed(() =>
    DAYS.value.flatMap((day, index) =>
      index === DAYS.value.length - 1
        ? [`${day} ${HOURS[0]}`]
        : HOURS.map((hour) => `${day} ${hour}`)
    )
  )

  const ROUTES: { id: string; host: string; path: string; slot: ChartSlot; values: number[] }[] = [
    {
      id: 'shop',
      host: 'shop.example.com',
      path: '/checkout',
      slot: 1,
      values: [
        777, 878, 1103, 1003, 828, 953, 1229, 1154, 1003, 1128, 1454, 1379, 1254, 1605, 2006, 1755,
        1505
      ]
    },
    {
      id: 'api',
      host: 'api.example.com',
      path: '/v1/cart',
      slot: 2,
      values: [
        914, 983, 1097, 1029, 960, 1052, 1189, 1143, 1052, 1143, 1257, 1212, 1120, 1234, 1394, 1280,
        1189
      ]
    },
    {
      id: 'img',
      host: 'img.example.com',
      path: '/assets/*',
      slot: 3,
      values: [428, 456, 523, 475, 447, 475, 513, 485, 459, 494, 532, 504, 475, 504, 542, 513, 485]
    }
  ]

  const SERIES: ChartSeries[] = ROUTES.map((route) => ({
    id: route.id,
    name: `${route.host} ${route.path}`,
    values: route.values,
    color: route.slot
  }))

  const ROWS = ROUTES.map((route) => ({
    id: route.id,
    host: route.host,
    path: route.path,
    slot: route.slot,
    requests: route.values.reduce((sum, value) => sum + value, 0)
  }))

  const COLUMNS = computed(() => [
    { accessorKey: 'host', header: t('consoleMockup.host'), principal: true },
    { accessorKey: 'path', header: t('consoleMockup.path') },
    { accessorKey: 'requests', header: t('consoleMockup.requests'), align: 'end' as const }
  ])

  interface Frame {
    index: number | null
    forward: number
    back: number
  }

  const FRAMES: Frame[] = [
    { index: null, forward: 0, back: 0 },
    { index: 2, forward: 240, back: 380 },
    { index: 5, forward: 300, back: 220 },
    { index: 8, forward: 300, back: 220 },
    { index: 11, forward: 300, back: 220 },
    { index: 14, forward: 320, back: 220 }
  ]

  const { frame } = useMockupFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered
  })

  const dayOf = (label: ChartLabel) => String(label).slice(0, 3)

  const SWATCH_CLASS =
    'size-2 shrink-0 rounded-full ' +
    'data-[series=1]:bg-(--chart-series-1) data-[series=2]:bg-(--chart-series-2) data-[series=3]:bg-(--chart-series-3)'
</script>

<template>
  <MockupFragment
    class="[--console-mockup-fade-start:88%]"
    :active="active"
  >
    <div class="flex flex-col py-(--spacing-xs)">
      <ConsoleMockupShellItem :order="0">
        <ChartCard>
          <ChartCard.Header>
            <StatusCode
              code="429"
              size="small"
            />
            <ChartCard.Title>{{ t('consoleMockup.statusCodesByHostPath') }}</ChartCard.Title>
          </ChartCard.Header>

          <ChartCard.Content>
            <Chart
              :series="SERIES"
              :labels="LABELS"
              :min="0"
              :max="2500"
              :height="120"
              :active-index="frame.index"
              :format-label="dayOf"
            >
              <Chart.Grid />
              <Chart.Axis type="y" />
              <Chart.Axis
                type="x"
                :ticks="DAYS.length"
              />
              <Chart.Crosshair />
              <Chart.Line />
            </Chart>
          </ChartCard.Content>

          <div class="border-t border-(--border-default)">
            <DataTable
              :data="ROWS"
              :columns="COLUMNS"
              row-key="id"
              density="compact"
              :bordered="false"
            >
              <template #cell-host="{ row, value }">
                <span class="flex min-w-0 items-center gap-(--spacing-xs)">
                  <span
                    :data-series="row.slot"
                    aria-hidden="true"
                    :class="SWATCH_CLASS"
                  />
                  <span class="truncate">{{ value }}</span>
                </span>
              </template>

              <template #cell-path="{ value }">
                <span class="truncate text-body-code-sm">{{ value }}</span>
              </template>

              <template #cell-requests="{ value }">
                <span class="tabular-nums"><bdi>{{ formatNumber(Number(value)) }}</bdi></span>
              </template>
            </DataTable>
          </div>
        </ChartCard>
      </ConsoleMockupShellItem>
    </div>
  </MockupFragment>
</template>
