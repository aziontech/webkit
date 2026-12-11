import '../../../test/reflow.css'

import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { commands, page, server } from 'vitest/browser'
import { h, nextTick } from 'vue'

import FooterConsole from '../../../../examples/footer/console.vue'
import FooterDefault from '../../../../examples/footer/default.vue'

const settle = async () => {
  await nextTick()
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
}

const hits = (el: HTMLElement, x: number, y: number) => {
  const found = document.elementFromPoint(x, y)
  return found !== null && el.contains(found)
}

function hitSpan(el: HTMLElement, axis: 'x' | 'y') {
  const box = el.getBoundingClientRect()
  const cx = box.left + box.width / 2
  const cy = box.top + box.height / 2
  const at = (d: number) => (axis === 'y' ? hits(el, cx, cy + d) : hits(el, cx + d, cy))
  let before = 0
  while (before < 40 && at(-(before + 1))) before += 1
  let after = 0
  while (after < 40 && at(after + 1)) after += 1
  return before + after + 1
}

async function mount(component: object) {
  const view = render({ render: () => h('div', { style: 'padding: 4rem' }, [h(component)]) })
  await settle()
  return view
}

afterEach(async () => {
  await commands.emulateTouch(false)
  await page.viewport(414, 896)
})

describe('Footer', () => {
  describe.skipIf(server.browser !== 'chromium')(
    'footer links on a coarse pointer (styled)',
    () => {
      const touch = async () => {
        await commands.emulateTouch(true)
        await page.viewport(390, 844)
      }

      it('spaces the console row evenly and still answers a tap across 44px', async () => {
        await touch()
        const view = await mount(FooterConsole)
        const links = Array.from(
          view.container.querySelectorAll<HTMLElement>('[data-testid="footer-link"]')
        )
        expect(links.length).toBe(3)
        const boxes = links
          .map((link) => link.getBoundingClientRect())
          .sort((a, b) => a.left - b.left)
        const gaps = boxes.slice(1).map((box, index) => box.left - boxes[index]!.right)
        expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThanOrEqual(1)
        const reach = boxes.map((box) => Math.max(0, (44 - box.width) / 2))
        gaps.forEach((gap, index) => {
          expect(gap).toBeGreaterThanOrEqual(reach[index]! + reach[index + 1]!)
        })
        for (const link of links) {
          expect(link.getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
          expect(hitSpan(link, 'x')).toBeGreaterThanOrEqual(44)
        }
      })

      it('keeps a column link at least 44px wide with its label at the start', async () => {
        await touch()
        const view = await mount(FooterDefault)
        const link = view.container.querySelector<HTMLElement>('[data-testid="footer-link"]')!
        expect(link.getBoundingClientRect().width).toBeGreaterThanOrEqual(44)
        expect(link.getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
      })
    }
  )
})
