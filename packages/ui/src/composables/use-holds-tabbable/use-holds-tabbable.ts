import {
  type MaybeRefOrGetter,
  onMounted,
  onScopeDispose,
  readonly,
  type Ref,
  ref,
  toValue,
  watch
} from 'vue'

/** Whether the element holds a control that `Tab` reaches; false on the server and until mounted. */
export type UseHoldsTabbableReturn = Readonly<Ref<boolean>>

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

const inClosedDetails = (el: globalThis.Element) => {
  const details = el.parentElement?.closest('details:not([open])')
  return Boolean(details) && !(el.localName === 'summary' && el.parentElement === details)
}

const reachable = (el: globalThis.Element) =>
  !el.closest('[hidden], [inert], fieldset[disabled]') &&
  !el.getAttribute('tabindex')?.trim().startsWith('-') &&
  !inClosedDetails(el)

const rendered = (el: globalThis.Element) =>
  typeof el.checkVisibility !== 'function' || el.checkVisibility({ visibilityProperty: true })

export function holdsTabbable(root: globalThis.Element, { visible = false } = {}): boolean {
  return Array.from(root.querySelectorAll(TABBABLE_SELECTOR)).some(
    (el) => reachable(el) && (!visible || rendered(el))
  )
}

function observeTarget(target: () => globalThis.Element | null | undefined, measure: () => void) {
  let mutations: globalThis.MutationObserver | undefined
  let sizes: globalThis.ResizeObserver | undefined
  let frame = 0
  let start = 0
  const schedule = () => {
    if (frame) return
    frame = globalThis.requestAnimationFrame(() => {
      frame = 0
      measure()
    })
  }
  const stop = () => {
    globalThis.cancelAnimationFrame?.(frame)
    globalThis.cancelAnimationFrame?.(start)
    frame = start = 0
    mutations?.disconnect()
    sizes?.disconnect()
    mutations = sizes = undefined
  }
  watch(
    target,
    (el) => {
      stop()
      if (!el || typeof window === 'undefined') return
      if ('MutationObserver' in window) {
        mutations = new MutationObserver(schedule)
        mutations.observe(el, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: OBSERVED_ATTRIBUTES
        })
      }
      if ('ResizeObserver' in window) {
        sizes = new ResizeObserver(measure)
        start = globalThis.requestAnimationFrame(() => sizes?.observe(el))
      } else measure()
    },
    { immediate: true, flush: 'post' }
  )
  onScopeDispose(stop)
}

export function useHoldsTabbable(
  element: MaybeRefOrGetter<globalThis.HTMLElement | null | undefined>,
  active: MaybeRefOrGetter<boolean> = true
): UseHoldsTabbableReturn {
  const holds = ref(false)

  const measure = (visible = true) => {
    const el = toValue(element)
    holds.value = Boolean(el && toValue(active) && holdsTabbable(el, { visible }))
  }

  const target = () => (toValue(active) ? toValue(element) : null)
  observeTarget(target, () => measure())
  onMounted(() => measure(false))
  watch(target, (el) => {
    if (!el) holds.value = false
  })

  return readonly(holds)
}
