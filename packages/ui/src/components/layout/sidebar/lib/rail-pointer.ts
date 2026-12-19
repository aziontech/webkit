export const grabPointer = (event: globalThis.PointerEvent): (() => void) => {
  const target = event.currentTarget instanceof globalThis.HTMLElement ? event.currentTarget : null
  let captured: globalThis.HTMLElement | null = null
  try {
    target?.setPointerCapture(event.pointerId)
    captured = target
  } catch {
    captured = null
  }
  globalThis.document.body.style.userSelect = 'none'
  globalThis.document.body.style.cursor = 'col-resize'
  return () => {
    if (captured?.hasPointerCapture(event.pointerId))
      captured.releasePointerCapture(event.pointerId)
    globalThis.document.body.style.userSelect = ''
    globalThis.document.body.style.removeProperty('cursor')
  }
}

export const listenWindow = (
  onMove: (event: globalThis.PointerEvent) => void,
  onEnd: () => void
): (() => void) => {
  globalThis.addEventListener('pointermove', onMove)
  globalThis.addEventListener('pointerup', onEnd)
  globalThis.addEventListener('pointercancel', onEnd)
  globalThis.addEventListener('blur', onEnd)
  return () => {
    globalThis.removeEventListener('pointermove', onMove)
    globalThis.removeEventListener('pointerup', onEnd)
    globalThis.removeEventListener('pointercancel', onEnd)
    globalThis.removeEventListener('blur', onEnd)
  }
}
