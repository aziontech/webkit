import { describe, expect, it, vi } from 'vitest'
import { effectScope } from 'vue'

import { usePointerDrag, type UsePointerDragReturn } from './use-pointer-drag'

const pointer = (type: string, init: { clientX?: number; pointerId?: number } = {}) =>
  new PointerEvent(type, { pointerId: 1, cancelable: true, ...init })

function mount() {
  const scope = effectScope()
  let drag!: UsePointerDragReturn
  scope.run(() => {
    drag = usePointerDrag()
  })
  return { scope, drag }
}

describe('usePointerDrag', () => {
  it('reports moves while the drag lasts and stops on pointerup', () => {
    const { drag, scope } = mount()
    const onMove = vi.fn()
    const down = pointer('pointerdown')

    drag.startDrag(down, { onMove })
    expect(drag.dragging.value).toBe(true)
    expect(down.defaultPrevented).toBe(true)
    expect(document.body.style.userSelect).toBe('none')

    window.dispatchEvent(pointer('pointermove', { clientX: 12 }))
    expect(onMove).toHaveBeenCalledTimes(1)

    window.dispatchEvent(pointer('pointerup'))
    expect(drag.dragging.value).toBe(false)
    expect(document.body.style.userSelect).toBe('')

    window.dispatchEvent(pointer('pointermove'))
    expect(onMove).toHaveBeenCalledTimes(1)
    scope.stop()
  })

  it('sets the cursor for the drag and clears it on pointercancel', () => {
    const { drag, scope } = mount()
    drag.startDrag(pointer('pointerdown'), { onMove: () => {}, cursor: 'col-resize' })
    expect(document.body.style.cursor).toBe('col-resize')
    window.dispatchEvent(pointer('pointercancel'))
    expect(document.body.style.cursor).toBe('')
    scope.stop()
  })

  it('ends a running drag when its scope is disposed', () => {
    const { drag, scope } = mount()
    const onMove = vi.fn()
    drag.startDrag(pointer('pointerdown'), { onMove })
    scope.stop()
    expect(drag.dragging.value).toBe(false)
    window.dispatchEvent(pointer('pointermove'))
    expect(onMove).not.toHaveBeenCalled()
  })

  it('starts no drag from a button other than the primary one', () => {
    const { drag, scope } = mount()
    const down = new PointerEvent('pointerdown', { pointerId: 1, button: 2, cancelable: true })
    drag.startDrag(down, { onMove: () => {} })
    expect(drag.dragging.value).toBe(false)
    expect(down.defaultPrevented).toBe(false)
    scope.stop()
  })

  it.each([
    ['first', [1, 2]],
    ['second', [2, 1]]
  ])('lets a second finger take the drag over, the %s one up first', (_name, order) => {
    const { drag, scope } = mount()
    const first = vi.fn()
    const second = vi.fn()
    drag.startDrag(pointer('pointerdown', { pointerId: 1 }), { onMove: first })
    drag.startDrag(pointer('pointerdown', { pointerId: 2 }), { onMove: second })

    window.dispatchEvent(pointer('pointermove', { pointerId: 1 }))
    window.dispatchEvent(pointer('pointermove', { pointerId: 2 }))
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)

    order.forEach((pointerId) => window.dispatchEvent(pointer('pointerup', { pointerId })))
    expect(drag.dragging.value).toBe(false)
    scope.stop()
    window.dispatchEvent(pointer('pointermove', { pointerId: 1 }))
    window.dispatchEvent(pointer('pointermove', { pointerId: 2 }))
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })
})
