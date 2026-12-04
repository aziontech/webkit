import { useMutationObserver, useResizeObserver } from '@vueuse/core'
import { type MaybeRefOrGetter, onMounted, type Ref, ref, toValue, watch } from 'vue'

const TABBABLE_SELECTOR =
  'a[href], area[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), ' +
  'select:not([disabled]), textarea:not([disabled]), iframe, summary, ' +
  '[tabindex]:not([tabindex^="-"]), [contenteditable]:not([contenteditable="false"])'

const OBSERVED_ATTRIBUTES = [
  'disabled',
  'tabindex',
  'hidden',
  'inert',
  'href',
  'contenteditable',
  'open',
  'style',
  'class'
]

/** Inside a closed `<details>`, only its own `<summary>` is reachable. */
const inClosedDetails = (el: globalThis.Element) => {
  const details = el.parentElement?.closest('details:not([open])')
  return Boolean(details) && !(el.localName === 'summary' && el.parentElement === details)
}

const reachable = (el: globalThis.Element) =>
  !el.closest('[hidden], [inert], fieldset[disabled]') &&
  !el.getAttribute('tabindex')?.trim().startsWith('-') &&
  !inClosedDetails(el)

/** Rendered, by the browser's own check where it has one (`display`, `content-visibility`, `visibility`). */
const rendered = (el: globalThis.Element) =>
  typeof el.checkVisibility !== 'function' || el.checkVisibility({ visibilityProperty: true })

/**
 * Whether `root` holds a control that `Tab` reaches. The attribute pass (`visible: false`) reads no
 * layout or style, for the first answer during hydration; `visible: true` also drops a control CSS
 * hides (`v-show`, a responsive `hidden` class, `visibility: hidden`).
 */
export function holdsTabbable(root: globalThis.Element, { visible = false } = {}): boolean {
  return Array.from(root.querySelectorAll(TABBABLE_SELECTOR)).some(
    (el) => reachable(el) && (!visible || rendered(el))
  )
}

/**
 * Whether an element holds a tabbable descendant, kept current as its content changes. A region
 * that is its own tab stop only so the keyboard can reach it (a tab panel, a scroll viewport) drops
 * that stop while something inside can take focus. The first answer, at mount, reads attributes
 * only, so it costs nothing during hydration; from the first resize tick on, and on every change
 * to the content, it also checks that the control is rendered. False on the server and until
 * mounted.
 */
export function useHoldsTabbable(
  element: MaybeRefOrGetter<globalThis.HTMLElement | null | undefined>,
  active: MaybeRefOrGetter<boolean> = true
): Readonly<Ref<boolean>> {
  const holds = ref(false)

  const measure = (visible = true) => {
    const el = toValue(element)
    holds.value = Boolean(el && toValue(active) && holdsTabbable(el, { visible }))
  }

  const target = () => (toValue(active) ? toValue(element) : null)
  useMutationObserver(target, () => measure(), {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: OBSERVED_ATTRIBUTES
  })
  useResizeObserver(target, () => measure())
  onMounted(() => measure(false))
  watch(
    () => [toValue(element), toValue(active)],
    () => measure(),
    { flush: 'post' }
  )

  return holds
}
