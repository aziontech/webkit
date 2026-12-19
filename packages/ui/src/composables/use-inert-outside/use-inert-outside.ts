import { getCurrentScope, type MaybeRefOrGetter, onScopeDispose, toValue, watch } from 'vue'

const EXEMPT_SELECTOR = '[aria-live], [data-toast-region], script, style, link, template'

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

export function useInertOutside(
  element: MaybeRefOrGetter<globalThis.HTMLElement | null | undefined>,
  active: MaybeRefOrGetter<boolean>
): void {
  let before: globalThis.HTMLElement[] = []
  let held: globalThis.HTMLElement[] = []
  let frame = 0

  const releaseAll = () => {
    if (frame) cancelAnimationFrame(frame)
    frame = 0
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
      if (!on || !el || held.length > 0 || frame) return
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          frame = 0
          held = before.filter(
            (child) =>
              child.isConnected &&
              !child.contains(el) &&
              !child.matches(EXEMPT_SELECTOR) &&
              hold(child)
          )
        })
      })
    },
    { immediate: true, flush: 'post' }
  )

  if (getCurrentScope()) onScopeDispose(releaseAll)
}
