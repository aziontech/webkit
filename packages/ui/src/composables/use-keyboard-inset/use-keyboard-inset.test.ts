import { render } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import { useKeyboardInset } from './index'

class Viewport extends EventTarget {
  height = window.innerHeight
  offsetTop = 0
  scale = 1
}

let viewport: Viewport

const Host = defineComponent({
  props: { open: Boolean },
  setup(props) {
    const element = ref<HTMLElement | null>(null)
    useKeyboardInset(element, () => props.open, 'sheet')
    return () => h('div', { ref: element, 'data-testid': 'sheet' })
  }
})

const frame = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))

const change = async (next: Partial<Viewport>, event = 'resize') => {
  Object.assign(viewport, next)
  viewport.dispatchEvent(new Event(event))
  await frame()
}

beforeEach(() => {
  viewport = new Viewport()
  vi.stubGlobal('visualViewport', viewport)
})

afterEach(() => vi.unstubAllGlobals())

describe('useKeyboardInset', () => {
  it('writes the covered height under the component name and clears it when the keyboard closes', async () => {
    const { getByTestId } = render(Host, { props: { open: true } })
    const style = getByTestId('sheet').style
    expect(style.length).toBe(0)
    await change({ height: window.innerHeight - 300 })
    expect(style.getPropertyValue('--sheet-keyboard-inset')).toBe('300px')
    expect(style.getPropertyValue('--sheet-viewport-height')).toBe(`${window.innerHeight - 300}px`)
    await change({ offsetTop: 100 }, 'scroll')
    expect(style.getPropertyValue('--sheet-keyboard-inset')).toBe('200px')
    await change({ height: window.innerHeight, offsetTop: 0 })
    expect(style.length).toBe(0)
  })

  it('ignores a pinch zoom, a closed panel and an unmounted one', async () => {
    const { getByTestId, rerender, unmount } = render(Host, { props: { open: true } })
    const sheet = getByTestId('sheet')
    await change({ height: 300, scale: 2 })
    expect(sheet.style.length).toBe(0)
    await rerender({ open: false })
    await nextTick()
    await change({ height: 300, scale: 1 })
    expect(sheet.style.length).toBe(0)
    await rerender({ open: true })
    await nextTick()
    expect(sheet.style.getPropertyValue('--sheet-viewport-height')).toBe('300px')
    unmount()
    await change({ height: 200 })
    expect(sheet.style.getPropertyValue('--sheet-viewport-height')).toBe('300px')
  })
})
