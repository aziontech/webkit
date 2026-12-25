import './reflow.css'

import { fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { commands, server } from 'vitest/browser'
import { type Component, defineComponent, h, nextTick } from 'vue'

import AgentSetupCardDefault from '../../examples/agent-setup-card/default.vue'
import CardListSingleSelection from '../../examples/card-list/single-selection.vue'
import InputEmail from '../../examples/input/email.vue'
import MultiSelectFilled from '../../examples/multi-select/filled.vue'
import MultiSelectLongList from '../../examples/multi-select/long-list.vue'
import OtpInputDefault from '../../examples/otp-input/default.vue'
import PasswordInputFilled from '../../examples/password-input/filled.vue'
import SelectLongList from '../../examples/select/long-list.vue'
import SliderInvalid from '../../examples/slider/invalid.vue'
import TagEditorValidation from '../../examples/tag-editor/validation.vue'
import TextareaMonospace from '../../examples/textarea/monospace.vue'
import ConfigProvider from '../components/layout/config-provider/config-provider.vue'
import { en } from '../locales/en'
import { es } from '../locales/es'
import { ptBR } from '../locales/pt-BR'

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

const settle = async () => {
  await nextTick()
  await frame()
  await frame()
}

function mount(component: Component, { dir = 'ltr', width = 1000 } = {}) {
  const host = document.createElement('div')
  host.setAttribute('dir', dir)
  host.style.width = `${width}px`
  document.body.appendChild(host)
  return render(component, { container: host })
}

afterEach(() => {
  delete document.documentElement.dataset['theme']
  document.querySelectorAll('[role=listbox]').forEach((node) => node.closest('body > *')?.remove())
})

describe('form controls layout (styled)', () => {
  it('lays horizontal card radios on equal columns, the last row included', async () => {
    const { container } = mount(AgentSetupCardDefault, { width: 900 })
    await settle()
    const group = container.querySelector<HTMLElement>(
      '[role=radiogroup][data-variant=card][data-orientation=horizontal]'
    )!
    const cards = [...group.children] as HTMLElement[]
    const widths = cards.map((card) => card.getBoundingClientRect().width)

    expect(cards.length).toBeGreaterThan(4)
    for (const width of widths) expect(Math.abs(width - widths[0]!)).toBeLessThan(1)
  })

  it('keeps the whole label of the button beside the Email input', async () => {
    const { getByRole } = mount(InputEmail, { width: 358 })
    await settle()
    const label = getByRole('button', { name: 'Submit' })
    const clipped = [label, ...label.querySelectorAll<HTMLElement>('span:not([aria-hidden])')]

    for (const node of clipped) expect(node.scrollWidth).toBeLessThanOrEqual(node.clientWidth)
    expect(label.getBoundingClientRect().width).toBeGreaterThan(64)
  })

  it('keeps an OtpInput row under its label on a right-to-left page', async () => {
    const { container } = mount(OtpInputDefault, { dir: 'rtl', width: 600 })
    await settle()
    const row = container.querySelector<HTMLElement>('[data-slot=otp-input]')!
    const label = container.querySelector<HTMLElement>('label')!
    const boxes = [...row.querySelectorAll<HTMLElement>('[data-state]')]

    expect(
      Math.abs(row.getBoundingClientRect().right - label.getBoundingClientRect().right)
    ).toBeLessThan(1)
    expect(boxes[0]!.getBoundingClientRect().left).toBeLessThan(
      boxes[1]!.getBoundingClientRect().left
    )
  })

  it('cuts an English MultiSelect summary at its end on a right-to-left page', async () => {
    const { getByTestId } = mount(MultiSelectFilled, { dir: 'rtl', width: 200 })
    await settle()
    const value = getByTestId('multi-select-trigger__value')
    const text = value.querySelector('bdi')!
    const style = getComputedStyle(text)

    expect(getComputedStyle(value).direction).toBe('rtl')
    expect(style.direction).toBe('ltr')
    expect(style.textOverflow).toBe('ellipsis')
    expect(text.scrollWidth).toBeGreaterThan(text.clientWidth)
  })

  it.each([
    ['Select', SelectLongList],
    ['MultiSelect', MultiSelectLongList]
  ])('keeps %s rows 32px tall in a list that scrolls', async (_, example) => {
    const { container } = mount(example, { width: 400 })
    await fireEvent.click(container.querySelector<HTMLElement>('[aria-expanded]')!)
    await waitFor(() =>
      expect(document.querySelectorAll('[role=option]').length).toBeGreaterThan(10)
    )
    await settle()

    for (const option of document.querySelectorAll<HTMLElement>('[role=option]')) {
      expect(option.getBoundingClientRect().height).toBe(32)
    }
  })

  it.each(['light', 'dark'])(
    'paints the invalid Slider accent with the danger mark in %s',
    async (theme) => {
      document.documentElement.dataset['theme'] = theme
      const { container } = mount(SliderInvalid, { width: 400 })
      await settle()
      const slider = container.querySelector<HTMLElement>('[data-slot=slider][data-invalid]')!
      const style = getComputedStyle(slider)

      expect(style.getPropertyValue('--slider-accent').trim()).toBe(
        style.getPropertyValue('--danger-mark').trim()
      )
      expect(style.getPropertyValue('--slider-accent').trim()).not.toBe(
        style.getPropertyValue('--danger').trim()
      )
    }
  )

  it('keeps the TagEditor columns aligned on a row marked for removal', async () => {
    const { getByTestId } = mount(TagEditorValidation, { width: 1000 })
    await settle()
    const rows = [
      ...getByTestId('tag-editor__editor').querySelectorAll<HTMLElement>('li[data-row]')
    ]
    const edges = rows.map((row) =>
      [...row.querySelectorAll<HTMLElement>('input')].map((input) => {
        const rect = input.getBoundingClientRect()
        return [Math.round(rect.left), Math.round(rect.right)]
      })
    )

    expect(rows.length).toBe(4)
    expect(getByTestId('tag-editor__undo')).toBeTruthy()
    for (const row of edges) expect(row).toEqual(edges[1])
  })

  it.each([
    ['en', en],
    ['es', es],
    ['pt-BR', ptBR]
  ] as const)('shows the whole removal note of a tag on a phone in %s', async (locale, catalog) => {
    const Localized = defineComponent({
      setup: () => () =>
        h(ConfigProvider, { locale, catalogs: { [locale]: catalog } }, () => h(TagEditorValidation))
    })
    const { getByTestId } = mount(Localized, { width: 358 })
    await settle()
    const note = getByTestId('tag-editor__marked').firstElementChild!

    expect(note.textContent).toBe(catalog.tagEditor.markedNote)
    expect(note.scrollWidth).toBeLessThanOrEqual(note.clientWidth)
  })

  it.each(['ltr', 'rtl'])('ends a card radio on the card padding edge in %s', async (dir) => {
    const { container } = mount(CardListSingleSelection, { dir, width: 360 })
    await settle()
    const circle = container.querySelector('[data-slot=radio-group-item] > span')!
    const card = circle.closest('li')!
    const inner = circle.getBoundingClientRect()
    const outer = card.getBoundingClientRect()
    const gap = dir === 'rtl' ? inner.left - outer.left : outer.right - inner.right

    expect(gap).toBeCloseTo(17, 0)
  })

  it('keeps the PasswordInput start padding on a right-to-left page', async () => {
    const { container } = mount(PasswordInputFilled, { dir: 'rtl', width: 360 })
    await settle()
    const input = container.querySelector<HTMLInputElement>('input')!
    const frameRect = input.parentElement!.getBoundingClientRect()

    expect(frameRect.right - input.getBoundingClientRect().right).toBeCloseTo(13, 0)
  })

  describe.skipIf(server.browser !== 'chromium')('with a coarse pointer', () => {
    afterEach(async () => {
      await commands.emulateTouch(false)
    })

    it('gives the lines of a monospace Textarea their leading at 16px', async () => {
      await commands.emulateTouch(true)
      const { container } = mount(TextareaMonospace, { width: 400 })
      await settle()
      const style = getComputedStyle(container.querySelector('textarea')!)

      expect(parseFloat(style.fontSize)).toBe(16)
      expect(parseFloat(style.lineHeight)).toBeGreaterThan(20)
    })
  })
})
