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
  pointerId: number,
  onMove: (event: globalThis.PointerEvent) => void,
  onEnd: () => void
): (() => void) => {
  const onPointermove = (event: globalThis.PointerEvent) => {
    if (event.pointerId === pointerId) onMove(event)
  }
  const onPointerend = (event: globalThis.PointerEvent) => {
    if (event.pointerId === pointerId) onEnd()
  }
  globalThis.addEventListener('pointermove', onPointermove)
  globalThis.addEventListener('pointerup', onPointerend)
  globalThis.addEventListener('pointercancel', onPointerend)
  globalThis.addEventListener('blur', onEnd)
  return () => {
    globalThis.removeEventListener('pointermove', onPointermove)
    globalThis.removeEventListener('pointerup', onPointerend)
    globalThis.removeEventListener('pointercancel', onPointerend)
    globalThis.removeEventListener('blur', onEnd)
  }
}
