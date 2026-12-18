<script setup lang="ts" generic="TModel = unknown">
  import { computed, nextTick, useAttrs } from 'vue'

  import { useFieldAttrs } from '../../../composables/use-field-attrs'

  defineOptions({
    name: 'Checkbox',
    inheritAttrs: false
  })

  const props = withDefaults(
    defineProps<{
      /** Identifier for this checkbox in a group. Compared against a scalar model, or added to and removed from an array model. Unset, the model is a boolean. */
      value?: unknown
      /** Renders the indeterminate visual (horizontal bar). Does not affect modelValue; the parent owns the tri-state logic. */
      indeterminate?: boolean
      /** Disables interaction and applies disabled tokens. */
      disabled?: boolean
      /** Marks the field read-only; value is visible but cannot change via interaction. */
      readonly?: boolean
      /** Marks the control invalid: sets aria-invalid and the danger border. An enclosing Field's invalid sets it too. */
      invalid?: boolean
      /** HTML name for form submission. */
      name?: string
    }>(),
    {
      value: undefined,
      indeterminate: false,
      disabled: false,
      readonly: false,
      invalid: false,
      name: ''
    }
  )

  /**
   * Two-way bound value: a boolean when `value` is unset; with `value`, an array to add it to and
   * remove it from, or a scalar set to `value` when checked and to null when unchecked. An unset
   * (undefined) model with `value` is treated as an empty array.
   */
  const model = defineModel<TModel>({ default: undefined as never })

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

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'checkbox'
  })

  const isBinary = computed(() => props.value === undefined)

  const isChecked = computed(() => {
    if (isBinary.value) {
      return Boolean(model.value)
    }

    if (Array.isArray(model.value)) {
      return model.value.includes(props.value)
    }

    return model.value === props.value
  })

  const dataState = computed(() => {
    if (props.indeterminate) return 'indeterminate'
    return isChecked.value ? 'checked' : 'unchecked'
  })

  const syncNative = (input: HTMLInputElement) => {
    nextTick(() => {
      if (input.checked !== isChecked.value) input.checked = isChecked.value
    })
  }

  const onClick = (event: MouseEvent) => {
    if (props.readonly) event.preventDefault()
  }

  const onChange = (event: Event) => {
    const input = event.target as HTMLInputElement

    if (isDisabled.value || props.readonly) {
      input.checked = isChecked.value
      return
    }

    syncNative(input)

    if (isBinary.value) {
      model.value = !model.value as TModel
      return
    }

    if (model.value !== undefined && !Array.isArray(model.value)) {
      model.value = (isChecked.value ? null : props.value) as TModel
      return
    }

    const current = Array.isArray(model.value) ? [...model.value] : []
    const index = current.indexOf(props.value)

    if (index === -1) {
      current.push(props.value)
    } else {
      current.splice(index, 1)
    }

    model.value = current as TModel
  }

  const ROOT_CLASS =
    'group relative inline-flex size-[1.125rem] shrink-0 items-center justify-center align-middle rounded-(--shape-button) border border-(--border-input) bg-(--bg-surface) ' +
    'transition-[background-color,border-color,color] duration-fast-01 ease-productive-exit data-[checked]:duration-fast-02 data-[checked]:ease-productive-entrance ' +
    'data-[indeterminate]:duration-fast-02 data-[indeterminate]:ease-productive-entrance motion-reduce:transition-none ' +
    "text-transparent before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:bg-(--bg-hover) before:opacity-0 before:content-[''] " +
    'before:transition-opacity before:duration-fast-02 before:ease-productive-entrance after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] ' +
    "after:bg-(--bg-active) after:opacity-0 after:content-[''] after:transition-opacity after:duration-fast-02 after:ease-productive-entrance hover:before:opacity-100 " +
    'active:after:opacity-100 motion-reduce:before:transition-none motion-reduce:after:transition-none has-[:focus-visible]:outline-none has-[:focus-visible]:ring-2 ' +
    'has-[:focus-visible]:ring-(--ring-color) has-[:focus-visible]:ring-offset-1 has-[:focus-visible]:ring-offset-(--bg-canvas) focus-within:before:opacity-0 ' +
    'has-[:focus-visible]:before:opacity-0 ' +
    'data-[invalid]:not-data-[checked]:not-data-[indeterminate]:border-(--danger-border) ' +
    'data-[checked]:border-(--primary) data-[checked]:bg-(--primary) data-[checked]:text-(--primary-foreground) data-[checked]:before:hidden data-[checked]:after:hidden ' +
    'data-[indeterminate]:border-(--primary) data-[indeterminate]:bg-(--primary) data-[indeterminate]:text-(--primary-foreground) data-[indeterminate]:before:hidden ' +
    'data-[indeterminate]:after:hidden ' +
    'data-[disabled]:cursor-not-allowed data-[disabled]:border-(--border-input) data-[disabled]:bg-(--bg-disabled) ' +
    'data-[disabled]:not-data-[checked]:not-data-[indeterminate]:opacity-50 data-[disabled]:data-[checked]:border-(--border-input) ' +
    'data-[disabled]:data-[checked]:bg-(--bg-disabled) data-[disabled]:data-[checked]:text-(--text-muted) data-[disabled]:data-[indeterminate]:border-(--border-input) ' +
    'data-[disabled]:data-[indeterminate]:bg-(--bg-disabled) data-[disabled]:data-[indeterminate]:text-(--text-muted) ' +
    'data-[disabled]:before:hidden data-[disabled]:after:hidden ' +
    'data-[readonly]:cursor-default data-[readonly]:before:hidden data-[readonly]:after:hidden'

  const CHECK_ICON_CLASS =
    'pointer-events-none absolute inset-0 m-auto size-2.5 shrink-0 scale-50 stroke-[1.5] opacity-0 transition-[scale,opacity] ' +
    'duration-fast-01 ease-productive-exit motion-reduce:transition-none group-data-[disabled]:stroke-(--text-muted) ' +
    'group-data-[state=checked]:scale-100 group-data-[state=checked]:opacity-100 group-data-[state=checked]:duration-fast-02 ' +
    'group-data-[state=checked]:ease-productive-entrance'

  const INDETERMINATE_ICON_CLASS =
    'pointer-events-none absolute inset-0 m-auto size-2.5 shrink-0 scale-50 stroke-[1.5] opacity-0 transition-[scale,opacity] ' +
    'duration-fast-01 ease-productive-exit motion-reduce:transition-none group-data-[disabled]:stroke-(--text-muted) ' +
    'group-data-[state=indeterminate]:scale-100 group-data-[state=indeterminate]:opacity-100 ' +
    'group-data-[state=indeterminate]:duration-fast-02 group-data-[state=indeterminate]:ease-productive-entrance'
