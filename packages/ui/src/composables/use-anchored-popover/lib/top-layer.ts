export const ANCHORED_ATTRIBUTE = 'data-anchored-popover'

export function showInTopLayer(panel: globalThis.HTMLElement): void {
  if (!panel.isConnected) return
  if (panel.getAttribute('popover') !== 'manual') panel.setAttribute('popover', 'manual')
  panel.setAttribute(ANCHORED_ATTRIBUTE, '')
  if (panel.matches(':popover-open')) panel.hidePopover()
  panel.showPopover()
}

export function isInTopLayer(panel: globalThis.HTMLElement | null | undefined): boolean {
  return Boolean(panel?.isConnected && panel.matches('[popover]:popover-open'))
}
