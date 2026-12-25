<script setup lang="ts">
  import {
    type ComponentPublicInstance,
    computed,
    nextTick,
    onBeforeUnmount,
    onMounted,
    ref,
    watch
  } from 'vue'

  import { logicalArrowKey, useDirection } from '../../../../composables/use-direction'
  import type { CodeBlockTab } from '../code-block.vue'
  import { languageIcon } from '../lib/file-icon'
  import { layoutScale, revealTab, tabTarget } from '../lib/layout'

  defineOptions({ name: 'CodeBlockTabs', inheritAttrs: false })

  interface Props {
    /** The tabs, in order. */
    tabs: CodeBlockTab[]
    /** Value of the selected tab. */
    value: string
    /** Prefix of the tab ids; each tab appends its index. */
    idPrefix: string
    /** Id of the panel the selected tab controls. */
    panelId: string
    /** Test id of the owning CodeBlock; each part appends its own name. */
    testId: string
  }

  const props = defineProps<Props>()

  const emit = defineEmits<{
    select: [event: Event, value: string]
  }>()

  defineSlots<{
    'tab-icon'(props: { tab: CodeBlockTab }): unknown
    actions(): unknown
  }>()

  const dir = useDirection()

  const FILE_NAME = /\.[a-z0-9]+$/i

  function fileIconOf(tab: CodeBlockTab): string {
    if (tab.fileIcon) return tab.fileIcon
    const name = tab.fileName || (FILE_NAME.test(tab.label) ? tab.label : '')
    return name ? (languageIcon(tab.language, name) ?? 'az az-file') : ''
  }
  const listEl = ref<HTMLElement | null>(null)
  const tabEls = ref<HTMLElement[]>([])
  const visible = ref(false)
  const width = ref(0)
  const offset = ref(0)
  const scrollable = ref(false)
  const valueIndex = computed(() => props.tabs.findIndex((tab) => tab.value === props.value))
  const selected = computed(() =>
    valueIndex.value === -1 && props.tabs.length ? 0 : valueIndex.value
  )
  let observer: ResizeObserver | null = null

  const setTabEl = (element: Element | ComponentPublicInstance | null, index: number) => {
    const el =
      element instanceof HTMLElement ? element : (element as ComponentPublicInstance | null)?.$el
    if (el instanceof HTMLElement) tabEls.value[index] = el
  }

  function sync(): void {
    const list = listEl.value
    const tab = tabEls.value[valueIndex.value]
    scrollable.value = !!list && list.scrollWidth > list.clientWidth
    if (!list || !tab || valueIndex.value < 0) {
      visible.value = false
      return
    }
    const scale = layoutScale(list)
    width.value = tab.getBoundingClientRect().width / scale
    offset.value =
      (tab.getBoundingClientRect().left - list.getBoundingClientRect().left) / scale +
      list.scrollLeft
    visible.value = true
  }

  function reveal(tab: HTMLElement | undefined = tabEls.value[selected.value]): void {
    if (listEl.value && tab) revealTab(listEl.value, tab)
  }

  function onFocus(index: number): void {
    const tab = tabEls.value[index]
    if (tab?.matches(':focus-visible')) reveal(tab)
  }

  function observe(): void {
    if (typeof ResizeObserver === 'undefined') return
    observer?.disconnect()
    observer = new ResizeObserver(sync)
    if (listEl.value) observer.observe(listEl.value)
    for (const element of tabEls.value) if (element) observer.observe(element)
  }

  const schedule = () =>
    void nextTick(() => {
      sync()
      observe()
      reveal()
    })

  function select(event: Event, value: string | undefined, focus: boolean): void {
    if (!value) return
    if (value !== props.value) emit('select', event, value)
    if (focus) tabEls.value[props.tabs.findIndex((tab) => tab.value === value)]?.focus()
  }

  function onKeydown(event: KeyboardEvent, value: string): void {
    const confirm = event.key === 'Enter' || event.key === ' '
    const target = confirm
      ? value
      : tabTarget(logicalArrowKey(event.key, dir.value), props.tabs, valueIndex.value)
    if (target === null) return
    event.preventDefault()
    select(event, target, !confirm)
  }

  onMounted(() => {
    schedule()
    observe()
  })
  watch(
    () => props.tabs,
    (tabs) => {
      tabEls.value = tabEls.value.slice(0, tabs.length)
      schedule()
    }
  )
  watch(() => props.value, schedule)
  watch(scrollable, () => reveal(), { flush: 'post' })
  onBeforeUnmount(() => {
    observer?.disconnect()
    observer = null
  })

  const TAB_CLASS =
    'relative z-2 inline-flex h-(--height-control-md) shrink-0 items-center justify-center rounded-(--shape-control) px-(--spacing-sm) text-label-sm text-(--text-muted) ' +
    'transition-colors duration-fast-02 ' +
    'ease-productive-entrance hover:text-(--text-default) focus-ring-offset ' +
    'data-[state=active]:text-(--text-default) ' +
    'motion-reduce:transition-none'

  const LIST_CLASS =
    'relative -mx-(--spacing-2xs) flex min-w-0 flex-1 items-center gap-(--spacing-2xs) self-stretch px-(--spacing-2xs) ' +
    'data-[scrollable]:overflow-x-auto data-[scrollable]:overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'

  const INDICATOR_CLASS =
    'pointer-events-none absolute top-1/2 z-1 h-(--height-control-md) -translate-y-1/2 rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface) shadow-(--shadow-sm) ' +
    'transition-transform duration-moderate-02 ease-productive-entrance motion-reduce:transition-none'
