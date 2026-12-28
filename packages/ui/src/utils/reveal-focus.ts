const stickyOver = (target: HTMLElement): boolean => {
  const box = target.getBoundingClientRect()
  const middle = (start: number, end: number, size: number): number =>
    (Math.max(start, 0) + Math.min(end, size)) / 2
  let node = document.elementFromPoint(
    middle(box.left, box.right, window.innerWidth),
    middle(box.top, box.bottom, window.innerHeight)
  )
  for (; node && !node.contains(target); node = node.parentElement)
    if (getComputedStyle(node).position === 'sticky') return true
  return false
}

export const revealFocus = (event: FocusEvent, block: 'center' | 'nearest' = 'center'): void => {
  const target = event.target
  if (!(target instanceof HTMLElement)) return
  requestAnimationFrame(() => {
    if (target.matches(':focus-visible') && stickyOver(target))
      target.scrollIntoView({ block, inline: 'nearest', behavior: 'instant' })
  })
}
