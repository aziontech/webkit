<script setup lang="ts">
  import { computed } from 'vue'

  import Button from '../../components/action/button/button.vue'
  import type { MockupCursorTarget } from '../../components/content/console-mockup/composables/use-mockup-cursor'
  import { useMockupFrames } from '../../components/content/console-mockup/composables/use-mockup-frames'
  import { openAndPick, option } from '../../components/content/console-mockup/lib/pick-frames'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import MockupSelect from '../../components/content/console-mockup/parts/mockup-select.vue'
  import Input from '../../components/input/input/input.vue'
  import Select from '../../components/input/select/index'
  import { useTranslate } from '../../composables/use-translate'
  import type { MessageKey } from '../../i18n/types'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'ImageProcessorRuleFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; Optimize Images is picked as the rule's behavior while it is, and Deliver comes back after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hover: false })

  const BEHAVIORS = computed(() => [
    t('consoleMockup.forwardCookies'),
    t('consoleMockup.noContent204'),
    t('consoleMockup.optimizeImages'),
    t('consoleMockup.redirectHttpToHttps')
  ])

  interface Frame {
    cursor: MockupCursorTarget
    press: boolean
    focused: boolean
    open: boolean
    highlight: number
    behavior: MessageKey
    forward: number
    back: number
  }

  type FrameState = Omit<Frame, 'forward' | 'back'>

  const IDLE: MockupCursorTarget = { key: 'behavior', x: 1.5, y: 2.2 }
  const TRIGGER: MockupCursorTarget = { key: 'behavior', x: 0.4, y: 0.6 }

  const REST: FrameState = {
    cursor: IDLE,
    press: false,
    focused: false,
    open: false,
    highlight: -1,
    behavior: 'consoleMockup.deliver'
  }

  const FRAMES: Frame[] = [
    { ...REST, forward: 0, back: 0 },
    ...openAndPick(
      REST,
      TRIGGER,
      [
        [0, 160, 300],
        [1, 300, 260],
        [2, 380, 260]
      ],
      { behavior: 'consoleMockup.optimizeImages' }
    ),
    {
      ...REST,
      cursor: option(2),
      focused: true,
      behavior: 'consoleMockup.optimizeImages',
      forward: 200,
      back: 260
    }
  ]

  const { frame } = useMockupFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered
  })

  const shown = (value: unknown) => String(value)
</script>

<template>
  <MockupFragment
    shell="legacy"
    class="[--console-mockup-fade-start:72%]"
    :active="active"
    stage-class="flex h-full flex-col gap-(--spacing-md) py-(--spacing-xs)"
    :cursor="frame.cursor"
    cursor-name="Priya"
    :pressed="frame.press"
  >
    <ConsoleMockupShellItem :order="0">
      <div class="flex flex-col gap-(--spacing-sm)">
        <span class="flex items-center gap-(--spacing-sm)">
          <span class="text-body-sm text-(--text-default)">{{ t('consoleMockup.if') }}</span>
          <span class="h-0 flex-1 border-t border-dashed border-(--border-default)" />
        </span>
        <span class="grid min-w-0 grid-cols-[4fr_4fr_5fr] gap-(--spacing-xs)">
          <Input
            model-value="${uri}"
            size="medium"
            :aria-label="t('consoleMockup.variable')"
          />
          <Select
            model-value="matches"
            size="medium"
            :display-value="shown"
          >
            <Select.Trigger :aria-label="t('consoleMockup.operator')" />
          </Select>
          <Input
            model-value="\.(jpe?g|png|gif|webp)$"
            size="medium"
            :aria-label="t('consoleMockup.argument')"
          />
        </span>
      </div>
    </ConsoleMockupShellItem>

    <ConsoleMockupShellItem :order="1">
      <span class="flex gap-(--spacing-xs)">
        <Button
          :label="t('consoleMockup.and')"
          variant="outline"
          size="small"
          icon="az az-circle-plus"
        />
        <Button
          :label="t('consoleMockup.or')"
          variant="outline"
          size="small"
          icon="az az-circle-plus"
        />
      </span>
    </ConsoleMockupShellItem>

    <ConsoleMockupShellItem
      :order="2"
      :data-state="frame.open ? 'open' : 'closed'"
      class="relative data-[state=open]:z-1"
    >
      <div class="flex flex-col gap-(--spacing-sm)">
        <span class="flex items-center gap-(--spacing-sm)">
          <span class="text-body-sm text-(--text-default) capitalize">{{
            t('consoleMockup.then')
          }}</span>
          <span class="h-0 flex-1 border-t border-dashed border-(--border-default)" />
        </span>
        <span class="grid min-w-0 grid-cols-2 gap-(--spacing-xs)">
          <MockupSelect
            :value="t(frame.behavior)"
            :options="BEHAVIORS"
            :open="frame.open"
            :highlighted-index="frame.highlight"
            :focused="frame.focused"
            side="top"
            data-cursor="behavior"
            :aria-label="t('consoleMockup.behavior')"
          />
        </span>
      </div>
    </ConsoleMockupShellItem>

    <ConsoleMockupShellItem :order="3">
      <span class="flex">
        <Button
          :label="t('consoleMockup.addBehavior')"
          variant="outline"
          size="small"
          icon="az az-circle-plus"
        />
      </span>
    </ConsoleMockupShellItem>
  </MockupFragment>
</template>
