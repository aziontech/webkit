/** Distance a sideways scroller can still travel, in px, from each inline edge. */
export interface InlineScroll {
  /** Scrolled past the inline start; 0 at rest and while iOS stretches the start edge. */
  start: number
  /** Left to scroll before the inline end; 0 at the end and while iOS stretches it. */
  end: number
}

export const inlineScrollOf = (el: HTMLElement): InlineScroll => {
  const reach = Math.max(0, el.scrollWidth - el.clientWidth)
  const travelled = getComputedStyle(el).direction === 'rtl' ? -el.scrollLeft : el.scrollLeft
  const start = Math.min(reach, Math.max(0, travelled))
  return { start, end: reach - start }
}
