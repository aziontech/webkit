<script setup lang="ts">
  import { computed } from 'vue'

  import type { MockupCursorTarget } from '../../components/content/console-mockup/composables/use-mockup-cursor'
  import { useMockupFrames } from '../../components/content/console-mockup/composables/use-mockup-frames'
  import { openAndPick, option } from '../../components/content/console-mockup/lib/pick-frames'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import MockupSelect from '../../components/content/console-mockup/parts/mockup-select.vue'
  import FieldDescription from '../../components/input/field/field-description/field-description.vue'
  import FieldLabel from '../../components/input/field/field-label/field-label.vue'
  import { useTranslate } from '../../composables/use-translate'
  import type { MessageKey } from '../../i18n/types'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'DataStreamSourceFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; WAF Events is picked as the data source while it is, and Applications comes back after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hover: false })

  const SOURCES = computed(() => [
    t('consoleMockup.applications'),
    t('consoleMockup.functions'),
    t('consoleMockup.wafEvents'),
    t('consoleMockup.activityHistory')
  ])

  interface Frame {
    cursor: MockupCursorTarget
    press: boolean
    focused: boolean
    open: boolean
    highlight: number
    source: MessageKey
    forward: number
    back: number
  }

  type FrameState = Omit<Frame, 'forward' | 'back'>

  const IDLE: MockupCursorTarget = { key: 'source', x: 0.66, y: -0.9 }
  const TRIGGER: MockupCursorTarget = { key: 'source', x: 0.4, y: 0.6 }

  const REST: FrameState = {
    cursor: IDLE,
    press: false,
    focused: false,
    open: false,
    highlight: -1,
    source: 'consoleMockup.applications'
  }

  const PICKED: FrameState = { ...REST, source: 'consoleMockup.wafEvents' }

  const FRAMES: Frame[] = [
    { ...REST, forward: 0, back: 0 },
    ...openAndPick(
      REST,
      TRIGGER,
      [
        [0, 160, 300],
        [1, 320, 260],
        [2, 300, 420]
      ],
      { source: 'consoleMockup.wafEvents' }
    ),
    { ...PICKED, cursor: option(2), focused: true, forward: 200, back: 260 },
    { ...PICKED, cursor: IDLE, forward: 420, back: 0 }
  ]

  const { frame } = useMockupFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered
  })
</script>

<template>
  <MockupFragment
    shell="legacy"
    class="[--console-mockup-fade-start:72%]"
    :active="active"
    stage-class="flex h-full flex-col gap-(--spacing-lg) py-(--spacing-xs)"
    :cursor="frame.cursor"
    cursor-name="Priya"
    :pressed="frame.press"
  >
    <ConsoleMockupShellItem
      :order="0"
      :data-state="frame.open ? 'open' : 'closed'"
      class="relative data-[state=open]:z-1"
    >
      <div class="flex flex-col gap-(--spacing-xs)">
        <FieldLabel
          for="data-stream-source"
          required
          >{{ t('consoleMockup.dataSource') }}</FieldLabel
        >
        <MockupSelect
          control-id="data-stream-source"
          :value="t(frame.source)"
          :options="SOURCES"
          :open="frame.open"
          :highlighted-index="frame.highlight"
          :focused="frame.focused"
          data-cursor="source"
          :aria-label="t('consoleMockup.dataSource')"
        />
        <FieldDescription>{{ t('consoleMockup.dataSourceHint') }}</FieldDescription>
      </div>
    </ConsoleMockupShellItem>

    <ConsoleMockupShellItem :order="1">
      <div class="flex flex-col gap-(--spacing-xs)">
        <FieldLabel for="data-stream-template">{{ t('consoleMockup.template') }}</FieldLabel>
        <MockupSelect
          control-id="data-stream-template"
          value="siem-security-fields"
          :aria-label="t('consoleMockup.template')"
        />
        <FieldDescription>{{ t('consoleMockup.dataStreamTemplateHint') }}</FieldDescription>
      </div>
    </ConsoleMockupShellItem>

    <ConsoleMockupShellItem :order="2">
      <div class="flex flex-col gap-(--spacing-xs)">
        <span class="text-label-md text-(--text-default)">{{ t('consoleMockup.dataSet') }}</span>
        <FieldDescription>{{ t('consoleMockup.dataSetHint') }}</FieldDescription>
      </div>
    </ConsoleMockupShellItem>
  </MockupFragment>
</template>
