<script setup lang="ts">
  import { computed, inject, ref, useAttrs, watch } from 'vue'

  import { AccordionInjectionKey, AccordionItemInjectionKey } from '../injection-key'

  defineOptions({
    name: 'AccordionContent',
    inheritAttrs: false
  })

  export interface AccordionContentProps {
    /** Pads the body on the trigger's inset with space below; set false for edge-to-edge content such as a LogViewer or table rows. */
    padded?: boolean
  }

  withDefaults(defineProps<AccordionContentProps>(), {
    padded: true
  })

  defineSlots<{
    default(): unknown
  }>()

  const ctx = inject(AccordionInjectionKey)
  if (!ctx) {
    throw new Error('AccordionContent must be used inside <Accordion>.')
  }

  const itemCtx = inject(AccordionItemInjectionKey)
  if (!itemCtx) {
    throw new Error('AccordionContent must be used inside <Accordion.Item>.')
  }

  const attrs = useAttrs()

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'accordion-content')

  const regionEl = ref<globalThis.HTMLElement | null>(null)

  watch(
    () => itemCtx.open.value,
    (open) => {
      if (open || !regionEl.value?.contains(globalThis.document.activeElement)) return
      globalThis.document.getElementById(itemCtx.triggerId.value)?.focus()
    },
    { flush: 'pre' }
  )

  const BODY_CLASS =
    'flex-1 data-[padded]:px-[var(--accordion-inset,var(--spacing-md))] data-[padded]:pt-(--spacing-xs) data-[padded]:pb-(--spacing-md) ' +
    'data-[padded]:data-[icon-position=leading]:data-[size=medium]:ps-[calc(var(--accordion-inset,var(--spacing-md))+var(--text-body-sm-font-size)+var(--spacing-xs))] ' +
    'data-[padded]:data-[icon-position=leading]:data-[size=large]:ps-[calc(var(--accordion-inset,var(--spacing-md))+var(--text-body-md-font-size)+var(--spacing-xs))]'
</script>

<template>
  <Transition
    enter-active-class="transition-[grid-template-rows,opacity] duration-moderate-01 ease-productive-entrance motion-reduce:transition-none"
    enter-from-class="grid-rows-[0fr] opacity-0"
    enter-to-class="grid-rows-[1fr] opacity-100"
    leave-active-class="transition-[grid-template-rows,opacity] duration-fast-02 ease-productive-exit motion-reduce:transition-none"
    leave-from-class="grid-rows-[1fr] opacity-100"
    leave-to-class="grid-rows-[0fr] opacity-0"
  >
    <div
      v-if="itemCtx.open.value"
      ref="regionEl"
      data-slot="accordion-content"
      v-bind="$attrs"
      role="region"
      :id="itemCtx.contentId.value"
      :aria-labelledby="itemCtx.triggerId.value"
      :data-testid="testId"
      :data-state="itemCtx.open.value ? 'open' : 'closed'"
      :data-size="ctx.size.value"
      :class="attrs.class"
      class="grid text-body-sm text-(--text-muted)"
    >
      <div class="flex min-h-0 flex-col overflow-hidden">
        <div
          :data-padded="padded || null"
          :data-size="ctx.size.value"
          :data-icon-position="ctx.iconPosition.value"
          :class="BODY_CLASS"
        >
          <slot />
        </div>
      </div>
    </div>
  </Transition>
</template>
