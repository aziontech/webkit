import { onScopeDispose } from 'vue'

const SCROLL_LISTENER_OPTIONS = { capture: true, passive: true } as const

export function useViewportFollow(
  onResize: () => void,
  onScroll: (event: globalThis.Event) => void
): (on: boolean) => void {
  let listening = false

  const follow = (on: boolean): void => {
    if (on === listening) return
    listening = on
    if (on) {
      globalThis.window?.addEventListener('resize', onResize)
      globalThis.document?.addEventListener('scroll', onScroll, SCROLL_LISTENER_OPTIONS)
    } else {
      globalThis.window?.removeEventListener('resize', onResize)
      globalThis.document?.removeEventListener('scroll', onScroll, SCROLL_LISTENER_OPTIONS)
    }
  }

  onScopeDispose(() => follow(false))

  return follow
}
