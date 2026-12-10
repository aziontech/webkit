import { onScopeDispose, type Ref, watch } from 'vue'

const pageHoldsFocus = (main: globalThis.HTMLElement, active: Element | null): boolean =>
  Boolean(active && active !== main && main.contains(active))

const focusHeading = (main: globalThis.HTMLElement, before: Element | null): boolean => {
  const active = globalThis.document.activeElement
  if (active !== before || pageHoldsFocus(main, active)) return true
  const heading = main.querySelector<globalThis.HTMLElement>('h1')
  if (!heading) return false
  if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1')
  heading.focus({ preventScroll: true })
  return true
}

export function useConsoleLayoutRouteFocus(
  mainEl: Readonly<Ref<globalThis.HTMLElement | null>>,
  pageKey: Readonly<Ref<number>>
): void {
  let frame = 0
  let observer: globalThis.MutationObserver | null = null

  const stop = () => {
    if (frame) globalThis.cancelAnimationFrame(frame)
    frame = 0
    observer?.disconnect()
    observer = null
  }

  const settle = () => {
    frame = 0
    const main = mainEl.value
    if (!main) return
    const before = globalThis.document.activeElement
    if (focusHeading(main, before) || typeof globalThis.MutationObserver === 'undefined') return
    observer = new globalThis.MutationObserver(() => {
      if (focusHeading(main, before)) stop()
    })
    observer.observe(main, { childList: true, subtree: true })
  }

  watch(
    pageKey,
    () => {
      stop()
      if (typeof globalThis.requestAnimationFrame === 'undefined') return
      frame = globalThis.requestAnimationFrame(settle)
    },
    { flush: 'post' }
  )

  onScopeDispose(stop)
}
