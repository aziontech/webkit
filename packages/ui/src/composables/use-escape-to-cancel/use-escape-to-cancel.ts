import { getCurrentScope, type MaybeRefOrGetter, onScopeDispose, toValue } from 'vue'

/** Options of `useEscapeToCancel`. */
export interface UseEscapeToCancelOptions {
  /** Turns the shortcut off (for example while the create request is in flight). */
  enabled?: MaybeRefOrGetter<boolean>
}

const OVERLAY_SELECTOR = [
  '[role="dialog"]',
  '[role="alertdialog"]',
  '[role="menu"]',
  '[role="tooltip"]',
  'dialog[open]',
  '[data-state="open"][role="listbox"]',
  '[data-state="open"] [role="listbox"]'
].join(', ')

const OWN_ESCAPE_SELECTOR = [
  '[role="dialog"]',
  '[role="alertdialog"]',
  '[role="menu"]',
  '[role="listbox"]',
  '[role="tooltip"]',
  'dialog',
  '[data-slot="docked-panel"]',
  'input[type="search"]'
].join(', ')

const isLeavingTooltip = (element: globalThis.Element) =>
  element.getAttribute('role') === 'tooltip' &&
  element.id !== '' &&
  !document.querySelector(`[aria-describedby~="${globalThis.CSS.escape(element.id)}"]`)

const isShown = (element: globalThis.Element) =>
  element.getAttribute('data-state') !== 'closed' &&
  !isLeavingTooltip(element) &&
  element.getClientRects().length > 0 &&
  !element.closest('[hidden], [inert]')

const usesEscape = (target: globalThis.EventTarget | null) => {
  if (!(target instanceof globalThis.Element)) return false
  if (target.closest(OWN_ESCAPE_SELECTOR)) return true
  const popup = target.closest('[aria-expanded="true"]')
  if (!popup) return false
  return popup.getAttribute('role') === 'combobox' || popup.hasAttribute('aria-haspopup')
}

const overlayOpen = () =>
  Array.from(document.querySelectorAll(OVERLAY_SELECTOR)).some(isShown) ||
  Array.from(document.querySelectorAll(':popover-open')).length > 0

interface EscapeEntry {
  onEscape: (event: globalThis.KeyboardEvent) => void
  enabled: () => boolean
}

const entries = new Set<EscapeEntry>()
let claimed = false

const onKeydownCapture = (event: globalThis.KeyboardEvent) => {
  if (event.key !== 'Escape') return
  claimed =
    event.isComposing ||
    event.keyCode === 229 ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    usesEscape(event.target) ||
    usesEscape(document.activeElement) ||
    overlayOpen()
}

const onKeydown = (event: globalThis.KeyboardEvent) => {
  if (event.key !== 'Escape') return
  const skip = claimed || event.defaultPrevented
  claimed = false
  if (skip) return
  for (const entry of entries) {
    if (!entry.enabled()) continue
    event.preventDefault()
    entry.onEscape(event)
    return
  }
}

const toggleListeners = (on: boolean) => {
  if (on) {
    document.addEventListener('keydown', onKeydownCapture, true)
    document.addEventListener('keydown', onKeydown)
  } else {
    document.removeEventListener('keydown', onKeydownCapture, true)
    document.removeEventListener('keydown', onKeydown)
    claimed = false
  }
}

export function useEscapeToCancel(
  onEscape: (event: globalThis.KeyboardEvent) => void,
  options: UseEscapeToCancelOptions = {}
): void {
  if (typeof document === 'undefined') return

  const entry: EscapeEntry = { onEscape, enabled: () => toValue(options.enabled) ?? true }
  entries.add(entry)
  if (entries.size === 1) toggleListeners(true)
  if (getCurrentScope()) {
    onScopeDispose(() => {
      if (!entries.delete(entry)) return
      if (entries.size === 0) toggleListeners(false)
    })
  }
}
