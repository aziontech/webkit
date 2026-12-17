import { render, within } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { defineComponent, ref } from 'vue'

import Default from '../../../../examples/color-swatch-picker/default.vue'
import Disabled from '../../../../examples/color-swatch-picker/disabled.vue'
import Readonly from '../../../../examples/color-swatch-picker/readonly.vue'
import WithSettingsRow from '../../../../examples/color-swatch-picker/with-settings-row.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { describeRadioGroupPattern } from '../../../test/patterns'
import Field from '../field/field.vue'
import FieldTitle from '../field/field-title/field-title.vue'
import ColorSwatchPicker from './color-swatch-picker.vue'

const options = [
  { value: 'orange', label: 'Orange', color: 'rgb(243, 101, 43)' },
  { value: 'teal', label: 'Teal', color: 'var(--chart-series-2)' },
  { value: 'blue', label: 'Blue', color: 'var(--chart-series-1)', disabled: true },
  { value: 'violet', label: 'Violet', color: 'var(--chart-series-3)' }
]

const swatch = (value: string) =>
  document.querySelector<HTMLElement>(`[data-testid$="__swatch"][data-value="${value}"]`)!

describe('ColorSwatchPicker', () => {
  it('renders a radiogroup with one named radio per option, in order', () => {
    const view = render(ColorSwatchPicker, {
      props: { options, modelValue: 'teal' },
      attrs: { 'aria-label': 'Accent color' }
    })
    const group = view.getByRole('radiogroup', { name: 'Accent color' })
    expect(group.getAttribute('data-testid')).toBe('color-swatch-picker')
    expect(group.getAttribute('data-slot')).toBe('color-swatch-picker')
    const radios = within(group).getAllByRole('radio')
    expect(radios.map((input) => input.getAttribute('aria-label'))).toEqual([
      'Orange',
      'Teal',
      'Blue',
      'Violet'
    ])
    expect(view.getByRole('radio', { name: 'Teal' })).toHaveProperty('checked', true)
    expect(swatch('teal').hasAttribute('data-checked')).toBe(true)
    expect(swatch('teal').getAttribute('data-slot')).toBe('color-swatch-picker-swatch')
    expect(swatch('orange').hasAttribute('data-checked')).toBe(false)
  })

  it('draws each fill from the option colour, hidden from assistive technology', () => {
    render(ColorSwatchPicker, { props: { options } })
    const fill = swatch('orange').querySelector<HTMLElement>(
      '[data-testid="color-swatch-picker__fill"]'
    )!
    expect(fill.style.backgroundColor).toBe('rgb(243, 101, 43)')
    expect(fill.getAttribute('aria-hidden')).toBe('true')
    expect(
      swatch('orange').querySelector('[data-testid="color-swatch-picker__control"]')
    ).toBeTruthy()
  })

  it('starts with no choice and emits update:modelValue with the clicked value', async () => {
    const view = render(ColorSwatchPicker, { props: { options } })
    for (const input of view.getAllByRole('radio')) {
      expect((input as HTMLInputElement).checked).toBe(false)
    }
    await userEvent.click(view.getByRole('radio', { name: 'Violet' }))
    expect(view.emitted('update:modelValue')?.at(-1)).toEqual(['violet'])
  })

  it('round-trips v-model through the example', async () => {
    const view = render(Default)
    expect(view.getByRole('radio', { name: 'Blue' })).toHaveProperty('checked', true)
    await userEvent.click(view.getByRole('radio', { name: 'Lime' }))
    expect(view.getByRole('radio', { name: 'Lime' })).toHaveProperty('checked', true)
    expect(swatch('lime').hasAttribute('data-checked')).toBe(true)
  })

  it('disables one option on its own and every option with disabled', async () => {
    const one = render(ColorSwatchPicker, { props: { options } })
    expect(one.getByRole('radio', { name: 'Blue' })).toHaveProperty('disabled', true)
    expect(swatch('blue').hasAttribute('data-disabled')).toBe(true)
    expect(one.getByRole('radio', { name: 'Teal' })).toHaveProperty('disabled', false)
    one.unmount()

    const all = render(ColorSwatchPicker, { props: { options, disabled: true } })
    expect(all.getByRole('radiogroup').hasAttribute('data-disabled')).toBe(true)
    for (const input of all.getAllByRole('radio')) {
      expect((input as HTMLInputElement).disabled).toBe(true)
    }
    await userEvent.click(all.getByRole('radio', { name: 'Teal' }), { force: true })
    expect(all.emitted('update:modelValue')).toBeUndefined()
  })

  it('keeps the choice under readonly while the swatches stay focusable', async () => {
    const view = render(ColorSwatchPicker, {
      props: { options, modelValue: 'orange', readonly: true }
    })
    const group = view.getByRole('radiogroup')
    expect(group.getAttribute('aria-readonly')).toBe('true')
    expect(swatch('orange').hasAttribute('data-readonly')).toBe(true)
    const teal = view.getByRole('radio', { name: 'Teal' }) as HTMLInputElement
    expect(teal.disabled).toBe(false)
    await userEvent.click(teal)
    expect(view.emitted('update:modelValue')).toBeUndefined()
    expect(view.getByRole('radio', { name: 'Orange' })).toHaveProperty('checked', true)
  })

  it('marks required and invalid on the group and every radio', () => {
    const view = render(ColorSwatchPicker, {
      props: { options, required: true, invalid: true }
    })
    const group = view.getByRole('radiogroup')
    expect(group.getAttribute('aria-required')).toBe('true')
    expect(group.hasAttribute('data-required')).toBe(true)
    expect(group.getAttribute('aria-invalid')).toBe('true')
    expect(group.hasAttribute('data-invalid')).toBe(true)
    for (const input of view.getAllByRole('radio')) {
      expect((input as HTMLInputElement).required).toBe(true)
      expect(input.getAttribute('aria-invalid')).toBe('true')
    }
    expect(swatch('orange').hasAttribute('data-invalid')).toBe(true)
  })

  it('takes its name from a Field label and its invalid state from the Field', async () => {
    const view = render(
      defineComponent({
        components: { ColorSwatchPicker, Field, FieldTitle },
        setup: () => ({ accent: ref<string>(), options }),
        template: `<Field invalid><FieldTitle>Accent color</FieldTitle><ColorSwatchPicker v-model="accent" :options="options" /></Field>`
      })
    )
    await Promise.resolve()
    const group = view.getByRole('radiogroup', { name: 'Accent color' })
    expect(group.getAttribute('aria-invalid')).toBe('true')
    expect(swatch('teal').hasAttribute('data-invalid')).toBe(true)
  })

  it('shares a form name, and the consumer data-testid wins', () => {
    const view = render(ColorSwatchPicker, {
      props: { options, name: 'accent' },
      attrs: { 'data-testid': 'org-accent' }
    })
    expect(view.getByTestId('org-accent')).toBeTruthy()
    expect(view.getAllByTestId('org-accent__swatch')).toHaveLength(4)
    for (const input of view.getAllByRole('radio'))
      expect(input.getAttribute('name')).toBe('accent')
  })

  it('moves the choice with the arrow keys, skipping a disabled swatch, mirrored under dir="rtl"', async () => {
    const view = render(
      defineComponent({
        components: { ColorSwatchPicker },
        setup: () => ({ accent: ref('teal'), options }),
        template: `<div dir="rtl"><ColorSwatchPicker v-model="accent" :options="options" aria-label="Accent color" /></div>`
      })
    )
    view.getByRole('radio', { name: 'Teal' }).focus()
    await userEvent.keyboard('{ArrowLeft}')
    expect(view.getByRole('radio', { name: 'Violet' })).toHaveProperty('checked', true)
    expect(document.activeElement).toBe(view.getByRole('radio', { name: 'Violet' }))
  })

  it('renders the Disabled example with every swatch disabled and the choice kept', () => {
    const view = render(Disabled)
    expect(view.getByTestId('color-swatch-picker').hasAttribute('data-disabled')).toBe(true)
    const radios = view.getAllByRole('radio') as HTMLInputElement[]
    radios.forEach((radio) => expect(radio.disabled).toBe(true))
    expect(view.getByRole('radio', { name: 'Teal' })).toHaveProperty('checked', true)
  })

  it('renders the Readonly example: the choice does not move', async () => {
    const view = render(Readonly)
    const group = view.getByRole('radiogroup', { name: 'Accent color' })
    expect(group.getAttribute('aria-readonly')).toBe('true')
    expect(swatch('violet').hasAttribute('data-readonly')).toBe(true)
    await userEvent.click(view.getByRole('radio', { name: 'Teal' }))
    expect(view.getByRole('radio', { name: 'Violet' })).toHaveProperty('checked', true)
    expect(view.getByRole('radio', { name: 'Teal' })).toHaveProperty('checked', false)
  })

  it('has no axe violations in every example', async () => {
    for (const example of [Default, WithSettingsRow, Disabled, Readonly]) {
      const view = render(example)
      await expectNoA11yViolations(view.container)
      view.unmount()
    }
  })
})

describeRadioGroupPattern(Default)
