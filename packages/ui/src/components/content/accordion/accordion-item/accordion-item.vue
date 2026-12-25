<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, provide, ref, useAttrs } from 'vue'

  import { useAccordionContext } from '../composables/use-accordion-context'
  import { AccordionItemInjectionKey } from '../injection-key'

  defineOptions({
    name: 'AccordionItem',
    inheritAttrs: false
  })

  export interface AccordionItemProps {
    /** Unique identifier used by the open-state model. */
    value: string
    /** Prevents this item from toggling. */
    disabled?: boolean
  }

  const props = withDefaults(defineProps<AccordionItemProps>(), {
    disabled: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const ctx = useAccordionContext()

  const attrs = useAttrs()
  const rootEl = ref<globalThis.HTMLElement | null>(null)

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'accordion-item')

  const open = computed(() => ctx.isOpen(props.value))
  const disabled = computed(() => props.disabled)
  const triggerId = computed(() => ctx.triggerId(props.value))
  const contentId = computed(() => ctx.contentId(props.value))

  provide(AccordionItemInjectionKey, {
    get value() {
      return props.value
    },
    disabled,
    open,
    triggerId,
    contentId
  })

  const id = Symbol('AccordionItem')
  ctx.register(id, {
    get value() {
      return props.value
    },
    get disabled() {
      return props.disabled
    },
    el: rootEl
  })

  onMounted(() => ctx.attach(id, rootEl.value))

  onBeforeUnmount(() => ctx.unregister(id))
</script>

<template>
  <div
    data-slot="accordion-item"
    ref="rootEl"
    v-bind="$attrs"
    :data-testid="testId"
    :data-state="open ? 'open' : 'closed'"
    :data-disabled="disabled || null"
    class="flex flex-col border-(--border-default) not-last:border-b"
  >
    <slot />
  </div>
</template>
