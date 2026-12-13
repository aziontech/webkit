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
  import NumberInput from '../../components/input/number-input/number-input.vue'
  import { useTranslate } from '../../composables/use-translate'
  import type { MessageKey } from '../../i18n/types'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'LoadBalancerMethodFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the method is opened and IP Hash picked from its list while it is, and back after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hover: false })

  const METHODS = computed(() => [
    t('consoleMockup.roundRobin'),
    t('consoleMockup.leastConnections'),
    t('consoleMockup.ipHash')
  ])

  const TIMEOUTS = computed(() => [
    {
      id: 'load-balancer-max-retries',
      label: t('consoleMockup.maxRetries'),
      value: 3,
      description: t('consoleMockup.maxRetriesDescription')
    },
    {
      id: 'load-balancer-connection-timeout',
      label: t('consoleMockup.connectionTimeout'),
      value: 30,
      description: t('consoleMockup.connectionTimeoutDescription')
    },
    {
      id: 'load-balancer-read-write-timeout',
      label: t('consoleMockup.readWriteTimeout'),
      value: 60,
      description: t('consoleMockup.readWriteTimeoutDescription')
    }
  ])

  interface Frame {
    cursor: MockupCursorTarget
    press: boolean
    focused: boolean
    open: boolean
    highlight: number
    method: MessageKey
    forward: number
    back: number
  }

  type FrameState = Omit<Frame, 'forward' | 'back'>

  const IDLE: MockupCursorTarget = { key: 'method', x: 0.86, y: 2.6 }
  const TRIGGER: MockupCursorTarget = { key: 'method', x: 0.4, y: 0.6 }

  const REST: FrameState = {
    cursor: IDLE,
    press: false,
    focused: false,
    open: false,
    highlight: -1,
    method: 'consoleMockup.roundRobin'
  }

  const FRAMES: Frame[] = [
    { ...REST, forward: 0, back: 0 },
    ...openAndPick(
      REST,
      TRIGGER,
      [
        [0, 160, 300],
        [1, 380, 300],
        [2, 380, 420]
      ],
      { method: 'consoleMockup.ipHash' }
    ),
    {
      ...REST,
      cursor: option(2),
      focused: true,
      method: 'consoleMockup.ipHash',
      forward: 200,
      back: 260
    },
    { ...REST, method: 'consoleMockup.ipHash', forward: 520, back: 420 }
  ]

  const { frame } = useMockupFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered,
    stepOnTouch: true
  })
</script>

<template>
  <MockupFragment
    shell="legacy"
    class="[--console-mockup-fade-start:74%]"
    :active="active"
    stage-class="flex flex-col gap-(--spacing-lg) py-(--spacing-xs)"
    :cursor="frame.cursor"
    cursor-name="Jane"
    :pressed="frame.press"
  >
    <ConsoleMockupShellItem
      :order="0"
      :data-state="frame.open ? 'open' : 'closed'"
      class="relative data-[state=open]:z-1"
    >
      <div class="flex flex-col gap-(--spacing-xs)">
        <FieldLabel for="load-balancer-method">{{ t('consoleMockup.method') }}</FieldLabel>
        <MockupSelect
          :value="t(frame.method)"
          :options="METHODS"
          :open="frame.open"
          :highlighted-index="frame.highlight"
          :focused="frame.focused"
          control-id="load-balancer-method"
          data-cursor="method"
          :aria-label="t('consoleMockup.method')"
        />
        <FieldDescription>{{ t('consoleMockup.loadBalancingMethodDescription') }}</FieldDescription>
      </div>
    </ConsoleMockupShellItem>

    <ConsoleMockupShellItem
      v-for="(field, index) in TIMEOUTS"
      :key="field.id"
      :order="index + 1"
    >
      <div class="flex flex-col gap-(--spacing-xs)">
        <FieldLabel :for="field.id">{{ field.label }}</FieldLabel>
        <NumberInput
          :id="field.id"
          :model-value="field.value"
          size="medium"
          :aria-label="field.label"
        />
        <FieldDescription>{{ field.description }}</FieldDescription>
      </div>
    </ConsoleMockupShellItem>
  </MockupFragment>
</template>
