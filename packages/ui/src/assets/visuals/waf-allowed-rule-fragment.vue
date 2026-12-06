<script setup lang="ts">
  import { computed } from 'vue'

  import Button from '../../components/action/button/button.vue'
  import IconButton from '../../components/action/icon-button/icon-button.vue'
  import type { MockupCursorTarget } from '../../components/content/console-mockup/composables/use-mockup-cursor'
  import { useMockupScrollFrames } from '../../components/content/console-mockup/composables/use-mockup-scroll-frames'
  import { option, pickOption } from '../../components/content/console-mockup/lib/pick-frames'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupScrollColumn from '../../components/content/console-mockup/parts/mockup-scroll-column.vue'
  import MockupSelect from '../../components/content/console-mockup/parts/mockup-select.vue'
  import FieldLabel from '../../components/input/field/field-label/field-label.vue'
  import Input from '../../components/input/input/input.vue'
  import Select from '../../components/input/select/index'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'WafAllowedRuleFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; a second condition is added, scrolled into view and given a match from its list while it is, and taken back out after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hover: false })

  const RULE =
    '1000 - Possible SQL Injection attack: SQL keywords found in Body, Path, Query String or Cookies'

  const CONDITIONS = [
    'Any HTTP Header Value',
    'Any HTTP Header Name',
    'Specific HTTP Header Value',
    'Specific HTTP Header Name'
  ]

  interface Frame {
    cursor: MockupCursorTarget
    press: boolean
    pressed: boolean
    added: boolean
    lifted: boolean
    focused: boolean
    open: boolean
    highlight: number
    condition: string
    forward: number
    back: number
  }

  const IDLE: MockupCursorTarget = { key: 'add', x: 2.6, y: -0.4 }
  const ADD: MockupCursorTarget = { key: 'add', x: 0.55, y: 0.6 }
  const TRIGGER: MockupCursorTarget = { key: 'condition', x: 0.35, y: 0.6 }

  const REST = {
    cursor: IDLE,
    press: false,
    pressed: false,
    added: false,
    lifted: false,
    focused: false,
    open: false,
    highlight: -1,
    condition: CONDITIONS[0]
  }

  const LIFTED = { ...REST, cursor: TRIGGER, added: true, lifted: true }
  const PICKING = { ...LIFTED, focused: true, open: true }
  const PICKED = { ...LIFTED, condition: CONDITIONS[1] }

  const FRAMES: Frame[] = [
    { ...REST, forward: 0, back: 0 },
    { ...REST, cursor: ADD, forward: 120, back: 420 },
    { ...REST, cursor: ADD, press: true, pressed: true, forward: 480, back: 0 },
    { ...REST, cursor: ADD, pressed: true, added: true, forward: 220, back: 380 },
    { ...REST, cursor: ADD, added: true, forward: 160, back: 460 },
    { ...LIFTED, forward: 120, back: 420 },
    { ...LIFTED, press: true, focused: true, forward: 560, back: 160 },
    ...pickOption(
      PICKING,
      [
        [0, 160, 300],
        [1, 460, 420]
      ],
      { condition: CONDITIONS[1] }
    ),
    { ...PICKED, cursor: option(1), focused: true, forward: 200, back: 260 },
    { ...PICKED, forward: 260, back: 160 }
  ]

  const pressed = computed(() => frame.value.pressed && !goingBack.value)

  const { frame, goingBack, bindColumn } = useMockupScrollFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered
  })

  const shown = (value: unknown) => String(value)

  const CONDITION_BUTTON_RING_CLASS =
    'inline-flex rounded-(--shape-button) ring-(--ring-color) ring-offset-(--bg-surface) transition-shadow duration-fast-02 ease-productive-entrance ' +
    'data-pressed:ring-2 data-pressed:ring-offset-2 ' +
    'motion-reduce:transition-none'
</script>

