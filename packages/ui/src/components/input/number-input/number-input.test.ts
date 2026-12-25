import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { type Component, defineComponent, h, nextTick, ref } from 'vue'

import Default from '../../../../examples/number-input/default.vue'
import Disabled from '../../../../examples/number-input/disabled.vue'
import Invalid from '../../../../examples/number-input/invalid.vue'
import Optional from '../../../../examples/number-input/optional.vue'
import Sizes from '../../../../examples/number-input/sizes.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { hostable } from '../../../test/hostable'
import { pasteEvent } from '../../../test/paste-event'
import { describeSpinbuttonPattern } from '../../../test/patterns'
import Field from '../field/field.vue'
import FieldError from '../field/field-error/field-error.vue'
import NumberInputRoot from './number-input.vue'

const describedText = (control: Element) =>
  (control.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .map((id) => (id ? document.getElementById(id)?.textContent?.trim() : ''))
    .join(' ')

const NumberInput = hostable(NumberInputRoot)

describe('NumberInput', () => {
  it('renders the input with the default data-testid and type=number', () => {
    const { getByTestId } = render(NumberInput)
    const input = getByTestId('number-input')
    expect(input).toBeTruthy()
    expect(input.tagName).toBe('INPUT')
    expect(input.getAttribute('type')).toBe('number')
  })

  it('honours a consumer-provided data-testid', () => {
    const { getByTestId } = render(NumberInput, {
      attrs: { 'data-testid': 'quantity-field' }
    })
    expect(getByTestId('quantity-field')).toBeTruthy()
  })

  it('reflects modelValue onto the input value', () => {
    const { getByTestId } = render(NumberInput, { props: { modelValue: 7 } })
    expect((getByTestId('number-input') as HTMLInputElement).value).toBe('7')
  })

  it('renders the placeholder', () => {
    const { getByTestId } = render(NumberInput, { props: { placeholder: 'Quantity' } })
    expect(getByTestId('number-input').getAttribute('placeholder')).toBe('Quantity')
  })

  describe('v-model / typing', () => {
    const typed = async (keys: string) => {
      const value = ref<number | null>(null)
      const Host = defineComponent({
        setup: () => () =>
          h(NumberInput, {
            modelValue: value.value,
            nullable: true,
            'onUpdate:modelValue': (next: number | null) => (value.value = next)
          })
      })
      const { getByTestId } = render(Host)
      const input = getByTestId('number-input') as HTMLInputElement
      await userEvent.click(input)
      if (keys) await userEvent.keyboard(keys)
      return { input, value }
    }

    it('reads a typed comma as the decimal point instead of dropping it', async () => {
      const { input, value } = await typed('12,5')
      expect(input.value).toBe('12.5')
      expect(value.value).toBe(12.5)
    })

    it('ignores a second decimal separator', async () => {
      const { value } = await typed('12.5,7')
      expect(value.value).toBe(12.57)
    })

    it('reads a pasted amount with a decimal comma', async () => {
      const { input, value } = await typed('')
      const clipboardData = new DataTransfer()
      clipboardData.setData('text', '1234,56')
      input.dispatchEvent(pasteEvent(clipboardData))
      await nextTick()
      expect(value.value).toBe(1234.56)
    })

    it('emits update:modelValue with the numeric value on input', async () => {
      const { getByTestId, emitted } = render(NumberInput, { props: { modelValue: 0 } })
      const input = getByTestId('number-input') as HTMLInputElement

      await fireEvent.update(input, '5')

      const events = emitted()['update:modelValue']
      expect(events).toBeTruthy()
      expect(events[events.length - 1]).toEqual([5])
    })

    it('emits change with the numeric value on the change event', async () => {
      const { getByTestId, emitted } = render(NumberInput, { props: { modelValue: 0 } })
      const input = getByTestId('number-input') as HTMLInputElement

      input.value = '8'
      await fireEvent.change(input)

      const events = emitted()['change']
      expect(events).toBeTruthy()
      expect(events[events.length - 1]).toEqual([8])
    })

    it('clamps a typed value above max down to max on commit, not while typing', async () => {
      const { getByTestId, emitted } = render(NumberInput, {
        props: { modelValue: 0, max: 10 }
      })
      const input = getByTestId('number-input') as HTMLInputElement

      await fireEvent.update(input, '50')
      expect(emitted()['update:modelValue']).toBeUndefined()
      expect(input.value).toBe('50')
      await fireEvent.change(input)

      const events = emitted()['update:modelValue']
      expect(events[events.length - 1]).toEqual([10])
      expect(emitted()['change']).toEqual([[10]])
      expect(input.value).toBe('10')
    })

    it('clamps a typed value below min up to min on commit', async () => {
      const { getByTestId, emitted } = render(NumberInput, {
        props: { modelValue: 5, min: 2 }
      })
      const input = getByTestId('number-input') as HTMLInputElement

      await fireEvent.update(input, '-4')
      await fireEvent.change(input)

      const events = emitted()['update:modelValue']
      expect(events[events.length - 1]).toEqual([2])
    })

    it('falls back to min when the input is committed empty (empty -> NaN)', async () => {
      const { getByTestId, emitted } = render(NumberInput, {
        props: { modelValue: 5, min: 3 }
      })
      const input = getByTestId('number-input') as HTMLInputElement

      await fireEvent.update(input, '')
      expect(input.value).toBe('')
      await fireEvent.change(input)

      const events = emitted()['update:modelValue']
      expect(events[events.length - 1]).toEqual([3])
      expect(input.value).toBe('3')
    })

    it('falls back to 0 when the input is committed empty and no min is set', async () => {
      const { getByTestId, emitted } = render(NumberInput, { props: { modelValue: 5 } })
      const input = getByTestId('number-input') as HTMLInputElement

      await fireEvent.update(input, '')
      await fireEvent.change(input)

      const events = emitted()['update:modelValue']
      expect(events[events.length - 1]).toEqual([0])
    })

    const controlled = (props: Record<string, unknown>) => {
      const value = ref<number>(50)
      const Host = defineComponent({
        setup: () => () =>
          h(NumberInput, {
            ...props,
            modelValue: value.value,
            'onUpdate:modelValue': (next: number) => (value.value = next)
          })
      })
      const input = render(Host).getByTestId('number-input') as HTMLInputElement
      return { input, value }
    }

    it('lets a value below min be typed digit by digit (A7-R1-1)', async () => {
      const { input, value } = controlled({ min: 10 })
      await userEvent.click(input)
      input.select()
      await userEvent.keyboard('2')
      expect(input.value).toBe('2')
      expect(value.value).toBe(50)
      await userEvent.keyboard('5')
      expect(input.value).toBe('25')
      expect(value.value).toBe(25)
    })

    it('lets a negative number be typed over a selected value (A7-R1-1)', async () => {
      const { input, value } = controlled({})
      await userEvent.click(input)
      input.select()
      await userEvent.keyboard('-')
      expect(value.value).toBe(50)
      await userEvent.keyboard('5')
      expect(input.value).toBe('-5')
      expect(value.value).toBe(-5)
    })
  })

  describe('uncontrolled and controlled v-model', () => {
    it('keeps its own value across spinner clicks when no v-model is bound', async () => {
      const { getByTestId, getByLabelText, emitted } = render(NumberInput, {
        props: { step: 2 }
      })
      await fireEvent.click(getByLabelText('Increment'))
      await fireEvent.click(getByLabelText('Increment'))
      await nextTick()
      expect(emitted()['update:modelValue']).toEqual([[2], [4]])
      expect((getByTestId('number-input') as HTMLInputElement).value).toBe('4')
    })

    it('round-trips a controlled v-model, clamped on the way out', async () => {
      const value = ref(3)
      const Host = defineComponent({
        setup: () => () =>
          h(NumberInput, {
            modelValue: value.value,
            max: 10,
            'onUpdate:modelValue': (next: number) => {
              value.value = next
            }
          })
      })
      const { getByTestId, getByLabelText } = render(Host)
      const input = getByTestId('number-input') as HTMLInputElement
      expect(input.value).toBe('3')
      await fireEvent.click(getByLabelText('Increment'))
      expect(value.value).toBe(4)
      await fireEvent.update(input, '42')
      await fireEvent.change(input)
      expect(value.value).toBe(10)
      value.value = 6
      await nextTick()
      expect(input.value).toBe('6')
    })
  })

  describe('nullable', () => {
    it('emits null on update:modelValue when a nullable field is cleared', async () => {
      const { getByTestId, emitted } = render(NumberInput, {
        props: { modelValue: 8080, nullable: true, min: 1 }
      })
      const input = getByTestId('number-input') as HTMLInputElement

      await fireEvent.update(input, '')

      const events = emitted()['update:modelValue']
      expect(events[events.length - 1]).toEqual([null])
    })

    it('emits change with null when a nullable field is committed empty', async () => {
      const { getByTestId, emitted } = render(NumberInput, {
        props: { modelValue: 8080, nullable: true }
      })
      const input = getByTestId('number-input') as HTMLInputElement

      input.value = ''
      await fireEvent.change(input)

      const events = emitted()['change']
      expect(events[events.length - 1]).toEqual([null])
    })

    it('renders a null value as an empty field with the placeholder', () => {
      const { getByTestId } = render(NumberInput, {
        props: { modelValue: null, nullable: true, placeholder: 'Default port' }
      })
      const input = getByTestId('number-input') as HTMLInputElement
      expect(input.value).toBe('')
      expect(input.getAttribute('placeholder')).toBe('Default port')
    })

    it('still clamps a typed value when nullable', async () => {
      const { getByTestId, emitted } = render(NumberInput, {
        props: { modelValue: null, nullable: true, max: 10 }
      })

      await fireEvent.update(getByTestId('number-input'), '50')
      await fireEvent.change(getByTestId('number-input'))

      const events = emitted()['update:modelValue']
      expect(events[events.length - 1]).toEqual([10])
    })

    it.each([
      ['Increment', 1, 1],
      ['Decrement', 1, 1],
      ['Increment', undefined, 0],
      ['Decrement', undefined, 0]
    ] as const)('%s on a null value with min=%s starts at %s', async (label, min, expected) => {
      const { getByLabelText, emitted } = render(NumberInput, {
        props: { modelValue: null, nullable: true, min, step: 5 }
      })

      await fireEvent.click(getByLabelText(label))

      expect(emitted()['update:modelValue']).toEqual([[expected]])
    })

    it('round-trips a controlled null model through clear and spinner', async () => {
      const value = ref<number | null>(3)
      const Host = defineComponent({
        setup: () => () =>
          h(NumberInput, {
            modelValue: value.value,
            nullable: true,
            min: 1,
            'onUpdate:modelValue': (next: number | null) => {
              value.value = next
            }
          })
      })
      const { getByTestId, getByLabelText } = render(Host)
      const input = getByTestId('number-input') as HTMLInputElement

      await fireEvent.update(input, '')
      expect(value.value).toBeNull()
      expect(input.value).toBe('')

      await fireEvent.click(getByLabelText('Increment'))
      expect(value.value).toBe(1)
      await nextTick()
      expect(input.value).toBe('1')
    })

    it('treats the bare nullable attribute as true', async () => {
      const Host = defineComponent({
        setup: () => () => h(NumberInput, { modelValue: 5, nullable: '' })
      })
      const { getByTestId } = render(Host)

      await fireEvent.update(getByTestId('number-input'), '')

      expect((getByTestId('number-input') as HTMLInputElement).value).toBe('')
    })

    it('keeps the non-nullable fallback when nullable is not set', async () => {
      const { getByTestId, emitted } = render(NumberInput, { props: { modelValue: 5, min: 2 } })
      const input = getByTestId('number-input') as HTMLInputElement

      await fireEvent.update(input, '')
      input.value = ''
      await fireEvent.change(input)

      expect(emitted()['update:modelValue']).toEqual([[2]])
      expect(emitted()['change']).toEqual([[2]])
    })
  })

  describe('spinner buttons', () => {
    it('renders Increment and Decrement buttons by default (showButtons)', () => {
      const { getByLabelText } = render(NumberInput)
      expect(getByLabelText('Increment')).toBeTruthy()
      expect(getByLabelText('Decrement')).toBeTruthy()
    })

    it('does not render spinner buttons when showButtons is false', () => {
      const { queryByLabelText } = render(NumberInput, { props: { showButtons: false } })
      expect(queryByLabelText('Increment')).toBeNull()
      expect(queryByLabelText('Decrement')).toBeNull()
    })

    it('increments by step and emits update:modelValue', async () => {
      const { getByLabelText, emitted } = render(NumberInput, {
        props: { modelValue: 4, step: 3 }
      })

      await fireEvent.click(getByLabelText('Increment'))

      const events = emitted()['update:modelValue']
      expect(events).toBeTruthy()
      expect(events[events.length - 1]).toEqual([7])
    })

    it('decrements by step and emits update:modelValue', async () => {
      const { getByLabelText, emitted } = render(NumberInput, {
        props: { modelValue: 10, step: 4 }
      })

      await fireEvent.click(getByLabelText('Decrement'))

      const events = emitted()['update:modelValue']
      expect(events[events.length - 1]).toEqual([6])
    })

    it('increment respects max', async () => {
      const { getByLabelText, emitted } = render(NumberInput, {
        props: { modelValue: 9, step: 5, max: 10 }
      })

      await fireEvent.click(getByLabelText('Increment'))

      const events = emitted()['update:modelValue']
      expect(events[events.length - 1]).toEqual([10])
    })

    it('decrement respects min', async () => {
      const { getByLabelText, emitted } = render(NumberInput, {
        props: { modelValue: 1, step: 5, min: 0 }
      })

      await fireEvent.click(getByLabelText('Decrement'))

      const events = emitted()['update:modelValue']
      expect(events[events.length - 1]).toEqual([0])
    })

    it('rounds a decimal step instead of storing float noise (A7-R1-2)', async () => {
      const { getByTestId, getByLabelText, emitted } = render(NumberInput, {
        props: { modelValue: 0.2, step: 0.1 }
      })
      await fireEvent.click(getByLabelText('Increment'))
      expect(emitted()['update:modelValue']?.at(-1)).toEqual([0.3])
      await fireEvent.keyDown(getByTestId('number-input'), { key: 'PageUp' })
      expect(emitted()['update:modelValue']?.at(-1)).toEqual([1.3])
    })

    it('emits change after a spinner press and a handled key, not when nothing changes (A7-R1-3)', async () => {
      const { getByTestId, getByLabelText, emitted } = render(NumberInput, {
        props: { modelValue: 5, max: 9 }
      })
      await fireEvent.click(getByLabelText('Increment'))
      expect(emitted()['change']).toEqual([[6]])
      await fireEvent.keyDown(getByTestId('number-input'), { key: 'End' })
      expect(emitted()['change']).toEqual([[6], [9]])
      await fireEvent.click(getByLabelText('Increment'))
      expect(emitted()['change']).toEqual([[6], [9]])
    })
  })

  describe('keyboard', () => {
    const lastModel = (emitted: () => Record<string, unknown[][]>) =>
      emitted()['update:modelValue']?.at(-1)

    it('Home and End jump to min and max', async () => {
      const { getByTestId, emitted } = render(NumberInput, {
        props: { modelValue: 5, min: 1, max: 20 }
      })
      await fireEvent.keyDown(getByTestId('number-input'), { key: 'End' })
      expect(lastModel(emitted)).toEqual([20])
      await fireEvent.keyDown(getByTestId('number-input'), { key: 'Home' })
      expect(lastModel(emitted)).toEqual([1])
    })

    it('leaves Home and End to the caret when no bound is set', async () => {
      const { getByTestId, emitted } = render(NumberInput, { props: { modelValue: 5 } })
      const event = new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true })
      getByTestId('number-input').dispatchEvent(event)
      expect(event.defaultPrevented).toBe(false)
      expect(emitted()['update:modelValue']).toBeUndefined()
    })

    it('PageUp, PageDown and Shift with an arrow step ten times', async () => {
      const { getByTestId, emitted } = render(NumberInput, {
        props: { modelValue: 50, step: 2, max: 65 }
      })
      const input = getByTestId('number-input')
      await fireEvent.keyDown(input, { key: 'PageDown' })
      expect(lastModel(emitted)).toEqual([30])
      await fireEvent.keyDown(input, { key: 'ArrowUp', shiftKey: true })
      expect(lastModel(emitted)).toEqual([50])
      await fireEvent.keyDown(input, { key: 'PageUp' })
      expect(lastModel(emitted)).toEqual([65])
    })

    it('ignores the keys while read-only', async () => {
      const { getByTestId, emitted } = render(NumberInput, {
        props: { modelValue: 5, max: 9, readonly: true }
      })
      await fireEvent.keyDown(getByTestId('number-input'), { key: 'End' })
      expect(emitted()['update:modelValue']).toBeUndefined()
    })
  })

  describe('disabled', () => {
    it('sets the disabled attribute on the input and spinner buttons', () => {
      const { getByTestId, getByLabelText } = render(NumberInput, { props: { disabled: true } })
      expect((getByTestId('number-input') as HTMLInputElement).disabled).toBe(true)
      expect((getByLabelText('Increment') as HTMLButtonElement).disabled).toBe(true)
      expect((getByLabelText('Decrement') as HTMLButtonElement).disabled).toBe(true)
    })

    it('does not emit update:modelValue when incrementing while disabled', async () => {
      const { getByLabelText, emitted } = render(NumberInput, {
        props: { modelValue: 1, disabled: true }
      })

      await fireEvent.click(getByLabelText('Increment'))

      expect(emitted()['update:modelValue']).toBeUndefined()
    })

    it('does not emit update:modelValue when decrementing while disabled', async () => {
      const { getByLabelText, emitted } = render(NumberInput, {
        props: { modelValue: 1, disabled: true }
      })

      await fireEvent.click(getByLabelText('Decrement'))

      expect(emitted()['update:modelValue']).toBeUndefined()
    })
  })

  describe('readonly', () => {
    it('sets the readonly attribute on the input and disables spinner buttons', () => {
      const { getByTestId, getByLabelText } = render(NumberInput, { props: { readonly: true } })
      expect((getByTestId('number-input') as HTMLInputElement).readOnly).toBe(true)
      expect((getByLabelText('Increment') as HTMLButtonElement).disabled).toBe(true)
      expect((getByLabelText('Decrement') as HTMLButtonElement).disabled).toBe(true)
    })

    it('does not emit update:modelValue when incrementing while readonly', async () => {
      const { getByLabelText, emitted } = render(NumberInput, {
        props: { modelValue: 1, readonly: true }
      })

      await fireEvent.click(getByLabelText('Increment'))

      expect(emitted()['update:modelValue']).toBeUndefined()
    })
  })

  describe('a11y attributes', () => {
    it('sets aria-invalid when invalid', () => {
      const { getByTestId } = render(NumberInput, { props: { invalid: true } })
      expect(getByTestId('number-input').getAttribute('aria-invalid')).toBe('true')
    })

    it('sets aria-required when required', () => {
      const { getByTestId } = render(NumberInput, { props: { required: true } })
      expect(getByTestId('number-input').getAttribute('aria-required')).toBe('true')
    })

    it('applies min / max / step to the native input', () => {
      const { getByTestId } = render(NumberInput, { props: { min: 2, max: 20, step: 5 } })
      const input = getByTestId('number-input')
      expect(input.getAttribute('min')).toBe('2')
      expect(input.getAttribute('max')).toBe('20')
      expect(input.getAttribute('step')).toBe('5')
    })
  })

  describe('slots', () => {
    it('renders the leading slot content', () => {
      const { getByText } = render(NumberInput, {
        slots: { leading: '<span>$</span>' }
      })
      expect(getByText('$')).toBeTruthy()
    })

    it('renders the trailing slot content', () => {
      const { getByText } = render(NumberInput, {
        slots: { trailing: '<span>kg</span>' }
      })
      expect(getByText('kg')).toBeTruthy()
    })
  })

  describe('size variants (smoke floor)', () => {
    it.each(['small', 'medium', 'large'] as const)(
      'renders with size=%s and reflects it on the root data-size',
      (size) => {
        const { getByTestId } = render(NumberInput, { props: { size } })
        const input = getByTestId('number-input')
        const root = input.closest('[data-size]')
        expect(root?.getAttribute('data-size')).toBe(size)
      }
    )
  })

  describe('accessibility', () => {
    // Field-only component: the label belongs to the wrapping form-field layer, so
    // the fixture supplies the accessible name a placeholder alone cannot hold.
    it('has no axe violations in the default render', async () => {
      const { container } = render(NumberInput, {
        props: { placeholder: 'Quantity', modelValue: 1 },
        attrs: { 'aria-label': 'Quantity' }
      })
      await expectNoA11yViolations(container)
    })

    it('has no axe violations in the disabled render', async () => {
      const { container } = render(NumberInput, {
        props: { disabled: true, modelValue: 42 },
        attrs: { 'aria-label': 'Quantity' }
      })
      await expectNoA11yViolations(container)
    })

    it('has no axe violations in the invalid + required render', async () => {
      const { container } = render(NumberInput, {
        props: { invalid: true, required: true, modelValue: 99 },
        attrs: { 'aria-label': 'Quantity' }
      })
      await expectNoA11yViolations(container)
    })
  })

  describe('composed stories', () => {
    it('renders the Default story', () => {
      const { getByTestId } = render(Default)
      expect(getByTestId('number-input')).toBeTruthy()
    })

    it('renders the Sizes story', () => {
      const { getAllByTestId } = render(Sizes)
      expect(
        getAllByTestId('number-input').map((input) =>
          input.closest('[data-size]')?.getAttribute('data-size')
        )
      ).toEqual(['small', 'medium', 'large'])
    })

    it('renders the Disabled story with a disabled input', () => {
      const { getByTestId } = render(Disabled)
      expect((getByTestId('number-input') as HTMLInputElement).disabled).toBe(true)
    })

    it('renders the Optional story empty with no axe violations', async () => {
      const { container, getByTestId } = render(Optional)
      expect((getByTestId('number-input') as HTMLInputElement).value).toBe('')
      await expectNoA11yViolations(container)
    })

    it('renders the Invalid story with aria-invalid and its error', async () => {
      const { getByTestId } = render(Invalid)
      await nextTick()
      expect(getByTestId('number-input').getAttribute('aria-invalid')).toBe('true')
      expect(describedText(getByTestId('number-input'))).toContain('Use 10 instances or fewer')
    })
  })

  it('keeps the Field error next to a consumer aria-describedby', async () => {
    const { getByTestId } = render(
      defineComponent({
        setup: () => () => [
          h('p', { id: 'unit-note' }, 'In milliseconds.'),
          h(Field, { invalid: true }, () => [
            h(NumberInputRoot as Component, {
              'aria-label': 'Timeout',
              'aria-describedby': 'unit-note'
            }),
            h(FieldError, () => 'Enter a timeout.')
          ])
        ]
      })
    )
    await nextTick()
    const text = describedText(getByTestId('number-input'))
    expect(text).toContain('In milliseconds.')
    expect(text).toContain('Enter a timeout.')
  })

  describe('direction of the typed value', () => {
    it('uses dir="auto" so a value in another script keeps its own direction', () => {
      const { getByTestId } = render(NumberInput)
      expect(getByTestId('number-input').getAttribute('dir')).toBe('auto')
    })

    it('lets a dir attribute override the default', () => {
      const { getByTestId } = render(NumberInput, { attrs: { dir: 'ltr' } })
      expect(getByTestId('number-input').getAttribute('dir')).toBe('ltr')
    })
  })

  describe('field frame', () => {
    const pressOn = (element: Element) =>
      element.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))

    it('focuses the input when the press lands on the frame', () => {
      const { getByTestId } = render(NumberInput, { slots: { leading: '<span>$</span>' } })
      const input = getByTestId('number-input')
      const root = input.parentElement as HTMLElement
      expect(pressOn(root)).toBe(false)
      expect(document.activeElement).toBe(input)
    })

    it('marks a read-only field on the frame and hides its adornments from assistive tech', () => {
      const { getByTestId, getByText } = render(NumberInput, {
        props: { readonly: true },
        slots: { leading: '<span>$</span>', trailing: '<span>%</span>' }
      })
      const root = getByTestId('number-input').parentElement as HTMLElement
      expect(root.hasAttribute('data-readonly')).toBe(true)
      expect(getByText('$').closest('[aria-hidden="true"]')).not.toBeNull()
      expect(getByText('%').closest('[aria-hidden="true"]')).not.toBeNull()
    })
  })
})

describeSpinbuttonPattern(Default)
