import userEvent from '@testing-library/user-event'
import { render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import Default from '../../../../examples/payment-card-form/default.vue'
import Disabled from '../../../../examples/payment-card-form/disabled.vue'
import ErrorExample from '../../../../examples/payment-card-form/error.vue'
import Sizes from '../../../../examples/payment-card-form/sizes.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { detectBrand, formatNumber, passesLuhn } from './lib/card-brand'
import { cardProblem } from './lib/card-value'
import PaymentCardForm, {
  type PaymentCardFormProps,
  type PaymentCardFormSummary,
  type PaymentCardFormValue
} from './payment-card-form.vue'

type Exposed = { validate: () => boolean; reset: () => void; focus: () => void }

const blank = (): PaymentCardFormValue => ({
  number: '',
  expiry: '',
  code: '',
  holder: '',
  country: ''
})

const mount = (props: PaymentCardFormProps = {}, initial: Partial<PaymentCardFormValue> = {}) => {
  const card = ref<PaymentCardFormValue>({ ...blank(), ...initial })
  const summaries: PaymentCardFormSummary[] = []
  const form = ref<Exposed | null>(null)
  const Host = defineComponent({
    setup: () => () =>
      h(PaymentCardForm, {
        ...props,
        ref: form,
        modelValue: card.value,
        'onUpdate:modelValue': (value: PaymentCardFormValue) => {
          card.value = value
        },
        onCardChange: (summary: PaymentCardFormSummary) => summaries.push(summary)
      })
  })
  const result = render(Host)
  return { ...result, card, summaries, form }
}

const field = (container: Element, name: string) =>
  container.querySelector(`[data-field="${name}"]`) as HTMLElement

afterEach(() => {
  document.body.querySelectorAll('[data-testid="select-content"]').forEach((el) => el.remove())
})

describe('PaymentCardForm', () => {
  describe('render', () => {
    it('renders a fieldset named by the legend, with the testid fallback and data-slot', () => {
      const { getByTestId, getByRole } = mount()
      const root = getByTestId('payment-card-form')
      expect(root.tagName).toBe('FIELDSET')
      expect(root.dataset.slot).toBe('payment-card-form')
      expect(getByRole('group', { name: 'Card details' })).toBe(root)
    })

    it('lets a consumer data-testid and legend win', () => {
      const { getByTestId, getByRole } = render(PaymentCardForm, {
        props: { legend: 'New card' },
        attrs: { 'data-testid': 'billing-card' }
      })
      expect(getByTestId('billing-card').tagName).toBe('FIELDSET')
      expect(getByTestId('billing-card__number')).toBeTruthy()
      expect(getByRole('group', { name: 'New card' })).toBeTruthy()
    })

    it('marks each field with data-field and keeps Field its own data-slot', () => {
      const { container } = mount()
      for (const name of ['number', 'expiry', 'code', 'holder', 'country']) {
        expect(field(container, name).dataset.slot).toBe('field')
      }
    })

    it('orders the fields number, expiry, code, name, country', () => {
      const { container } = mount()
      const order = Array.from(container.querySelectorAll('[data-field]')).map(
        (el) => (el as HTMLElement).dataset.field
      )
      expect(order).toEqual(['number', 'expiry', 'code', 'holder', 'country'])
    })

    it('labels the inputs, marks the required ones and sets autofill tokens', () => {
      const { getByLabelText } = mount()
      const number = getByLabelText(/Card number/) as HTMLInputElement
      expect(number.getAttribute('autocomplete')).toBe('cc-number')
      expect(number.getAttribute('inputmode')).toBe('numeric')
      expect(number.getAttribute('dir')).toBe('ltr')
      expect(number.getAttribute('aria-required')).toBe('true')
      expect(number.hasAttribute('name')).toBe(false)
      expect(getByLabelText(/Expiration date/).getAttribute('autocomplete')).toBe('cc-exp')
      expect(getByLabelText(/Security code/).getAttribute('autocomplete')).toBe('cc-csc')
      expect(getByLabelText(/Name on card/).getAttribute('autocomplete')).toBe('cc-name')
      expect(getByLabelText('Country or region').getAttribute('aria-required')).toBeNull()
    })
  })

  describe('props', () => {
    it.each(['small', 'medium', 'large'] as const)('sets data-size %s on the root', (size) => {
      const { getByTestId } = mount({ size })
      expect(getByTestId('payment-card-form').dataset.size).toBe(size)
      expect(getByTestId('payment-card-form__number').closest('[data-size]')).toBeTruthy()
    })

    it('hides the country field when showCountry is false', () => {
      const { container } = mount({ showCountry: false })
      expect(field(container, 'country')).toBeNull()
    })

    it('offers the countryOptions it is given', async () => {
      const user = userEvent.setup()
      const { getByTestId } = mount({
        countryOptions: [
          { value: 'CA', label: 'Canada' },
          { value: 'US', label: 'United States' }
        ]
      })
      await user.click(getByTestId('payment-card-form__country'))
      await waitFor(() =>
        expect(document.body.querySelectorAll('[data-testid="select-item"]')).toHaveLength(2)
      )
    })

    it('offers every region with nothing selected by default, and picks an ISO code', async () => {
      const user = userEvent.setup()
      const { getByTestId, card } = mount()
      expect(getByTestId('payment-card-form__country').textContent).toContain('Select a country')
      await user.click(getByTestId('payment-card-form__country'))
      await waitFor(() =>
        expect(
          document.body.querySelectorAll('[data-testid="select-item"]').length
        ).toBeGreaterThan(200)
      )
      await user.keyboard('Canada')
      await user.keyboard('{Enter}')
      await waitFor(() => expect(card.value.country).toBe('CA'))
    })

    it('shows a message from errors and marks the field invalid', () => {
      const { container } = mount({ errors: { number: 'Your card was declined.' } })
      const number = field(container, 'number')
      expect(number.dataset.invalid).toBeDefined()
      expect(number.textContent).toContain('Your card was declined.')
      expect(number.querySelector('input')?.getAttribute('aria-invalid')).toBe('true')
    })

    it('disables every field when disabled', () => {
      const { getByTestId } = mount({ disabled: true })
      const root = getByTestId('payment-card-form') as HTMLFieldSetElement
      expect(root.disabled).toBe(true)
      expect(root.dataset.disabled).toBeDefined()
      expect((getByTestId('payment-card-form__number') as HTMLInputElement).disabled).toBe(true)
      expect((getByTestId('payment-card-form__country') as HTMLButtonElement).disabled).toBe(true)
    })

    it('does not edit while disabled', async () => {
      const user = userEvent.setup()
      const { getByTestId, card } = mount({ disabled: true })
      await user.type(getByTestId('payment-card-form__number'), '4242')
      expect(card.value.number).toBe('')
    })
  })

  describe('v-model', () => {
    it('keeps the number as digits and groups it by brand', async () => {
      const user = userEvent.setup()
      const { getByTestId, card } = mount()
      const input = getByTestId('payment-card-form__number') as HTMLInputElement
      await user.type(input, '4242-4242 4242.4242')
      expect(card.value.number).toBe('4242424242424242')
      expect(input.value).toBe('4242 4242 4242 4242')
    })

    it('groups American Express 4-6-5 and caps it at 15 digits', async () => {
      const user = userEvent.setup()
      const { getByTestId, card } = mount()
      const input = getByTestId('payment-card-form__number') as HTMLInputElement
      await user.type(input, '3782822463100051234')
      expect(card.value.number).toBe('378282246310005')
      expect(input.value).toBe('3782 822463 10005')
    })

    it('deletes the digit before a group space on Backspace', async () => {
      const user = userEvent.setup()
      const { getByTestId, card } = mount({}, { number: '42424' })
      const input = getByTestId('payment-card-form__number') as HTMLInputElement
      expect(input.value).toBe('4242 4')
      input.focus()
      input.setSelectionRange(5, 5)
      await user.keyboard('{Backspace}')
      expect(card.value.number).toBe('4244')
    })

    it('removes the digit after the caret on Delete', async () => {
      const user = userEvent.setup()
      const { getByTestId, card } = mount({}, { number: '42424' })
      const input = getByTestId('payment-card-form__number') as HTMLInputElement
      input.focus()
      input.setSelectionRange(0, 0)
      await user.keyboard('{Delete}')
      expect(card.value.number).toBe('2424')
      expect(input.value).toBe('2424')
    })

    it('formats the expiration date as MM / YY and stores MM/YY', async () => {
      const user = userEvent.setup()
      const { getByTestId, card } = mount()
      const input = getByTestId('payment-card-form__expiry') as HTMLInputElement
      await user.type(input, '1234')
      expect(card.value.expiry).toBe('12/34')
      expect(input.value).toBe('12 / 34')
    })

    it.each([
      ['12/2039', '12/39'],
      ['01/2030', '01/30'],
      ['1/39', '01/39'],
      ['122039', '12/39'],
      ['12 / 39', '12/39'],
      ['1239', '12/39']
    ])('reads a pasted expiration date %s as %s', async (pasted, expiry) => {
      const user = userEvent.setup()
      const { getByTestId, card } = mount()
      const input = getByTestId('payment-card-form__expiry') as HTMLInputElement
      await user.click(input)
      await user.paste(pasted)
      expect(card.value.expiry).toBe(expiry)
      expect(input.value).toBe(expiry.replace('/', ' / '))
      expect(input.selectionStart).toBe(input.value.length)
    })

    it.each(['12/2039', '122039', '12395'])('reads a typed expiration date %s', async (typed) => {
      const user = userEvent.setup()
      const { getByTestId, card } = mount()
      await user.type(getByTestId('payment-card-form__expiry'), typed)
      expect(card.value.expiry).toBe('12/39')
    })

    it.each(['11', '03'])('replaces a selected month with a typed %s', async (month) => {
      const user = userEvent.setup()
      const { getByTestId, card } = mount({}, { expiry: '12/39' })
      const input = getByTestId('payment-card-form__expiry') as HTMLInputElement
      input.focus()
      input.setSelectionRange(0, 2)
      await user.keyboard(month)
      expect(card.value.expiry).toBe(`${month}/39`)
    })

    it('empties the expiration date with Backspace alone', async () => {
      const user = userEvent.setup()
      const { getByTestId, card } = mount({}, { expiry: '12/27' })
      const input = getByTestId('payment-card-form__expiry')
      const steps: string[] = []
      await user.click(input)
      for (let press = 0; press < 4; press += 1) {
        await user.keyboard('{Backspace}')
        steps.push(card.value.expiry)
      }
      expect(steps).toEqual(['12/2', '12', '1', ''])
    })

    it('deletes the digit after a separator on Delete, at a card group and in the date', async () => {
      const user = userEvent.setup()
      const { getByTestId, card } = mount({}, { number: '42424', expiry: '12/27' })
      const number = getByTestId('payment-card-form__number') as HTMLInputElement
      number.focus()
      number.setSelectionRange(4, 4)
      await user.keyboard('{Delete}')
      expect(card.value.number).toBe('4242')
      const expiry = getByTestId('payment-card-form__expiry') as HTMLInputElement
      expiry.focus()
      expiry.setSelectionRange(2, 2)
      await user.keyboard('{Delete}')
      expect(card.value.expiry).toBe('12/7')
      expect(expiry.selectionStart).toBe(2)
      await user.keyboard('{Delete}{Delete}')
      expect(card.value.expiry).toBe('12')
    })

    it('pads a first month digit from 2 to 9', async () => {
      const user = userEvent.setup()
      const { getByTestId, card } = mount()
      await user.type(getByTestId('payment-card-form__expiry'), '7')
      expect(card.value.expiry).toBe('07')
    })

    it('caps the code at 3 digits for a known brand other than American Express', async () => {
      const user = userEvent.setup()
      const { getByTestId, card } = mount({}, { number: '4242424242424242' })
      await user.type(getByTestId('payment-card-form__code'), '12345')
      expect(card.value.code).toBe('123')
    })

    it('lets the name follow its own text direction only while it holds text', async () => {
      const user = userEvent.setup()
      const { getByTestId } = mount()
      const holder = getByTestId('payment-card-form__holder')
      expect(holder.hasAttribute('dir')).toBe(false)
      await user.type(holder, 'Jane')
      expect(holder.getAttribute('dir')).toBe('auto')
    })

    it('emits a new object on each edit', async () => {
      const user = userEvent.setup()
      const { getByTestId, card } = mount()
      const before = card.value
      await user.type(getByTestId('payment-card-form__holder'), 'J')
      expect(card.value).not.toBe(before)
      expect(card.value.holder).toBe('J')
      expect(before.holder).toBe('')
    })
  })

  describe('card-change', () => {
    it('emits on mount and when brand, last4 or completeness change, never the number', async () => {
      const user = userEvent.setup()
      const { getByTestId, summaries } = mount({ showCountry: false })
      expect(summaries[0]).toEqual({ brand: 'unknown', last4: '', complete: false })
      await user.type(getByTestId('payment-card-form__number'), '4242424242424242')
      expect(summaries.at(-1)).toEqual({ brand: 'visa', last4: '4242', complete: false })
      await user.type(getByTestId('payment-card-form__expiry'), '1239')
      await user.type(getByTestId('payment-card-form__code'), '123')
      await user.type(getByTestId('payment-card-form__holder'), 'Jane Doe')
      expect(summaries.at(-1)).toEqual({ brand: 'visa', last4: '4242', complete: true })
      expect(getByTestId('payment-card-form').dataset.complete).toBeDefined()
      expect(JSON.stringify(summaries)).not.toContain('4242424242424242')
    })

    it('shows the detected brand on the root and the plate', async () => {
      const user = userEvent.setup()
      const { getByTestId } = mount()
      expect(getByTestId('payment-card-form').dataset.brand).toBe('unknown')
      await user.type(getByTestId('payment-card-form__number'), '5555')
      expect(getByTestId('payment-card-form').dataset.brand).toBe('mastercard')
      expect(getByTestId('payment-card-form__brand').dataset.brand).toBe('mastercard')
      expect(getByTestId('payment-card-form__brand').getAttribute('aria-hidden')).toBe('true')
    })

    it('announces a newly detected brand once through the shared announcer', async () => {
      const user = userEvent.setup()
      const { getByTestId } = mount()
      await user.type(getByTestId('payment-card-form__number'), '34')
      await waitFor(() =>
        expect(document.querySelector('[data-azion-announcer]')?.textContent).toBe(
          'American Express card'
        )
      )
    })
  })

  describe('validation', () => {
    it('shows required messages only after validate, and focuses the first invalid field', async () => {
      const { container, form, getByTestId } = mount()
      expect(container.querySelectorAll('[data-invalid]')).toHaveLength(0)
      expect(form.value?.validate()).toBe(false)
      await nextTick()
      expect(field(container, 'number').textContent).toContain('This field is required.')
      expect(field(container, 'holder').dataset.invalid).toBeDefined()
      expect(field(container, 'country').dataset.invalid).toBeUndefined()
      await waitFor(() =>
        expect(document.activeElement).toBe(getByTestId('payment-card-form__number'))
      )
    })

    it('checks a field when it loses focus with a value, and clears the message on edit', async () => {
      const user = userEvent.setup()
      const { container, getByTestId } = mount()
      const input = getByTestId('payment-card-form__number')
      await user.type(input, '4242424242424241')
      await user.tab()
      expect(field(container, 'number').textContent).toContain('Enter a valid card number.')
      await user.type(input, '{Backspace}')
      expect(field(container, 'number').dataset.invalid).toBeUndefined()
    })

    it('rejects a past expiration date and a short code', async () => {
      const { container, form } = mount(
        { showCountry: false },
        { number: '378282246310005', expiry: '01/20', code: '123', holder: 'Jane Doe' }
      )
      expect(form.value?.validate()).toBe(false)
      await nextTick()
      expect(field(container, 'expiry').textContent).toContain('This card has expired.')
      expect(field(container, 'code').textContent).toContain('Enter the 4-digit security code.')
      expect(field(container, 'code').textContent).toContain('front of the card')
    })

    it('returns true for a valid card', () => {
      const { form } = mount(
        {},
        { number: '4242424242424242', expiry: '12/39', code: '123', holder: 'Jane Doe' }
      )
      expect(form.value?.validate()).toBe(true)
    })

    it('reset clears the messages', async () => {
      const { container, form } = mount()
      form.value?.validate()
      await nextTick()
      form.value?.reset()
      await nextTick()
      expect(container.querySelectorAll('[data-field][data-invalid]')).toHaveLength(0)
    })

    it('focus moves to the number field', () => {
      const { form, getByTestId } = mount()
      form.value?.focus()
      expect(document.activeElement).toBe(getByTestId('payment-card-form__number'))
    })
  })

  describe('keyboard', () => {
    it('moves with Tab through number, expiry, code, name and country', async () => {
      const user = userEvent.setup()
      const { getByTestId } = mount()
      getByTestId('payment-card-form__number').focus()
      const order = ['expiry', 'code', 'holder', 'country']
      for (const name of order) {
        await user.tab()
        expect(document.activeElement).toBe(getByTestId(`payment-card-form__${name}`))
      }
      await user.tab({ shift: true })
      expect(document.activeElement).toBe(getByTestId('payment-card-form__holder'))
    })

    it('closes the country list with Esc', async () => {
      const user = userEvent.setup()
      const { getByTestId } = mount()
      await user.click(getByTestId('payment-card-form__country'))
      await waitFor(() => expect(document.body.querySelector('[role="listbox"]')).toBeTruthy())
      await user.keyboard('{Escape}')
      await waitFor(() =>
        expect(getByTestId('payment-card-form__country').getAttribute('aria-expanded')).toBe(
          'false'
        )
      )
    })
  })

  describe('lib', () => {
    it('detects brands by prefix', () => {
      expect(detectBrand('4111')?.id).toBe('visa')
      expect(detectBrand('2221')?.id).toBe('mastercard')
      expect(detectBrand('37')?.id).toBe('amex')
      expect(detectBrand('36')?.id).toBe('diners')
      expect(detectBrand('6011')?.id).toBe('discover')
      expect(detectBrand('3530')?.id).toBe('jcb')
      expect(detectBrand('6200')?.id).toBe('unionpay')
      expect(detectBrand('636368')?.id).toBe('elo')
      expect(detectBrand('606282')?.id).toBe('hipercard')
      expect(detectBrand('9')).toBeUndefined()
    })

    it('groups Diners Club 4-6-4 and checks Luhn', () => {
      expect(formatNumber('30569309025904', detectBrand('3056'))).toBe('3056 930902 5904')
      expect(passesLuhn('4242424242424242')).toBe(true)
      expect(passesLuhn('4242424242424241')).toBe(false)
    })

    it('rejects an out-of-range month', () => {
      const card = { ...blank(), expiry: '13/30' }
      expect(cardProblem('expiry', card, undefined, { year: 2026, month: 12 })).toBe(
        'expiryInvalid'
      )
    })
  })

  describe('examples', () => {
    it.each([
      ['Default', Default],
      ['Sizes', Sizes],
      ['Disabled', Disabled],
      ['Error', ErrorExample]
    ])('%s has no axe violations', async (_name, example) => {
      const { container } = render(example)
      await expectNoA11yViolations(container)
    })

    it('the Default example validates on submit', async () => {
      const user = userEvent.setup()
      const { getByRole, getByTestId } = render(Default)
      await user.click(getByRole('button', { name: 'Update' }))
      await waitFor(() =>
        expect(document.activeElement).toBe(getByTestId('payment-card-form__number'))
      )
    })
  })
})
