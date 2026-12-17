import './reflow.css'

import { render, waitFor } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'

import Default from '../../examples/marquee/default.vue'
import Frameworks from '../../examples/marquee/frameworks.vue'
import PhotoMarqueeSection from '../components/section/photo-marquee-section/photo-marquee-section.vue'

const HOST_WIDTH = 480

const contentSizedHost = (example: ReturnType<typeof defineComponent>) =>
  defineComponent({
    setup: () => () =>
      h(
        'div',
        {
          'data-testid': 'host',
          style: `width: ${HOST_WIDTH}px; overflow: auto; display: grid; place-items: center`
        },
        [h('div', { style: 'justify-self: center' }, [h(example)])]
      )
  })

const settle = () => new Promise((resolve) => setTimeout(resolve, 600))

describe('Marquee in a host that sizes to its content', () => {
  it.each([
    ['default', Default],
    ['frameworks', Frameworks]
  ])('keeps the %s strip as wide as its host and stops repeating', async (_name, example) => {
    const { container } = render(contentSizedHost(example))

    const viewport = await waitFor(() => {
      const el = container.querySelector<HTMLElement>('[data-slot=marquee-loop-viewport]')
      expect(el?.querySelector('svg[data-mark]')).not.toBeNull()
      return el as HTMLElement
    })
    await settle()
    const rows = viewport.firstElementChild?.children.length ?? 0
    await settle()

    expect(viewport.clientWidth).toBeLessThanOrEqual(HOST_WIDTH)
    expect(viewport.firstElementChild?.children.length).toBe(rows)
    expect(rows).toBeLessThanOrEqual(24)
  })

  it('keeps a photo strip inside its host', async () => {
    const { container } = render(
      contentSizedHost(
        defineComponent({
          setup: () => () =>
            h(PhotoMarqueeSection, {
              photos: [
                {
                  src: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=',
                  alt: 'Team at work',
                  width: 400,
                  height: 300
                },
                {
                  src: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=',
                  alt: 'Event stage',
                  width: 400,
                  height: 300
                }
              ]
            })
        })
      )
    )
    await settle()
    await settle()

    const viewports = container.querySelectorAll<HTMLElement>('[data-slot=marquee-loop-viewport]')
    expect(viewports.length).toBeGreaterThan(0)
    for (const viewport of viewports) {
      expect(viewport.clientWidth).toBeLessThanOrEqual(HOST_WIDTH)
    }
  })
})