<template>
  <MockupScrollColumn
    :ref="bindColumn"
    shell="legacy"
    class="[--console-mockup-fade-edge:16%] [--console-mockup-fade-start:72%]"
    column-class="flex flex-col gap-(--spacing-lg)"
    :active="active"
    :anchor="frame.lifted ? 0 : null"
    :lead="20"
    :cursor="frame.cursor"
    cursor-name="Alex"
    :pressed="frame.press"
  >
    <ConsoleMockupShellItem :order="0">
      <div class="flex flex-col gap-(--spacing-xs)">
        <FieldLabel
          for="waf-allowed-rule-id"
          required
          >Rule ID</FieldLabel
        >
        <Select
          :model-value="RULE"
          size="medium"
          :display-value="shown"
        >
          <Select.Trigger
            id="waf-allowed-rule-id"
            :aria-label="t('consoleMockup.ruleId')"
          />
        </Select>
      </div>
    </ConsoleMockupShellItem>

    <ConsoleMockupShellItem :order="1">
      <div class="flex flex-col gap-(--spacing-xs)">
        <FieldLabel for="waf-allowed-path">Path</FieldLabel>
        <Input
          id="waf-allowed-path"
          model-value="/search"
          size="medium"
          :aria-label="t('consoleMockup.path')"
        />
      </div>
    </ConsoleMockupShellItem>

    <div
      data-anchor
      class="flex flex-col gap-(--spacing-md)"
    >
      <div class="flex flex-col">
        <ConsoleMockupShellItem :order="2">
          <div
            class="flex items-center gap-(--spacing-sm) rounded-(--shape-card) border border-(--border-default) px-(--spacing-md) py-(--spacing-sm)"
          >
            <i
              class="az az-chevron-right text-body-xs text-(--text-muted) rtl:-scale-x-100"
              aria-hidden="true"
            />
            <span class="flex min-w-0 flex-1 flex-col">
              <span class="truncate text-label-md text-(--text-default)">
                Match Specific Query String Value
              </span>
              <span class="text-body-xs text-(--text-muted)">Value: q</span>
            </span>
            <IconButton
              icon="az az-trash"
              variant="outline"
              size="small"
              :ariaLabel="t('consoleMockup.removeCondition')"
            />
          </div>
        </ConsoleMockupShellItem>

        <Transition
          enter-from-class="-translate-y-1 opacity-0"
          enter-active-class="transition-[opacity,translate] duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
          leave-to-class="-translate-y-1 opacity-0"
          leave-active-class="transition-[opacity,translate] duration-fast-02 ease-productive-exit motion-reduce:transition-none"
        >
          <div
            v-if="frame.added"
            :data-state="frame.open ? 'open' : 'closed'"
            class="overflow-hidden [interpolate-size:allow-keywords] data-[state=open]:overflow-visible"
          >
            <div class="pt-(--spacing-md)">
              <div class="flex flex-col rounded-(--shape-card) border border-(--border-default)">
                <span
                  class="flex items-center gap-(--spacing-sm) border-b border-(--border-default) px-(--spacing-md) py-(--spacing-sm)"
                >
                  <i
                    class="az az-chevron-down text-body-xs text-(--text-muted)"
                    aria-hidden="true"
                  />
                  <span class="min-w-0 flex-1 truncate text-label-md text-(--text-default)">
                    Match {{ frame.condition }}
                  </span>
                  <IconButton
                    icon="az az-trash"
                    variant="outline"
                    size="small"
                    :ariaLabel="t('consoleMockup.removeCondition')"
                  />
                </span>
                <span class="flex flex-col gap-(--spacing-xs) p-(--spacing-md)">
                  <FieldLabel
                    for="waf-allowed-condition"
                    required
                    >Condition</FieldLabel
                  >
                  <MockupSelect
                    :value="frame.condition"
                    :options="CONDITIONS"
                    :open="frame.open"
                    :highlighted-index="frame.highlight"
                    :focused="frame.focused"
                    side="top"
                    data-cursor="condition"
                    control-id="waf-allowed-condition"
                    :aria-label="t('consoleMockup.condition')"
                  />
                </span>
              </div>
            </div>
          </div>
        </Transition>
      </div>

      <ConsoleMockupShellItem :order="3">
        <span
          data-cursor="add"
          :data-pressed="pressed || null"
          :class="CONDITION_BUTTON_RING_CLASS"
        >
          <Button
            :label="t('consoleMockup.condition')"
            variant="outline"
            size="small"
            icon="az az-plus"
          />
        </span>
      </ConsoleMockupShellItem>
    </div>
  </MockupScrollColumn>
</template>
