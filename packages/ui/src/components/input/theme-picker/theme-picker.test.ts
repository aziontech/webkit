import { render, within } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { defineComponent, ref } from 'vue'

import Default from '../../../../examples/theme-picker/default.vue'
import Disabled from '../../../../examples/theme-picker/disabled.vue'
import WithSettingsRow from '../../../../examples/theme-picker/with-settings-row.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { describeRadioGroupPattern } from '../../../test/patterns'
import Field from '../field/field.vue'
import FieldTitle from '../field/field-title/field-title.vue'
import ThemePicker from './theme-picker.vue'

const radio = (name: string) =>
  document.querySelector<HTMLInputElement>(
    `[data-testid="theme-picker__item"][data-value="${name}"] input`
  )!

describe('ThemePicker', () => {
  it('renders a named radiogroup of three cards, Light, Dark and System, with System chosen', () => {
    const view = render(ThemePicker)
    const group = view.getByRole('radiogroup', { name: 'Theme' })
    expect(group.getAttribute('data-testid')).toBe('theme-picker')
    expect(group.getAttribute('data-slot')).toBe('theme-picker')
    const radios = within(group).getAllByRole('radio')
    expect(radios.map((input) => input.closest('label')?.getAttribute('data-value'))).toEqual([
      'light',
      'dark',
      'system'
    ])
    expect(view.getByRole('radio', { name: 'System' })).toHaveProperty('checked', true)
    const system = radio('system').closest('label')!
    expect(system.hasAttribute('data-checked')).toBe(true)
    expect(system.querySelector('[data-testid="theme-picker__check"]')).toBeTruthy()
    expect(radio('light').closest('label')!.hasAttribute('data-checked')).toBe(false)
  })

  it('draws each preview under its own theme, and both halves on the System card', () => {
    render(ThemePicker)
    const themes = (value: string) =>
      Array.from(radio(value).closest('label')!.querySelectorAll('[data-theme]')).map((layer) =>
        layer.getAttribute('data-theme')
      )
    expect(themes('light')).toEqual(['light'])
    expect(themes('dark')).toEqual(['dark'])
    expect(themes('system')).toEqual(['light', 'dark'])
    const overlay = radio('system').closest('label')!.querySelector('[data-layer="overlay"]')!
    expect(overlay.closest('[aria-hidden="true"]')).toBeTruthy()
  })

  it('emits update:modelValue with the clicked mode', async () => {
    const view = render(ThemePicker, { props: { modelValue: 'system' } })
    await userEvent.click(view.getByRole('radio', { name: 'Dark' }))
    expect(view.emitted('update:modelValue')?.at(-1)).toEqual(['dark'])
  })

  it('round-trips v-model through the example', async () => {
    const view = render(Default)
    await userEvent.click(view.getByRole('radio', { name: 'Light' }))
    expect(view.getByRole('radio', { name: 'Light' })).toHaveProperty('checked', true)
    expect(radio('light').closest('label')!.hasAttribute('data-checked')).toBe(true)
  })

  it('emits nothing while disabled', async () => {
    const view = render(ThemePicker, { props: { disabled: true } })
    const group = view.getByRole('radiogroup')
    expect(group.hasAttribute('data-disabled')).toBe(true)
    for (const input of within(group).getAllByRole('radio')) {
      expect((input as HTMLInputElement).disabled).toBe(true)
      expect(input.closest('label')!.hasAttribute('data-disabled')).toBe(true)
    }
    await userEvent.click(radio('dark'), { force: true })
    expect(view.emitted('update:modelValue')).toBeUndefined()
  })

  it('takes a shared form name, and the consumer data-testid wins', () => {
    const view = render(ThemePicker, {
      props: { name: 'theme' },
      attrs: { 'data-testid': 'account-theme' }
    })
    expect(view.getByTestId('account-theme')).toBeTruthy()
    expect(view.getAllByTestId('account-theme__item')).toHaveLength(3)
    for (const input of view.getAllByRole('radio')) expect(input.getAttribute('name')).toBe('theme')
  })

  it('uses ariaLabel, and leaves the name to a Field label when one names it', async () => {
    const labelled = render(ThemePicker, { props: { ariaLabel: 'Interface theme' } })
    expect(labelled.getByRole('radiogroup', { name: 'Interface theme' })).toBeTruthy()
    labelled.unmount()

    const view = render(
      defineComponent({
        components: { Field, FieldTitle, ThemePicker },
        setup: () => ({ theme: ref('light') }),
        template: `<Field><FieldTitle>Appearance</FieldTitle><ThemePicker v-model="theme" /></Field>`
      })
    )
    await Promise.resolve()
    const group = view.getByRole('radiogroup', { name: 'Appearance' })
    expect(group.hasAttribute('aria-label')).toBe(false)
  })

  it('moves the choice with the arrow keys, mirrored under dir="rtl"', async () => {
    const view = render(
      defineComponent({
        components: { ThemePicker },
        setup: () => ({ theme: ref('light') }),
        template: `<div dir="rtl"><ThemePicker v-model="theme" /></div>`
      })
    )
    radio('light').focus()
    await userEvent.keyboard('{ArrowLeft}')
    expect(view.getByRole('radio', { name: 'Dark' })).toHaveProperty('checked', true)
    expect(document.activeElement).toBe(radio('dark'))
  })

  it('disables every card and keeps the choice in the Disabled example', () => {
    const view = render(Disabled)
    expect(view.getByTestId('theme-picker').hasAttribute('data-disabled')).toBe(true)
    const radios = view.getAllByRole('radio') as HTMLInputElement[]
    expect(radios.every((node) => node.disabled)).toBe(true)
    expect(view.getByRole('radio', { name: 'Dark' })).toHaveProperty('checked', true)
  })

  it('names the group by the row title in the WithSettingsRow example', () => {
    const view = render(WithSettingsRow)
    const group = view.getByRole('radiogroup', { name: 'Theme' })
    expect(group.closest('[data-slot="settings-row"]')).not.toBeNull()
  })

  it('has no axe violations in every example', async () => {
    for (const example of [Default, WithSettingsRow, Disabled]) {
      const view = render(example)
      await expectNoA11yViolations(view.container)
      view.unmount()
    }
  })
})

describeRadioGroupPattern(Default)
