<script setup lang="ts">
  import { computed } from 'vue'

  import DonutChart from '../../components/chart/donut-chart/donut-chart.vue'
  import { type ChartSeries } from '../../components/chart/lib'
  import Card from '../../components/content/card/card.vue'
  import { useMockupMotion } from '../../components/content/console-mockup/composables/use-mockup-motion'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'BotManagerTrafficFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the Bad Bot slice is brought forward while it is, and the rest of the traffic dims. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hovered: false })

  const { hoverable: canHover } = useMockupMotion()

  const SERIES = computed<ChartSeries[]>(() => [
    { id: 'legitimate', name: t('consoleMockup.legitimate'), values: [1315410], color: 'other' },
    { id: 'bad-bot', name: t('consoleMockup.badBot'), values: [256081], color: 1 },
    { id: 'good-bot', name: t('consoleMockup.goodBot'), values: [222919], color: 2 },
    { id: 'under-evaluation', name: t('consoleMockup.underEvaluation'), values: [47900], color: 3 }
  ])

  const FOCUS = computed(() => SERIES.value.findIndex((entry) => entry.id === 'bad-bot'))

  const activeIndex = computed(() =>
    props.active && (props.hovered || !canHover.value) ? FOCUS.value : null
  )
</script>

<template>
  <MockupFragment
    shell="legacy"
    class="[--console-mockup-fade-start:80%]"
    :active="active"
  >
    <div class="py-(--spacing-xs)">
      <ConsoleMockupShellItem :order="0">
        <Card>
          <template #default>
            <div class="flex flex-col gap-(--spacing-md)">
              <div class="flex flex-col gap-(--spacing-2xs)">
                <span class="flex items-center gap-(--spacing-xs)">
                  <span class="text-label-md text-(--text-default)">{{
                    t('consoleMockup.topBotTraffic')
                  }}</span>
                  <i
                    class="az az-circle-info text-body-sm leading-none text-(--text-muted)"
                    aria-hidden="true"
                  />
                </span>
                <span class="text-body-xs text-(--text-muted)">
                  {{ t('consoleMockup.botTrafficHint') }}
                </span>
              </div>

              <DonutChart
                :series="SERIES"
                :active-index="activeIndex"
                :total-label="t('consoleMockup.requests')"
                size="small"
              />
            </div>
          </template>
        </Card>
      </ConsoleMockupShellItem>
    </div>
  </MockupFragment>
</template>
