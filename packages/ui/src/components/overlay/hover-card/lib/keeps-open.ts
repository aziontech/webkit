import type { HoverCardContext } from '../injection-key'

export function pointerKeepsOpen({ pointerEl }: HoverCardContext): boolean {
  return Boolean(pointerEl.value?.isConnected)
}

export function focusKeepsOpen({ triggerEl, panelEl }: HoverCardContext): boolean {
  const active = globalThis.document.activeElement
  if (!active?.matches(':focus-visible')) return false
  return Boolean(triggerEl.value?.contains(active) || panelEl.value?.contains(active))
}
