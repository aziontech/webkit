const FOCUSABLE = 'a[href], button, input, select, textarea, [contenteditable="true"], [tabindex]'
const PARKED = 'data-row-parked'

const restore = (el: HTMLElement): void => {
  const previous = el.getAttribute(PARKED)
  if (previous) el.setAttribute('tabindex', previous)
  else el.removeAttribute('tabindex')
  el.removeAttribute(PARKED)
}

const park = (el: HTMLElement): void => {
  el.setAttribute(PARKED, el.getAttribute('tabindex') ?? '')
  el.setAttribute('tabindex', '-1')
}

const ownControls = (row: HTMLElement): HTMLElement[] =>
  Array.from(row.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => el.closest('[data-focus-row]') === row
  )

const syncRow = (row: HTMLElement): void => {
  for (const el of ownControls(row)) if (!el.hasAttribute(PARKED) && el.tabIndex >= 0) park(el)
}

export function rowControls(row: HTMLElement): HTMLElement[] {
  return ownControls(row).filter(
    (el) =>
      !el.matches(':disabled') &&
      !el.closest('[inert]') &&
      el.getAttribute('aria-hidden') !== 'true' &&
      el.getClientRects().length > 0
  )
}

export function syncRowTabOrder(root: HTMLElement | null): void {
  for (const row of root?.querySelectorAll<HTMLElement>('[data-focus-row]') ?? []) syncRow(row)
}

export function releaseRowTabOrder(root: HTMLElement | null): void {
  for (const el of root?.querySelectorAll<HTMLElement>(`[${PARKED}]`) ?? []) restore(el)
}
