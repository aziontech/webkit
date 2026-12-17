<script setup lang="ts">
  import { useEventListener } from '@vueuse/core'
  import { computed, nextTick, ref, useAttrs, watch } from 'vue'

  import { useAccordionContext } from '../composables/use-accordion-context'
  import { useAccordionItemContext } from '../composables/use-accordion-item-context'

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

  const ctx = useAccordionContext()

  const itemCtx = useAccordionItemContext()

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

  const collapsed = ref(!itemCtx.open.value)

  const revealed = ref(false)

  const hasTransition = (el: globalThis.HTMLElement) => {
    const style = globalThis.getComputedStyle(el)
    return (
      style.transitionProperty !== 'none' &&
      style.transitionDuration.split(',').some((duration) => Number.parseFloat(duration) > 0)
    )
  }

  watch(
    () => itemCtx.open.value,
    (open) => {
      if (open) {
        collapsed.value = false
        return
      }
      revealed.value = false
      void nextTick(() => {
        const el = regionEl.value
        if (!itemCtx.open.value && (!el || !hasTransition(el))) collapsed.value = true
      })
    }
  )

  const onTransitionend = (event: globalThis.TransitionEvent) => {
    if (event.target !== regionEl.value || itemCtx.open.value) return
    collapsed.value = true
  }

  useEventListener(regionEl, 'transitionend', onTransitionend)
  useEventListener(regionEl, 'transitioncancel', onTransitionend)

  const onBeforematch = () => {
    if (itemCtx.open.value || itemCtx.disabled.value) return
    revealed.value = true
    ctx.toggle(itemCtx.value)
    void nextTick(() => {
      if (itemCtx.open.value || !regionEl.value) return
      revealed.value = false
      regionEl.value.setAttribute('hidden', 'until-found')
    })
  }

  const BODY_CLASS =
    'flex-1 data-[padded]:px-[var(--accordion-inset,var(--spacing-md))] data-[padded]:pt-(--spacing-xs) data-[padded]:pb-(--spacing-md) ' +
    'data-[padded]:data-[icon-position=leading]:data-[size=medium]:ps-[calc(var(--accordion-inset,var(--spacing-md))+var(--text-body-sm-font-size)+var(--spacing-xs))] ' +
    'data-[padded]:data-[icon-position=leading]:data-[size=large]:ps-[calc(var(--accordion-inset,var(--spacing-md))+var(--text-body-md-font-size)+var(--spacing-xs))]'

  const REGION_CLASS =
    'grid-rows-[0fr] text-body-sm text-(--text-muted) opacity-0 transition-[grid-template-rows,opacity] ' +
    'duration-fast-02 ease-productive-exit not-[[hidden]]:grid data-[revealed]:transition-none ' +
    'data-[state=open]:grid-rows-[1fr] data-[state=open]:opacity-100 data-[state=open]:duration-moderate-01 ' +
    'data-[state=open]:ease-productive-entrance motion-reduce:transition-none'
</script>

<template>
  <div
    ref="regionEl"
    data-slot="accordion-content"
    v-bind="$attrs"
    role="region"
    :id="itemCtx.contentId.value"
    :aria-labelledby="itemCtx.triggerId.value"
    :hidden="collapsed ? (itemCtx.disabled.value ? true : 'until-found') : undefined"
    :data-testid="testId"
    :data-state="itemCtx.open.value ? 'open' : 'closed'"
    :data-revealed="revealed || null"
    :data-size="ctx.size.value"
    :class="[REGION_CLASS, attrs.class]"
    @beforematch="onBeforematch"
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
</template>
