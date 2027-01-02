import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import { useBottomBarInset } from './index'

const inset = () => document.documentElement.style.getPropertyValue('--bottom-bar-height')

const Bar = defineComponent({
  props: { style: { type: String, required: true } },
  setup(props) {
    const element = ref<HTMLElement | null>(null)
    useBottomBarInset(element)
    return () => h('footer', { ref: element, style: props.style })
  }
})

const pinned = (height: number) =>
  `position: fixed; bottom: 0; left: 0; right: 0; height: ${height}px`

afterEach(() => document.documentElement.style.removeProperty('--bottom-bar-height'))

describe('useBottomBarInset', () => {
  it('publishes the tallest bar on the viewport bottom and withdraws it on unmount', async () => {
    const low = render(Bar, { props: { style: pinned(56) } })
    const high = render(Bar, { props: { style: pinned(72) } })
    await nextTick()
    expect(inset()).toBe('72px')
    high.unmount()
    expect(inset()).toBe('56px')
    low.unmount()
    expect(inset()).toBe('')
  })

  it('ignores a bar that does not reach the viewport bottom, such as a dialog footer', async () => {
    render(Bar, { props: { style: 'position: fixed; top: 0; height: 64px; width: 100px' } })
    await nextTick()
    expect(inset()).toBe('')
  })

  it('follows a bar that grows', async () => {
    const view = render(Bar, { props: { style: pinned(56) } })
    await nextTick()
    await view.rerender({ style: pinned(96) })
    await expect.poll(inset).toBe('96px')
  })
})
