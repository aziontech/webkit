import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'

import { useWindowInactive } from './index'

const mountWith = (pause: () => void, resume: () => void) =>
  render(
    defineComponent({
      setup() {
        useWindowInactive(pause, resume)
        return () => h('div')
      }
    })
  )

afterEach(() => {
  Reflect.deleteProperty(document, 'visibilityState')
})

describe('useWindowInactive', () => {
  it('pauses once on blur and resumes once on focus', async () => {
    const pause = vi.fn()
    const resume = vi.fn()
    mountWith(pause, resume)
    await nextTick()
    window.dispatchEvent(new Event('blur'))
    window.dispatchEvent(new Event('blur'))
    expect(pause).toHaveBeenCalledTimes(1)
    window.dispatchEvent(new Event('focus'))
    window.dispatchEvent(new Event('focus'))
    expect(resume).toHaveBeenCalledTimes(1)
  })

  it('starts paused in a hidden tab and releases the pause on unmount (A7-R3-2)', async () => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' })
    const pause = vi.fn()
    const resume = vi.fn()
    const view = mountWith(pause, resume)
    await nextTick()
    expect(pause).toHaveBeenCalledTimes(1)
    view.unmount()
    expect(resume).toHaveBeenCalledTimes(1)
  })
})
