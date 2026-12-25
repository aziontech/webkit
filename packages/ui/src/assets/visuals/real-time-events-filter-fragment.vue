<script setup lang="ts">
  import { computed } from 'vue'

  import type { MockupCursorTarget } from '../../components/content/console-mockup/composables/use-mockup-cursor'
  import { useMockupFrames } from '../../components/content/console-mockup/composables/use-mockup-frames'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupFilterMenu from '../../components/content/console-mockup/parts/mockup-filter-menu.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import FilterMenu from '../../components/data/filter-menu/filter-menu.vue'
  import type { FilterMenuField, FilterMenuModel } from '../../components/data/filter-menu/types'
  import Input from '../../components/input/input/input.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'RealTimeEventsFilterFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the Source filter is opened and WAF picked from it while it is, and taken back out after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hovered: false })

  const FIELDS = computed<FilterMenuField[]>(() => [
    { id: 'period', label: t('consoleMockup.period'), type: 'date' },
    {
      id: 'source',
      label: t('consoleMockup.source'),
      options: [
        { value: 'http', label: t('consoleMockup.httpRequests') },
        { value: 'waf', label: t('consoleMockup.waf') },
        { value: 'functions', label: t('consoleMockup.functions') },
        { value: 'firewall', label: t('consoleMockup.firewall') }
      ]
    },
    {
      id: 'level',
      label: t('consoleMockup.level'),
      options: [
        { value: 'error', label: t('consoleMockup.error') },
        { value: 'warning', label: t('consoleMockup.warning') },
        { value: 'info', label: t('consoleMockup.info') }
      ]
    }
  ])

  interface Frame {
    cursor: MockupCursorTarget
    press: boolean
    field: string
    highlighted: number
    picked: boolean
    forward: number
    back: number
  }

  const IDLE: MockupCursorTarget = { key: 'field-1', x: 1.12, y: 2.2 }
  const SOURCE: MockupCursorTarget = { key: 'field-1', x: 0.4, y: 0.55 }
  const WAF: MockupCursorTarget = { key: 'option-1', x: 0.4, y: 0.55 }

  const REST = { cursor: IDLE, press: false, field: '', highlighted: -1, picked: false }

  const VALUES = { ...REST, field: 'source' }

  const FRAMES: Frame[] = [
    { ...REST, forward: 0, back: 0 },
    { ...REST, cursor: SOURCE, highlighted: 1, forward: 160, back: 420 },
    { ...REST, cursor: SOURCE, highlighted: 1, press: true, forward: 460, back: 120 },
    { ...VALUES, cursor: SOURCE, press: true, forward: 140, back: 260 },
    { ...VALUES, cursor: WAF, highlighted: 1, forward: 420, back: 420 },
    { ...VALUES, cursor: WAF, highlighted: 1, press: true, forward: 460, back: 120 },
    { ...VALUES, cursor: WAF, highlighted: 1, press: true, picked: true, forward: 120, back: 220 },
    { ...VALUES, cursor: WAF, highlighted: 1, picked: true, forward: 160, back: 160 }
  ]

  const { frame } = useMockupFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered
  })

  const model = computed<FilterMenuModel>(() => ({
    period: ['24h'],
    ...(frame.value.picked ? { source: ['waf'] } : {})
  }))
</script>

<template>
  <MockupFragment
    class="[--console-mockup-fade-start:80%]"
    :active="active"
    stage-class="flex flex-col gap-(--spacing-2xs) py-(--spacing-xs)"
    :cursor="frame.cursor"
    cursor-name="Jane"
    :pressed="frame.press"
  >
    <ConsoleMockupShellItem :order="0">
      <div class="flex items-center gap-(--spacing-xs)">
        <FilterMenu
          :fields="FIELDS"
          :model-value="model"
        />
        <Input
          model-value=""
          size="medium"
          class="min-w-0 grow"
          :placeholder="t('consoleMockup.searchEventsPlaceholder')"
          :aria-label="t('consoleMockup.searchEvents')"
        >
          <template #leading>
            <i
              class="az az-search"
              aria-hidden="true"
            />
          </template>
        </Input>
      </div>
    </ConsoleMockupShellItem>

    <ConsoleMockupShellItem :order="1">
      <MockupFilterMenu
        :fields="FIELDS"
        :applied="model"
        :field="frame.field"
        :highlighted="frame.highlighted"
      />
    </ConsoleMockupShellItem>
  </MockupFragment>
</template>
