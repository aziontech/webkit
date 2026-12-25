import './reflow.css'

import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { type Component, defineComponent, h, nextTick } from 'vue'

import InputDefault from '../../examples/input/default.vue'
import InputGroupDisabled from '../../examples/input-group/disabled.vue'
import MultiSelectLoadMore from '../../examples/multi-select/load-more.vue'
import NumberInputDefault from '../../examples/number-input/default.vue'
import PasswordInputFilled from '../../examples/password-input/filled.vue'
import PaymentCardFormDisabled from '../../examples/payment-card-form/disabled.vue'
import SelectDefault from '../../examples/select/default.vue'
import MarkdownEditor from '../components/input/markdown-editor/markdown-editor.vue'
import MultiSelect from '../components/input/multi-select/index'
import PhoneInput from '../components/input/phone-input/phone-input.vue'

const MultiSelectRoot: object = MultiSelect

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

const px = (value: string): number => parseFloat(value) || 0

const textInset = (box: Element, field: Element, rtl: boolean): number => {
  const outer = box.getBoundingClientRect()
  const inner = field.getBoundingClientRect()
  const style = getComputedStyle(field)
  const gap = rtl ? outer.right - inner.right : inner.left - outer.left
  return gap + px(style.borderInlineStartWidth) + px(style.paddingInlineStart)
}

const boxOf = (field: Element): Element => {
  let box: Element = field
  while (box.parentElement && px(getComputedStyle(box).borderTopWidth) === 0) {
    box = box.parentElement
  }
  return box
}

const inDirection = (example: Component, dir: 'ltr' | 'rtl') =>
  defineComponent({ setup: () => () => h('div', { dir, class: 'w-80' }, [h(example)]) })

const fields: [string, Component, string][] = [
  ['Input', InputDefault, 'input'],
  ['NumberInput', NumberInputDefault, 'input'],
  ['PasswordInput', PasswordInputFilled, 'input'],
  ['Select', SelectDefault, '[role=combobox]'],
  ['MultiSelect with a search field and no chip', MultiSelectLoadMore, '[data-control]']
]

describe.each(['ltr', 'rtl'] as const)('field text starts on one edge in %s', (dir) => {
  it.each(fields)('%s', async (_name, example, selector) => {
    const { container } = render(inDirection(example, dir))
    await frame()
    const field = container.querySelector(selector)!
    expect(textInset(boxOf(field), field, dir === 'rtl')).toBeCloseTo(13, 0)
  })
})

it.each([
  ['summary', false],
  ['summary', true],
  ['chips', true]
] as const)(
  'keeps 8px between the leading icon and the text of a %s MultiSelect (searchable: %s)',
  async (variant, searchable) => {
    const { container } = render(
      defineComponent({
        setup: () => () =>
          h(MultiSelectRoot as Component, { variant, searchable, placeholder: 'Domains' }, () =>
            h(
              MultiSelect.Trigger,
              { 'aria-label': 'Domains' },
              { leading: () => h('i', { class: 'az az-globe', 'data-mark': '' }) }
            )
          )
      })
    )
    await frame()
    const icon = container.querySelector('[data-mark]')!.getBoundingClientRect()
    const text = container.querySelector('[data-control], [data-testid$=__value]')!
    const gap = text.getBoundingClientRect().left + px(getComputedStyle(text).paddingInlineStart)
    expect(gap - icon.right).toBeCloseTo(8, 0)
  }
)

it('PhoneInput insets the number like InputGroup.Input', () => {
  const { container } = render(PhoneInput, { attrs: { 'aria-label': 'Phone' } })
  expect(getComputedStyle(container.querySelector('input[type=tel]')!).paddingInlineStart).toBe(
    '12px'
  )
})

describe('a disabled InputGroup is disabled across its whole width', () => {
  it('shows the disabled fill and text colour in every addon', async () => {
    const { container } = render(InputGroupDisabled)
    await frame()
    const group = container.querySelector('[data-slot=input-group]')!
    const addons = [...group.querySelectorAll('[data-slot=input-group-addon]')]
    expect(addons.length).toBeGreaterThan(0)
    for (const addon of addons) {
      expect(getComputedStyle(addon).backgroundColor).toBe('rgba(0, 0, 0, 0)')
      expect(getComputedStyle(addon).color).toBe(getComputedStyle(group).color)
    }
  })

  it('greys the card brand of a disabled PaymentCardForm', async () => {
    const { container } = render(PaymentCardFormDisabled)
    await frame()
    const group = container.querySelector('[data-slot=input-group]')!
    const addon = group.querySelector('[data-slot=input-group-addon]')!
    const brand = addon.querySelector('[data-slot=payment-brand]')!
    expect(getComputedStyle(addon).backgroundColor).toBe('rgba(0, 0, 0, 0)')
    expect(getComputedStyle(brand).color).toBe(getComputedStyle(group).color)
  })
})

it('keeps the formatting toggle on the first row when the format buttons wrap', async () => {
  const Narrow = defineComponent({
    setup: () => () =>
      h('div', { style: 'width: 20rem' }, [h(MarkdownEditor, { ariaLabel: 'Description' })])
  })
  const { container } = render(Narrow)
  const toggle = container.querySelector<HTMLElement>('[data-tool=show-formatting]')!
  if (toggle.getAttribute('aria-pressed') !== 'true') await fireEvent.click(toggle)
  await nextTick()
  await expect
    .poll(() => {
      const tops = [...container.querySelectorAll('[data-slot=toolbar-group]')].map((group) =>
        Math.round(group.getBoundingClientRect().top)
      )
      return new Set(tops).size
    })
    .toBeGreaterThan(1)
  await expect
    .poll(() => {
      const first = container.querySelector('[data-slot=toolbar-group]')!.getBoundingClientRect()
      return Math.abs(toggle.getBoundingClientRect().top - first.top)
    })
    .toBeLessThanOrEqual(1)
})
