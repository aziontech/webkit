const FOCUSABLE_SELECTOR = 'a[href], button, textarea, input, select, [tabindex]'

function isTabbable(el: globalThis.HTMLElement): boolean {
  return (
    el.tabIndex >= 0 &&
    !(el as globalThis.HTMLButtonElement).disabled &&
    !el.closest('[inert], [hidden], fieldset[disabled]') &&
    el.getClientRects().length > 0 &&
    globalThis.getComputedStyle(el).visibility !== 'hidden'
  )
}

export function tabbableIn(root: globalThis.ParentNode): globalThis.HTMLElement[] {
  return Array.from(root.querySelectorAll<globalThis.HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    isTabbable
  )
}

export function nextTabbableAfter(
  anchor: globalThis.HTMLElement,
  exclude: globalThis.HTMLElement | null = null
): globalThis.HTMLElement | undefined {
  return tabbableIn(anchor.ownerDocument).find(
    (el) =>
      !exclude?.contains(el) &&
      !anchor.contains(el) &&
      Boolean(anchor.compareDocumentPosition(el) & globalThis.Node.DOCUMENT_POSITION_FOLLOWING)
  )
}

/** A collapsed live range just before `el`: it stays where `el` was after `el` is removed. */
export function placeOf(el: globalThis.Node | null | undefined): globalThis.Range | null {
  if (!el?.parentNode || !el.ownerDocument) return null
  const range = el.ownerDocument.createRange()
  range.setStartBefore(el)
  range.collapse(true)
  return range
}

/**
 * The next tabbable element after a remembered place (else the last one before it), for focus to go
 * to once the element that held focus has been removed. Nothing when the place fell back to `body`:
 * the whole layer around it went, so no stop in the page is "next" to it.
 */
export function tabbableNearPlace(
  place: globalThis.Range | null,
  exclude: globalThis.HTMLElement | null = null
): globalThis.HTMLElement | undefined {
  const container = place?.startContainer
  const doc = container?.ownerDocument
  if (!place || !doc || container === doc.body || container === doc.documentElement)
    return undefined
  const all = tabbableIn(doc).filter((el) => !exclude?.contains(el))
  const after = all.find((el) => place.comparePoint(el, 0) >= 0)
  return after ?? all.filter((el) => place.comparePoint(el, 0) < 0).pop()
}
