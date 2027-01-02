import './reflow.css'

import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { commands, server } from 'vitest/browser'

import ButtonDefault from '../../examples/button/default.vue'
import InputDefault from '../../examples/input/default.vue'
import PopoverDefault from '../../examples/popover/default.vue'
import TabsDefault from '../../examples/tabs/default.vue'

const selection = (el: Element) => getComputedStyle(el).getPropertyValue('-webkit-user-select')

describe('a long tap on a control (styled)', () => {
  afterEach(async () => {
    await commands.emulateTouch(false)
  })

  describe.skipIf(server.browser !== 'chromium')('with a coarse pointer', () => {
    it.each([
      ['Button', ButtonDefault, 'button'],
      ['Popover', PopoverDefault, 'button'],
      ['Tabs', TabsDefault, '[role=tab]']
    ])('%s does not select its label', async (_name, Example, selector) => {
      await commands.emulateTouch(true)
      const { container } = render(Example)
      const controls = [...container.querySelectorAll(selector)]
      expect(controls.length).toBeGreaterThan(0)
      for (const control of controls) expect(selection(control)).toBe('none')
    })

    it('leaves the text of a field selectable', async () => {
      await commands.emulateTouch(true)
      const { container } = render(InputDefault)
      expect(selection(container.querySelector('input') as Element)).not.toBe('none')
    })
  })

  it('keeps labels selectable with a mouse', () => {
    const { container } = render(ButtonDefault)
    expect(selection(container.querySelector('button') as Element)).not.toBe('none')
  })
})
