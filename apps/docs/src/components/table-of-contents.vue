<script setup lang="ts">
  import DocTableOfContents from '@aziontech/ui/doc-table-of-contents'
  import { nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'

  import { messages } from '../lib/i18n'
  import { sectionInView } from '../lib/outline'

  const props = withDefaults(
    defineProps<{
      items: { id: string; text: string; depth: number }[]
      compact?: boolean
      everyWidth?: boolean
    }>(),
    { compact: false, everyWidth: false }
  )

  const t = messages
  const active = ref('')
  const open = ref(false)
  const panelId = useId()
  let observer: IntersectionObserver | null = null
  let scrolling = false
  let settle = 0
  let pending: { target: HTMLElement; smooth: boolean; corrections: number } | null = null

  const BAND = 0.3

  function headingBoxes() {
    return props.items.flatMap(({ id }) => {
      const element = document.getElementById(id)
      if (!element?.getClientRects().length) return []
      const { top, bottom } = element.getBoundingClientRect()
      return [{ id, top, bottom }]
    })
  }

  function observe() {
    observer?.disconnect()
    observer = new IntersectionObserver(
      (entries) => {
        if (scrolling) return
        const visible = entries.find((entry) => entry.isIntersecting)
        active.value =
          visible?.target.id ??
          sectionInView(headingBoxes(), window.innerHeight * BAND, active.value)
      },
      { rootMargin: `0px 0px -${(1 - BAND) * 100}% 0px` }
    )
    for (const item of props.items) {
      const element = document.getElementById(item.id)
      if (element) observer.observe(element)
    }
  }

  async function collapse() {
    if (!open.value) return
    open.value = false
    await nextTick()
  }

  function release() {
    scrolling = false
    window.clearTimeout(settle)
    window.removeEventListener('scrollend', onScrollEnd)
    pending = null
  }

  function drift(target: HTMLElement) {
    return target.getBoundingClientRect().top - parseFloat(getComputedStyle(target).scrollMarginTop)
  }

  function scrollToTarget(target: HTMLElement, smooth: boolean, corrections: number) {
    pending = { target, smooth, corrections }
    window.clearTimeout(settle)
    window.addEventListener('scrollend', onScrollEnd, { once: true })
    settle = window.setTimeout(onScrollEnd, 1500)
    target.scrollIntoView({ block: 'start', behavior: smooth ? 'smooth' : 'auto' })
  }

  function onScrollEnd() {
    const current = pending
    if (!current) return release()
    const atBottom =
      window.scrollY >= document.documentElement.scrollHeight - window.innerHeight - 1
    const off = drift(current.target)
    if (current.corrections > 0 && Math.abs(off) > 2 && !(off > 0 && atBottom))
      return scrollToTarget(current.target, current.smooth, current.corrections - 1)
    release()
  }

  function focusTarget(target: HTMLElement) {
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
    target.focus({ preventScroll: true })
  }

  async function onSelect(event: MouseEvent, item: { id: string }) {
    const target = document.getElementById(item.id)
    if (!target) return
    event.preventDefault()
    release()
    scrolling = true
    await collapse()
    if (!target.isConnected) return release()
    active.value = item.id
    focusTarget(target)
    scrollToTarget(target, !window.matchMedia('(prefers-reduced-motion: reduce)').matches, 3)
    history.replaceState(history.state, '', `#${item.id}`)
  }

  onMounted(observe)
  watch(() => props.items, observe, { flush: 'post' })
  onBeforeUnmount(() => {
    observer?.disconnect()
    release()
  })
</script>

<template>
  <div
    v-if="compact && items.length > 1"
    :data-every-width="everyWidth || null"
    class="flex w-full flex-col gap-(--spacing-xs) not-data-every-width:max-w-4xl xl:not-data-every-width:hidden"
    data-docs-toc-disclosure
  >
    <button
      type="button"
      :aria-expanded="open"
      :aria-controls="panelId"
      class="group/toc relative flex h-(--height-control-md) w-full cursor-pointer items-center justify-between gap-(--spacing-xs) rounded-(--shape-button) border border-(--border-default) bg-(--bg-surface) px-(--spacing-sm) text-button-md text-(--text-default) transition-colors duration-fast-02 ease-productive-entrance focus-ring-offset hover:bg-(--bg-hover) motion-reduce:transition-none"
      @click="open = !open"
    >
      {{ t.onThisPage }}
      <i
        class="az az-chevron-down text-(--text-muted) transition-transform duration-fast-02 ease-productive-entrance group-aria-expanded/toc:rotate-180 motion-reduce:transition-none"
        aria-hidden="true"
      />
      <span
        class="absolute inset-[min(0rem,calc(50%-22px))] hidden pointer-coarse:block"
        data-slot="touch-target"
        aria-hidden="true"
      />
    </button>
    <div
      v-show="open"
      :id="panelId"
      class="rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface) p-(--spacing-sm)"
    >
      <DocTableOfContents
        :items="items"
        :active-key="active"
        :title="t.onThisPage"
        class="[&_[data-toc-title]]:hidden"
        @select="onSelect"
      />
    </div>
  </div>
  <div
    v-else-if="!compact && items.length"
    class="sticky top-20 hidden max-h-[calc(100vh-6rem)] w-(--docs-toc-width) shrink-0 self-start overflow-y-auto xl:block"
    data-docs-toc
  >
    <DocTableOfContents
      :items="items"
      :active-key="active"
      :title="t.onThisPage"
      @select="onSelect"
    />
  </div>
</template>
