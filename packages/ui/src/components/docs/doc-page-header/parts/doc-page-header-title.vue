<script setup lang="ts">
  import { ref, watch, watchEffect } from 'vue'

  import { useScrollEdges } from '../../../../composables/use-scroll-edges'

  defineOptions({ name: 'DocPageHeaderTitle' })

  export interface DocPageHeaderTitleProps {
    /** The page title; a new one scrolls the line back to its start. */
    title: string
    /** Test id of the masthead; the scroller takes it as its prefix. */
    testId: string
  }

  const props = defineProps<DocPageHeaderTitleProps>()

  defineSlots<{
    /** The title content, kept on one line. */
    default(): unknown
  }>()

  const scrollerEl = ref<HTMLElement | null>(null)
  const { start, end, measure } = useScrollEdges(scrollerEl)

  watchEffect(() => {
    const el = scrollerEl.value
    if (!el) return
    el.toggleAttribute('data-overflow-start', start.value > 0)
    el.toggleAttribute('data-overflow-end', end.value > 0)
    if (start.value > 0 || end.value > 0) el.setAttribute('tabindex', '0')
    else el.removeAttribute('tabindex')
  })

  watch(
    () => props.title,
    () => {
      if (scrollerEl.value) scrollerEl.value.scrollLeft = 0
      measure()
    },
    { flush: 'post' }
  )

  const SCROLLER_CLASS =
    '-my-(--spacing-2xs) min-w-0 flex-initial overflow-x-auto py-(--spacing-2xs) whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-ring-inset ' +
    'data-[overflow-start]:overscroll-x-none data-[overflow-end]:overscroll-x-none ' +
    '[--doc-page-header-title-fade-start:0%] [--doc-page-header-title-fade-end:0%] ' +
    'data-[overflow-start]:[--doc-page-header-title-fade-start:var(--spacing-lg)] ' +
    'data-[overflow-end]:[--doc-page-header-title-fade-end:var(--spacing-lg)] ' +
    'not-focus-visible:mask-[linear-gradient(to_right,transparent,black_var(--doc-page-header-title-fade-start),black_calc(100%-var(--doc-page-header-title-fade-end)),transparent)] ' +
    'rtl:not-focus-visible:mask-[linear-gradient(to_left,transparent,black_var(--doc-page-header-title-fade-start),black_calc(100%-var(--doc-page-header-title-fade-end)),transparent)]'
</script>

<template>
  <div
    ref="scrollerEl"
    data-slot="doc-page-header-title"
    :data-testid="`${testId}__title`"
    :class="SCROLLER_CLASS"
    @scroll.passive="measure"
  >
    <div class="w-max">
      <slot />
    </div>
  </div>
</template>
