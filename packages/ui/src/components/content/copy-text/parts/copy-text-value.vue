<script setup lang="ts">
  import { computed, ref, watch } from 'vue'

  import { useScrollEdges } from '../../../../composables/use-scroll-edges'

  defineOptions({ name: 'CopyTextValue' })

  export interface CopyTextValueProps {
    /** The value kept on one line; it names the scroller while part of it is hidden. */
    value: string
  }

  const props = defineProps<CopyTextValueProps>()

  const scrollerEl = ref<HTMLElement | null>(null)
  const { start, end, measure } = useScrollEdges(scrollerEl)

  const overflowing = computed(() => start.value > 0 || end.value > 0)
  const line = computed(() => props.value.replace(/\r\n?|\n/g, ' '))

  watch(
    () => props.value,
    () => {
      if (scrollerEl.value) scrollerEl.value.scrollLeft = 0
      measure()
    },
    { flush: 'post' }
  )

  const SCROLLER_CLASS =
    'flex min-w-0 items-center self-stretch overflow-x-auto overflow-y-hidden overscroll-x-contain rounded-(--shape-control) text-start whitespace-pre ' +
    '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-ring-inset'

  const FADE_CLASS =
    '[--copy-text-fade-start:0%] [--copy-text-fade-end:0%] ' +
    'data-[overflow-start]:[--copy-text-fade-start:var(--spacing-lg)] data-[overflow-end]:[--copy-text-fade-end:var(--spacing-lg)] ' +
    'not-focus-visible:mask-[linear-gradient(to_right,transparent,black_var(--copy-text-fade-start),black_calc(100%-var(--copy-text-fade-end)),transparent)]'
</script>

<template>
  <span
    ref="scrollerEl"
    data-slot="copy-text-value"
    dir="ltr"
    :role="overflowing ? 'group' : undefined"
    :tabindex="overflowing ? 0 : undefined"
    :aria-label="overflowing ? line : undefined"
    :data-overflow-start="start > 0 || null"
    :data-overflow-end="end > 0 || null"
    :class="[SCROLLER_CLASS, overflowing && FADE_CLASS]"
    @scroll.passive="measure"
    ><span class="w-max shrink-0 select-all">{{ line }}</span></span
  >
</template>
