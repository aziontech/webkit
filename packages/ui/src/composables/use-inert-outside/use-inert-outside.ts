import { getCurrentScope, type MaybeRefOrGetter, onScopeDispose, toValue, watch } from 'vue'

/** Body children a modal never makes inert: live regions and the toast regions must keep talking. */
const EXEMPT_SELECTOR = '[aria-live], [data-toast-region], script, style, link, template'

/** How many open modals hold each element inert; the attribute goes when the last one lets go. */
const holds = new Map<globalThis.HTMLElement, number>()

function hold(el: globalThis.HTMLElement): boolean {
  const count = holds.get(el)
  if (count === undefined) {
    if (el.hasAttribute('inert')) return false
    el.setAttribute('inert', '')
    holds.set(el, 1)
  } else {
    holds.set(el, count + 1)
  }
  return true
}

function release(el: globalThis.HTMLElement): void {
  const count = holds.get(el)
  if (count === undefined) return
  if (count > 1) {
    holds.set(el, count - 1)
    return
  }
  holds.delete(el)
  el.removeAttribute('inert')
}

const bodyChildren = (): globalThis.HTMLElement[] =>
  typeof document === 'undefined'
    ? []
    : Array.from(document.body.children).filter(
        (el): el is globalThis.HTMLElement => el instanceof globalThis.HTMLElement
      )

/**
 * Makes the page behind a modal `inert` while `active` is true, so neither the pointer, `Tab` nor
 * a screen reader's browse mode reaches it (`aria-modal` alone is not honoured everywhere).
 *
 * Only the children of `body` that were there when the modal opened are made inert: the modal's
 * own portal, and anything teleported from inside it or later (a select list, a popover, a nested
 * dialog), stays live. Live regions and toast regions are left alone. Nested modals share the
 * elements they hold, so closing the inner one leaves the outer page inert.
 */
export function useInertOutside(
  element: MaybeRefOrGetter<globalThis.HTMLElement | null | undefined>,
  active: MaybeRefOrGetter<boolean>
): void {
  let before: globalThis.HTMLElement[] = []
  let held: globalThis.HTMLElement[] = []

  const releaseAll = () => {
    held.forEach(release)
    held = []
  }

  watch(
    () => toValue(active),
    (on) => {
      if (on) before = bodyChildren()
      else releaseAll()
    },
    { immediate: true, flush: 'sync' }
  )

  watch(
    () => [toValue(active), toValue(element)] as const,
    ([on, el]) => {
      if (!on || !el || held.length > 0) return
      held = before.filter(
        (child) =>
          child.isConnected && !child.contains(el) && !child.matches(EXEMPT_SELECTOR) && hold(child)
      )
    },
    { immediate: true, flush: 'post' }
  )

  if (getCurrentScope()) onScopeDispose(releaseAll)
}
