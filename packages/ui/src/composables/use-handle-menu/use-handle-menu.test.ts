import { cleanup, fireEvent, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'

import { useHandleMenu, type UseHandleMenuReturn } from './index'

const mount = () => {
  let menu!: UseHandleMenuReturn
  const Host = defineComponent({
    setup() {
      menu = useHandleMenu()
      return () =>
        h('div', [
          h('button', {
            'data-testid': 'handle',
            onPointerdown: menu.onPointerdown,
            onClick: (event: MouseEvent) => menu.onClick(event),
            onKeydown: (event: KeyboardEvent) => menu.onClick(event)
          }),
          h('button', {
            'data-testid': 'other',
            onClick: (event: MouseEvent) => menu.onClick(event)
          })
        ])
    }
  })
  const view = render(Host)
  return { menu, handle: view.getByTestId('handle'), other: view.getByTestId('other'), view }
}

const press = (el: HTMLElement, travel: number) => {
  const pointer = { pointerId: 1, button: 0, bubbles: true }
  el.dispatchEvent(new PointerEvent('pointerdown', { ...pointer, clientX: 10, clientY: 10 }))
  el.dispatchEvent(
    new PointerEvent('pointermove', { ...pointer, clientX: 10 + travel, clientY: 10 })
  )
  el.dispatchEvent(new PointerEvent('pointerup', { ...pointer, clientX: 10 + travel, clientY: 10 }))
  return fireEvent.click(el, { detail: 1, clientX: 10 + travel, clientY: 10 })
}

afterEach(cleanup)

describe('useHandleMenu', () => {
  it('opens at the pointer on a click and closes on the next one', async () => {
    const { menu, handle } = mount()
    expect(menu.used.value).toBe(false)
    await press(handle, 0)
    expect(menu.open.value).toBe(true)
    expect(menu.used.value).toBe(true)
    expect(menu.point.value).toEqual({ x: 10, y: 10 })
    expect(menu.handleEl.value).toBe(handle)
    await press(handle, 0)
    expect(menu.open.value).toBe(false)
    expect(document.activeElement).toBe(handle)
  })

  it('takes a press that moves under 4 px as a click, and a longer one as a drag', async () => {
    const { menu, handle } = mount()
    await press(handle, 3)
    expect(menu.open.value).toBe(true)
    await press(handle, 4)
    expect(menu.open.value).toBe(false)
    await press(handle, 4)
    expect(menu.open.value).toBe(false)
  })

  it('opens at the centre of the handle for a key, once while it is held', async () => {
    const { menu, handle } = mount()
    const box = handle.getBoundingClientRect()
    const event = new KeyboardEvent('keydown', { key: ' ', cancelable: true })
    handle.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
    expect(menu.open.value).toBe(true)
    expect(menu.point.value).toEqual({
      x: box.left + box.width / 2,
      y: box.top + box.height / 2
    })
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', repeat: true }))
    expect(menu.open.value).toBe(true)
  })

  it('moves to another handle instead of closing', async () => {
    const { menu, handle, other } = mount()
    await press(handle, 0)
    await fireEvent.click(other, { detail: 1, clientX: 5, clientY: 5 })
    expect(menu.open.value).toBe(true)
    expect(menu.handleEl.value).toBe(other)
  })

  it('stops following the pointer when the owner goes away', () => {
    const { menu, handle, view } = mount()
    handle.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 1, button: 0 }))
    view.unmount()
    globalThis.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, clientX: 90 }))
    expect(menu.dragged.value).toBe(false)
  })
})
