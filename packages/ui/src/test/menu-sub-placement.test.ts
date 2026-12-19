import './reflow.css'

import { render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { commands, page } from 'vitest/browser'

import ContextMenuWithSubMenu from '../../examples/context-menu/with-sub-menu.vue'
import DropdownSubMenus from '../../examples/dropdown-menu/sub-menus.vue'

const withMotion = { global: { stubs: { transition: false } } }

const settle = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const subPanel = () =>
  document.body.querySelector<HTMLElement>('[data-testid="dropdown-menu-sub-content"]')

const subTrigger = (name: string) =>
  [...document.body.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((item) =>
    item.textContent?.includes(name)
  )!

function expectBeside(trigger: HTMLElement, panel: HTMLElement, dir: 'ltr' | 'rtl') {
  const from = trigger.getBoundingClientRect()
  const to = panel.getBoundingClientRect()
  if (dir === 'ltr') expect(to.left).toBeGreaterThanOrEqual(from.right - 0.5)
  else expect(to.right).toBeLessThanOrEqual(from.left + 0.5)
  expect(Math.abs(to.top - from.top)).toBeLessThanOrEqual(16)
}

afterEach(async () => {
  await commands.emulateMedia({ reducedMotion: null })
  document.documentElement.dir = ''
  await page.viewport(414, 896)
})

describe('sub-menu placement with motion on', () => {
  it.each(['ltr', 'rtl'] as const)(
    'opens a default-open DropdownMenu sub-panel beside its trigger in %s',
    async (dir) => {
      await page.viewport(1280, 800)
      document.documentElement.dir = dir
      const { container } = render(DropdownSubMenus, withMotion)
      container.querySelector<HTMLElement>('button')!.click()
      await waitFor(() => expect(subPanel()).not.toBeNull())
      await settle(600)
      expectBeside(subTrigger('Move to'), subPanel()!, dir)
    }
  )

  it('follows the ContextMenu panel to the pointer with a default-open sub-panel', async () => {
    await page.viewport(1280, 800)
    const { container } = render(ContextMenuWithSubMenu, withMotion)
    const area = container.querySelector<HTMLElement>('[role="group"]')!
    const rect = area.getBoundingClientRect()
    area.dispatchEvent(
      new MouseEvent('contextmenu', {
        bubbles: true,
        cancelable: true,
        clientX: rect.left + rect.width / 2,
        clientY: rect.top + rect.height / 2
      })
    )
    await waitFor(() => expect(subPanel()).not.toBeNull())
    await settle(600)
    expectBeside(subTrigger('Move to'), subPanel()!, 'ltr')
  })

  it('places a default-open ContextMenu sub-panel beside its trigger with reduced motion', async () => {
    await commands.emulateMedia({ reducedMotion: 'reduce' })
    await page.viewport(1280, 800)
    const { container } = render(ContextMenuWithSubMenu, withMotion)
    const area = container.querySelector<HTMLElement>('[role="group"]')!
    const rect = area.getBoundingClientRect()
    area.dispatchEvent(
      new MouseEvent('contextmenu', {
        bubbles: true,
        cancelable: true,
        clientX: rect.left + rect.width / 2,
        clientY: rect.top + rect.height / 2
      })
    )
    await waitFor(() => expect(subPanel()).not.toBeNull())
    await waitFor(() => expectBeside(subTrigger('Move to'), subPanel()!, 'ltr'), { timeout: 2000 })
  })
})
