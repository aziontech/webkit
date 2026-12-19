export const FOCUSABLE_SELECTOR =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'

export function tabbableAfterTrigger(
  trigger: globalThis.HTMLElement | null,
  panel: globalThis.HTMLElement | null,
  scope: globalThis.HTMLElement | null | undefined
): globalThis.HTMLElement | null {
  if (!trigger || !scope) return null
  const all = Array.from(scope.querySelectorAll<globalThis.HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => !panel?.contains(el) && !trigger.contains(el) && el.getClientRects().length > 0
  )
  const after = all.find((el) =>
    Boolean(trigger.compareDocumentPosition(el) & globalThis.Node.DOCUMENT_POSITION_FOLLOWING)
  )
  return after ?? (scope === globalThis.document?.body ? null : (all[0] ?? null))
}
