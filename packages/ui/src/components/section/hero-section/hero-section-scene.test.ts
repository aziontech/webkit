import '../../../test/reflow.css'

import { render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import CopyOnTopArt from '../../../../examples/hero-section/copy-on-top-art.vue'
import siteScene from '../../../../examples/hero-section/site-scene.json'
import SiteScene from '../../../../examples/hero-section/site-scene.vue'
import WithBottomScene from '../../../../examples/hero-section/with-bottom-scene.vue'
import SitePage from '../../marketing/site-page/site-page.vue'

const SCENE = '[data-slot="console-mockup-shell"]'

afterEach(async () => {
  await page.viewport(414, 896)
})

describe('HeroSection', () => {
  describe('gives a console scene in the bottom slot a window with a height', () => {
    it.each([
      ['CopyOnTopArt', CopyOnTopArt, {}],
      ['WithBottomScene', WithBottomScene, {}],
      ['SiteScene', SiteScene, {}],
      ['page JSON', SitePage, { sections: [siteScene] }]
    ])('%s', async (_, example, props) => {
      for (const [width, height] of [
        [390, 320],
        [1280, 480]
      ] as const) {
        await page.viewport(width, 844)
        const { container, unmount } = render(example, { props })
        await waitFor(() => expect(container.querySelector(SCENE)).not.toBeNull())
        const box = container.querySelector(SCENE)!.getBoundingClientRect()
        expect(box.height).toBeCloseTo(height, 0)
        expect(box.left).toBeGreaterThan(0)
        expect(box.right).toBeLessThan(width)
        expect(box.width).toBeLessThanOrEqual(876)
        expect(
          Math.abs(box.left - (document.documentElement.clientWidth - box.right))
        ).toBeLessThan(2)
        unmount()
      }
    })
  })
})
