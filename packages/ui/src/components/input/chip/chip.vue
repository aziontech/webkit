<script setup lang="ts">
  import { computed, ref, useAttrs } from 'vue'

  import { useElementListener } from '../../../composables/use-element-listener'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { labelDirection } from '../../../utils/text-direction'
  import { LazyTooltip } from '../../overlay/tooltip/lib/lazy-tooltip'

  defineOptions({
    name: 'Chip',
    inheritAttrs: false
  })

  export type ChipVariant = 'filled' | 'outline' | 'dashed'
  export type ChipSize = 'small' | 'medium'

  export interface ChipProps {
    /** Fallback text when the default slot is empty. */
    label?: string
    /** Visual variant. Filled (grey fill) is an applied value, outlined an available one, dashed the control that adds one. */
    variant?: ChipVariant
    /** Size token; `small` is a fixed 24px, `medium` a fixed 32px. */
    size?: ChipSize
    /** When true, renders a trailing remove button that emits remove. */
    removable?: boolean
    /** When true, the chip body becomes interactive and emits click on activation (click / Enter / Space). */
    clickable?: boolean
    /** When true, the chip becomes a toggle: activating it flips the selected model and emits click. */
    selectable?: boolean
    /** Suppresses activation, toggling and removal. */
    disabled?: boolean
  }

  const props = withDefaults(defineProps<ChipProps>(), {
    label: '',
    variant: 'filled',
    size: 'medium',
    removable: false,
    clickable: false,
    selectable: false,
    disabled: false
  })

  const emit = defineEmits<{
    remove: [event: MouseEvent, label: string]
    click: [event: MouseEvent | KeyboardEvent, label: string]
  }>()

  /** Whether a selectable chip is toggled on; bind with v-model:selected. */
  const selected = defineModel<boolean>('selected', { default: false })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ chip: en.chip })

  const rootEl = ref<globalThis.HTMLElement | null>(null)

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'chip'
  })

  const interactive = computed(() => props.clickable || props.selectable)

  const active = computed(() => interactive.value && !props.disabled)

  const splitBody = computed(() => interactive.value && props.removable)

  const removeLabel = computed(() =>
    props.label ? t('chip.removeNamed', { label: props.label }) : t('chip.remove')
  )

  function onRemove(event: MouseEvent) {
    if (props.disabled) {
      return
    }

    emit('remove', event, props.label)
  }

  function onClick(event: MouseEvent) {
    if (!active.value) {
      return
    }

    if (props.selectable) {
      selected.value = !selected.value
    }

    emit('click', event, props.label)
  }

  useElementListener(rootEl, 'click', onClick)

  const ROOT_CLASS =
    'relative inline-flex w-fit max-w-full items-center justify-center rounded-full border border-solid border-(--border-default) bg-(--bg-surface) text-(--text-default) ' +
    'transition duration-fast-02 ease-productive-entrance ' +
    'motion-reduce:transition-none text-label-sm before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:bg-(--bg-hover) before:opacity-0 ' +
    "before:content-[''] before:transition-opacity before:duration-fast-02 before:ease-productive-entrance motion-reduce:before:transition-none " +
    'data-[variant=filled]:bg-(--bg-selected) data-[variant=filled]:shadow-(--shadow-sm) data-[variant=dashed]:border-dashed ' +
    'data-[size=small]:h-6 data-[size=small]:px-(--spacing-xs) data-[size=medium]:h-(--height-control-md) data-[size=medium]:px-(--spacing-sm) data-[size=small]:data-[removable]:pe-(--spacing-2xs) ' +
    'data-[size=medium]:data-[removable]:pe-(--spacing-2xs) data-[size=medium]:has-[[data-slot=avatar]]:ps-(--spacing-2xs) ' +
    'data-[size=small]:has-[[data-slot=avatar]]:ps-(--spacing-2xs) data-[size=small]:**:data-[slot=avatar]:size-4 ' +
    'data-[clickable]:cursor-pointer data-[clickable]:hover:border-(--border-strong) data-[clickable]:hover:before:opacity-100 data-[clickable]:active:before:opacity-100 ' +
    'data-[clickable]:active:border-(--border-strong) data-[clickable]:focus-ring-offset ' +
    'has-[[data-slot=chip-body]:focus-visible]:ring-2 has-[[data-slot=chip-body]:focus-visible]:ring-(--ring-color) has-[[data-slot=chip-body]:focus-visible]:ring-offset-2 ' +
    'has-[[data-slot=chip-body]:focus-visible]:ring-offset-(--bg-canvas) ' +
    'data-[selected]:bg-(--bg-selected) data-[selected]:border-(--border-selected) ' +
    'data-[disabled]:cursor-not-allowed data-[disabled]:text-(--text-disabled)'

  const BODY_CLASS =
    'relative inline-flex min-w-0 items-center gap-(--spacing-2xs) outline-none after:absolute after:inset-x-0 ' +
    "after:inset-y-[min(0rem,calc(50%-12px))] pointer-coarse:after:inset-y-[min(0rem,calc(50%-22px))] after:content-['']"

  const REMOVE_CLASS =
    'relative inline-flex shrink-0 items-center justify-center rounded-full text-(--text-muted) transition-colors duration-fast-02 ease-productive-entrance ' +
    'motion-reduce:transition-none enabled:hover:bg-(--bg-hover) enabled:hover:text-(--text-default) focus-ring-offset ' +
    'disabled:cursor-not-allowed disabled:text-(--text-disabled) ' +
    'data-[size=medium]:size-6 data-[size=small]:size-4'
