const OPEN_LAYER = ':is([popover]:popover-open, [aria-modal="true"])'

export function listenFrameEscape(view: Window, onEscape: () => void): void {
  let layerOpen = false
  view.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape') layerOpen = view.document.querySelector(OPEN_LAYER) !== null
    },
    { capture: true }
  )
  view.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !event.defaultPrevented && !layerOpen) onEscape()
  })
}
