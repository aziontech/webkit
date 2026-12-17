<script setup lang="ts">
  import { onMounted, onScopeDispose, ref } from 'vue'

  defineSlots<{ default(): unknown }>()

  const scrollerEl = ref<HTMLElement | null>(null)
  const overflowing = ref(false)

  const measure = () => {
    const el = scrollerEl.value
    overflowing.value = el !== null && el.scrollWidth > el.clientWidth + 1
  }

  let observer: ResizeObserver | null = null
  onMounted(() => {
    measure()
    if (typeof ResizeObserver === 'undefined' || !scrollerEl.value) return
    observer = new ResizeObserver(measure)
    observer.observe(scrollerEl.value)
  })
  onScopeDispose(() => observer?.disconnect())
</script>

<template>
  <div
    ref="scrollerEl"
    data-docs-scroll-title
    :tabindex="overflowing ? 0 : undefined"
    class="focus-ring min-w-0 flex-1 overflow-x-auto overflow-y-hidden rounded-(--shape-control) [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
  >
    <div class="flex w-max items-center gap-(--spacing-sm) whitespace-nowrap pe-(--spacing-lg)">
      <slot />
    </div>
  </div>
</template>
