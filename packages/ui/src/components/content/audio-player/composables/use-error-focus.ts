import { nextTick, type Ref, watch } from 'vue'

export function useErrorFocus(
  rootEl: Readonly<Ref<globalThis.HTMLElement | null>>,
  hasError: () => boolean
): void {
  watch(hasError, async () => {
    const root = rootEl.value
    const active = document.activeElement
    if (!root || active === root || !root.contains(active)) return
    await nextTick()
    if (active?.isConnected && !active.matches(':disabled')) return
    const control = (part: string) =>
      root.querySelector<globalThis.HTMLElement>(`[data-testid$="__${part}"]:enabled`)
    const target = control('retry') ?? control('play') ?? root
    if (target === root) root.tabIndex = -1
    target.focus({ preventScroll: true })
  })
}