</script>

<template>
  <span
    data-slot="checkbox"
    :data-testid="testId"
    :data-state="dataState"
    :data-checked="isChecked || null"
    :data-indeterminate="indeterminate || null"
    :data-disabled="isDisabled || null"
    :data-invalid="isInvalid || null"
    :data-readonly="readonly || null"
    :class="[ROOT_CLASS, attrs.class]"
  >
    <input
      :indeterminate.prop="indeterminate"
      :name="name || ''"
      type="checkbox"
      :aria-labelledby="attrs['aria-label'] ? undefined : labelledBy"
      :aria-invalid="isInvalid || undefined"
      :required="isRequired || undefined"
      class="absolute inset-[min(0rem,calc(50%-12px))] cursor-pointer opacity-0 pointer-coarse:inset-[min(0rem,calc(50%-22px))] disabled:cursor-not-allowed group-data-[readonly]:cursor-default"
      :checked="isChecked"
      :disabled="isDisabled"
      :readonly="readonly"
      :aria-readonly="readonly || undefined"
      :data-testid="`${testId}__input`"
      v-bind="passthroughAttrs"
      :id="controlId || ''"
      :aria-describedby="describedBy"
      @click="onClick"
      @change="onChange"
    />
    <svg
      :class="INDETERMINATE_ICON_CLASS"
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
      :data-testid="dataState === 'indeterminate' ? `${testId}__icon` : undefined"
    >
      <path
        d="M2.5 6h7"
        stroke="currentColor"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
    <svg
      :class="CHECK_ICON_CLASS"
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
      :data-testid="dataState === 'checked' ? `${testId}__icon` : undefined"
    >
      <path
        d="M2.5 6l2.5 2.5 4.5-4.5"
        stroke="currentColor"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  </span>
</template>
