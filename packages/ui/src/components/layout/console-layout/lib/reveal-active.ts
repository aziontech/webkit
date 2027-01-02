const FADE_MAX = 64

const FADE_RATIO = 1 / 6

const railScroller = (from: globalThis.HTMLElement): globalThis.HTMLElement | null => {
  const limit = from.closest('nav')
  let node = from.parentElement
  while (node && limit?.contains(node)) {
    const { overflowY } = globalThis.getComputedStyle(node)
    if ((overflowY === 'auto' || overflowY === 'scroll') && node.scrollHeight > node.clientHeight)
      return node
    node = node.parentElement
  }
  return null
}

const clearBand = (scroller: globalThis.HTMLElement): { start: number; end: number } => {
  const style = globalThis.getComputedStyle(scroller)
  const fade = Math.min(FADE_MAX, Math.round(scroller.clientHeight * FADE_RATIO))
  return {
    start: Math.max(fade, Number.parseFloat(style.scrollPaddingTop) || 0),
    end: Math.max(fade, Number.parseFloat(style.scrollPaddingBottom) || 0)
  }
}

export const revealActive = (root: globalThis.HTMLElement | null): void => {
  const entry = root?.querySelector<globalThis.HTMLElement>('[aria-current="page"]')
  const scroller = root && entry ? railScroller(root) : null
  if (!entry || !scroller) return
  const band = clearBand(scroller)
  const top = scroller.getBoundingClientRect().top + scroller.clientTop
  const rect = entry.getBoundingClientRect()
  const maxTop = scroller.scrollHeight - scroller.clientHeight
  const clearAbove = rect.top >= top + band.start || scroller.scrollTop <= 0
  const clearBelow =
    rect.bottom <= top + scroller.clientHeight - band.end || scroller.scrollTop >= maxTop
  if (clearAbove && clearBelow) return
  const centre = rect.top + rect.height / 2 - (top + scroller.clientHeight / 2)
  const next = Math.max(0, Math.min(maxTop, scroller.scrollTop + centre))
  if (Math.round(next) !== Math.round(scroller.scrollTop))
    scroller.scrollTo({ top: next, behavior: 'instant' })
}
