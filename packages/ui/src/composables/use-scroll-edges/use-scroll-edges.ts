import {
  type MaybeRefOrGetter,
  nextTick,
  onMounted,
  onScopeDispose,
  readonly,
  type Ref,
  ref,
  toValue
} from 'vue'

import { inlineScrollOf } from '../../utils/inline-scroll'

/** How far content runs past each inline edge of a sideways scroller. */
export interface UseScrollEdgesReturn {
  /** Hidden px past the inline start edge, at most 24; 0 when 4 or less. */
  start: Readonly<Ref<number>>
  /** End fade width: the hidden px (at most 24), or the visible slice of a column cut past half or end-aligned. */
  end: Readonly<Ref<number>>
  /** Width of the columns frozen at the inline end, which the end fade sits beside. */
  endInset: Readonly<Ref<number>>
  /** Width of the columns frozen at the inline start, which content scrolls under. */
  startInset: Readonly<Ref<number>>
  /** Measure again; bind it to the scroller's scroll event. */
  measure: () => void
}

/** Options of useScrollEdges. */
export interface UseScrollEdgesOptions {
  /** Selector of the cells that mark column boundaries, such as the column headers. */
  columns?: string
}

const FADE_MAX = 24

const hidden = (px: number): number => (px > 4 ? Math.min(FADE_MAX, Math.round(px)) : 0)

const innerEndOf = (el: HTMLElement, rtl: boolean): number => {
  const box = el.getBoundingClientRect()
  return rtl ? box.left + el.clientLeft : box.left + el.clientLeft + el.clientWidth
}

const endEdgeOf = (inner: number, cells: HTMLElement[], rtl: boolean): number => {
  const frozen = cells.filter((cell) => cell.dataset['frozen'] === 'end')
  if (frozen.length === 0) return inner
  const edges = frozen
    .map((cell) => cell.getBoundingClientRect())
    .map((r) => (rtl ? r.right : r.left))
  return rtl ? Math.max(...edges) : Math.min(...edges)
}

const cutSlice = (el: HTMLElement, cells: HTMLElement[], edge: number, rtl: boolean): number => {
  for (const cell of cells) {
    if (cell.dataset['frozen']) continue
    const r = cell.getBoundingClientRect()
    if (r.left >= edge - 0.5 || r.right <= edge + 0.5) continue
    const slice = rtl ? r.right - edge : edge - r.left
    const padding = Number.parseFloat(getComputedStyle(cell).paddingInlineEnd) || 0
    const valueCut =
      r.width - slice > padding && cell.matches('[data-align=end], :has(> [data-align=end])')
    return (valueCut || slice < r.width / 2) && slice <= el.clientWidth / 2 ? Math.round(slice) : 0
  }
  return 0
}

const columnEdges = (
  el: HTMLElement | null | undefined,
  columns: string
): { end: number; inset: number } => {
  const fade = el ? hidden(inlineScrollOf(el).end) : 0
  const cells = el && fade > 0 ? Array.from(el.querySelectorAll<HTMLElement>(columns)) : []
  if (!el || cells.length === 0) return { end: fade, inset: 0 }
  const rtl = getComputedStyle(el).direction === 'rtl'
  const inner = innerEndOf(el, rtl)
  const edge = endEdgeOf(inner, cells, rtl)
  return {
    end: Math.max(fade, cutSlice(el, cells, edge, rtl)),
    inset: Math.max(0, Math.round(Math.abs(inner - edge)))
  }
}

const frozenStartReach = (el: HTMLElement, columns: string): number => {
  const box = el.getBoundingClientRect()
  const rtl = getComputedStyle(el).direction === 'rtl'
  let reach = 0
  for (const cell of el.querySelectorAll(`${columns}[data-frozen=start]`)) {
    const r = cell.getBoundingClientRect()
    reach = Math.max(reach, rtl ? box.right - r.left : r.right - box.left)
  }
  return Math.round(reach)
}

const revealFocus = (event: FocusEvent): void => {
  const target = event.target
  if (!(target instanceof HTMLElement) || target === event.currentTarget) return
  if (!target.matches(':focus-visible') || target.closest('[data-frozen]')) return
  target.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}

const watchColumnFocus = (): { on: (el: HTMLElement) => void; off: () => void } => {
  let listened: HTMLElement | null = null
  return {
    on: (el) => {
      listened = el
      el.addEventListener('focusin', revealFocus)
    },
    off: () => {
      listened?.removeEventListener('focusin', revealFocus)
      listened = null
    }
  }
}

export function useScrollEdges(
  scroller: MaybeRefOrGetter<HTMLElement | null | undefined>,
  options: UseScrollEdgesOptions = {}
): UseScrollEdgesReturn {
  const start = ref<number>(0)
  const end = ref<number>(0)
  const endInset = ref<number>(0)
  const startInset = ref<number>(0)
  let observer: ResizeObserver | null = null
  let frame = 0
  const columnFocus = watchColumnFocus()

  const measureColumns = (): void => {
    frame = 0
    const edges = columnEdges(toValue(scroller), options.columns ?? '')
    end.value = edges.end
    endInset.value = edges.inset
  }

  const measureAll = (): void => {
    measure()
    const el = toValue(scroller)
    startInset.value = el && options.columns ? frozenStartReach(el, options.columns) : 0
  }

  const measure = (): void => {
    const el = toValue(scroller)
    if (!el) return
    const scroll = inlineScrollOf(el)
    start.value = hidden(scroll.start)
    const fade = hidden(scroll.end)
    if (!options.columns || fade === 0) {
      end.value = fade
      endInset.value = 0
      return
    }
    if (end.value === 0) end.value = fade
    if (!frame) frame = requestAnimationFrame(measureColumns)
  }

  const measureFirst = (): void => {
    frame = 0
    measureAll()
    if (!frame) return
    cancelAnimationFrame(frame)
    measureColumns()
  }

  onMounted(() => {
    void nextTick(() => {
      const el = toValue(scroller)
      if (el && options.columns) columnFocus.on(el)
      frame = requestAnimationFrame(measureFirst)
      if (!el || typeof ResizeObserver === 'undefined') return
      observer = new ResizeObserver(measureAll)
      observer.observe(el)
      if (el.firstElementChild) observer.observe(el.firstElementChild)
    })
  })
  onScopeDispose(() => {
    observer?.disconnect()
    columnFocus.off()
    if (frame) cancelAnimationFrame(frame)
  })

  return {
    start: readonly(start),
    end: readonly(end),
    endInset: readonly(endInset),
    startInset: readonly(startInset),
    measure
  }
}
