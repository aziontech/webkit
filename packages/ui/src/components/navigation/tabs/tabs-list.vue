<script setup lang="ts">
  import {
    computed,
    inject,
    nextTick,
    onBeforeUnmount,
    onMounted,
    ref,
    useAttrs,
    watch,
    watchEffect
  } from 'vue'

  import { useDirection } from '../../../composables/use-direction'
  import { useMediaQuery } from '../../../composables/use-media-query'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { cn } from '../../../utils/cn'
  import { inlineScrollOf } from '../../../utils/inline-scroll'
  import IconButton from '../../action/icon-button/icon-button.vue'
  import { type TabsContext, TabsInjectionKey, type TabsValue } from './injection-key'

  defineOptions({
    name: 'TabsList',
    inheritAttrs: false
  })

  /** Where the tabs sit in the row. */
  export type TabsListAlign = 'start' | 'center'

  export interface TabsListProps {
    /** Where the tabs sit in the row: `center` for a page whose content below is centred. */
    align?: TabsListAlign
  }

  withDefaults(defineProps<TabsListProps>(), {
    align: 'start'
  })

  defineSlots<{ default(): unknown }>()

  const attrs = useAttrs()
  const passthroughAttrs = computed(() => {
    const rest = { ...attrs }
    delete rest.class
    delete rest['data-testid']
    return rest
  })
  const context = inject(TabsInjectionKey) as TabsContext | null

  if (!context) {
    throw new Error('Tabs.List must be used within Tabs.')
  }

  const { t } = useTranslate({ tabs: en.tabs })
  const dir = useDirection()
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

  const listEl = ref<HTMLElement | null>(null)
  const indicatorEl = ref<HTMLElement | null>(null)
  const indicatorVisible = ref(false)
  const indicatorWidth = ref(0)
  const indicatorHeight = ref(0)
  const indicatorOffsetX = ref(0)
  const indicatorOffsetY = ref(0)
  const canScrollStart = ref(false)
  const canScrollEnd = ref(false)

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'tabs-list')

  const indicatorTarget = computed<TabsValue | null>(() => context.value.value)

  const indicatorTransformStyle = computed(() => ({
    left: '0',
    width: `${indicatorWidth.value}px`,
    height: `${indicatorHeight.value}px`,
    transform: `translate3d(${indicatorOffsetX.value}px, ${indicatorOffsetY.value}px, 0)`
  }))

  watchEffect(() => {
    if (indicatorEl.value) Object.assign(indicatorEl.value.style, indicatorTransformStyle.value)
  })

  const updateScrollAffordance = () => {
    const el = listEl.value
    if (!el) return
    const { start, end } = inlineScrollOf(el)
    canScrollStart.value = start > 1
    canScrollEnd.value = end > 1
  }

  const EDGE_WIDTH = 56

  const scrollPage = (direction: 1 | -1) => {
    const el = listEl.value
    if (!el) return
    const inlineSign = dir.value === 'rtl' ? -1 : 1
    const page = Math.max(el.clientWidth / 2, el.clientWidth - 2 * EDGE_WIDTH)
    el.scrollBy({
      left: direction * inlineSign * page,
      behavior: reducedMotion.value ? 'auto' : 'smooth'
    })
  }

  let resizeObserver: ResizeObserver | null = null

  const LIST_CLASS =
    'relative flex w-full shrink-0 items-end gap-(--spacing-xs) overflow-x-auto bg-transparent [scrollbar-width:none] [&::-webkit-scrollbar]:hidden data-[align=center]:justify-center-safe ' +
    'data-fade-start:overscroll-x-none data-fade-end:overscroll-x-none'

  const FADE_CLASS =
    'w-full min-w-0 [--tabs-list-edge-end:0%] [--tabs-list-edge-start:0%] data-fade-end:[--tabs-list-edge-end:var(--size-7)] data-fade-start:[--tabs-list-edge-start:var(--size-7)] ' +
    '[--tabs-list-edge-angle:90deg] rtl:[--tabs-list-edge-angle:270deg] ' +
    'mask-[linear-gradient(var(--tabs-list-edge-angle),transparent_var(--tabs-list-edge-start),black_calc(var(--tabs-list-edge-start)*2),black_calc(100%-var(--tabs-list-edge-end)*2),transparent_calc(100%-var(--tabs-list-edge-end)))]'

  const scheduleIndicatorSync = () => {
    nextTick(() => {
      observeSizes()
      syncIndicator()
      updateScrollAffordance()
    })
  }

  const syncIndicator = () => {
    const list = listEl.value
    const targetValue = indicatorTarget.value

    if (!list || targetValue === null) {
      indicatorVisible.value = false
      return
    }

    const tab = context.tabs.value.find((entry) => entry.value === targetValue)
    const tabEl = tab?.el.value

    if (!tabEl || tab?.disabled) {
      indicatorVisible.value = false
      return
    }

    const listRect = list.getBoundingClientRect()
    const tabRect = tabEl.getBoundingClientRect()
    const layoutWidth = Number.parseFloat(getComputedStyle(list).width)
    const scale = layoutWidth > 0 && listRect.width > 0 ? listRect.width / layoutWidth : 1

    indicatorWidth.value = tabRect.width / scale
    indicatorHeight.value = tabRect.height / scale
    indicatorOffsetX.value =
      (tabRect.left - listRect.left) / scale - list.clientLeft + list.scrollLeft
    indicatorOffsetY.value = (tabRect.top - listRect.top) / scale - list.clientTop + list.scrollTop
    indicatorVisible.value = true
  }

  const revealTab = (tabEl: HTMLElement | null | undefined) => {
    const list = listEl.value
    if (!list || !tabEl || list.scrollWidth <= list.clientWidth) return
    const listRect = list.getBoundingClientRect()
    const tabRect = tabEl.getBoundingClientRect()
    const edge = Math.min(EDGE_WIDTH, Math.max(0, (listRect.width - tabRect.width) / 2))
    if (tabRect.left < listRect.left + edge) {
      list.scrollLeft -= listRect.left + edge - tabRect.left
    } else if (tabRect.right > listRect.right - edge) {
      list.scrollLeft += tabRect.right - (listRect.right - edge)
    }
  }

  const settleReveal = async (resolveTab: () => HTMLElement | null | undefined) => {
    await nextTick()
    revealTab(resolveTab())
    updateScrollAffordance()
    syncIndicator()
  }

  const activeTabEl = () =>
    context.tabs.value.find((entry) => entry.value === indicatorTarget.value)?.el.value

  const onFocusin = (event: globalThis.FocusEvent) => {
    const tabEl = context.tabs.value.find((entry) => entry.el.value === event.target)?.el.value
    if (!tabEl?.matches(':focus-visible')) return
    void settleReveal(() => tabEl)
  }

  const scheduleReveal = () => {
    void settleReveal(activeTabEl)
  }

  const observeSizes = () => {
    if (!resizeObserver || !listEl.value) return
    resizeObserver.disconnect()
    resizeObserver.observe(listEl.value)
    for (const tab of context.tabs.value) {
      if (tab.el.value) resizeObserver.observe(tab.el.value)
    }
  }

  onMounted(() => {
    scheduleIndicatorSync()
    scheduleReveal()
    listEl.value?.addEventListener('scroll', updateScrollAffordance, { passive: true })

    if (typeof ResizeObserver !== 'undefined' && listEl.value) {
      resizeObserver = new ResizeObserver(() => {
        syncIndicator()
        updateScrollAffordance()
      })
      observeSizes()
    }
  })

  onBeforeUnmount(() => {
    listEl.value?.removeEventListener('scroll', updateScrollAffordance)
    resizeObserver?.disconnect()
    resizeObserver = null
  })

  watch(indicatorTarget, () => {
    scheduleIndicatorSync()
    scheduleReveal()
  })
  watch(dir, scheduleReveal)
  watch(() => context.tabs.value, scheduleIndicatorSync, { deep: true })

  const INDICATOR_CLASS =
    'pointer-events-none absolute top-0 z-0 rounded-(--shape-button) bg-(--secondary-mask) border-(length:--border-width-default) border-(--border-default) shadow-(--shadow-xs) ' +
    'transition-transform duration-moderate-02 ease-productive-entrance ' +
    'motion-reduce:transition-none'

  const EDGE_CLASS =
    'absolute inset-y-0 z-10 flex items-center animate-fade-in motion-reduce:animate-none'
