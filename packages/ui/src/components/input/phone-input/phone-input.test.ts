import '../../../test/reflow.css'

import userEvent from '@testing-library/user-event'
import { fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'

import Default from '../../../../examples/phone-input/default.vue'
import Disabled from '../../../../examples/phone-input/disabled.vue'
import Invalid from '../../../../examples/phone-input/invalid.vue'
import Readonly from '../../../../examples/phone-input/readonly.vue'
import Sizes from '../../../../examples/phone-input/sizes.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { flagStyle, hasFlag, loadFlagSprite } from '../../../utils/country-flags'
import Field from '../field/field.vue'
import FieldLabel from '../field/field-label/field-label.vue'
import { defaultCountries } from './lib/country-data'
import { masksOf } from './lib/phone-mask'
import PhoneInput, { type PhoneInputValue } from './phone-input.vue'

/** The dial-code dropdown Teleports to document.body — query it from there. */
const getContent = () =>
  document.body.querySelector('[data-testid="select-content"]') as HTMLElement | null

const getOptions = () =>
  Array.from(document.body.querySelectorAll('[data-testid="select-item"]')) as HTMLElement[]

const getOption = (label: string) => {
  const option = getOptions().find(
    (item) => item.querySelector('.truncate')?.textContent?.trim() === label
  )
  if (!option) throw new Error(`No option ${label}`)
  return option
}

const optionText = (option: HTMLElement) =>
  [
    option.querySelector('.truncate'),
    option.querySelector('[data-testid="phone-input__dial-code"]')
  ]
    .map((el) => el?.textContent?.trim())
    .join(' ')

const triggerText = (value: HTMLElement) => {
  const trigger = value.closest('[data-testid="select-trigger"]') as HTMLElement
  const dialCode = trigger.querySelector('[data-testid="phone-input__selected-dial-code"]')
  return `${value.textContent?.trim()} ${dialCode?.textContent?.trim()}`
}

const lastPhone = (emitted: Record<string, unknown[]>) => {
  const events = emitted['phone-change'] as PhoneInputValue[][]
  return events[events.length - 1][0]
}

afterEach(() => {
  // Teleported content can outlive a wrapper unmounted mid-transition; remove
  // strays so document.body queries stay deterministic across tests.
  document.body.querySelectorAll('[data-testid="select-content"]').forEach((el) => el.remove())
})

describe('PhoneInput', () => {
  describe('size', () => {
    it('defaults to medium on the root, the group and the dial-code trigger', () => {
      const { getByTestId, getByRole } = render(PhoneInput, {})

      expect(getByTestId('phone-input').dataset.size).toBe('medium')
      expect(getByTestId('phone-input').dataset.size).toBe('medium')
      expect(getByRole('combobox', { name: 'Country dial code' }).dataset.size).toBe('medium')
    })

    it.each(['small', 'large'] as const)(
      'forwards %s to the group and the dial-code trigger',
      (size) => {
        const { getByTestId, getByRole } = render(PhoneInput, {
          props: { size }
        })

        expect(getByTestId('phone-input').dataset.size).toBe(size)
        expect(getByTestId('phone-input').dataset.size).toBe(size)
        expect(getByRole('combobox', { name: 'Country dial code' }).dataset.size).toBe(size)
      }
    )
  })

  describe('internal input semantics', () => {
    it('renders a tel input with inputmode and autocomplete for national numbers', () => {
      const { getByRole } = render(PhoneInput, {})

      const input = getByRole('textbox') as HTMLInputElement
      expect(input.getAttribute('type')).toBe('tel')
      expect(input.getAttribute('inputmode')).toBe('tel')
      expect(input.getAttribute('autocomplete')).toBe('tel-national')
    })

    it('shows no placeholder by default, never the national mask', () => {
      const { getByRole } = render(PhoneInput, {})
      expect(getByRole('textbox').hasAttribute('placeholder')).toBe(false)
    })

    it('forwards an explicit placeholder', () => {
      const { getByRole } = render(PhoneInput, {
        props: { placeholder: 'Your number' }
      })
      expect(getByRole('textbox').getAttribute('placeholder')).toBe('Your number')
    })

    it('falls back to defaultCountry when the country code is unknown', () => {
      const { getByTestId } = render(PhoneInput, {
        props: { country: 'QQ', defaultCountry: 'GB' }
      })
      expect(triggerText(getByTestId('select-trigger__value'))).toBe('United Kingdom +44')
    })

    it('honors a consumer-provided countries list', () => {
      const { getByRole } = render(PhoneInput, {
        props: {
          country: 'XX',
          modelValue: '123456',
          countries: [{ code: 'XX', dialCode: '+99', mask: '###-###', label: 'Testland' }]
        }
      })
      expect((getByRole('textbox') as HTMLInputElement).value).toBe('123-456')
    })
  })

  describe('mask display (modelValue -> formatted value)', () => {
    it('renders the BR mask over the bound digits', () => {
      const { getByRole } = render(PhoneInput, {
        props: { modelValue: '11999999999', country: 'BR' }
      })
      expect((getByRole('textbox') as HTMLInputElement).value).toBe('(11) 99999-9999')
    })

    it('formats a BR landline with the 10-digit mask', () => {
      const { getByRole } = render(PhoneInput, {
        props: { modelValue: '1133334444', country: 'BR' }
      })
      expect((getByRole('textbox') as HTMLInputElement).value).toBe('(11) 3333-4444')
    })

    it('honors a consumer country with several masks', () => {
      const { getByRole } = render(PhoneInput, {
        props: {
          country: 'XX',
          modelValue: '12345',
          countries: [
            { code: 'XX', dialCode: '+99', mask: ['##-###', '###-####'], label: 'Testland' }
          ]
        }
      })
      const input = getByRole('textbox') as HTMLInputElement
      expect(input.value).toBe('12-345')
    })

    it('renders the US mask over the bound digits', () => {
      const { getByRole } = render(PhoneInput, {
        props: { modelValue: '5555550123', country: 'US' }
      })
      expect((getByRole('textbox') as HTMLInputElement).value).toBe('(555) 555-0123')
    })
  })

  describe('update:modelValue — digits only', () => {
    it('emits stripped digits and rewrites the input to the masked value', async () => {
      const { getByRole, emitted } = render(PhoneInput, {})
      const input = getByRole('textbox') as HTMLInputElement

      await fireEvent.update(input, '(415) 5abc')

      const events = emitted()['update:modelValue'] as string[][]
      expect(events).toHaveLength(1)
      expect(events[0]).toEqual(['4155'])
      expect(input.value).toBe('(415) 5')
    })

    it("truncates typed digits to the mask's capacity", async () => {
      const { getByRole, emitted } = render(PhoneInput, {})

      await fireEvent.update(getByRole('textbox'), '41555501000000')

      const events = emitted()['update:modelValue'] as string[][]
      expect(events[0]).toEqual(['4155550100'])
    })

    it.each([
      ['a trunk 0', '07911 123456'],
      ['a pasted dial code', '+44 7911 123456'],
      ['a 00 dial prefix', '0044 7911 123456']
    ])('drops %s from a UK number (A7-R1-17)', async (_name, typed) => {
      const changes: PhoneInputValue[] = []
      const { getByRole } = render(PhoneInput, {
        props: { country: 'GB', 'onPhone-change': (value: PhoneInputValue) => changes.push(value) }
      })
      await fireEvent.update(getByRole('textbox'), typed)
      expect(changes.at(-1)).toMatchObject({ number: '+447911123456', complete: true })
    })

    it('keeps the caret among the digits on an edit in the middle (A7-R1-18)', async () => {
      const { getByRole } = render(PhoneInput, { props: { modelValue: '415555010' } })
      const input = getByRole('textbox') as HTMLInputElement
      input.focus()
      input.setSelectionRange(7, 7)
      await userEvent.keyboard('9')
      expect(input.value).toBe('(415) 595-5010')
      expect(input.selectionStart).toBe(8)
    })

    it('keeps the caret at the end while typing into a controlled field', async () => {
      // The parent's value reaches the prop only on the next render: the caret must not be
      // placed from the stale prop, or it jumps to the start after the first key.
      const Host = defineComponent({
        components: { PhoneInput },
        setup: () => ({ value: ref('') }),
        template: `<PhoneInput :model-value="value" @update:model-value="value = $event" />`
      })
      const { getByRole } = render(Host)
      const input = getByRole('textbox') as HTMLInputElement
      input.focus()
      await userEvent.keyboard('2025550123')
      expect(input.value).toBe('(202) 555-0123')
      expect(input.selectionStart).toBe(input.value.length)
    })

    it('deletes the digit before a separator on Backspace (A7-R1-18)', async () => {
      const { getByRole, emitted } = render(PhoneInput, { props: { modelValue: '4155550100' } })
      const input = getByRole('textbox') as HTMLInputElement
      input.focus()
      input.setSelectionRange(10, 10)
      await userEvent.keyboard('{Backspace}')
      expect((emitted()['update:modelValue'] as string[][]).at(-1)).toEqual(['415550100'])
      expect(input.value).toBe('(415) 550-100')
      expect(input.selectionStart).toBe(8)
    })

    it('deletes the digit after a separator on Delete', async () => {
      const { getByRole, emitted } = render(PhoneInput, { props: { modelValue: '4155550100' } })
      const input = getByRole('textbox') as HTMLInputElement
      const last = () => (emitted()['update:modelValue'] as string[][]).at(-1)
      input.focus()
      input.setSelectionRange(4, 4)
      await userEvent.keyboard('{Delete}')
      expect(last()).toEqual(['415550100'])
      expect(input.selectionStart).toBe(4)
      input.setSelectionRange(0, 0)
      await userEvent.keyboard('{Delete}')
      expect(last()).toEqual(['15550100'])
    })

    describe('a pasted number from another country', () => {
      const paste = async (text: string, props: Record<string, unknown> = {}) => {
        const view = render(PhoneInput, { props })
        const input = view.getByRole('textbox') as HTMLInputElement
        await userEvent.click(input)
        await userEvent.paste(text)
        await nextTick()
        return { input, phone: lastPhone(view.emitted()), emitted: view.emitted() }
      }

      it.each([
        ['+55 11 99998-8888', 'BR', '+5511999988888'],
        ['(+55) 11 99998-8888', 'BR', '+5511999988888'],
        ['0055 11 99998-8888', 'BR', '+5511999988888'],
        ['+44 7911 123456', 'GB', '+447911123456'],
        ['1-415-555-0100', 'US', '+14155550100'],
        ['+1 415 555 0100', 'US', '+14155550100']
      ])('reads %s as a %s number', async (text, country, number) => {
        const { input, phone, emitted } = await paste(text)
        expect(phone).toMatchObject({ country, number, complete: true })
        expect(input.selectionStart).toBe(input.value.length)
        expect(emitted['update:country']).toEqual(country === 'US' ? undefined : [[country]])
      })

      it('keeps the selected country when it shares the dial code', async () => {
        const { phone } = await paste('+1 416 555 0100', { country: 'CA' })
        expect(phone).toMatchObject({ country: 'CA', number: '+14165550100' })
      })

      it('changes nothing when the list has no country with that dial code', async () => {
        const countries = defaultCountries.filter((c) => c.code === 'US' || c.code === 'CA')
        const { input, phone, emitted } = await paste('+55 11 99998-8888', { countries })
        expect(input.value).toBe('')
        expect(phone).toMatchObject({ country: 'US', number: '', complete: false })
        expect(emitted['update:modelValue']).toBeUndefined()
      })

      it('ignores a plus typed before a number', async () => {
        const { getByRole, emitted } = render(PhoneInput, { props: { modelValue: '4155550100' } })
        const input = getByRole('textbox') as HTMLInputElement
        input.focus()
        input.setSelectionRange(0, 0)
        await userEvent.keyboard('+')
        expect(input.value).toBe('(415) 555-0100')
        expect(emitted()['update:country']).toBeUndefined()
      })
    })

    it('clears non-digit input without emitting an unchanged value', async () => {
      const { getByRole, emitted } = render(PhoneInput, {})
      const input = getByRole('textbox') as HTMLInputElement

      await fireEvent.update(input, 'abc')

      expect(emitted()['update:modelValue']).toBeUndefined()
      expect(input.value).toBe('')
    })

    it('switches a BR number from the landline to the mobile mask as it grows', async () => {
      const { getByRole } = render(PhoneInput, { props: { country: 'BR' } })
      const input = getByRole('textbox') as HTMLInputElement

      await fireEvent.update(input, '1199998888')
      expect(input.value).toBe('(11) 9999-8888')

      await fireEvent.update(input, '11999998888')
      expect(input.value).toBe('(11) 99999-8888')
    })
  })

  describe('dial-code select', () => {
    it('names the country combobox itself, not the roleless wrapper', () => {
      const { getByTestId } = render(PhoneInput, {})

      expect(getByTestId('select-trigger').getAttribute('aria-label')).toBe('Country dial code')
      expect(getByTestId('phone-input__country').getAttribute('aria-label')).toBeNull()
    })

    it("shows the selected country's name and dial code in the trigger", () => {
      const { getByTestId } = render(PhoneInput, {})
      expect(triggerText(getByTestId('select-trigger__value'))).toBe('United States +1')
    })

    it('shows the flag before the name and the dial code after it, like a list row', async () => {
      const { getByTestId } = render(PhoneInput, { props: { country: 'BR' } })
      const trigger = getByTestId('select-trigger')
      const flag = getByTestId('phone-input__selected-flag')
      const value = getByTestId('select-trigger__value')
      const dialCode = getByTestId('phone-input__selected-dial-code')

      expect(value.textContent?.trim()).toBe('Brazil')
      expect(flag.getAttribute('data-country')).toBe('BR')
      expect(flag.getAttribute('aria-hidden')).toBe('true')
      expect(dialCode.textContent?.trim()).toBe('+55')
      expect(dialCode.getAttribute('dir')).toBe('ltr')
      expect(trigger.contains(flag) && trigger.contains(dialCode)).toBe(true)
      expect(flag.compareDocumentPosition(value)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
      expect(value.compareDocumentPosition(dialCode)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
      await expect.poll(() => flag.style.backgroundImage).toContain('url(')
    })

    it('keeps the number and the dial codes left-to-right on an RTL page', async () => {
      const { getByTestId } = render(PhoneInput, {})
      expect(getByTestId('phone-input__input').getAttribute('dir')).toBe('ltr')
      await fireEvent.click(getByTestId('select-trigger'))
      expect(
        getOptions()[0].querySelector('[data-testid="phone-input__dial-code"]')?.getAttribute('dir')
      ).toBe('ltr')
    })

    it("shows the picked country's dial code, not its ISO code", () => {
      const { getByTestId } = render(PhoneInput, {
        props: { country: 'US' }
      })
      expect(triggerText(getByTestId('select-trigger__value'))).toBe('United States +1')
    })

    it('lists the built-in countries in alphabetical order, Brazil included', async () => {
      const { getByTestId } = render(PhoneInput, {})
      await fireEvent.click(getByTestId('select-trigger'))
      const labels = getOptions().map(
        (item) => item.querySelector('.truncate')?.textContent?.trim() ?? ''
      )
      expect(labels).toEqual([...labels].sort((a, b) => a.localeCompare(b, 'en')))
      expect(labels).toContain('Brazil')
      expect(labels[0]).toBe('Afghanistan')
    })

    it('opens the Teleported listbox with one option per country', async () => {
      const { getByTestId } = render(PhoneInput, {})

      expect(getContent()).toBeNull()
      await fireEvent.click(getByTestId('select-trigger'))

      const content = getContent()
      expect(content).not.toBeNull()
      expect(content?.querySelector('[role="listbox"]')).not.toBeNull()

      const options = getOptions()
      expect(options).toHaveLength(defaultCountries.length)
      const us = getOption('United States')
      const flag = us.querySelector('[data-testid="phone-input__flag"]')
      expect(flag?.getAttribute('data-country')).toBe('US')
      expect(flag?.getAttribute('aria-hidden')).toBe('true')
      expect(us.querySelector('.truncate')?.textContent?.trim()).toBe('United States')
      expect(us.querySelector('[data-testid="phone-input__dial-code"]')?.textContent?.trim()).toBe(
        '+1'
      )
    })

    it('scrolls a selected country out of view to the top of the list when it opens', async () => {
      const { getByTestId } = render(PhoneInput, { props: { country: 'MX' } })
      await fireEvent.click(getByTestId('select-trigger'))
      await nextTick()
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

      const list = getContent()!.querySelector<HTMLElement>('[role="listbox"]')!
      const listBox = list.getBoundingClientRect()
      const optionBox = getOption('Mexico').getBoundingClientRect()
      const padding = Number.parseFloat(getComputedStyle(list).scrollPaddingTop) || 0

      expect(list.scrollTop).toBeGreaterThan(0)
      expect(Math.abs(optionBox.top - (listBox.top + padding))).toBeLessThanOrEqual(1)
    })

    it('does not scroll the list when the selected country is already in view', async () => {
      const { getByTestId } = render(PhoneInput, { props: { country: 'AL' } })
      await fireEvent.click(getByTestId('select-trigger'))
      await nextTick()
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

      const list = getContent()!.querySelector<HTMLElement>('[role="listbox"]')!
      expect(list.scrollTop).toBe(0)
    })

    it('keeps the check on the selected country, after the dial code', async () => {
      const { getByTestId } = render(PhoneInput, { props: { country: 'BR' } })
      await fireEvent.click(getByTestId('select-trigger'))

      const br = getOption('Brazil')
      const dialCode = br.querySelector('[data-testid="phone-input__dial-code"]')
      const check = br.querySelector('[data-testid="select-item__check"]')
      expect(check).not.toBeNull()
      expect(dialCode?.compareDocumentPosition(check as Node)).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING
      )
    })

    it('emits update:country and re-emits truncated digits when a country is picked', async () => {
      const { getByTestId, emitted } = render(PhoneInput, {
        props: { modelValue: '11999999999', country: 'BR' }
      })

      await fireEvent.click(getByTestId('select-trigger'))
      // US has a mask capacity of 10 digits.
      await fireEvent.click(getOption('United States'))

      expect(emitted()['update:country']).toEqual([['US']])
      const modelEvents = emitted()['update:modelValue'] as string[][]
      expect(modelEvents[modelEvents.length - 1]).toEqual(['1199999999'])
      // single-select closes on pick
      expect(getContent()).toBeNull()
    })

    it('applies the new mask after the country v-model round-trips (Default story)', async () => {
      const { getByTestId, getByRole } = render(Default)

      await fireEvent.click(getByTestId('select-trigger'))
      await fireEvent.click(getOption('United Kingdom'))
      await fireEvent.update(getByRole('textbox'), '7400123456')

      expect((getByRole('textbox') as HTMLInputElement).value).toBe('7400 123456')
    })

    it('disables the trigger and keeps the dropdown closed when disabled', async () => {
      const { getByTestId } = render(PhoneInput, {
        props: { disabled: true }
      })

      const trigger = getByTestId('select-trigger') as HTMLButtonElement
      expect(trigger.disabled).toBe(true)

      await fireEvent.click(trigger)
      expect(getContent()).toBeNull()
    })

    it('keeps the trigger read-only while readonly (dial code cannot change)', async () => {
      const { getByTestId } = render(PhoneInput, {
        props: { readonly: true }
      })

      const trigger = getByTestId('select-trigger') as HTMLButtonElement
      expect(trigger.disabled).toBe(false)
      expect(trigger.hasAttribute('data-disabled')).toBe(false)
      expect(trigger.getAttribute('aria-readonly')).toBe('true')

      await fireEvent.click(trigger)
      expect(getContent()).toBeNull()
      await fireEvent.keyDown(trigger, { key: 'ArrowDown' })
      expect(getContent()).toBeNull()
    })
  })

  describe('phone-change — full number and completeness', () => {
    it('reports the initial state on mount', () => {
      const { emitted } = render(PhoneInput, {})

      expect(emitted()['phone-change']).toEqual([
        [{ country: 'US', dialCode: '+1', digits: '', number: '', complete: false }]
      ])
    })

    it('reports a pre-filled number as complete with its dial code', () => {
      const { emitted } = render(PhoneInput, {
        props: { modelValue: '5555550123', country: 'US' }
      })

      expect(lastPhone(emitted())).toEqual({
        country: 'US',
        dialCode: '+1',
        digits: '5555550123',
        number: '+15555550123',
        complete: true
      })
    })

    it('accepts both BR lengths as complete and rejects anything in between', async () => {
      const { getByRole, emitted } = render(PhoneInput, { props: { country: 'BR' } })
      const input = getByRole('textbox')

      await fireEvent.update(input, '119999888')
      expect(lastPhone(emitted())).toMatchObject({ digits: '119999888', complete: false })

      await fireEvent.update(input, '1133334444')
      expect(lastPhone(emitted())).toMatchObject({ number: '+551133334444', complete: true })

      await fireEvent.update(input, '11999998888')
      expect(lastPhone(emitted())).toMatchObject({ number: '+5511999998888', complete: true })
    })

    it('reports the new country after a pick', async () => {
      const { getByTestId, emitted } = render(PhoneInput, {
        props: { modelValue: '11999999999', country: 'BR' }
      })

      await fireEvent.click(getByTestId('select-trigger'))
      await fireEvent.click(getOption('United States'))

      expect(lastPhone(emitted())).toEqual({
        country: 'US',
        dialCode: '+1',
        digits: '1199999999',
        number: '+11199999999',
        complete: true
      })
    })
  })

  describe('narrow fields', () => {
    const renderAt = (width: number, country: string) =>
      render({
        components: { PhoneInput },
        setup: () => ({ country, width: `${width}px` }),
        template: '<div :style="{ width }"><PhoneInput :country="country" /></div>'
      })

    it.each([
      [254, 'AE'],
      [324, 'VC']
    ])('shows only the flag and dial code at %ipx', (width, code) => {
      const { getByTestId } = renderAt(width, code)
      const value = getByTestId('select-trigger__value')
      expect(getComputedStyle(value).display).toBe('none')
      expect(
        getByTestId('phone-input__selected-flag').getBoundingClientRect().width
      ).toBeGreaterThan(0)
      expect(
        getByTestId('phone-input__selected-dial-code').getBoundingClientRect().width
      ).toBeGreaterThan(0)
      expect(
        getByTestId('phone-input__input').getBoundingClientRect().width
      ).toBeGreaterThanOrEqual(width * 0.5)
    })

    it.each([
      [348, 'AE'],
      [348, 'VC'],
      [600, 'VC']
    ])('shows the name and keeps room for the number at %ipx (%s)', (width, code) => {
      const { getByTestId } = renderAt(width, code)
      const value = getByTestId('select-trigger__value')
      expect(getComputedStyle(value).display).not.toBe('none')
      expect(value.getBoundingClientRect().width).toBeGreaterThan(0)
      const root = getByTestId('phone-input').getBoundingClientRect()
      expect(getByTestId('phone-input__country').getBoundingClientRect().width).toBeLessThanOrEqual(
        root.width * 0.6 + 1
      )
      expect(
        getByTestId('phone-input__input').getBoundingClientRect().width
      ).toBeGreaterThanOrEqual(root.width * 0.39)
    })
  })

  describe('countries', () => {
    it('offers every country and territory with a calling code, once each', () => {
      const codes = defaultCountries.map((c) => c.code)
      expect(codes).toHaveLength(245)
      expect(new Set(codes).size).toBe(codes.length)
      for (const c of defaultCountries) {
        expect(c.code).toMatch(/^[A-Z]{2}$/)
        expect(c.dialCode).toMatch(/^\+[1-9]\d{0,2}$/)
        expect(c.label).not.toMatch(/&|\bSt\.|SAR/)
        expect(hasFlag(c.code)).toBe(true)
        for (const mask of masksOf(c)) expect(mask).toMatch(/^[#()\-.\s]+$/)
      }
    })

    it('keeps every country in alphabetical order, with no pinned shortlist', () => {
      const labels = defaultCountries.map((c) => c.label)
      expect(labels).toEqual([...labels].sort((a, b) => a.localeCompare(b, 'en')))
      expect(labels).toContain('Brazil')
    })

    it.each([
      ['US', '+1'],
      ['CA', '+1'],
      ['JM', '+1'],
      ['GB', '+44'],
      ['JE', '+44'],
      ['BR', '+55'],
      ['RU', '+7'],
      ['KZ', '+7'],
      ['IN', '+91'],
      ['JP', '+81'],
      ['AE', '+971'],
      ['XK', '+383'],
      ['PS', '+970'],
      ['SS', '+211'],
      ['TL', '+670'],
      ['CD', '+243'],
      ['VA', '+39']
    ])('uses %s %s', (code, dialCode) => {
      expect(defaultCountries.find((c) => c.code === code)?.dialCode).toBe(dialCode)
    })

    it('lines every flag up with its row of the sprite', async () => {
      const url = await loadFlagSprite()
      const img = new Image()
      img.src = url
      await img.decode()
      expect(img.naturalWidth).toBe(44)
      const rows = img.naturalHeight / 30 - 1
      expect(Number.isInteger(rows)).toBe(true)
      expect(flagStyle('AC', url)?.backgroundPosition).toBe(`0 ${(1 / rows) * 100}%`)
      expect(flagStyle('ZW', url)?.backgroundPosition).toBe('0 100%')
    })

    it('shows the flag of a country added in 6.0 in the trigger', () => {
      const { getByTestId } = render(PhoneInput, { props: { country: 'XK' } })
      expect(getByTestId('phone-input__selected-flag').getAttribute('data-country')).toBe('XK')
      expect(triggerText(getByTestId('select-trigger__value'))).toBe('Kosovo +383')
    })

    it('starts on the United States by default', () => {
      const { emitted } = render(PhoneInput, {})
      expect(lastPhone(emitted()).country).toBe('US')
    })

    it('starts on defaultCountry while v-model:country holds no value', () => {
      const { getByTestId, emitted } = render(PhoneInput, {
        props: { defaultCountry: 'GB' }
      })
      expect(triggerText(getByTestId('select-trigger__value'))).toBe('United Kingdom +44')
      expect(lastPhone(emitted()).country).toBe('GB')
    })

    it('lets a bound v-model:country win over defaultCountry', () => {
      const { emitted } = render(PhoneInput, { props: { defaultCountry: 'GB', country: 'BR' } })
      expect(lastPhone(emitted()).country).toBe('BR')
    })

    it('falls back to US when defaultCountry is not in the list', () => {
      const { emitted } = render(PhoneInput, { props: { defaultCountry: 'QQ' } })
      expect(lastPhone(emitted()).country).toBe('US')
    })

    it('moves off defaultCountry when the user picks another country', async () => {
      const { getByTestId, emitted } = render(PhoneInput, { props: { defaultCountry: 'GB' } })
      await fireEvent.click(getByTestId('select-trigger'))
      await fireEvent.click(getOption('Brazil'))
      expect(emitted()['update:country']).toEqual([['BR']])
      expect(triggerText(getByTestId('select-trigger__value'))).toBe('Brazil +55')
    })

    it('changes country without a v-model:country binding', async () => {
      const { getByTestId, getByRole } = render(PhoneInput, {})

      await fireEvent.click(getByTestId('select-trigger'))
      await fireEvent.click(getOption('Brazil'))
      await fireEvent.update(getByRole('textbox'), '11999998888')

      expect(triggerText(getByTestId('select-trigger__value'))).toBe('Brazil +55')
      expect((getByRole('textbox') as HTMLInputElement).value).toBe('(11) 99999-8888')
    })
  })

  describe('dial-code search', () => {
    const getSearch = () =>
      document.body.querySelector('[data-testid="phone-input__search"]') as HTMLInputElement | null

    it('focuses the search box when the list opens', async () => {
      const { getByTestId } = render(PhoneInput, {})

      await fireEvent.click(getByTestId('select-trigger'))

      expect(getSearch()).not.toBeNull()
      expect(document.activeElement).toBe(getSearch())
    })

    it('filters by country name ignoring case and accents', async () => {
      const { getByTestId } = render(PhoneInput, {})

      await fireEvent.click(getByTestId('select-trigger'))
      await fireEvent.update(getSearch() as HTMLInputElement, 'MÉX')

      expect(getOptions().map(optionText)).toEqual(['Mexico +52'])
    })

    it('filters by dial code with or without the plus sign', async () => {
      const { getByTestId } = render(PhoneInput, {})

      await fireEvent.click(getByTestId('select-trigger'))
      await fireEvent.update(getSearch() as HTMLInputElement, '+55')
      expect(getOptions().map(optionText)).toEqual(['Brazil +55'])

      await fireEvent.update(getSearch() as HTMLInputElement, '351')
      expect(getOptions().map(optionText)).toEqual(['Portugal +351'])
    })

    it('shows the empty label when nothing matches', async () => {
      const { getByTestId } = render(PhoneInput, {
        props: { noMatch: 'Nenhum país' }
      })

      await fireEvent.click(getByTestId('select-trigger'))
      await fireEvent.update(getSearch() as HTMLInputElement, 'zzz')

      expect(getOptions()).toHaveLength(0)
      const listState = document.body.querySelector('[data-testid="select-content__list-state"]')
      expect(listState?.textContent).toContain('Nenhum país')
      expect(listState?.closest('[role="listbox"]')).toBeNull()
      const listbox = document.body.querySelector('[role="listbox"]')
      expect(listbox?.textContent ?? '').not.toContain('Nenhum país')
    })

    it('announces how many countries match, and the no-match text when none does', async () => {
      const spoken = () => document.querySelector('[data-azion-announcer]')?.textContent ?? ''
      const { getByTestId } = render(PhoneInput, { props: { noMatch: 'Nothing here' } })

      await fireEvent.click(getByTestId('select-trigger'))
      await fireEvent.update(getSearch() as HTMLInputElement, 'portug')
      expect(spoken()).toBe('1 country')

      await fireEvent.update(getSearch() as HTMLInputElement, 'united')
      expect(spoken()).toMatch(/^\d+ countries$/)

      await fireEvent.update(getSearch() as HTMLInputElement, 'zzz')
      await waitFor(() => expect(spoken()).toBe('Nothing here'))
      expect(document.body.querySelector('[data-slot="no-match"]')).toBeNull()
      document.querySelector('[data-azion-announcer]')?.remove()
    })

    it('marks its parts with data-slot', () => {
      const { getByTestId } = render(PhoneInput)
      expect(getByTestId('phone-input__input').getAttribute('data-slot')).toBe('input')
      expect(getByTestId('phone-input__selected-dial-code').getAttribute('data-slot')).toBe(
        'dial-code'
      )
    })

    it('picks the first match on Enter and moves focus to the number', async () => {
      const { getByTestId, getByRole, emitted } = render(PhoneInput, {
        props: { country: 'US' }
      })

      await fireEvent.click(getByTestId('select-trigger'))
      await fireEvent.update(getSearch() as HTMLInputElement, 'bra')
      await fireEvent.keyDown(getSearch() as HTMLInputElement, { key: 'Enter' })

      expect(emitted()['update:country']).toEqual([['BR']])
      expect(getContent()).toBeNull()
      expect(document.activeElement).toBe(getByRole('textbox'))
    })

    it('moves the highlight with the arrows while focus stays in the search', async () => {
      const { getByTestId, emitted } = render(PhoneInput, {
        props: { country: 'US' }
      })

      await fireEvent.click(getByTestId('select-trigger'))
      await fireEvent.keyDown(getSearch() as HTMLInputElement, { key: 'ArrowDown' })
      await fireEvent.keyDown(getSearch() as HTMLInputElement, { key: 'ArrowDown' })

      expect(document.activeElement).toBe(getSearch())
      await fireEvent.keyDown(getSearch() as HTMLInputElement, { key: 'Enter' })
      expect(emitted()['update:country']).toEqual([['UZ']])
    })

    it('opens with the typed letter when typing on the closed trigger', async () => {
      const { getByTestId } = render(PhoneInput, {})

      await fireEvent.keyDown(getByTestId('select-trigger'), { key: 'p' })

      expect(getSearch()?.value).toBe('p')
      const matches = getOptions().map(optionText)
      expect(matches).toContain('Pakistan +92')
      expect(matches).toContain('Paraguay +595')
      expect(matches).toContain('Puerto Rico +1')
      expect(matches.filter((text) => !/(^|\s)P/.test(text))).toEqual([])
    })

    it('clears the search when the list closes', async () => {
      const { getByTestId } = render(PhoneInput, {})

      await fireEvent.click(getByTestId('select-trigger'))
      await fireEvent.update(getSearch() as HTMLInputElement, 'chi')
      await fireEvent.keyDown(getSearch() as HTMLInputElement, { key: 'Escape' })
      await fireEvent.click(getByTestId('select-trigger'))

      expect(getSearch()?.value).toBe('')
      expect(getOptions()).toHaveLength(defaultCountries.length)
    })

    it('does not open or change the country from a letter typed while readonly', async () => {
      const { getByTestId, emitted } = render(PhoneInput, {
        props: { country: 'BR', readonly: true }
      })

      await fireEvent.keyDown(getByTestId('select-trigger'), { key: 'p' })

      expect(getSearch()).toBeNull()
      expect(emitted()['update:country']).toBeUndefined()
    })
  })

  describe('suppression (disabled / readonly)', () => {
    it('does not emit update:modelValue when disabled and the user tries to type', async () => {
      const { getByRole, emitted } = render(PhoneInput, {
        props: { disabled: true }
      })
      const input = getByRole('textbox') as HTMLInputElement

      expect(input.disabled).toBe(true)
      await userEvent.type(input, '119')

      expect(emitted()['update:modelValue']).toBeUndefined()
      expect(input.value).toBe('')
    })

    it('does not emit update:modelValue when readonly and the user tries to type', async () => {
      const { getByRole, emitted } = render(PhoneInput, {
        props: { modelValue: '4155550100', readonly: true }
      })
      const input = getByRole('textbox') as HTMLInputElement

      expect(input.readOnly).toBe(true)
      await userEvent.type(input, '123')

      expect(emitted()['update:modelValue']).toBeUndefined()
      expect(input.value).toBe('(415) 555-0100')
    })
  })

  describe('required / invalid / disabled reflection', () => {
    it('marks input, root, group and label for the required state', () => {
      const { getByTestId, getByRole } = render(PhoneInput, {
        props: { required: true }
      })

      const input = getByRole('textbox') as HTMLInputElement
      expect(input.required).toBe(true)
      expect(input.getAttribute('aria-required')).toBe('true')
      expect(getByTestId('phone-input').getAttribute('data-required')).toBe('true')
      expect(getByTestId('phone-input').getAttribute('data-required')).toBe('true')
    })

    it('marks input, root and group for the invalid state', () => {
      const { getByTestId, getByRole } = render(PhoneInput, {
        props: { invalid: true }
      })

      expect(getByRole('textbox').getAttribute('aria-invalid')).toBe('true')
      expect(getByTestId('phone-input').getAttribute('data-invalid')).toBe('true')
      expect(getByTestId('phone-input').getAttribute('data-invalid')).toBe('true')
    })

    it('disables the native input and marks root and group when disabled', () => {
      const { getByTestId, getByRole } = render(PhoneInput, {
        props: { disabled: true }
      })

      expect((getByRole('textbox') as HTMLInputElement).disabled).toBe(true)
      expect(getByTestId('phone-input').getAttribute('data-disabled')).toBe('true')
      expect(getByTestId('phone-input').getAttribute('data-disabled')).toBe('true')
    })
  })

  describe('field integration', () => {
    it('takes its id, description and state from an enclosing Field', async () => {
      const { getByLabelText, getByTestId } = render(Default)
      await nextTick()
      const input = getByLabelText(/Phone/) as HTMLInputElement
      expect(input.getAttribute('type')).toBe('tel')
      expect(input.required).toBe(true)
      expect(input.getAttribute('aria-describedby')).toBe(getByTestId('field-description').id)
    })
  })

  describe('a11y (axe)', () => {
    it('has no violations in the Default example', async () => {
      const { container } = render(Default)
      await nextTick()
      await expectNoA11yViolations(container)
    })

    it('has no violations while disabled', async () => {
      const { container } = render(
        defineComponent({
          components: { Field, FieldLabel, PhoneInput },
          template: '<Field disabled><FieldLabel>Phone</FieldLabel><PhoneInput /></Field>'
        })
      )
      await nextTick()
      expect((container.querySelector('input[type=tel]') as HTMLInputElement).disabled).toBe(true)
      await expectNoA11yViolations(container)
    })
  })

  describe('documented examples', () => {
    it('renders the Default example with a dial-code trigger and the masked input', async () => {
      const { getByTestId, getByLabelText } = render(Default)
      const input = getByLabelText(/Phone/) as HTMLInputElement

      expect(getByTestId('phone-input')).toBeTruthy()
      expect(getByTestId('select-trigger').getAttribute('role')).toBe('combobox')
      expect(input.hasAttribute('placeholder')).toBe(false)

      await fireEvent.update(input, '4155550100')
      expect(input.value).toBe('(415) 555-0100')
    })

    it('renders the Sizes example with one field per size, in scale order', () => {
      const { getAllByTestId } = render(Sizes)
      expect(getAllByTestId('phone-input').map((root) => root.dataset.size)).toEqual([
        'small',
        'medium',
        'large'
      ])
    })

    it('renders the Disabled example with the number and the dial code disabled', async () => {
      const { getByTestId, getByLabelText, container } = render(Disabled)
      await nextTick()
      expect(getByTestId('phone-input').getAttribute('data-disabled')).toBe('true')
      expect((getByLabelText(/Phone/) as HTMLInputElement).disabled).toBe(true)
      expect((getByTestId('select-trigger') as HTMLButtonElement).disabled).toBe(true)
      await expectNoA11yViolations(container)
    })

    it('renders the Readonly example: the number stays focusable and does not change', async () => {
      const { getByLabelText, getByTestId, container } = render(Readonly)
      await nextTick()
      const input = getByLabelText(/Phone/) as HTMLInputElement
      expect(input.readOnly).toBe(true)
      expect(input.disabled).toBe(false)
      expect(input.value).toBe('(415) 555-0100')
      const trigger = getByTestId('select-trigger') as HTMLButtonElement
      expect(trigger.disabled).toBe(false)
      expect(trigger.getAttribute('aria-readonly')).toBe('true')
      await userEvent.type(input, '9')
      expect(input.value).toBe('(415) 555-0100')
      await expectNoA11yViolations(container)
    })

    it('renders the Invalid example with aria-invalid and the error', async () => {
      const { getByLabelText, getByTestId, getByText, container } = render(Invalid)
      await nextTick()
      expect(getByTestId('phone-input').getAttribute('data-invalid')).toBe('true')
      expect(getByLabelText(/Phone/).getAttribute('aria-invalid')).toBe('true')
      expect(getByText(/Enter the full number/)).toBeTruthy()
      await expectNoA11yViolations(container)
    })
  })

  describe('test ids', () => {
    it('falls back to phone-input on the root and lets a passed data-testid win', () => {
      const view = render(PhoneInput)
      expect(view.getByTestId('phone-input')).toBeTruthy()
      view.unmount()
      const custom = render(PhoneInput, { attrs: { 'data-testid': 'contact-phone' } })
      expect(custom.getByTestId('contact-phone')).toBeTruthy()
      expect(custom.queryByTestId('phone-input')).toBeNull()
    })
  })

  describe('native form submit', () => {
    it('submits the E.164 number under its name and keeps the name off the visible input', () => {
      const { getByTestId } = render({
        components: { PhoneInput },
        template:
          '<form data-testid="form"><PhoneInput model-value="4155550100" country="US" name="phone" aria-label="Phone" /></form>'
      })
      const form = getByTestId('form') as HTMLFormElement
      expect(new FormData(form).getAll('phone')).toEqual(['+14155550100'])
      expect(getByTestId('phone-input__input').hasAttribute('name')).toBe(false)
    })
  })

  describe('touch target', () => {
    const showTouchTargets = () => {
      const style = document.createElement('style')
      style.textContent = '[data-slot="touch-target"] { display: block !important; }'
      document.head.append(style)
      return () => style.remove()
    }

    it('lets the number field hit area reach past the group frame', () => {
      const restore = showTouchTargets()
      const { getByTestId } = render({
        components: { PhoneInput },
        template: '<div style="padding: 48px"><PhoneInput country="US" aria-label="Phone" /></div>'
      })
      const input = getByTestId('phone-input__input')
      const touch = getByTestId('phone-input__touch-target')
      const box = input.getBoundingClientRect()
      expect(touch.getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
      const x = box.left + box.width / 2
      expect(document.elementFromPoint(x, box.top - 4)).toBe(touch)
      expect(document.elementFromPoint(x, box.bottom + 4)).toBe(touch)
      restore()
    })

    it('names the number field, not the wrapper, from aria-label outside a Field', async () => {
      const { getByTestId, getByRole, container } = render(PhoneInput, {
        attrs: { 'aria-label': 'Phone number' }
      })
      expect(getByRole('textbox', { name: 'Phone number' })).toBe(getByTestId('phone-input__input'))
      expect(getByTestId('phone-input').getAttribute('aria-label')).toBeNull()
      await expectNoA11yViolations(container)
    })

    it('focuses the number field when the touch target is pressed', () => {
      const { getByTestId } = render(PhoneInput, { attrs: { 'aria-label': 'Phone' } })
      const touch = getByTestId('phone-input__touch-target')
      const notPrevented = touch.dispatchEvent(
        new MouseEvent('mousedown', { bubbles: true, cancelable: true })
      )
      expect(notPrevented).toBe(false)
      expect(document.activeElement).toBe(getByTestId('phone-input__input'))
    })

    it('does not focus a disabled number field from the touch target', () => {
      const { getByTestId } = render(PhoneInput, {
        props: { disabled: true },
        attrs: { 'aria-label': 'Phone' }
      })
      fireEvent.mouseDown(getByTestId('phone-input__touch-target'))
      expect(document.activeElement).not.toBe(getByTestId('phone-input__input'))
    })

    it('rounds the dial-code trigger to the inner group corner instead of clipping it', () => {
      const { getByTestId } = render(PhoneInput, { attrs: { 'aria-label': 'Phone' } })
      const group = getByTestId('phone-input')
      const trigger = group.querySelector('button') as HTMLElement
      const radius = getComputedStyle(group).borderStartStartRadius
      expect(getComputedStyle(group).overflow).toBe('visible')
      expect(radius).not.toBe('0px')
      const inner = `${parseFloat(radius) - 1}px`
      expect(getComputedStyle(trigger).borderStartStartRadius).toBe(inner)
      expect(getComputedStyle(trigger).borderStartEndRadius).toBe('0px')
      const input = getByTestId('phone-input__input')
      expect(getComputedStyle(input).borderStartEndRadius).toBe(inner)
      expect(getComputedStyle(input).borderStartStartRadius).toBe('0px')
    })
  })
})