</script>

<template>
  <component
    :is="interactive && !splitBody ? 'button' : 'span'"
    data-slot="chip"
    ref="rootEl"
    v-bind="$attrs"
    :data-testid="testId"
    :data-variant="variant"
    :data-size="size"
    :data-removable="removable || null"
    :data-clickable="active || null"
    :data-selected="(selectable && selected) || null"
    :data-disabled="disabled || null"
    :type="interactive && !splitBody ? 'button' : undefined"
    :disabled="(interactive && !splitBody && disabled) || undefined"
    :aria-pressed="selectable && !splitBody ? selected : undefined"
    :aria-disabled="disabled ? 'true' : undefined"
    :class="[ROOT_CLASS, attrs.class]"
  >
    <span
      v-if="active"
      aria-hidden="true"
      data-slot="touch-target"
      class="absolute inset-0 pointer-coarse:inset-y-[min(0rem,calc(50%-22px))]"
    />
    <span
      class="relative z-(--z-control) inline-flex min-w-0 max-w-full items-center justify-center gap-(--spacing-2xs)"
    >
      <button
        v-if="splitBody"
        type="button"
        data-slot="chip-body"
        :disabled="disabled"
        :aria-pressed="selectable ? selected : undefined"
        :aria-disabled="disabled ? 'true' : undefined"
        :data-testid="`${testId}__body`"
        :class="BODY_CLASS"
      >
        <slot v-if="$slots['default']" />
        <span
          v-else-if="label"
          :data-testid="`${testId}__label`"
          :dir="labelDirection(label)"
          class="truncate"
        >
          {{ label }}
        </span>
      </button>
      <template v-else>
        <slot v-if="$slots['default']" />
        <span
          v-else-if="label"
          :data-testid="`${testId}__label`"
          :dir="labelDirection(label)"
          class="truncate"
        >
          {{ label }}
        </span>
      </template>
      <LazyTooltip
        v-if="removable"
        :content="removeLabel"
        side="top"
      >
        <button
          type="button"
          :disabled="disabled"
          :aria-label="removeLabel"
          :data-testid="`${testId}__remove`"
          :class="REMOVE_CLASS"
          :data-size="size"
          @click.stop="onRemove"
        >
          <span
            aria-hidden="true"
            data-slot="touch-target"
            class="absolute inset-[min(0rem,calc(50%-12px))] pointer-coarse:inset-[min(0rem,calc(50%-22px))]"
          />
          <i
            class="az az-x flex size-3 shrink-0 items-center justify-center scale-83 data-[size=small]:scale-67"
            :data-size="size"
            aria-hidden="true"
            :data-testid="`${testId}__remove-icon`"
          />
        </button>
      </LazyTooltip>
    </span>
  </component>
</template>
