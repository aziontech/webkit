const POPUP_SELECTOR = '[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]'

function isPointerFocus(target: globalThis.EventTarget | null): boolean {
  if (!(target instanceof globalThis.Element)) return false
  if (target !== target.ownerDocument.activeElement) return false
  try {
    return !target.matches(':focus-visible')
  } catch {
    return false
  }
}

function opensPopup(el: globalThis.Element): boolean {
  const popup = el.getAttribute('aria-haspopup')
  return (popup !== null && popup !== 'false') || el.hasAttribute('aria-expanded')
}

function focusOpensTooltip(
  event: globalThis.FocusEvent,
  trigger: globalThis.HTMLElement | null,
  pressed: boolean
): boolean {
  if (pressed || isPointerFocus(event.target)) return false
  const from = event.relatedTarget
  if (!(from instanceof globalThis.Element)) return true
  const popup = from.closest(POPUP_SELECTOR)
  if (!popup || (trigger && popup.contains(trigger))) return true
  return !(event.target instanceof globalThis.Element && opensPopup(event.target))
}

export function createPressGuard() {
  let pressed = false
  return {
    press: () => {
      pressed = true
      setTimeout(() => {
        pressed = false
      })
    },
    opens: (event: globalThis.FocusEvent, trigger: globalThis.HTMLElement | null) =>
      focusOpensTooltip(event, trigger, pressed)
  }
}
