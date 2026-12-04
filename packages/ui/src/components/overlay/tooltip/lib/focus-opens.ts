const POPUP_SELECTOR = '[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]'

/** Whether the browser drew no keyboard focus ring for this focus (`:focus-visible`), where it can tell. */
function isPointerFocus(target: globalThis.EventTarget | null): boolean {
  if (!(target instanceof globalThis.Element)) return false
  if (target !== target.ownerDocument.activeElement) return false
  try {
    return !target.matches(':focus-visible')
  } catch {
    return false
  }
}

/** A control that opens a popup (`aria-haspopup`, or a disclosure's `aria-expanded`). */
function opensPopup(el: globalThis.Element): boolean {
  const popup = el.getAttribute('aria-haspopup')
  return (popup !== null && popup !== 'false') || el.hasAttribute('aria-expanded')
}

/**
 * Whether a `focusin` on the trigger should open the tooltip: only keyboard focus does. The rule is
 * the browser's own modality (`:focus-visible`), so focus a pointer put there does not open it; a
 * pointer press on the trigger (`pressed`) is the fallback where `:focus-visible` is unsupported.
 * Focus a popup (a popover, a dialog, a menu or a list) hands back to the control that opens a
 * popup, such as a popover's `Escape`, does not open it either; a `Tab` out of an inline list or a
 * non-modal panel onto any other control does (A7-R3-4).
 */
export function focusOpensTooltip(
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

/** Remembers a pointer press on the trigger for the rest of the task, so the focus it causes is told apart. */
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
