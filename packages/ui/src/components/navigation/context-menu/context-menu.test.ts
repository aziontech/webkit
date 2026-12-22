import { fireEvent, render, waitFor, within } from '@testing-library/vue'
import { describe, expect, it, onTestFinished } from 'vitest'
import { userEvent } from 'vitest/browser'
import { defineComponent, h, nextTick, ref } from 'vue'

import Default from '../../../../examples/context-menu/default.vue'
import Disabled from '../../../../examples/context-menu/disabled.vue'
import WithSubMenu from '../../../../examples/context-menu/with-sub-menu.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { describeMenuPattern } from '../../../test/patterns'
import { isPlaced } from '../../../test/placement'
import ContextMenu from './index'

const panel = () => document.body.querySelector<HTMLElement>('[data-testid="context-menu__panel"]')

const area = () => document.body.querySelector<HTMLElement>('[data-testid="context-menu-trigger"]')

const rows = () => Array.from(document.body.querySelectorAll<HTMLElement>('li'))

const addStyle = (css: string) => {
  const style = document.createElement('style')
  style.textContent = css
  document.head.append(style)
  onTestFinished(() => style.remove())
  return style
}

describe('ContextMenu', () => {
  it('renders the root and the area with derived test ids, and a consumer test id wins', async () => {
    const { container } = render(Default)
    expect(container.querySelector('[data-testid="context-menu"]')).not.toBeNull()
    expect(area()?.dataset['state']).toBe('closed')
    expect(panel()).toBeNull()

    const Override = defineComponent({
      setup: () => () =>
        h(ContextMenu, { 'data-testid': 'files-menu' }, () => [
          h(ContextMenu.Trigger, null, () => h('p', 'Area'))
        ])
    })
    const second = render(Override)
    expect(second.container.querySelector('[data-testid="files-menu"]')).not.toBeNull()
    expect(second.container.querySelector('[data-testid="context-menu-trigger"]')).not.toBeNull()
  })

  it('compound exposes the shared DropdownMenu item parts', () => {
    expect(ContextMenu.Trigger).toBeTruthy()
    expect(ContextMenu.Group).toBeTruthy()
    expect(ContextMenu.Item).toBeTruthy()
    expect(ContextMenu.Sub).toBeTruthy()
    expect(ContextMenu.SubTrigger).toBeTruthy()
    expect(ContextMenu.SubContent).toBeTruthy()
  })

  it('right-click opens the menu at the pointer, prevents the native menu and focuses the first item', async () => {
    render(Default)
    const row = rows()[1]
    const rect = row.getBoundingClientRect()
    const event = new MouseEvent('contextmenu', {
      bubbles: true,
      cancelable: true,
      clientX: rect.left + 20,
      clientY: rect.top + 5
    })
    row.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
    await waitFor(() => expect(panel()).not.toBeNull())
    expect(area()?.dataset['state']).toBe('open')
    const menu = panel()?.querySelector('[role="menu"]') as HTMLElement
    expect(menu.getAttribute('aria-label')).toBe('Actions for staging')
    await waitFor(() => expect(document.activeElement?.textContent).toContain('Open'))
  })

  it('selecting an item emits select with the event first, closes and restores focus to the row', async () => {
    render(Default)
    const row = rows()[0]
    row.focus()
    await userEvent.keyboard('{Shift>}{F10}{/Shift}')
    await waitFor(() => expect(panel()).not.toBeNull())
    await waitFor(() => expect(document.activeElement?.textContent).toContain('Open'))
    await userEvent.keyboard('{ArrowDown}{Enter}')
    await waitFor(() => expect(panel()).toBeNull())
    expect(document.activeElement).toBe(row)
    expect(document.body.textContent).toContain('Last action: rename · production')
  })

  it('closing a pointer-opened menu returns focus to the focusable area instead of the page body', async () => {
    render(WithSubMenu)
    const region = document.body.querySelector<HTMLElement>('[aria-label="site-assets"]')!
    const rect = region.getBoundingClientRect()
    const event = new MouseEvent('contextmenu', {
      bubbles: true,
      cancelable: true,
      clientX: rect.left + 20,
      clientY: rect.top + 20
    })
    region.dispatchEvent(event)
    await waitFor(() => expect(panel()).not.toBeNull())
    await waitFor(() => expect(panel()?.contains(document.activeElement)).toBe(true))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(panel()).toBeNull())
    expect(document.activeElement).toBe(region)
  })

  it('returns focus where it was after a right-click on a plain area (R2-A-4)', async () => {
    const Host = defineComponent({
      setup: () => () => [
        h('button', { type: 'button', 'data-testid': 'before' }, 'Before'),
        h(ContextMenu, null, () => [
          h(ContextMenu.Trigger, null, () => h('p', { 'data-testid': 'plain' }, 'Plain text')),
          h(ContextMenu.Group, null, () => [h(ContextMenu.Item, { value: 'copy', label: 'Copy' })])
        ])
      ]
    })
    const view = render(Host)
    const before = view.getByTestId('before')
    before.focus()
    await fireEvent.contextMenu(view.getByTestId('plain'))
    await waitFor(() => expect(panel()?.contains(document.activeElement)).toBe(true))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(panel()).toBeNull())
    expect(document.activeElement).toBe(before)
  })

  it('Shift+F10 opens the with-sub-menu area from the keyboard', async () => {
    render(WithSubMenu)
    const region = document.body.querySelector<HTMLElement>('[aria-label="site-assets"]')!
    region.focus()
    await userEvent.keyboard('{Shift>}{F10}{/Shift}')
    await waitFor(() => expect(panel()).not.toBeNull())
  })

  it('emits select with (event, value)', async () => {
    const calls: unknown[][] = []
    const Host = defineComponent({
      setup: () => () =>
        h(ContextMenu, { onSelect: (...args: unknown[]) => calls.push(args) }, () => [
          h(ContextMenu.Trigger, null, () => h('button', { type: 'button' }, 'Target')),
          h(ContextMenu.Group, null, () => [h(ContextMenu.Item, { value: 'copy', label: 'Copy' })])
        ])
    })
    render(Host)
    const button = document.body.querySelector('button') as HTMLElement
    await fireEvent.contextMenu(button)
    await waitFor(() => expect(panel()).not.toBeNull())
    await userEvent.click(within(panel() as HTMLElement).getByText('Copy'))
    expect(calls).toHaveLength(1)
    expect(calls[0][0]).toBeInstanceOf(MouseEvent)
    expect(calls[0][1]).toBe('copy')
  })

  it('renders the resolved side and align on the panel in both directions', async () => {
    const Host = (dir: 'ltr' | 'rtl') =>
      defineComponent({
        components: {
          Root: ContextMenu,
          Area: ContextMenu.Trigger,
          Group: ContextMenu.Group,
          Item: ContextMenu.Item
        },
        template: `
          <div dir="${dir}" style="position:fixed;top:40px;left:160px;width:120px">
            <Root aria-label="Resource actions">
              <Area><ul><li tabindex="0">production</li></ul></Area>
              <Group><Item value="open" label="Open" /></Group>
            </Root>
          </div>
        `
      })
    for (const dir of ['ltr', 'rtl'] as const) {
      const view = render(Host(dir))
      const row = rows()[0]
      const rect = row.getBoundingClientRect()
      const x = dir === 'rtl' ? rect.right - 10 : rect.left + 10
      row.dispatchEvent(
        new MouseEvent('contextmenu', {
          bubbles: true,
          cancelable: true,
          clientX: x,
          clientY: rect.top + 5
        })
      )
      await waitFor(() => expect(isPlaced(panel())).toBe(true))
      expect(panel()?.dataset['side']).toBe('bottom')
      expect(panel()?.dataset['align']).toBe('start')
      view.unmount()
      await nextTick()
    }
  })

  it('the ContextMenu key opens it; Escape closes and returns focus', async () => {
    render(Default)
    const row = rows()[2]
    row.focus()
    await fireEvent.keyDown(row, { key: 'ContextMenu' })
    await waitFor(() => expect(panel()).not.toBeNull())
    await waitFor(() => expect(document.activeElement?.textContent).toContain('Open'))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(panel()).toBeNull())
    expect(document.activeElement).toBe(row)
  })

  it('an outside click closes the menu and v-model emits update:open', async () => {
    const updates: boolean[] = []
    const Host = defineComponent({
      setup: () => () =>
        h(ContextMenu, { 'onUpdate:open': (value: boolean) => updates.push(value) }, () => [
          h(ContextMenu.Trigger, null, () => h('p', 'Area')),
          h(ContextMenu.Group, null, () => [h(ContextMenu.Item, { value: 'a', label: 'A' })])
        ])
    })
    render(Host)
    await fireEvent.contextMenu(area() as HTMLElement)
    await waitFor(() => expect(panel()).not.toBeNull())
    await fireEvent.mouseDown(document.body)
    await waitFor(() => expect(panel()).toBeNull())
    expect(updates).toEqual([true, false])
  })

  it('stays where it opened while it plays its exit', async () => {
    addStyle('.fixed { position: fixed }')
    const style = addStyle(
      '@keyframes exit-probe { to { opacity: 0 } } .popup-leave { animation: exit-probe 4s }'
    )

    render(Default, { global: { stubs: { transition: false } } })
    await fireEvent.contextMenu(rows()[1]!, { clientX: 140, clientY: 90 })
    await waitFor(() => expect(isPlaced(panel())).toBe(true))
    const before = panel()!.getBoundingClientRect()
    expect(before.left).toBeCloseTo(140, 0)
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(area()?.dataset['state']).toBe('closed'))
    await new Promise((resolve) => requestAnimationFrame(resolve))
    const during = panel()!.getBoundingClientRect()
    expect(during.left).toBeCloseTo(before.left, 0)
    expect(during.top).toBeCloseTo(before.top, 0)

    await new Promise((resolve) => setTimeout(resolve, 900))
    expect(panel()).not.toBeNull()
    await fireEvent.contextMenu(rows()[1]!, { clientX: 200, clientY: 120 })
    await waitFor(() => {
      const again = document.body.querySelectorAll('[data-testid="context-menu__panel"]')
      expect(again).toHaveLength(1)
      expect(again[0]!.getBoundingClientRect().left).toBeCloseTo(before.left + 60, 0)
    })
    style.remove()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(panel()).toBeNull())
    expect(document.body.querySelector('span.pointer-events-none.fixed.size-0')).toBeNull()
  })

  it('opens at the area corner through v-model:open after a right-click opened it', async () => {
    addStyle('.fixed { position: fixed }')
    const open = ref(false)
    const Host = defineComponent({
      setup: () => () =>
        h(
          ContextMenu,
          { open: open.value, 'onUpdate:open': (value: boolean) => (open.value = value) },
          () => [
            h(ContextMenu.Trigger, { style: 'display:block' }, () => h('p', 'Area')),
            h(ContextMenu.Group, null, () => [h(ContextMenu.Item, { value: 'a', label: 'A' })])
          ]
        )
    })
    render(Host)
    await fireEvent.contextMenu(area()!, { clientX: 180, clientY: 60 })
    await waitFor(() => expect(panel()!.getBoundingClientRect().left).toBeCloseTo(180, 0))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(panel()).toBeNull())
    open.value = true
    await waitFor(() => expect(isPlaced(panel())).toBe(true))
    expect(panel()!.getBoundingClientRect().left).toBeLessThan(20)
  })

  it('a touch long-press opens the menu', async () => {
    render(Default)
    const row = rows()[0]
    await fireEvent.pointerDown(row, { pointerType: 'touch', clientX: 10, clientY: 10 })
    await waitFor(() => expect(panel()).not.toBeNull(), { timeout: 1500 })
  })

  it('disabled leaves the native menu alone and never opens', async () => {
    render(Disabled)
    expect(area()?.hasAttribute('data-disabled')).toBe(true)
    const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true })
    area()?.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
    await nextTick()
    expect(panel()).toBeNull()
  })

  it('the WithSubMenu example opens on right-click with a sub-menu and checkable items and no a11y violations', async () => {
    const { container } = render(WithSubMenu)
    await nextTick()
    expect(panel()).toBeNull()
    await fireEvent.contextMenu(area() as HTMLElement)
    await waitFor(() => expect(panel()).not.toBeNull())
    await waitFor(() =>
      expect(
        document.body.querySelector('[data-testid="dropdown-menu-sub-content"]')
      ).not.toBeNull()
    )
    expect(document.body.querySelectorAll('[role="menuitemcheckbox"]')).toHaveLength(2)
    await expectNoA11yViolations(container)
    await expectNoA11yViolations(panel() as HTMLElement)
  })

  it('the default example has no a11y violations', async () => {
    const { container } = render(Default)
    await expectNoA11yViolations(container)
  })

  describe('data-slot extension point', () => {
    it('marks its root with data-slot="context-menu"', () => {
      const { container } = render(Default)
      expect(container.querySelector('[data-slot="context-menu"]')).not.toBeNull()
    })
  })
})

describeMenuPattern(Default, { trigger: '[data-resource]', openKey: '{Shift>}{F10}{/Shift}' })
describeMenuPattern(WithSubMenu, {
  trigger: '[aria-label="site-assets"]',
  openKey: '{Shift>}{F10}{/Shift}'
})
