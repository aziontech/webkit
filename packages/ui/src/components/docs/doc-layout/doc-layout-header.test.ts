import '../../../test/reflow.css'

import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { h, nextTick } from 'vue'

import IconButton from '../../action/icon-button/icon-button.vue'
import DocLayout from './doc-layout.vue'

const settle = async () => {
  await nextTick()
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
}

const navigation = [
  { label: 'Guides', items: [{ id: 'overview', label: 'Overview', href: '/docs' }] }
]

const actions = () => [
  h('div', { style: 'width: 180px; height: 32px; flex-shrink: 0' }),
  ...['Language', 'Direction', 'Theme', 'GitHub'].map((label) =>
    h(IconButton, { icon: 'az az-settings', variant: 'outline', size: 'medium', ariaLabel: label })
  )
]

afterEach(async () => {
  await page.viewport(414, 896)
})

describe('DocLayout', () => {
  it.each([640, 680, 768, 860, 1024, 1280])(
    'keeps the search clear of the mark at %ipx, shrinking the field instead',
    async (width) => {
      await page.viewport(width, 800)
      const view = render(DocLayout, {
        props: { navigation, activeKey: 'overview' },
        slots: { actions, default: () => 'Body' }
      })
      await settle()
      const header = view.getByTestId('doc-layout__header')
      const brand = header
        .querySelector<HTMLElement>('[data-slot="app-header-brand"]')!
        .getBoundingClientRect()
      const search = view.getByTestId('doc-layout__search').getBoundingClientRect()
      expect(search.left).toBeGreaterThanOrEqual(brand.right)
      expect(search.right).toBeLessThanOrEqual(header.getBoundingClientRect().right)
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(width)
    }
  )
})
