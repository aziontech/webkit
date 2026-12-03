import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'

import SpinningGlobe from './spinning-globe.vue'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

describe('SpinningGlobe', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('turns into place and stops requesting frames within five seconds', async () => {
    const frames = vi.spyOn(window, 'requestAnimationFrame')
    render(SpinningGlobe, { props: { animated: true } })

    await expect.poll(() => frames.mock.calls.length, { timeout: 4000 }).toBeGreaterThan(0)

    await wait(5000)
    frames.mockClear()
    await wait(600)
    expect(frames).not.toHaveBeenCalled()
  }, 15000)

  it('requests no frames when it is not animated', async () => {
    const frames = vi.spyOn(window, 'requestAnimationFrame')
    const { getByTestId } = render(SpinningGlobe)
    expect(getByTestId('spinning-globe')).toHaveAttribute('aria-hidden', 'true')
    await wait(300)
    expect(frames).not.toHaveBeenCalled()
  })
})
