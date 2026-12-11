<script setup lang="ts">
  import DocTableOfContents from '@aziontech/ui/doc-table-of-contents'
  import ScrollArea from '@aziontech/ui/scroll-area'
  import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'

  import { usePageMessages } from '../lib/i18n'

  const props = withDefaults(
    defineProps<{ items: { id: string; text: string; depth: number }[]; compact?: boolean }>(),
    { compact: false }
  )

  const t = usePageMessages()
  const active = ref('')
  const open = ref(false)
  const barEl = ref<HTMLElement | null>(null)
  const toggleEl = ref<HTMLButtonElement | null>(null)
  const panelEl = ref<HTMLElement | null>(null)
  const panelId = useId()
  let observer: IntersectionObserver | null = null
  let scrolling = false
  let settle = 0
  let pending: { target: HTMLElement; smooth: boolean; corrections: number } | null = null

  const activeText = computed(
    () => props.items.find((item) => item.id === active.value)?.text ?? ''
  )

  function observe() {
    observer?.disconnect()
    observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting)
        if (visible && !scrolling) active.value = visible.target.id
      },
      { rootMargin: '0px 0px -70% 0px' }
    )
    for (const item of props.items) {
      const element = document.getElementById(item.id)
      if (element) observer.observe(element)
    }
  }

  function close(restoreFocus = false) {
    if (!open.value) return
    open.value = false
    if (restoreFocus) toggleEl.value?.focus()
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

  function onSelect(event: MouseEvent, item: { id: string }) {
    event.preventDefault()
    const target = document.getElementById(item.id)
    if (!target) return
    release()
    scrolling = true
    scrollToTarget(target, !window.matchMedia('(prefers-reduced-motion: reduce)').matches, 3)
    history.replaceState(history.state, '', `#${item.id}`)
    active.value = item.id
    close()
    focusTarget(target)
  }

  async function toggle() {
    open.value = !open.value
    if (!open.value) return
    await nextTick()
    panelEl.value?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' })
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !open.value || event.defaultPrevented) return
    close(true)
  }

  function onPointerdown(event: PointerEvent) {
    if (open.value && barEl.value && !barEl.value.contains(event.target as Node)) close()
  }

  onMounted(() => {
    observe()
    if (!props.compact) return
    document.addEventListener('keydown', onKeydown)
    document.addEventListener('pointerdown', onPointerdown)
  })
  watch(() => props.items, observe, { flush: 'post' })
  onBeforeUnmount(() => {
    observer?.disconnect()
    release()
    document.removeEventListener('keydown', onKeydown)
    document.removeEventListener('pointerdown', onPointerdown)
  })
</script>

<template>
  <div
    v-if="compact && items.length > 1"
    ref="barEl"
    :data-state="open ? 'open' : 'closed'"
    class="group/toc fixed inset-x-(--spacing-md) bottom-(--spacing-sm) z-30 mx-auto flex max-w-(--container-2xs) flex-col-reverse overflow-hidden rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface-raised) shadow-(--shadow-sm) xl:hidden"
    data-docs-toc-compact
  >
    <button
      ref="toggleEl"
      type="button"
      :aria-expanded="open"
      :aria-controls="panelId"
      class="flex min-h-9 w-full items-center gap-(--spacing-xs) px-(--spacing-xs) text-start pointer-coarse:min-h-11 focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:outline-none focus-visible:ring-inset"
      @click="toggle"
    >
      <i
        class="az az-align-left shrink-0 text-label-sm text-(--text-muted)"
        aria-hidden="true"
      />
      <span class="min-w-0 flex-1 truncate text-label-sm text-(--text-default)">
        {{ activeText || t.onThisPage }}
      </span>
      <i
        class="az az-chevron-up shrink-0 text-label-sm text-(--text-muted) transition-[rotate] duration-fast-02 ease-productive-exit group-data-[state=open]/toc:rotate-180 group-data-[state=open]/toc:duration-moderate-01 group-data-[state=open]/toc:ease-productive-entrance motion-reduce:transition-none"
        aria-hidden="true"
      />
    </button>
    <div
      :id="panelId"
      ref="panelEl"
      :inert="!open"
      class="grid grid-rows-[0fr] transition-[grid-template-rows] duration-fast-02 ease-productive-exit group-data-[state=open]/toc:grid-rows-[1fr] group-data-[state=open]/toc:duration-moderate-01 group-data-[state=open]/toc:ease-productive-entrance motion-reduce:transition-none"
    >
      <div
        class="min-h-0 translate-y-(--spacing-sm) overflow-hidden opacity-0 transition-[opacity,translate] duration-fast-02 ease-productive-exit group-data-[state=open]/toc:translate-y-0 group-data-[state=open]/toc:opacity-100 group-data-[state=open]/toc:duration-moderate-01 group-data-[state=open]/toc:ease-productive-entrance motion-reduce:translate-y-0 motion-reduce:transition-none"
      >
        <ScrollArea
          fade
          class="max-h-[min(50vh,20rem)] min-h-24 border-b border-(--border-default)"
        >
          <div class="p-(--spacing-xs)">
            <DocTableOfContents
              :items="items"
              :active-id="active"
              :title="t.onThisPage"
              @select="onSelect"
            />
          </div>
        </ScrollArea>
      </div>
    </div>
  </div>
  <div
    v-else-if="!compact && items.length"
    class="sticky top-20 hidden max-h-[calc(100vh-6rem)] w-(--docs-toc-width) shrink-0 self-start overflow-y-auto xl:block"
    data-docs-toc
  >
    <DocTableOfContents
      :items="items"
      :active-id="active"
      :title="t.onThisPage"
      @select="onSelect"
    />
  </div>
</template>
