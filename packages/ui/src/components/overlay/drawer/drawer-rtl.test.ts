import '../../../test/reflow.css'

import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { h, nextTick } from 'vue'

import Drawer from './drawer.vue'
import DrawerContent from './drawer-content.vue'
import DrawerTitle from './drawer-title.vue'

const closedTranslate = async (side: 'start' | 'end') => {
  const view = render(() =>
    h(Drawer, { open: true, side }, () => h(DrawerContent, () => h(DrawerTitle, () => 'Settings')))
  )
  await nextTick()
  await nextTick()
  const portal = document.body.querySelector<HTMLElement>('[data-testid="drawer-content__portal"]')
  const shell = document.body.querySelector<HTMLElement>('[data-testid="drawer-content"]')
  portal?.setAttribute('data-state', 'closed')
  const exit = shell?.getAnimations()[0]
  exit?.finish()
  const shift = shell ? new DOMMatrix(getComputedStyle(shell).transform).m41 : 0
  const width = shell?.getBoundingClientRect().width ?? 0
  view.unmount()
  return `${Math.round((shift / width) * 100)}%`
}

afterEach(() => {
  document.documentElement.removeAttribute('dir')
})

describe('Drawer', () => {
  describe('in a right-to-left document (styled)', () => {
    it('slides a side drawer out through the edge it is anchored to', async () => {
      await page.viewport(1280, 900)
      expect(await closedTranslate('start')).toBe('-100%')

      document.documentElement.setAttribute('dir', 'rtl')
      expect(await closedTranslate('start')).toBe('100%')
      expect(await closedTranslate('end')).toBe('-100%')
    })
  })
})
