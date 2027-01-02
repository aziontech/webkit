<script setup lang="ts">
  import { computed } from 'vue'

  import Card from '../../components/content/card/card.vue'
  import type { MockupCursorTarget } from '../../components/content/console-mockup/composables/use-mockup-cursor'
  import { useMockupFrames } from '../../components/content/console-mockup/composables/use-mockup-frames'
  import { pickOption } from '../../components/content/console-mockup/lib/pick-frames'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupFilterMenu from '../../components/content/console-mockup/parts/mockup-filter-menu.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import FilterMenu from '../../components/data/filter-menu/filter-menu.vue'
  import FilterMenuChipGroup from '../../components/data/filter-menu/filter-menu-chip-group/filter-menu-chip-group.vue'
  import type { FilterMenuField } from '../../components/data/filter-menu/types'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'RealTimeMetricsFilterFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the Period chip is reopened and Last 7 days picked while it is, and back after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hovered: false })

  const FIELDS = computed<FilterMenuField[]>(() => [
    { id: 'period', label: t('consoleMockup.period'), type: 'date' }
  ])

  const STRIP = computed(() => [
    { label: t('consoleMockup.requests'), value: '48.2', unit: 'M' },
    { label: t('consoleMockup.dataTransferredTitle'), value: '6.4', unit: 'TB' },
    { label: t('consoleMockup.bandwidthSaved'), value: '71', unit: '%' },
    { label: t('consoleMockup.status5xx'), value: '0.03', unit: '%' }
  ])

  interface Frame {
    cursor: MockupCursorTarget
    press: boolean
    open: boolean
    highlight: number
    period: string
    forward: number
    back: number
  }

  const IDLE: MockupCursorTarget = { key: 'chip', x: 1.15, y: 2.2 }
  const CHIP: MockupCursorTarget = { key: 'chip', x: 0.55, y: 0.6 }

  const REST = {
    cursor: IDLE,
    press: false,
    open: false,
    highlight: -1,
    period: '24h'
  }

  const PICKING = { ...REST, open: true }

  const FRAMES: Frame[] = [
    { ...REST, forward: 0, back: 0 },
    { ...REST, cursor: CHIP, forward: 120, back: 420 },
    { ...REST, cursor: CHIP, press: true, forward: 480, back: 160 },
    ...pickOption(
      PICKING,
      [
        [0, 200, 300],
        [1, 460, 420]
      ],
      { period: '7d' }
    ),
    { ...REST, cursor: CHIP, period: '7d', forward: 260, back: 260 }
  ]

  const { frame } = useMockupFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered
  })

  const model = computed(() => ({ period: [frame.value.period] }))
</script>

<template>
  <MockupFragment
    class="[--console-mockup-fade-start:78%]"
    :active="active"
    :cursor="frame.cursor"
    cursor-name="Jane"
    :pressed="frame.press"
  >
    <div class="flex flex-col gap-(--layout-group-gap) py-(--spacing-xs)">
      <ConsoleMockupShellItem
        :order="0"
        :data-state="frame.open ? 'open' : 'closed'"
        class="relative data-[state=open]:z-2"
      >
        <FilterMenu
          :fields="FIELDS"
          :model-value="model"
        />

        <Transition
          enter-active-class="popup-enter"
          leave-active-class="popup-leave"
        >
          <MockupFilterMenu
            v-if="frame.open"
            class="absolute top-full start-0 z-1 mt-1 [--popup-origin:top_left]"
            :fields="FIELDS"
            :applied="model"
            field="period"
            :highlighted="frame.highlight"
          />
        </Transition>
      </ConsoleMockupShellItem>

      <ConsoleMockupShellItem :order="1">
        <span
          data-cursor="chip"
          class="inline-flex"
        >
          <FilterMenuChipGroup
            :fields="FIELDS"
            :model-value="model"
          />
        </span>
      </ConsoleMockupShellItem>

      <ConsoleMockupShellItem :order="2">
        <ul class="grid grid-cols-2 gap-(--spacing-md)">
          <li
            v-for="metric in STRIP"
            :key="metric.label"
            class="grid"
          >
            <Card>
              <template #default>
                <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
                  <span class="min-w-0 truncate text-body-sm text-(--text-muted)">
                    {{ metric.label }}
                  </span>
                  <p class="flex items-baseline gap-(--spacing-2xs)">
                    <span class="text-heading-lg text-(--text-default)">{{ metric.value }}</span>
                    <span class="text-body-md text-(--text-muted)">{{ metric.unit }}</span>
                  </p>
                </div>
              </template>
            </Card>
          </li>
        </ul>
      </ConsoleMockupShellItem>
    </div>
  </MockupFragment>
</template>
