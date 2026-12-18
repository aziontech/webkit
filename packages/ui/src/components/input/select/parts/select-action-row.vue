<script setup lang="ts">
  defineOptions({
    name: 'SelectActionRow',
    inheritAttrs: false
  })

  export interface SelectActionRowProps {
    /** Test id of the row; its inner parts derive theirs from it. */
    testId: string
    /** Text of the action. */
    label: string
    /** Azion icon class drawn in the leading column. */
    icon: string
    /** Why the action is unavailable; non-empty disables the row and shows the reason as its title. */
    disabledReason?: string
    /** Column the icon sits in: the options' leading column, or the checkbox column of a multi-select. */
    column?: 'leading' | 'indicator'
  }
  const props = withDefaults(defineProps<SelectActionRowProps>(), {
    disabledReason: '',
    column: 'leading'
  })

  const emit = defineEmits<{
    activate: [event: MouseEvent | KeyboardEvent]
  }>()

  const onClick = (event: globalThis.MouseEvent) => {
    if (!props.disabledReason) emit('activate', event)
  }

  const onKeydown = (event: globalThis.KeyboardEvent) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    if (!props.disabledReason) emit('activate', event)
  }

  const ROOT_CLASS =
    'group/action flex h-8 w-full shrink-0 pointer-coarse:min-h-11 cursor-pointer select-none items-center justify-start gap-(--spacing-xs) ' +
    'rounded-(--shape-control) border-y border-transparent bg-clip-padding ' +
    'forced-colors:border-y-0 px-(--spacing-xs) py-(--spacing-2xs) text-label-sm text-(--text-default) outline-none transition-colors duration-moderate-01 ease-productive-entrance ' +
    'motion-reduce:transition-none hover:bg-(--bg-hover) focus-visible:bg-(--bg-hover) focus-ring-inset ' +
    'data-[disabled]:cursor-not-allowed data-[disabled]:text-(--text-disabled) data-[disabled]:hover:bg-transparent'
</script>

<template>
  <button
    v-bind="$attrs"
    type="button"
    tabindex="-1"
    data-listbox-action
    :aria-disabled="disabledReason ? true : undefined"
    :title="disabledReason || undefined"
    data-slot="select-action"
    :data-testid="testId"
    :data-disabled="disabledReason ? '' : null"
    :data-column="column"
    :class="ROOT_CLASS"
    @click="onClick"
    @keydown="onKeydown"
  >
    <span
      class="flex size-4 shrink-0 items-center justify-center group-data-[column=indicator]/action:size-[1.125rem]"
    >
      <i
        :class="icon"
        aria-hidden="true"
        :data-testid="`${testId}__icon`"
      />
    </span>
    <span class="min-w-0 flex-1 truncate text-start">{{ label }}</span>
  </button>
</template>
