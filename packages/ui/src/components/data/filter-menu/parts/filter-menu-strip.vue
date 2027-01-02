<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

  import { logicalArrowKey, useDirection } from '../../../../composables/use-direction'
  import { useElementListener } from '../../../../composables/use-element-listener'
  import { useMediaQuery } from '../../../../composables/use-media-query'
  import { useScrollEdges } from '../../../../composables/use-scroll-edges'
  import IconButton from '../../../action/icon-button/icon-button.vue'

  defineOptions({ name: 'FilterMenuStrip' })

  interface Props {
    /** Accessible name of the arrow back to the first filters. */
    previousLabel: string
    /** Accessible name of the arrow on to the last filters. */
    nextLabel: string
    /** Test id of the owner; each part appends its own name. */
    testId: string
    /** No chip can take focus, so the strip itself is the tab stop while part of it is hidden. */
    disabled?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { disabled: false })

  defineSlots<{
    /** One element that holds the chips in a row. */
    default(): unknown
  }>()

  const CHIP = '[data-slot=chip]'

  const scrollerEl = ref<HTMLElement | null>(null)
  const dir = useDirection(scrollerEl)
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const { start, end, measure } = useScrollEdges(scrollerEl)
  const overflowStart = computed<boolean>(() => start.value > 0)
  const overflowEnd = computed<boolean>(() => end.value > 0)
  const behavior = computed<'smooth' | 'instant'>(() =>
    reducedMotion.value ? 'instant' : 'smooth'
  )

  const chipsIn = (): Element[] => Array.from(scrollerEl.value?.querySelectorAll(CHIP) ?? [])

  const reveal = (target: Element, how: 'smooth' | 'instant'): void =>
    (target.closest(CHIP) ?? target).scrollIntoView({
      block: 'nearest',
      inline: 'nearest',
      behavior: how
    })

  const onFocusin = (event: FocusEvent): void => {
    const target = event.target
    if (!(target instanceof HTMLElement) || target === scrollerEl.value) return
    if (target.matches(':focus-visible')) reveal(target, 'instant')
  }

  const targetOf = (key: string, from: number, count: number): number => {
    if (key === 'Home') return 0
    if (key === 'End') return count - 1
    if (key === 'ArrowRight') return Math.min(count - 1, from + 1)
    return key === 'ArrowLeft' ? Math.max(0, from - 1) : from
  }

  const onKeydown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
    const stops = Array.from(
      scrollerEl.value?.querySelectorAll<HTMLElement>(`${CHIP} button:enabled`) ?? []
    )
    const from = stops.findIndex((stop) => stop === event.target)
    if (from < 0) return
    const to = targetOf(logicalArrowKey(event.key, dir.value), from, stops.length)
    if (to === from) return
    event.preventDefault()
    stops[to]?.focus()
  }

  useElementListener(scrollerEl, 'focusin', onFocusin)
  useElementListener(scrollerEl, 'keydown', onKeydown)

  const page = (direction: 1 | -1): void => {
    const el = scrollerEl.value
    if (!el) return
    const sign = dir.value === 'rtl' ? -direction : direction
    el.scrollBy({ left: sign * el.clientWidth * 0.75, behavior: behavior.value })
  }

  let count = 0
  let additions: MutationObserver | null = null

  const revealAdded = (records: MutationRecord[]): void => {
    const chips = chipsIn()
    const grew = chips.length > count
    count = chips.length
    measure()
    if (!grew) return
    const added = records.flatMap((record) => Array.from(record.addedNodes))
    const chip = chips.filter((entry) => added.some((node) => node.contains(entry))).at(-1)
    if (chip) reveal(chip, behavior.value)
  }

  onMounted(() => {
    count = chipsIn().length
    if (!scrollerEl.value) return
    additions = new MutationObserver(revealAdded)
    additions.observe(scrollerEl.value, { childList: true, subtree: true })
  })
  onBeforeUnmount(() => additions?.disconnect())

  const FADE_CLASS =
    '-my-(--spacing-2xs) -ms-(--spacing-2xs) pointer-coarse:my-0 ' +
    '[--filter-menu-strip-hide-start:0%] [--filter-menu-strip-show-start:0%] [--filter-menu-strip-hide-end:0%] [--filter-menu-strip-show-end:0%] ' +
    'data-[overflow-start]:[--filter-menu-strip-hide-start:var(--size-7)] data-[overflow-start]:[--filter-menu-strip-show-start:var(--size-14)] ' +
    'data-[overflow-end]:[--filter-menu-strip-hide-end:var(--size-7)] data-[overflow-end]:[--filter-menu-strip-show-end:var(--size-14)] ' +
    'pointer-coarse:data-[overflow-start]:[--filter-menu-strip-hide-start:var(--spacing-2xs)] pointer-coarse:data-[overflow-start]:[--filter-menu-strip-show-start:var(--spacing-xl)] ' +
    'pointer-coarse:data-[overflow-end]:[--filter-menu-strip-hide-end:0%] pointer-coarse:data-[overflow-end]:[--filter-menu-strip-show-end:var(--spacing-xl)] ' +
    '[--filter-menu-strip-angle:90deg] rtl:[--filter-menu-strip-angle:270deg] ' +
    'mask-[linear-gradient(var(--filter-menu-strip-angle),transparent_var(--filter-menu-strip-hide-start),black_var(--filter-menu-strip-show-start),black_calc(100%-var(--filter-menu-strip-show-end)),transparent_calc(100%-var(--filter-menu-strip-hide-end)))]'

  const SCROLLER_CLASS =
    'flex items-center overflow-x-auto overflow-y-hidden p-(--spacing-2xs) pointer-coarse:py-0 pointer-coarse:pe-(--spacing-sm) ' +
    '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden scroll-px-(--size-14) pointer-coarse:scroll-px-(--spacing-xl) ' +
    'data-[overflow]:overscroll-x-none focus-ring-inset'

  const EDGE_CLASS =
    'absolute inset-y-0 z-10 flex items-center animate-fade-in motion-reduce:animate-none pointer-coarse:hidden'
</script>

<template>
  <div
    :data-testid="`${props.testId}__strip`"
    class="relative min-w-0 max-w-full"
  >
    <div
      :class="FADE_CLASS"
      :data-overflow-start="overflowStart || null"
      :data-overflow-end="overflowEnd || null"
    >
      <div
        ref="scrollerEl"
        :tabindex="disabled && (overflowStart || overflowEnd) ? 0 : undefined"
        :data-overflow="overflowStart || overflowEnd || null"
        :data-testid="`${props.testId}__scroller`"
        :class="SCROLLER_CLASS"
        @scroll.passive="measure"
      >
        <slot />
      </div>
    </div>
    <div
      v-if="overflowStart"
      key="previous"
      :class="EDGE_CLASS"
      class="start-0"
    >
      <IconButton
        icon="az az-chevron-left"
        variant="ghost"
        size="small"
        tabindex="-1"
        :aria-label="previousLabel"
        :data-testid="`${props.testId}__previous`"
        @mousedown.prevent
        @click="page(-1)"
      />
    </div>
    <div
      v-if="overflowEnd"
      key="next"
      :class="EDGE_CLASS"
      class="end-0"
    >
      <IconButton
        icon="az az-chevron-right"
        variant="ghost"
        size="small"
        tabindex="-1"
        :aria-label="nextLabel"
        :data-testid="`${props.testId}__next`"
        @mousedown.prevent
        @click="page(1)"
      />
    </div>
  </div>
</template>
