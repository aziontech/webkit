import { onScopeDispose, readonly, type Ref, ref } from 'vue'

export interface PointerDragOptions {
  onMove: (event: globalThis.PointerEvent) => void
  captureEl?: globalThis.Element | null
  cursor?: string
}

export interface UsePointerDragReturn {
  dragging: Readonly<Ref<boolean>>
  startDrag: (event: globalThis.PointerEvent, options: PointerDragOptions) => void
}

export function usePointerDrag(): UsePointerDragReturn {
  const dragging = ref(false)
  let stopDrag: (() => void) | null = null

  const startDrag = (
    event: globalThis.PointerEvent,
    { onMove, captureEl, cursor }: PointerDragOptions
  ) => {
    if (event.button !== 0) return
    stopDrag?.()
    const { pointerId } = event
    const body = globalThis.document.body
    dragging.value = true
    captureEl?.setPointerCapture?.(event.pointerId)
    body.style.userSelect = 'none'
    if (cursor) body.style.cursor = cursor

    const onPointermove = (next: globalThis.PointerEvent) => {
      if (next.pointerId === pointerId) onMove(next)
    }
    const onPointerend = (next: globalThis.PointerEvent) => {
      if (next.pointerId === pointerId) stop()
    }
    const stop = () => {
      dragging.value = false
      body.style.userSelect = ''
      if (cursor) body.style.removeProperty('cursor')
      globalThis.window.removeEventListener('pointermove', onPointermove)
      globalThis.window.removeEventListener('pointerup', onPointerend)
      globalThis.window.removeEventListener('pointercancel', onPointerend)
      if (stopDrag === stop) stopDrag = null
    }
    stopDrag = stop

    globalThis.window.addEventListener('pointermove', onPointermove)
    globalThis.window.addEventListener('pointerup', onPointerend)
    globalThis.window.addEventListener('pointercancel', onPointerend)
    event.preventDefault()
  }

  onScopeDispose(() => stopDrag?.())

  return { dragging: readonly(dragging), startDrag }
}
