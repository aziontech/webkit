/** Adds or removes the tooltip's id in the control's `aria-describedby`, keeping the ids the app set. */
export function setDescribedBy(el: globalThis.Element, tooltipId: string, open: boolean): void {
  const ids = (el.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .filter((token) => token && token !== tooltipId)
  if (open) ids.push(tooltipId)
  if (ids.length) el.setAttribute('aria-describedby', ids.join(' '))
  else el.removeAttribute('aria-describedby')
}
