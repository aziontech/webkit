import { useMutationObserver } from '@vueuse/core'
import { type MaybeRefOrGetter, onMounted, type Ref, ref, toValue, watch } from 'vue'

const TABBABLE_SELECTOR =
  'a[href], area[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), ' +
  'select:not([disabled]), textarea:not([disabled]), iframe, summary, ' +
  '[tabindex]:not([tabindex^="-"]), [contenteditable]:not([contenteditable="false"])'

const OBSERVED_ATTRIBUTES = ['disabled', 'tabindex', 'hidden', 'inert', 'href', 'contenteditable']

/** Whether `root` holds a control that `Tab` reaches, read from attributes only (no layout). */
export function holdsTabbable(root: globalThis.Element): boolean {
  return Array.from(root.querySelectorAll(TABBABLE_SELECTOR)).some(
    (el) => !el.closest('[hidden], [inert], fieldset[disabled]')
  )
}

/**
 * Whether an element holds a tabbable descendant, kept current as its content changes. A region
 * that is its own tab stop only so the keyboard can reach it (a tab panel, a scroll viewport) drops
 * that stop while something inside can take focus. It reads attributes, never layout, so it costs
 * nothing during hydration. False on the server and until mounted.
 */
export function useHoldsTabbable(
  element: MaybeRefOrGetter<globalThis.HTMLElement | null | undefined>,
  active: MaybeRefOrGetter<boolean> = true
): Readonly<Ref<boolean>> {
  const holds = ref(false)

  const measure = () => {
    const el = toValue(element)
    holds.value = Boolean(el && toValue(active) && holdsTabbable(el))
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
