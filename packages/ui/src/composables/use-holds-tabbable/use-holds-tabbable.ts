import { useMutationObserver } from '@vueuse/core'
import { type MaybeRefOrGetter, onMounted, type Ref, ref, toValue, watch } from 'vue'

import { tabbableIn } from '../../utils/tabbable'

const OBSERVED_ATTRIBUTES = ['disabled', 'tabindex', 'hidden', 'inert', 'href']

/**
 * Whether an element holds a tabbable descendant, kept current as its content changes. A region
 * that is its own tab stop only so the keyboard can reach it (a tab panel, a scroll viewport) drops
 * that stop while something inside can take focus. False on the server and until mounted.
 */
export function useHoldsTabbable(
  element: MaybeRefOrGetter<globalThis.HTMLElement | null | undefined>,
  active: MaybeRefOrGetter<boolean> = true
): Readonly<Ref<boolean>> {
  const holds = ref(false)

  const measure = () => {
    const el = toValue(element)
    holds.value = Boolean(el && toValue(active) && tabbableIn(el).length > 0)
  }

  useMutationObserver(() => (toValue(active) ? toValue(element) : null), measure, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: OBSERVED_ATTRIBUTES
  })
  onMounted(measure)
  watch(() => [toValue(element), toValue(active)], measure, { flush: 'post' })

  return holds
}
