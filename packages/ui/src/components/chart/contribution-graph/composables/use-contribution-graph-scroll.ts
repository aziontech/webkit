import { type MaybeRefOrGetter, nextTick, readonly, type Ref, ref, toValue, watch } from 'vue'

import { inlineScrollOf } from '../../../../utils/inline-scroll'

/** What useContributionGraphScroll returns. */
export interface UseContributionGraphScrollReturn {
  /** True while earlier weeks are scrolled out past the inline start edge. */
  overflowStart: Readonly<Ref<boolean>>
  /** Measure the start edge again; bind it to the scroll event. */
  measure: () => void
}

export function useContributionGraphScroll(
  scrollEl: Ref<HTMLDivElement | null>,
  period: MaybeRefOrGetter<string>,
  rtl: MaybeRefOrGetter<boolean>
): UseContributionGraphScrollReturn {
  const overflowStart = ref<boolean>(false)

  const measure = (): void => {
    const el = scrollEl.value
    overflowStart.value = el ? inlineScrollOf(el).start > 4 : false
  }

  watch(
    [scrollEl, () => toValue(period)],
    async () => {
      await nextTick()
      const el = scrollEl.value
      if (!el) return
      el.scrollLeft = toValue(rtl) ? -el.scrollWidth : el.scrollWidth
      measure()
    },
    { immediate: true }
  )

  return { overflowStart: readonly(overflowStart), measure }
}