</script>

<template>
  <div
    v-bind="$attrs"
    class="relative flex h-(--height-bar-sm) shrink-0 items-center gap-(--spacing-2xs) border-b border-(--border-default) bg-(--bg-canvas) px-(--spacing-2xs)"
    :data-testid="`${testId}__header`"
  >
    <div
      ref="listEl"
      role="tablist"
      :class="LIST_CLASS"
      :data-scrollable="scrollable || null"
      :data-testid="`${testId}__tabs`"
    >
      <span
        v-show="visible"
        :class="INDICATOR_CLASS"
        :style="{ left: '0', width: `${width}px`, transform: `translate3d(${offset}px, 0, 0)` }"
        :data-testid="`${testId}__indicator`"
        aria-hidden="true"
      />
      <button
        v-for="(tab, index) in tabs"
        :key="tab.value"
        :ref="(element) => setTabEl(element, index)"
        type="button"
        role="tab"
        :id="`${idPrefix}-${index}`"
        :class="TAB_CLASS"
        :aria-selected="index === selected"
        :aria-controls="index === selected ? panelId : undefined"
        :tabindex="index === selected ? 0 : -1"
        :data-testid="`${testId}__tab`"
        :data-state="index === selected ? 'active' : 'inactive'"
        @click="(event: MouseEvent) => select(event, tab.value, false)"
        @keydown="onKeydown($event, tab.value)"
        @focus="onFocus(index)"
      >
        <span
          v-if="$slots['tab-icon'] || fileIconOf(tab)"
          class="me-(--spacing-xs) flex size-3.5 shrink-0 items-center justify-center"
          aria-hidden="true"
        >
          <slot
            name="tab-icon"
            :tab="tab"
          >
            <i :class="fileIconOf(tab)" />
          </slot>
        </span>
        {{ tab.label }}
        <span
          aria-hidden="true"
          data-slot="touch-target"
          class="absolute hidden origin-top inset-x-[calc((1_-_var(--console-mockup-shell-scale,1))*50%)] inset-y-[min(0rem,calc(50%-22px))] pointer-coarse:block"
        />
      </button>
    </div>
    <slot name="actions" />
  </div>
</template>
