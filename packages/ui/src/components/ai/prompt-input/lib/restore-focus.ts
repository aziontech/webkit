import { nextTick } from 'vue'

export function restoreFocus(holder: HTMLElement | null, focus: () => void): void {
  if (typeof document === 'undefined' || !holder?.contains(document.activeElement)) return
  void nextTick(() => {
    const active = document.activeElement as HTMLButtonElement | null
    if (!active || active === document.body || active.disabled) focus()
  })
}
