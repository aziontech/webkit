const TABBABLE =
  'a[href], button, input:not([type="hidden"]), select, textarea, summary, [tabindex], [contenteditable=""], [contenteditable="true"]'

const PINNED = /^(?:sticky|fixed)$/

export interface ObscuredFocus {
  /** The control that takes focus out of sight. */
  control: string
  /** The pinned box drawn over it. */
  under: string
}

const nameOf = (element: Element): string => {
  const id = element.closest('[data-testid]')?.getAttribute('data-testid') ?? ''
  const text = element.getAttribute('aria-label') ?? element.textContent ?? ''
  return `${element.tagName.toLowerCase()}[${id}] ${text.replace(/\s+/g, ' ').trim().slice(0, 40)}`.trim()
}

export const tabStops = (root: Element): HTMLElement[] =>
  Array.from(root.querySelectorAll<HTMLElement>(TABBABLE)).filter(
    (element) =>
      element.tabIndex >= 0 &&
      !element.matches(':disabled') &&
      !element.closest('[inert], [aria-hidden="true"]') &&
      element.checkVisibility({ visibilityProperty: true })
  )

const pinnedOver = (found: Element, target: Element): Element | null => {
  if (found.closest('[role="tooltip"]')) return null
  for (let node: Element | null = found; node && !node.contains(target); node = node.parentElement)
    if (PINNED.test(getComputedStyle(node).position)) return node
  return null
}

/**
 * The pinned box (sticky or fixed) that hides the whole of a focused element, or null while any part of it shows
 * (WCAG 2.4.11). Reads a grid of points over the part of the element inside the viewport.
 */
export function coverOf(target: Element): Element | null {
  const box = target.getBoundingClientRect()
  if (box.width < 3 || box.height < 3) return null
  const left = Math.max(box.left, 0)
  const right = Math.min(box.right, window.innerWidth)
  const top = Math.max(box.top, 0)
  const bottom = Math.min(box.bottom, window.innerHeight)
  if (right - left < 1 || bottom - top < 1) return null
  let cover: Element | null = null
  for (const x of [0.02, 0.25, 0.5, 0.75, 0.98])
    for (const y of [0.02, 0.25, 0.5, 0.75, 0.98]) {
      const found = document.elementFromPoint(left + (right - left) * x, top + (bottom - top) * y)
      const over = found && pinnedOver(found, target)
      if (!over) return null
      cover = over
    }
  return cover
}

const pinnedAtRest = async (stop: Element): Promise<void> => {
  const moves = coverOf(stop)?.getAnimations() ?? []
  await Promise.all(moves.map((move) => move.finished.catch(() => undefined)))
}

/** Focuses every tab stop forward, then backward, and lists the ones a pinned box hides completely. */
export async function obscuredStops(root: Element): Promise<ObscuredFocus[]> {
  const out = new Map<Element, ObscuredFocus>()
  const forward = tabStops(root)
  for (const stop of [...forward, ...[...forward].reverse()]) {
    if (!stop.isConnected || out.has(stop)) continue
    stop.focus()
    if (document.activeElement !== stop) continue
    if (!coverOf(stop)) continue
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve(null)))
    )
    await pinnedAtRest(stop)
    if (document.activeElement !== stop) continue
    const cover = coverOf(stop)
    if (cover) out.set(stop, { control: nameOf(stop), under: nameOf(cover).slice(0, 60) })
  }
  return [...out.values()]
}
