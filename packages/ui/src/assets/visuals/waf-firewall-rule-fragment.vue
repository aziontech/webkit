<script setup lang="ts">
  import { computed } from 'vue'

  import Button from '../../components/action/button/button.vue'
  import type { MockupCursorTarget } from '../../components/content/console-mockup/composables/use-mockup-cursor'
  import { useMockupScrollFrames } from '../../components/content/console-mockup/composables/use-mockup-scroll-frames'
  import { openAndPick, option } from '../../components/content/console-mockup/lib/pick-frames'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupScrollColumn from '../../components/content/console-mockup/parts/mockup-scroll-column.vue'
  import MockupSelect from '../../components/content/console-mockup/parts/mockup-select.vue'
  import Input from '../../components/input/input/input.vue'
  import { useTranslate } from '../../composables/use-translate'
  import type { MessageKey } from '../../i18n/types'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'WafFirewallRuleFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the WAF mode is picked from its list, Logging to Blocking, while it is, and back after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hover: false })

  const MODES = computed(() => [t('consoleMockup.logging'), t('consoleMockup.blocking')])

  interface Frame {
    cursor: MockupCursorTarget
    press: boolean
    lifted: boolean
    focused: boolean
    open: boolean
    highlight: number
    mode: MessageKey
    forward: number
    back: number
  }

  type FrameState = Omit<Frame, 'forward' | 'back'>

  const IDLE: MockupCursorTarget = { key: 'mode', x: -0.35, y: -0.9 }
  const TRIGGER: MockupCursorTarget = { key: 'mode', x: 0.35, y: 0.6 }

  const REST: FrameState = {
    cursor: IDLE,
    press: false,
    lifted: false,
    focused: false,
    open: false,
    highlight: -1,
    mode: 'consoleMockup.logging'
  }

  const LIFTED: FrameState = { ...REST, lifted: true }

  const FRAMES: Frame[] = [
    { ...REST, forward: 0, back: 0 },
    ...openAndPick(
      LIFTED,
      TRIGGER,
      [
        [0, 160, 300],
        [1, 460, 420]
      ],
      { mode: 'consoleMockup.blocking' },
      [
        [120, 440],
        [560, 160]
      ]
    ),
    {
      ...LIFTED,
      cursor: option(1),
      focused: true,
      mode: 'consoleMockup.blocking',
      forward: 200,
      back: 260
    },
    {
      ...LIFTED,
      cursor: TRIGGER,
      mode: 'consoleMockup.blocking',
      forward: 260,
      back: 160
    }
  ]

  const { frame, bindColumn } = useMockupScrollFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered
  })
</script>

<template>
  <MockupScrollColumn
    :ref="bindColumn"
    shell="legacy"
    class="[--console-mockup-fade-edge:16%] [--console-mockup-fade-start:76%]"
    column-class="flex flex-col gap-(--spacing-md)"
    :active="active"
    :anchor="frame.lifted ? 0 : null"
    :lead="20"
    :cursor="frame.cursor"
    cursor-name="Sam"
    :pressed="frame.press"
  >
    <ConsoleMockupShellItem :order="0">
      <div class="flex flex-col gap-(--spacing-sm)">
        <span class="flex items-center gap-(--spacing-sm)">
          <span class="text-body-sm text-(--text-default)">{{ t('consoleMockup.if') }}</span>
          <span class="h-0 flex-1 border-t border-(--border-default)" />
        </span>
        <span class="grid min-w-0 grid-cols-[5fr_4fr_2fr] gap-(--spacing-xs)">
          <MockupSelect
            :value="t('consoleMockup.requestUri')"
            :aria-label="t('consoleMockup.variable')"
          >
            <template #leading>
              <span class="text-body-sm text-(--text-muted)">$</span>
            </template>
          </MockupSelect>
          <MockupSelect
            :value="t('consoleMockup.startsWith')"
            :aria-label="t('consoleMockup.operator')"
          />
          <Input
            model-value="/"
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
      data-anchor
    >
      <div class="flex flex-col gap-(--spacing-sm)">
        <span class="flex items-center gap-(--spacing-sm)">
          <span class="text-body-sm text-(--text-default)">{{ t('consoleMockup.then') }}</span>
          <span class="h-0 flex-1 border-t border-(--border-default)" />
        </span>
        <span class="grid min-w-0 grid-cols-2 gap-x-(--spacing-xs) gap-y-(--spacing-md)">
          <MockupSelect
            :value="t('consoleMockup.setWaf')"
            :aria-label="t('consoleMockup.behavior')"
          />
          <MockupSelect
            value="qa-qc-waf"
            :aria-label="t('consoleMockup.waf')"
          />
          <span class="col-start-2 flex">
            <MockupSelect
              :value="t(frame.mode)"
              :options="MODES"
              :open="frame.open"
              :highlighted-index="frame.highlight"
              :focused="frame.focused"
              data-cursor="mode"
              :aria-label="t('consoleMockup.wafMode')"
            />
          </span>
          <MockupSelect
            :value="t('consoleMockup.setRateLimit')"
            :aria-label="t('consoleMockup.behavior')"
          />
          <Input
            model-value="10"
            size="medium"
            :aria-label="t('consoleMockup.averageRate')"
          />
          <span class="col-start-2 flex">
            <Input
              model-value="20"
              size="medium"
              :aria-label="t('consoleMockup.burst')"
            />
          </span>
          <MockupSelect
            :value="t('consoleMockup.tagEvent')"
            :aria-label="t('consoleMockup.behavior')"
          />
          <Input
            model-value="checkout-guard"
            size="medium"
            :aria-label="t('consoleMockup.tag')"
          />
        </span>
      </div>
    </ConsoleMockupShellItem>

    <ConsoleMockupShellItem :order="3">
      <Button
        :label="t('consoleMockup.addBehavior')"
        variant="outline"
        size="small"
        icon="az az-circle-plus"
      />
    </ConsoleMockupShellItem>
  </MockupScrollColumn>
</template>
