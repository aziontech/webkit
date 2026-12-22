<script setup lang="ts">
  import { computed, onMounted, ref, useAttrs } from 'vue'

  import { useFieldAttrs } from '../../../composables/use-field-attrs'
  import { passPress } from '../../../composables/use-shortcuts/lib/pass-press'
  import { FormValue } from '../parts/form-value'

  defineOptions({
    name: 'Switch',
    inheritAttrs: false
  })

  /** Visual variant of the switch. */
  export type SwitchVariant = 'default' | 'privacy'

  export interface SwitchProps {
    /** Visual variant. Privacy renders a lock icon inside the handle. */
    variant?: SwitchVariant
    /** Moves focus to the switch once, when it mounts. */
    autofocus?: boolean
    /** Disables interaction and applies the disabled tokens. */
    disabled?: boolean
    /** Shows the value but blocks changing it: the switch stays focusable and keeps its on or off look. */
    readonly?: boolean
    /** Marks the control invalid: sets aria-invalid and the danger border. An enclosing Field's invalid sets it too. */
    invalid?: boolean
    /** Form field name: while on, a hidden input submits `on` under this name, like a native checkbox. */
    name?: string
  }
  const props = withDefaults(defineProps<SwitchProps>(), {
    variant: 'default',
    autofocus: false,
    disabled: false,
    readonly: false,
    invalid: false,
    name: ''
  })

  /** Toggled-on state. Bind with `v-model`. */
  const model = defineModel<boolean>({ default: false })

  const attrs = useAttrs()

  const {
    controlId,
    describedBy,
    labelledBy,
    invalid: isInvalid,
    disabled: isDisabled,
    required: isRequired,
    passthroughAttrs
  } = useFieldAttrs(props)

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'switch')

  const isChecked = computed(() => model.value === true)

  const buttonEl = ref<globalThis.HTMLButtonElement | null>(null)

  onMounted(() => {
    if (props.autofocus) buttonEl.value?.focus()
  })

  function onToggle() {
    if (isDisabled.value || props.readonly) return
    model.value = !isChecked.value
  }

  function onKeydown(event: globalThis.KeyboardEvent) {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      passPress(event, buttonEl.value?.parentElement)
      return
    }
    if (isDisabled.value) return
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault()
      if (!event.repeat) onToggle()
    }
  }

  const ROOT_CLASS =
    'group relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-(--shape-control) border border-(--border-input) bg-(--bg-surface) px-0.5 transition-colors ' +
    'duration-moderate-01 ease-productive-entrance motion-reduce:transition-none focus-ring-offset ' +
    'hover:shadow-[inset_0_0_0_999px_var(--bg-hover)] ' +
    'data-[invalid]:not-data-[checked]:border-(--danger-border) ' +
    'data-[checked]:border-transparent data-[checked]:bg-(--accent) ' +
    'forced-colors:border-[CanvasText] forced-colors:data-[checked]:border-[Highlight] ' +
    'data-[readonly]:cursor-default data-[readonly]:hover:shadow-none ' +
    'disabled:cursor-not-allowed disabled:border-(--border-input) disabled:bg-(--bg-disabled) disabled:hover:shadow-none ' +
    'disabled:data-[checked]:border-(--border-input) disabled:data-[checked]:bg-(--accent-mask) '

  const HANDLE_CLASS =
    'pointer-events-none relative inline-flex h-4 w-4 items-center justify-center rounded-(--radius) bg-(--text-muted) transition-transform duration-moderate-01 ease-productive-entrance ' +
    'motion-reduce:transition-none motion-reduce:transform-none ' +
    'group-data-[checked]:translate-x-3.5 ' +
    'rtl:group-data-[checked]:-translate-x-3.5 ' +
    'group-data-[checked]:bg-(--accent-foreground) ' +
    'group-disabled:bg-(--text-disabled) group-disabled:group-data-[checked]:bg-(--text-muted) ' +
    'forced-colors:forced-color-adjust-none forced-colors:bg-[CanvasText] forced-colors:group-data-[checked]:bg-[Highlight] forced-colors:group-disabled:bg-[GrayText]'
</script>

<template>
  <button
    data-slot="switch"
    ref="buttonEl"
    type="button"
    role="switch"
    :aria-labelledby="attrs['aria-label'] ? undefined : labelledBy"
    :aria-invalid="isInvalid || undefined"
    :aria-required="isRequired || undefined"
    :aria-checked="isChecked"
    :aria-disabled="isDisabled || undefined"
    :aria-readonly="readonly || undefined"
    :disabled="isDisabled"
    :data-testid="testId"
    :data-variant="variant"
    :data-checked="isChecked || null"
    :data-disabled="isDisabled || null"
    :data-readonly="readonly || null"
    :data-invalid="isInvalid || null"
    :class="[ROOT_CLASS, attrs.class]"
    v-bind="passthroughAttrs"
    :id="controlId"
    :aria-describedby="describedBy"
    @click="onToggle"
    @keydown="onKeydown"
  >
    <span
      aria-hidden="true"
      :class="HANDLE_CLASS"
      :data-testid="`${testId}__handle`"
    >
      <template v-if="variant === 'privacy'">
        <i
          v-if="isChecked"
          aria-hidden="true"
          :data-testid="`${testId}__lock-open`"
          class="az az-lock-open text-body-2xs leading-none text-(--accent) group-disabled:text-(--bg-surface)"
        />
        <i
          v-else
          aria-hidden="true"
          :data-testid="`${testId}__lock`"
          class="az az-lock text-body-2xs leading-none text-(--bg-surface)"
        />
      </template>
    </span>
    <span
      aria-hidden="true"
      data-slot="touch-target"
      class="absolute inset-[min(0rem,calc(50%-12px))] pointer-coarse:inset-[min(0rem,calc(50%-22px))]"
    />
    <FormValue
      :name="name"
      :value="isChecked"
      :disabled="isDisabled"
    />
  </button>
</template>
