export const announced = (): string =>
  document.querySelector('[data-azion-announcer]')?.textContent ?? ''

export const clearAnnouncer = (): void => {
  document.querySelectorAll('[data-azion-announcer]').forEach((region) => region.remove())
}
