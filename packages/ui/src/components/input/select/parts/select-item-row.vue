<script setup lang="ts">
  import {
    computed,
    inject,
    onBeforeUnmount,
    onMounted,
    onUpdated,
    ref,
    shallowRef,
    useAttrs
  } from 'vue'

  import type { SelectRootContext } from '../../../../composables/use-select-root'
  import { SelectFooterInjectionKey } from './footer-scope'

  defineOptions({
    name: 'SelectItemRow',
    inheritAttrs: false
  })

  export interface SelectItemRowProps {
    /** Context of the select root the row belongs to. */
    ctx: SelectRootContext
    /** Test id of the row; its inner parts derive theirs from it. */
    testId: string
    /** Stable value that identifies this row in the selection. */
    value: unknown
    /** Azion icon class for the leading decorative icon. */
    icon?: string
    /** Disables this single row. */
    disabled?: boolean
  }
  const props = withDefaults(defineProps<SelectItemRowProps>(), {
    icon: '',
    disabled: false
  })

  defineSlots<{
    default(): unknown
    /** Selection indicator before the leading adornment; without it a selected row ends with a check. */
    indicator(): unknown
    leading(): unknown
    tag(): unknown
  }>()

  const attrs = useAttrs()

  const selected = computed(() => props.ctx.isSelected(props.value))

  const labelEl = ref<globalThis.HTMLElement | null>(null)
  const label = shallowRef('')
  const id = Symbol('SelectItemRow')
  const inFooter = inject(SelectFooterInjectionKey, false)
  props.ctx.rows.register(id, {
    value: props.value,
    label,
    footer: inFooter
  })
  const recordLabel = () => {
    const text = labelEl.value?.textContent?.trim() ?? ''
    if (label.value !== text) label.value = text
    props.ctx.registerLabel(props.value, text)
  }
  onMounted(recordLabel)
  onUpdated(recordLabel)
  onBeforeUnmount(() => props.ctx.rows.unregister(id))

  const onClick = () => {
    if (!props.disabled) props.ctx.toggleValue(props.value)
  }

  const onKeydown = (event: globalThis.KeyboardEvent) => {
    if (props.disabled) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      props.ctx.toggleValue(props.value)
    }
  }

  const ROOT_CLASS =
    'flex h-8 shrink-0 pointer-coarse:min-h-11 cursor-pointer select-none items-center gap-(--spacing-xs) rounded-(--shape-control) border-y border-transparent bg-clip-padding ' +
    'forced-colors:border-y-0 px-(--spacing-xs) py-(--spacing-2xs) text-label-sm text-(--text-default) outline-none transition-colors duration-moderate-01 ease-productive-entrance ' +
    'motion-reduce:transition-none hover:bg-(--bg-hover) focus-visible:bg-(--bg-hover) focus-ring-inset ' +
    'data-[selected]:bg-(--bg-selected) ' +
    'data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50'
</script>

<template>
  <component
    :is="inFooter ? 'button' : 'div'"
    v-bind="$attrs"
    :type="inFooter ? 'button' : undefined"
    :role="inFooter ? undefined : 'option'"
    tabindex="-1"
    :aria-selected="inFooter ? undefined : selected"
    :aria-pressed="inFooter && $slots['indicator'] ? selected : undefined"
    :aria-disabled="disabled || undefined"
    :data-listbox-action="inFooter ? '' : undefined"
    :data-testid="testId"
    :data-selected="selected || null"
    :data-disabled="disabled || null"
    :class="[ROOT_CLASS, attrs.class]"
    @click="onClick"
    @keydown="onKeydown"
  >
    <slot name="indicator" />
    <span
      :data-leading="$slots['leading'] || icon ? '' : undefined"
      :data-testid="`${testId}__leading`"
      class="hidden size-4 shrink-0 items-center justify-center overflow-hidden group-has-[[data-leading]]/options:flex"
    >
      <slot
        v-if="$slots['leading']"
        name="leading"
      />
      <i
        v-else-if="icon"
        :class="[icon, 'text-(--text-default)']"
        aria-hidden="true"
        :data-testid="`${testId}__icon`"
      />
    </span>
    <span
      ref="labelEl"
      class="flex-1 truncate text-start"
    >
      <slot />
    </span>
    <slot
      v-if="$slots['tag']"
      name="tag"
    />
    <i
      v-if="selected && !$slots['indicator']"
      class="az az-check shrink-0 text-(--text-default)"
      aria-hidden="true"
      :data-testid="`${testId}__check`"
    />
  </component>
</template>
