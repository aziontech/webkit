import '../../../test/reflow.css'

import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { nextTick } from 'vue'

import Empty from '../../../../examples/trace/empty.vue'
import ErrorExample from '../../../../examples/trace/error.vue'
import Loading from '../../../../examples/trace/loading.vue'
import SpanEvents from '../../../../examples/trace/span-events.vue'
import Views from '../../../../examples/trace/views.vue'
import Trace from './trace.vue'

const settle = async () => {
  await nextTick()
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
}

const box = (el: Element) => el.getBoundingClientRect()

const labelAboveMark = (view: ReturnType<typeof render>, name: string) => {
  const bar = view
    .getAllByTestId('trace__bar')
    .find((item) => item.textContent?.includes(name)) as HTMLElement
  const label = bar.firstElementChild as HTMLElement
  return {
    ground: getComputedStyle(label).backgroundColor,
    fill: getComputedStyle(bar).backgroundColor,
    layer: getComputedStyle(label).zIndex
  }
}

afterEach(async () => {
  await page.viewport(414, 896)
})

describe('Trace', () => {
  describe('layout', () => {
    it.each([414, 1280])('draws every timeline bar at one height at %i px', async (width) => {
      await page.viewport(width, 900)
      const view = render(Views)
      await settle()
      const heights = view.getAllByTestId('trace__bar').map((bar) => Math.round(box(bar).height))
      expect(new Set(heights).size).toBe(1)
      for (const lane of view.getAllByTestId('trace__lane')) {
        const bar = lane.querySelector('[data-testid="trace__bar"]') as HTMLElement
        const space = lane.hasAttribute('data-level-start') ? 8 : 0
        expect(box(bar).top - box(lane).top).toBeGreaterThanOrEqual(space)
      }
    })

    it('keeps a label inside a bar above the event markers, on the fill of its bar', async () => {
      await page.viewport(1280, 900)
      const waterfall = render(SpanEvents)
      await settle()
      const duration = labelAboveMark(waterfall, '186')
      expect(duration.ground).toBe(duration.fill)
      expect(duration.layer).toBe('1')
      waterfall.unmount()

      const timeline = render(Trace, {
        props: {
          view: 'timeline',
          spans: [
            {
              id: 'root',
              name: 'handler',
              start: 0,
              duration: 400,
              events: [{ at: 20, name: 'cache-miss' }]
            }
          ]
        }
      })
      await settle()
      const name = labelAboveMark(timeline, 'handler')
      expect(name.ground).toBe(name.fill)
      expect(name.layer).toBe('1')
      const mark = box(timeline.getByTestId('trace__event'))
      const bar = box(timeline.getByTestId('trace__bar'))
      expect(mark.top).toBeCloseTo(bar.top - 2, 0)
      expect(mark.bottom).toBeCloseTo(bar.bottom + 2, 0)
    })

    it('draws the grid lines only with spans or their placeholders', () => {
      for (const example of [Empty, ErrorExample]) {
        const view = render(example)
        expect(view.queryByTestId('trace__grid-lines')).toBeNull()
        view.unmount()
      }
      for (const example of [Loading, Views]) {
        const view = render(example)
        expect(view.getByTestId('trace__grid-lines')).toBeTruthy()
        view.unmount()
      }
    })

    it('lines the wrapped search and view switch up on a phone', async () => {
      await page.viewport(390, 844)
      const view = render(Views)
      await settle()
      const toggle = view.getByTestId('trace__view')
      const row = toggle.parentElement as HTMLElement
      const search = row.firstElementChild as HTMLElement
      expect(box(toggle).top).toBeGreaterThanOrEqual(box(search).bottom)
      expect(box(toggle).left).toBeCloseTo(box(search).left, 0)
      expect(box(row).right - box(search).right).toBeCloseTo(box(search).left - box(row).left, 0)
    })
  })
})
