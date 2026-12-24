import './reflow.css'

import userEvent from '@testing-library/user-event'
import { cleanup, render, waitFor } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { commands, page, server } from 'vitest/browser'
import type { Component } from 'vue'
import { defineComponent, h, nextTick } from 'vue'

import ConversationDefault from '../../examples/conversation/default.vue'
import DialogDefault from '../../examples/dialog/default.vue'
import DrawerDefault from '../../examples/drawer/default.vue'
import DropdownWithHeader from '../../examples/dropdown-menu/with-header-and-footer.vue'
import MultiSelectWithSearch from '../../examples/multi-select/with-search-and-footer.vue'
import SelectWithSearch from '../../examples/select/with-search-and-footer.vue'
import Button from '../components/action/button/button.vue'
import Input from '../components/input/input/input.vue'
import Popover from '../components/overlay/popover'
import { takesTyping } from '../utils/on-screen-keyboard'

const PANEL = '[role="dialog"], [role="listbox"], [role="menu"]'

const PopoverWithField = defineComponent({
  setup: () => () =>
    h(Popover, null, () => [
      h(Popover.Trigger, null, () => h(Button, { label: 'Filter' })),
      h(Popover.Content, null, () => h(Input, { 'aria-label': 'Value' }))
    ])
})

const OVERLAYS: [string, Component][] = [
  ['Dialog', DialogDefault],
  ['Drawer', DrawerDefault],
  ['DropdownMenu', DropdownWithHeader],
  ['MultiSelect', MultiSelectWithSearch],
  ['Popover', PopoverWithField],
  ['Select', SelectWithSearch]
]

const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))

async function openPanel(example: Component): Promise<HTMLElement> {
  const { container } = render(example)
  await userEvent.click(container.querySelector<HTMLElement>('button, [role="combobox"]')!)
  await waitFor(() => expect(document.querySelector(PANEL)).toBeTruthy())
  for (let tick = 0; tick < 4; tick++) {
    await nextTick()
    await frame()
  }
  return container as HTMLElement
}

describe('panels with a text field (styled)', () => {
  afterEach(async () => {
    cleanup()
    await commands.emulateTouch(false)
  })

  it.each(OVERLAYS)('%s starts in its field with a mouse', async (_, example) => {
    await openPanel(example)
    expect(takesTyping(document.activeElement)).toBe(true)
  })

  it.skipIf(server.browser !== 'chromium').each(OVERLAYS)(
    '%s opens with no keyboard on a touch screen, focus inside the panel',
    async (_, example) => {
      await commands.emulateTouch(true)
      const container = await openPanel(example)
      const active = document.activeElement!
      expect(takesTyping(active)).toBe(false)
      expect(active).not.toBe(document.body)
      expect(container.contains(active)).toBe(false)
    }
  )
})

describe('the message box stays above the thread (styled)', () => {
  beforeEach(() => page.viewport(390, 844))
  afterEach(cleanup)

  it('no part of a message paints over it at any scroll position', async () => {
    const { container, getByRole } = render(ConversationDefault)
    ;(container.firstElementChild as HTMLElement).style.height = '20rem'
    const log = getByRole('log')
    const bar = await waitFor(() => {
      const found = log.querySelector<HTMLElement>('[data-slot="code-block"] .sticky')
      expect(found).toBeTruthy()
      return found!
    })
    const box = document.querySelector<HTMLElement>('[data-testid="prompt-input"]')!
    const covered: string[] = []
    let crossed = 0
    for (let top = 0; top <= log.scrollHeight - log.clientHeight; top += 8) {
      log.dispatchEvent(new WheelEvent('wheel'))
      log.scrollTop = top
      await frame()
      const area = box.getBoundingClientRect()
      const at = bar.getBoundingClientRect()
      const y = at.top + at.height / 2
      if (y <= area.top + 2 || y >= area.bottom - 2) continue
      crossed++
      const hit = document.elementFromPoint(area.left + area.width / 2, y)
      if (hit && log.contains(hit)) covered.push(`scroll ${top}`)
    }
    expect(crossed, 'the code header passes behind the message box').toBeGreaterThan(0)
    expect(covered).toEqual([])
  })
})
