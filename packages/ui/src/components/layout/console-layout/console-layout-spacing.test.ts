import '../../../test/reflow.css'

import { render, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { nextTick } from 'vue'

import DefaultExample from '../../../../examples/console-layout/default.vue'
import SidebarHeaderExample from '../../../../examples/console-layout/sidebar-header.vue'
import ConsoleLayout from './console-layout.vue'

const settle = async () => {
  await nextTick()
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
}

const firstRowTop = (container: HTMLElement) =>
  within(container.querySelector<HTMLElement>('[data-testid="console-layout__navigation"]')!)
    .getAllByRole('link')
    .find((link) => link.closest('[data-slot="sidebar-menu"]'))!
    .getBoundingClientRect().top

afterEach(async () => {
  await page.viewport(414, 896)
})

describe('ConsoleLayout', () => {
  it('spaces the menu from the account switcher by the group gap, not the page boundary', async () => {
    await page.viewport(1280, 900)
    const view = render(SidebarHeaderExample)
    await settle()
    const switcher = view.getByRole('button', { name: /Switch account/ }).getBoundingClientRect()
    const gap = firstRowTop(view.container as HTMLElement) - switcher.bottom
    expect(gap).toBeGreaterThanOrEqual(15)
    expect(gap).toBeLessThanOrEqual(17)
    const hit = document.elementFromPoint(switcher.left + switcher.width / 2, switcher.bottom - 2)
    expect(view.getByRole('button', { name: /Switch account/ }).contains(hit)).toBe(true)
  })

  it('keeps the page boundary under the wordmark rule when the sidebar-header slot renders nothing', async () => {
    await page.viewport(1280, 900)
    const view = render(ConsoleLayout, {
      props: {
        navigation: [
          { items: [{ id: 'overview', label: 'Overview', icon: 'az az-home', href: '/' }] }
        ]
      },
      slots: { 'sidebar-header': () => null }
    })
    await settle()
    const navigation = view.getByTestId('console-layout__navigation')
    const rule = navigation
      .querySelector<HTMLElement>('[data-testid="console-layout__navigation__header"] .border-b')!
      .getBoundingClientRect()
    const gap = firstRowTop(view.container as HTMLElement) - rule.bottom
    expect(gap).toBeGreaterThanOrEqual(23)
    expect(gap).toBeLessThanOrEqual(25)
  })

  it('keeps the page boundary under the wordmark rule when there is no switcher', async () => {
    await page.viewport(1280, 900)
    const view = render(DefaultExample)
    await settle()
    const navigation = view.getByTestId('console-layout__navigation')
    const rule = navigation
      .querySelector<HTMLElement>('[data-testid="console-layout__navigation__header"] .border-b')!
      .getBoundingClientRect()
    const gap = firstRowTop(view.container as HTMLElement) - rule.bottom
    expect(gap).toBeGreaterThanOrEqual(23)
    expect(gap).toBeLessThanOrEqual(25)
  })
})
