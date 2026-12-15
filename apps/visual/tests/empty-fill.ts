export type ShortEmptyState = {
  state: string
  gap: number
  height: number
}

export function findShortEmptyStates(): ShortEmptyState[] {
  const STATES =
    '[data-slot="data-table"][data-empty], [data-testid="data-table"][data-empty], [data-slot="empty-state"], [data-testid="empty-state"], [data-testid="list-state"]:is([data-type="empty"], [data-type="no-match"], [data-type="error"])'
  const LAYERS =
    '[role="dialog"], [role="alertdialog"], [popover], [data-slot="drawer"], [data-slot="popover-content"]'
  const MAX_GAP = 80
  const MIN_SHARE = 0.5

  const shown = (element: Element) => {
    const style = getComputedStyle(element)
    if (style.display === 'none' || style.visibility === 'hidden') return false
    const rect = element.getBoundingClientRect()
    return rect.width > 0 && rect.height > 0
  }

  const frame = document.querySelector('main') ?? document.querySelector('[data-source]')
  if (!frame) return []
  const frameRect = frame.getBoundingClientRect()
  const pageScrolls =
    frame.scrollHeight > frame.clientHeight + 2 ||
    (document.scrollingElement?.scrollHeight ?? 0) > innerHeight + 2
  if (pageScrolls) return []
  const bottom = Math.min(frameRect.bottom, innerHeight)

  const contentBelow = (box: Element, edge: DOMRect) =>
    [...frame.querySelectorAll('*')].some((element) => {
      if (box.contains(element) || element.contains(box) || element.closest(LAYERS)) return false
      const position = getComputedStyle(element).position
      if (position === 'fixed' || position === 'absolute' || position === 'sticky') return false
      const rect = element.getBoundingClientRect()
      if (rect.height <= 4 || rect.width <= 4 || rect.top < edge.bottom - 1) return false
      if (rect.left >= edge.right || rect.right <= edge.left) return false
      return (
        Boolean(element.textContent?.trim()) ||
        element.tagName === 'IMG' ||
        element.tagName === 'svg'
      )
    })

  const seen = new Set<Element>()
  const found: ShortEmptyState[] = []
  for (const state of frame.querySelectorAll(STATES)) {
    if (!shown(state) || state.closest(LAYERS)) continue
    const box =
      state.closest('[data-slot="card"]') ?? state.closest('[data-slot="data-table"]') ?? state
    if (seen.has(box)) continue
    seen.add(box)
    const rect = box.getBoundingClientRect()
    if (rect.width < frameRect.width * MIN_SHARE) continue
    const gap = Math.round(bottom - rect.bottom)
    if (gap <= MAX_GAP || contentBelow(box, rect)) continue
    found.push({
      state: state.getAttribute('data-testid') ?? state.getAttribute('data-slot') ?? state.tagName,
      gap,
      height: Math.round(rect.height)
    })
  }
  return found
}
