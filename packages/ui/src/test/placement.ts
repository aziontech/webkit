export function isInTopLayer(el: Element | null | undefined): boolean {
  return el instanceof HTMLElement && el.matches('[popover]:popover-open')
}

export function isPlaced(el: Element | null | undefined): boolean {
  if (!(el instanceof HTMLElement)) return false
  if (isInTopLayer(el)) return el.style.getPropertyValue('position-anchor') !== ''
  const translate = el.style.translate
  return translate !== '' && !translate.includes('-9999')
}

export function isCapped(el: Element | null | undefined): boolean {
  if (!(el instanceof HTMLElement)) return false
  if (isInTopLayer(el)) return getComputedStyle(el).maxHeight !== 'none'
  return el.style.maxHeight !== ''
}
