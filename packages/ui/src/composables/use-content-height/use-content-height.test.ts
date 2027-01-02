import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, ref } from 'vue'

import { useContentHeight, type UseContentHeightReturn } from './index'

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
const settle = async () => {
  for (let i = 0; i < 4; i += 1) await frame()
}

const mount = () => {
  const size = ref(40)
  let api: UseContentHeightReturn | undefined
  const Host = defineComponent({
    setup() {
      const contentEl = ref<HTMLElement | null>(null)
      api = useContentHeight(contentEl)
      return () => h('div', { ref: contentEl, style: { height: `${size.value}px` } })
    }
  })
  const view = render(Host)
  return { view, size, api: () => api! }
}

describe('useContentHeight', () => {
  it('measures the content, and marks a later change as a resize until the transition ends', async () => {
    const { size, api } = mount()
    await settle()
    expect(api().height.value).toBe(40)
    expect(api().resizing.value).toBe(false)
    size.value = 120
    await settle()
    expect(api().height.value).toBe(120)
    expect(api().resizing.value).toBe(true)
    api().onTransitionend()
    expect(api().resizing.value).toBe(false)
  })

  it('stops measuring once its component unmounts', async () => {
    const { view, size, api } = mount()
    await settle()
    view.unmount()
    size.value = 200
    await settle()
    expect(api().height.value).toBe(40)
  })
})
