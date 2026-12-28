import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, ref } from 'vue'

import { useScrollClearance } from './index'

const Bar = defineComponent({
  props: {
    pin: { type: String, required: true },
    height: { type: Number, default: 40 }
  },
  setup(props) {
    const element = ref<HTMLElement | null>(null)
    useScrollClearance(element)
    return () =>
      h('div', { style: props.pin }, [
        h('div', { ref: element, style: `height: ${props.height}px; background: white` })
      ])
  }
})

const Page = defineComponent({
  props: { bars: { type: Array as () => { pin: string; height?: number }[], required: true } },
  setup: (props) => () =>
    h('div', { 'data-testid': 'scroller', style: 'height: 200px; overflow-y: auto' }, [
      ...props.bars.map((bar, index) => h(Bar, { ...bar, key: index })),
      ...Array.from({ length: 20 }, (_, index) =>
        h('button', { key: `row-${index}`, style: 'display: block; height: 30px' }, `Row ${index}`)
      )
    ])
})

const TOP = 'position: sticky; top: 0'
const BOTTOM = 'position: sticky; bottom: 0; order: 1'

describe('useScrollClearance', () => {
  it('pads the scroll region by the tallest bar pinned to the top, and gives it back', async () => {
    const view = render(Page, { props: { bars: [{ pin: TOP }, { pin: TOP, height: 56 }] } })
    const scroller = view.getByTestId('scroller')
    await expect.poll(() => scroller.style.scrollPaddingTop).toBe('56px')
    await view.rerender({ bars: [{ pin: TOP }] })
    await expect.poll(() => scroller.style.scrollPaddingTop).toBe('40px')
    await view.rerender({ bars: [] })
    await expect.poll(() => scroller.style.scrollPaddingTop).toBe('')
  })

  it('pads the bottom for a bar pinned there, and leaves a bar in the flow alone', async () => {
    const view = render(Page, { props: { bars: [{ pin: BOTTOM, height: 64 }, { pin: '' }] } })
    const scroller = view.getByTestId('scroller')
    await expect.poll(() => scroller.style.scrollPaddingBottom).toBe('64px')
    expect(scroller.style.scrollPaddingTop).toBe('')
  })

  it('scrolls a focused control out from under the bar', async () => {
    const view = render(Page, { props: { bars: [{ pin: TOP }] } })
    const scroller = view.getByTestId('scroller')
    await expect.poll(() => scroller.style.scrollPaddingTop).toBe('40px')
    scroller.scrollTop = 102
    const covered = view.getByText('Row 2')
    covered.focus()
    const bar = scroller.getBoundingClientRect().top + 40
    await expect.poll(() => covered.getBoundingClientRect().top).toBeGreaterThanOrEqual(bar - 1)
  })
})
