<script setup lang="ts">
  import { computed } from 'vue'

  import ToggleGroup from '../../components/action/toggle-group/toggle-group.vue'
  import BarList, { type BarListItem } from '../../components/chart/bar-list/bar-list.vue'
  import Card from '../../components/content/card/card.vue'
  import { useMockupMotion } from '../../components/content/console-mockup/composables/use-mockup-motion'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import { useLocale } from '../../composables/use-locale'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'BotManagerMetricsFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the Bot Manager dashboard switches from Overview to Breakdown while it is, and back after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hovered: false })

  const { hoverable: canHover } = useMockupMotion()
  const { formatNumber } = useLocale()

  const DASHBOARDS = computed(() => [
    { label: t('consoleMockup.overview'), value: 'overview' },
    { label: t('consoleMockup.breakdown'), value: 'breakdown' }
  ])

  const BIG_NUMBERS = computed(() => [
    {
      label: t('consoleMockup.badBotHits'),
      value: '256,081',
      description: t('consoleMockup.badBotHitsDescription')
    },
    {
      label: t('consoleMockup.goodBotHits'),
      value: '222,919',
      description: t('consoleMockup.goodBotHitsDescription')
    },
    {
      label: t('consoleMockup.botHits'),
      value: '479,000',
      description: t('consoleMockup.botHitsDescription')
    },
    {
      label: t('consoleMockup.transactions'),
      value: '1,842,310',
      description: t('consoleMockup.transactionsDescription')
    }
  ])

  const IMPACTED_URLS: BarListItem[] = [
    { name: '/login', value: 118204 },
    { name: '/checkout', value: 61950 },
    { name: '/api/cart', value: 40377 },
    { name: '/account/reset', value: 21880 }
  ]

  const dashboard = computed(() =>
    props.active && (props.hovered || !canHover.value) ? 'breakdown' : 'overview'
  )

  const OVERVIEW_PANEL_CLASS =
    'col-start-1 row-start-1 grid translate-y-1 grid-cols-2 gap-(--spacing-sm) opacity-0 transition-[translate,opacity] duration-moderate-02 ease-productive-entrance ' +
    'data-active:translate-y-0 data-active:opacity-100 ' +
    'motion-reduce:transition-none'

  const BREAKDOWN_PANEL_CLASS =
    'col-start-1 row-start-1 flex translate-y-1 flex-col gap-(--spacing-sm) opacity-0 transition-[translate,opacity] duration-moderate-02 ease-productive-entrance ' +
    'data-active:translate-y-0 data-active:opacity-100 ' +
    'motion-reduce:transition-none'
</script>

<template>
  <MockupFragment
    shell="legacy"
    class="[--console-mockup-fade-start:80%]"
    :active="active"
  >
    <div class="flex flex-col gap-(--spacing-md) py-(--spacing-xs)">
      <ConsoleMockupShellItem :order="0">
        <ToggleGroup
          :model-value="dashboard"
          :options="DASHBOARDS"
          size="medium"
          fluid
          :aria-label="t('consoleMockup.botManagerDashboards')"
        />
      </ConsoleMockupShellItem>

      <ConsoleMockupShellItem :order="1">
        <div class="grid">
          <div
            :data-active="dashboard === 'overview' || null"
            :class="OVERVIEW_PANEL_CLASS"
          >
            <Card
              v-for="metric in BIG_NUMBERS"
              :key="metric.label"
            >
              <template #default>
                <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
                  <span class="flex items-center gap-(--spacing-xs)">
                    <span class="min-w-0 truncate text-label-sm text-(--text-default)">
                      {{ metric.label }}
                    </span>
                    <i
                      class="az az-circle-info text-body-xs leading-none text-(--text-muted)"
                      aria-hidden="true"
                    />
                  </span>
                  <span class="text-heading-sm text-(--text-default)">{{ metric.value }}</span>
                  <span class="text-body-xs text-(--text-muted)">{{ metric.description }}</span>
                </div>
              </template>
            </Card>
          </div>

          <div
            :data-active="dashboard === 'breakdown' || null"
            :class="BREAKDOWN_PANEL_CLASS"
          >
            <Card>
              <template #default>
                <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
                  <span class="text-label-sm text-(--text-default)">{{
                    t('consoleMockup.impactedUrls')
                  }}</span>
                  <span class="text-heading-sm text-(--text-default)">38</span>
                  <span class="text-body-xs text-(--text-muted)">
                    {{ t('consoleMockup.impactedUrlsHint') }}
                  </span>
                </div>
              </template>
            </Card>
            <Card>
              <template #default>
                <div class="flex min-w-0 flex-col gap-(--spacing-sm)">
                  <span class="text-label-sm text-(--text-default)">{{
                    t('consoleMockup.topImpactedUrls')
                  }}</span>
                  <BarList
                    :key="dashboard"
                    :items="IMPACTED_URLS"
                    :format-value="formatNumber"
                  />
                </div>
              </template>
            </Card>
          </div>
        </div>
      </ConsoleMockupShellItem>
    </div>
  </MockupFragment>
</template>
