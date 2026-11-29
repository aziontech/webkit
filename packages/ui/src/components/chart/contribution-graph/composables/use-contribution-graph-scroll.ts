import { type MaybeRefOrGetter, nextTick, readonly, type Ref, ref, toValue, watch } from 'vue'

/** What useContributionGraphScroll returns. */
export interface UseContributionGraphScrollReturn {
  /** The scroller element, bound with ref. */
  scrollEl: Ref<HTMLDivElement | null>
  /** True while earlier weeks are scrolled out past the inline start edge. */
  overflowStart: Readonly<Ref<boolean>>
  /** Measure the start edge again; bind it to the scroll event. */
  measure: () => void
}

export function useContributionGraphScroll(
  sources: MaybeRefOrGetter<unknown>[],
  rtl: MaybeRefOrGetter<boolean>
): UseContributionGraphScrollReturn {
  const scrollEl = ref<HTMLDivElement | null>(null)
  const overflowStart = ref<boolean>(false)

  const measure = (): void => {
    const el = scrollEl.value
    overflowStart.value = el ? Math.abs(el.scrollLeft) > 4 : false
  }

  watch(
    [scrollEl, ...sources.map((source) => () => toValue(source))],
    async () => {
      await nextTick()
      const el = scrollEl.value
      if (!el) return
      el.scrollLeft = toValue(rtl) ? -el.scrollWidth : el.scrollWidth
      measure()
    },
    { immediate: true }
  )

  return { scrollEl, overflowStart: readonly(overflowStart), measure }
}
