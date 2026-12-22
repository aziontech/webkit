export const focusQuietly = (target: globalThis.HTMLElement | null | undefined): void =>
  target?.focus({ preventScroll: true })

export function focusRegion(region: globalThis.HTMLElement): void {
  region.tabIndex = -1
  region.addEventListener('blur', () => region.removeAttribute('tabindex'), { once: true })
  focusQuietly(region)
}
