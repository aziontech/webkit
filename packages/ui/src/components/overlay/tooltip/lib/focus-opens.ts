const POPUP_SELECTOR = '[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]'

/**
 * Whether a `focusin` on the trigger should open the tooltip: only keyboard focus does. Focus that
 * a pointer press put there (`pressed`) does not, nor focus coming back from a popup (a popover, a
 * dialog, a menu or a list) that does not hold the trigger, such as a popover's `Escape` returning
 * focus to the control it opened from.
 */
export function focusOpensTooltip(
  event: globalThis.FocusEvent,
  trigger: globalThis.HTMLElement | null,
  pressed: boolean
): boolean {
  if (pressed) return false
  const from = event.relatedTarget
  if (!(from instanceof globalThis.Element)) return true
  const popup = from.closest(POPUP_SELECTOR)
  return !popup || Boolean(trigger && popup.contains(trigger))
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
