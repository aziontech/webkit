export const watchBox = (
  el: globalThis.HTMLElement,
  measure: () => void,
  now?: unknown
): (() => void) => {
  let children: globalThis.Element[] = []
  const sizeObserver = new globalThis.ResizeObserver(measure)
  const syncChildren = () => {
    for (const child of children) sizeObserver.unobserve(child)
    children = Array.from(el.children)
    for (const child of children) sizeObserver.observe(child)
  }
  el.addEventListener('scroll', measure, { passive: true })
  sizeObserver.observe(el)
  const childObserver = new globalThis.MutationObserver(() => {
    syncChildren()
    measure()
  })
  childObserver.observe(el, { childList: true })
  syncChildren()
  if (now) measure()
  return () => {
    el.removeEventListener('scroll', measure)
    sizeObserver.disconnect()
    childObserver.disconnect()
  }
}