</script>

<template>
  <div class="relative w-full min-w-0">
    <div
      :class="FADE_CLASS"
      :data-fade-start="canScrollStart || null"
      :data-fade-end="canScrollEnd || null"
    >
      <div
        v-bind="passthroughAttrs"
        ref="listEl"
        role="tablist"
        :class="cn(LIST_CLASS, attrs.class as string | undefined)"
        :data-align="align"
        :data-testid="testId"
        data-slot="tabs-list"
        :data-fade-start="canScrollStart || null"
        :data-fade-end="canScrollEnd || null"
        @keydown="context.onListKeydown"
        @focusin="onFocusin"
      >
        <span
          v-show="indicatorVisible"
          ref="indicatorEl"
          :class="INDICATOR_CLASS"
          :data-testid="`${testId}__indicator`"
          aria-hidden="true"
        />
        <slot />
      </div>
    </div>
    <div
      v-if="canScrollStart"
      key="previous"
      :class="EDGE_CLASS"
      class="start-0"
    >
      <IconButton
        icon="az az-chevron-left"
        variant="ghost"
        size="small"
        tabindex="-1"
        :aria-label="t('tabs.previous')"
        :data-testid="`${testId}__previous`"
        @mousedown.prevent
        @click="scrollPage(-1)"
      />
    </div>
    <div
      v-if="canScrollEnd"
      key="next"
      :class="EDGE_CLASS"
      class="end-0"
    >
      <IconButton
        icon="az az-chevron-right"
        variant="ghost"
        size="small"
        tabindex="-1"
        :aria-label="t('tabs.next')"
        :data-testid="`${testId}__next`"
        @mousedown.prevent
        @click="scrollPage(1)"
      />
    </div>
  </div>
</template>
