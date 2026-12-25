import { render } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { defineComponent, h, ref } from 'vue'

import Default from '../../../../examples/slider/default.vue'
import Disabled from '../../../../examples/slider/disabled.vue'
import Invalid from '../../../../examples/slider/invalid.vue'
import Range from '../../../../examples/slider/range.vue'
import RangeReferenceValues from '../../../../examples/slider/range-reference-values.vue'
import RangeWithTooltip from '../../../../examples/slider/range-with-tooltip.vue'
import Readonly from '../../../../examples/slider/readonly.vue'
import ReferenceValues from '../../../../examples/slider/reference-values.vue'
import Ticks from '../../../../examples/slider/ticks.vue'
import Vertical from '../../../../examples/slider/vertical.vue'
import { en, provideLocale } from '../../../composables/use-locale'
import { expectNoA11yViolations } from '../../../test/axe'
import { LOCALES } from '../../../test/locales'
import { describeSliderPattern } from '../../../test/patterns'
import { snapTo, stepValuesOf } from './lib/slider-scale'
import type { SliderValue } from './slider.vue'
import Slider from './slider.vue'

const LABEL = { ariaLabel: 'Alert threshold' }

function inputOf(getByTestId: (id: string) => HTMLElement, testId = 'slider') {
  return getByTestId(`${testId}__input`) as HTMLInputElement
}

async function press(input: HTMLInputElement, key: string) {
  input.focus()
  await userEvent.keyboard(`{${key}}`)
}

describe('Slider', () => {
  describe('render + data-testid', () => {
    it('renders the input-slider fallback on the root and __input on the native range', () => {
      const { getByTestId } = render(Slider, { props: LABEL })

      expect(getByTestId('slider').tagName).toBe('DIV')
      const input = inputOf(getByTestId)
      expect(input.tagName).toBe('INPUT')
      expect(input.type).toBe('range')
    })

    it('lets a consumer data-testid win on the root and derive the input testid', () => {
      const { getByTestId, queryByTestId } = render(Slider, {
        props: LABEL,
        attrs: { 'data-testid': 'limit-slider' }
      })

      expect(getByTestId('limit-slider')).toBeTruthy()
      expect(getByTestId('limit-slider__input')).toBeTruthy()
      expect(queryByTestId('slider')).toBeNull()
    })

    it('forwards min, max, step and the model value to the native input', () => {
      const { getByTestId } = render(Slider, {
        props: { ...LABEL, min: 10, max: 60, step: 5, modelValue: 25 }
      })

      const input = inputOf(getByTestId)
      expect(input.min).toBe('10')
      expect(input.max).toBe('60')
      expect(input.step).toBe('5')
      expect(input.valueAsNumber).toBe(25)
    })

    it('routes class to the root and every other attribute to the native input', () => {
      const { getByTestId } = render(Slider, {
        props: LABEL,
        attrs: { class: 'consumer-class', id: 'threshold', 'aria-describedby': 'threshold-help' }
      })

      const root = getByTestId('slider')
      const input = inputOf(getByTestId)
      expect(root.classList.contains('consumer-class')).toBe(true)
      expect(input.classList.contains('consumer-class')).toBe(false)
      expect(input.id).toBe('threshold')
      expect(input.getAttribute('aria-describedby')).toBe('threshold-help')
      expect(root.getAttribute('id')).toBeNull()
    })

    it('routes style to the root with class, keeping the fill (A7-R1-25)', () => {
      const { getByTestId } = render(Slider, {
        props: LABEL,
        attrs: { style: 'max-width: 20rem' }
      })
      const root = getByTestId('slider')
      expect(root.style.maxWidth).toBe('20rem')
      expect(getByTestId('slider__fill').style.insetInlineEnd).not.toBe('')
      expect(inputOf(getByTestId).getAttribute('style')).toBeNull()
    })
  })

  describe('v-model via keyboard', () => {
    it.each([
      ['ArrowRight', 41],
      ['ArrowUp', 41],
      ['ArrowLeft', 39],
      ['ArrowDown', 39],
      ['Home', 0],
      ['End', 100]
    ])('emits update:modelValue on %s', async (key, expected) => {
      const { getByTestId, emitted } = render(Slider, { props: { ...LABEL, modelValue: 40 } })

      await press(inputOf(getByTestId), key)

      const updates = emitted()['update:modelValue'] as number[][]
      expect(updates.at(-1)).toEqual([expected])
    })

    it('moves ten steps on PageUp, PageDown and Shift with an arrow', async () => {
      const { getByTestId, emitted } = render(Slider, {
        props: { ...LABEL, modelValue: 50, step: 2 }
      })
      const input = inputOf(getByTestId)
      const last = () => (emitted()['update:modelValue'] as number[][]).at(-1)?.[0]

      await press(input, 'PageUp')
      expect(last()).toBe(70)
      await press(input, 'PageDown')
      expect(last()).toBe(50)
      await userEvent.keyboard('{Shift>}{ArrowLeft}{/Shift}')
      expect(last()).toBe(30)
      await userEvent.keyboard('{Shift>}{ArrowUp}{/Shift}')
      expect(last()).toBe(50)
    })

    it('mirrors ArrowLeft and ArrowRight under rtl', async () => {
      const value = ref(40)
      const { getByTestId } = render({
        setup: () => () =>
          h('div', { dir: 'rtl' }, [
            h(Slider, {
              ...LABEL,
              modelValue: value.value,
              'onUpdate:modelValue': (next: SliderValue) => {
                if (typeof next === 'number') value.value = next
              }
            })
          ])
      })
      await press(inputOf(getByTestId), 'ArrowLeft')
      expect(value.value).toBe(41)
      await userEvent.keyboard('{Shift>}{ArrowRight}{/Shift}')
      expect(value.value).toBe(31)
    })

    it('snaps its own steps to the grid and rounds decimal steps (A7-R1-28)', async () => {
      const value = ref(0.2)
      const { getByTestId } = render({
        setup: () => () =>
          h('div', { dir: 'rtl' }, [
            h(Slider, {
              ...LABEL,
              min: 0,
              max: 1,
              step: 0.1,
              modelValue: value.value,
              'onUpdate:modelValue': (next: SliderValue) => {
                if (typeof next === 'number') value.value = next
              }
            })
          ])
      })
      await press(inputOf(getByTestId), 'ArrowLeft')
      expect(value.value).toBe(0.3)
    })

    it('puts an off-grid value back on the grid on PageUp (A7-R1-28)', async () => {
      const { getByTestId, emitted } = render(Slider, {
        props: { ...LABEL, modelValue: 37, step: 5 }
      })
      await press(inputOf(getByTestId), 'PageUp')
      expect((emitted()['update:modelValue'] as number[][]).at(-1)).toEqual([85])
    })

    it('round-trips the value through a parent v-model binding', async () => {
      const Host = defineComponent({
        setup() {
          const value = ref(40)
          return () =>
            h('div', [
              h(Slider, {
                ...LABEL,
                step: 10,
                modelValue: value.value,
                'onUpdate:modelValue': (next: SliderValue) => {
                  if (typeof next === 'number') value.value = next
                }
              }),
              h('output', { 'data-testid': 'bound' }, String(value.value))
            ])
        }
      })
      const { getByTestId, findByText } = render(Host)
      const input = inputOf(getByTestId)

      await press(input, 'ArrowRight')
      expect(await findByText('50')).toBeTruthy()
      expect(input.valueAsNumber).toBe(50)

      await press(input, 'Home')
      expect(getByTestId('bound').textContent).toBe('0')
      expect(input.valueAsNumber).toBe(0)
    })
  })

  describe('change', () => {
    it('fires once per keyboard step with the committed value', async () => {
      const { getByTestId, emitted } = render(Slider, { props: { ...LABEL, modelValue: 40 } })
      const input = inputOf(getByTestId)

      await press(input, 'ArrowRight')
      expect(emitted()['change']).toEqual([[41]])

      await press(input, 'End')
      expect(emitted()['change']).toEqual([[41], [100]])
    })
  })

  describe('readonly', () => {
    it('stays focusable, sets aria-readonly and data-readonly', async () => {
      const { getByTestId } = render(Slider, { props: { ...LABEL, readonly: true } })
      const input = inputOf(getByTestId)

      await userEvent.tab()
      expect(document.activeElement).toBe(input)
      expect(input.getAttribute('aria-readonly')).toBe('true')
      expect(getByTestId('slider').hasAttribute('data-readonly')).toBe(true)
    })

    it.each(['ArrowRight', 'ArrowLeft', 'PageUp', 'PageDown', 'Home', 'End'])(
      'keeps the value and emits nothing on %s',
      async (key) => {
        const { getByTestId, emitted } = render(Slider, {
          props: { ...LABEL, readonly: true, modelValue: 40 }
        })
        const input = inputOf(getByTestId)

        await press(input, key)

        expect(input.valueAsNumber).toBe(40)
        expect(emitted()['update:modelValue']).toBeUndefined()
        expect(emitted()['change']).toBeUndefined()
      }
    )

    it('writes the model back when a native input slips through', async () => {
      const { getByTestId, emitted } = render(Slider, {
        props: { ...LABEL, readonly: true, modelValue: 40 }
      })
      const input = inputOf(getByTestId)

      input.value = '70'
      input.dispatchEvent(new Event('input', { bubbles: true }))
      input.dispatchEvent(new Event('change', { bubbles: true }))

      expect(input.valueAsNumber).toBe(40)
      expect(emitted()['update:modelValue']).toBeUndefined()
      expect(emitted()['change']).toBeUndefined()
    })
  })

  describe('disabled', () => {
    it('disables the native input, mirrors data-disabled and skips it in the tab order', async () => {
      const { getByTestId } = render(Slider, { props: { ...LABEL, disabled: true } })
      const input = inputOf(getByTestId)

      expect(input.disabled).toBe(true)
      expect(getByTestId('slider').hasAttribute('data-disabled')).toBe(true)

      await userEvent.tab()
      expect(document.activeElement).not.toBe(input)
    })

    it('emits nothing on keyboard interaction', async () => {
      const { getByTestId, emitted } = render(Slider, {
        props: { ...LABEL, disabled: true, modelValue: 40 }
      })

      await press(inputOf(getByTestId), 'ArrowRight')

      expect(emitted()['update:modelValue']).toBeUndefined()
      expect(emitted()['change']).toBeUndefined()
    })
  })

  describe('ARIA', () => {
    it('sets aria-invalid and data-invalid when invalid', () => {
      const { getByTestId } = render(Slider, { props: { ...LABEL, invalid: true } })

      expect(inputOf(getByTestId).getAttribute('aria-invalid')).toBe('true')
      expect(getByTestId('slider').hasAttribute('data-invalid')).toBe(true)
    })

    it('omits aria-invalid, aria-readonly and the state data attributes by default', () => {
      const { getByTestId } = render(Slider, { props: LABEL })
      const root = getByTestId('slider')
      const input = inputOf(getByTestId)

      expect(input.hasAttribute('aria-invalid')).toBe(false)
      expect(input.hasAttribute('aria-readonly')).toBe(false)
      expect(root.hasAttribute('data-invalid')).toBe(false)
      expect(root.hasAttribute('data-readonly')).toBe(false)
      expect(root.hasAttribute('data-disabled')).toBe(false)
    })

    it('exposes role slider named by ariaLabel', () => {
      const { getByRole } = render(Slider, { props: LABEL })

      expect(getByRole('slider', { name: 'Alert threshold' })).toBeTruthy()
    })

    it('omits aria-label when ariaLabel is empty so an associated label names it', () => {
      const { getByTestId } = render(Slider, { attrs: { 'aria-labelledby': 'external' } })

      expect(inputOf(getByTestId).hasAttribute('aria-label')).toBe(false)
    })

    it('announces the value with the unit through aria-valuetext', async () => {
      const { getByTestId } = render(Slider, { props: { ...LABEL, modelValue: 40, unit: '%' } })
      const input = inputOf(getByTestId)

      expect(input.getAttribute('aria-valuetext')).toBe('40%')

      await press(input, 'ArrowRight')
      expect(input.getAttribute('aria-valuetext')).toBe('41%')
    })

    it('formats the announced value and the reference labels for the active locale', () => {
      const Wrapper = defineComponent(() => {
        provideLocale({ locale: 'pt-BR', catalogs: { en, ...LOCALES } })
        return () =>
          h(Slider, {
            ...LABEL,
            min: 0,
            max: 2000,
            step: 0.5,
            modelValue: 1000.5,
            referenceValues: [0, 1000, 2000],
            unit: ' GB'
          })
      })
      const { getByTestId, queryAllByTestId } = render(Wrapper)
      expect(inputOf(getByTestId).getAttribute('aria-valuetext')).toBe('1.000,5 GB')
      expect(
        queryAllByTestId('slider__reference').map((label) => label.textContent?.trim())
      ).toEqual(['0 GB', '1.000 GB', '2.000 GB'])
    })

    it('omits aria-valuetext when no unit is set', () => {
      const { getByTestId } = render(Slider, { props: { ...LABEL, modelValue: 40 } })

      expect(inputOf(getByTestId).hasAttribute('aria-valuetext')).toBe(false)
    })
  })

  describe('ticks and reference values', () => {
    it('renders no marks by default', () => {
      const { queryAllByTestId } = render(Slider, { props: LABEL })

      expect(queryAllByTestId('slider__tick')).toHaveLength(0)
      expect(queryAllByTestId('slider__reference')).toHaveLength(0)
    })

    it('renders one tick per step when the range has at most 21 positions', () => {
      const { queryAllByTestId } = render(Slider, { props: { ...LABEL, step: 10, ticks: true } })

      expect(queryAllByTestId('slider__tick')).toHaveLength(11)
    })

    it('renders no step ticks above 21 positions', () => {
      const { queryAllByTestId } = render(Slider, { props: { ...LABEL, step: 1, ticks: true } })

      expect(queryAllByTestId('slider__tick')).toHaveLength(0)
    })

    it('labels in-range reference values with the unit, each with its own tick', () => {
      const { queryAllByTestId } = render(Slider, {
        props: { ...LABEL, referenceValues: [100, 0, 50, 150, -10], unit: '%' }
      })

      const labels = queryAllByTestId('slider__reference')
      expect(labels.map((label) => label.textContent?.trim())).toEqual(['0%', '50%', '100%'])
      expect(queryAllByTestId('slider__tick')).toHaveLength(3)
    })

    it('merges reference ticks with step ticks without duplicates', () => {
      const { queryAllByTestId } = render(Slider, {
        props: { ...LABEL, step: 25, ticks: true, referenceValues: [0, 50, 60] }
      })

      expect(queryAllByTestId('slider__tick')).toHaveLength(6)
      expect(queryAllByTestId('slider__reference')).toHaveLength(3)
    })

    it('hides the marks row from assistive tech', () => {
      const { queryAllByTestId } = render(Slider, {
        props: { ...LABEL, step: 10, ticks: true, referenceValues: [0, 100] }
      })

      const tick = queryAllByTestId('slider__tick')[0]
      expect(tick?.closest('[aria-hidden="true"]')).not.toBeNull()
    })
  })

  describe('range', () => {
    function renderRange(props: Record<string, unknown> = {}) {
      const value = ref<[number, number]>([20, 80])
      const changes: [number, number][] = []
      const view = render({
        setup: () => () =>
          h(Slider, {
            ...LABEL,
            ...props,
            modelValue: value.value,
            'onUpdate:modelValue': (next: SliderValue) => {
              if (Array.isArray(next)) value.value = next
            },
            onChange: (next: SliderValue) => {
              if (Array.isArray(next)) changes.push(next)
            }
          })
      })
      const inputs = () => view.getAllByTestId('slider__input') as HTMLInputElement[]
      return { ...view, value, changes, inputs }
    }

    it('renders two thumbs from a tuple model and marks the root data-range', () => {
      const { inputs, getByTestId, getAllByTestId } = renderRange()

      expect(inputs().map((input) => input.valueAsNumber)).toEqual([20, 80])
      expect(getAllByTestId('slider__thumb')).toHaveLength(2)
      expect(getByTestId('slider').hasAttribute('data-range')).toBe(true)
    })

    it('fills between the two thumbs', () => {
      const { getByTestId } = renderRange()
      const fill = getByTestId('slider__fill')

      expect(fill.style.insetInlineStart).toContain('0.2')
      expect(fill.style.insetInlineEnd).toContain('0.8')
    })

    it('names each thumb from the slider name and Minimum or Maximum', () => {
      const { getByRole } = renderRange()

      expect(getByRole('slider', { name: 'Alert threshold Minimum' })).toBeTruthy()
      expect(getByRole('slider', { name: 'Alert threshold Maximum' })).toBeTruthy()
    })

    it('uses startAriaLabel and endAriaLabel when set', () => {
      const { getByRole } = renderRange({ startAriaLabel: 'From', endAriaLabel: 'To' })

      expect(getByRole('slider', { name: 'From' })).toBeTruthy()
      expect(getByRole('slider', { name: 'To' })).toBeTruthy()
    })

    it('moves each thumb with the keyboard and emits a new tuple', async () => {
      const { inputs, value, changes } = renderRange()

      await press(inputs()[0]!, 'ArrowRight')
      expect(value.value).toEqual([21, 80])
      await press(inputs()[1]!, 'ArrowLeft')
      expect(value.value).toEqual([21, 79])
      expect(changes).toEqual([
        [21, 80],
        [21, 79]
      ])
    })

    it('bounds each thumb by the other thumb value (WAI-ARIA multi-thumb)', async () => {
      const { inputs, getAllByRole } = renderRange({ min: 0, max: 100 })
      const bounds = () => inputs().map((input) => [input.min, input.max])

      expect(bounds()).toEqual([
        ['0', '80'],
        ['20', '100']
      ])
      await press(inputs()[0]!, 'ArrowRight')
      expect(bounds()).toEqual([
        ['0', '80'],
        ['21', '100']
      ])
      expect(getAllByRole('slider')).toHaveLength(2)
    })

    it('stops each thumb at the other one: the thumbs never cross', async () => {
      const { inputs, value } = renderRange()

      await press(inputs()[0]!, 'End')
      expect(value.value).toEqual([80, 80])
      await press(inputs()[0]!, 'ArrowRight')
      expect(value.value).toEqual([80, 80])
      await press(inputs()[1]!, 'Home')
      expect(value.value).toEqual([80, 80])
      await press(inputs()[0]!, 'Home')
      await press(inputs()[1]!, 'Home')
      expect(value.value).toEqual([0, 0])
    })

    it('clamps a native input that would cross the other thumb', () => {
      const { inputs, value } = renderRange()

      inputs()[0]!.value = '95'
      inputs()[0]!.dispatchEvent(new Event('input', { bubbles: true }))

      expect(value.value).toEqual([80, 80])
    })

    it('moves the nearest thumb on a track press and drags it with the pointer', () => {
      const { getByTestId, value, changes } = renderRange()
      const control = getByTestId('slider__control')
      const rect = control.getBoundingClientRect()
      const init = { bubbles: true, pointerId: 1, button: 0, clientY: rect.top }

      control.dispatchEvent(new PointerEvent('pointerdown', { ...init, clientX: rect.right + 50 }))
      expect(value.value).toEqual([20, 100])
      control.dispatchEvent(new PointerEvent('pointermove', { ...init, clientX: rect.left - 50 }))
      expect(value.value).toEqual([20, 20])
      control.dispatchEvent(new PointerEvent('pointerup', { ...init, clientX: rect.left - 50 }))
      expect(changes).toEqual([[20, 20]])
    })

    it('has no axe violations', async () => {
      const { container } = renderRange({ unit: '%' })
      await expectNoA11yViolations(container)
    })
  })

  describe('orientation', () => {
    it('sets aria-orientation and data-orientation when vertical', () => {
      const { getByTestId } = render(Slider, { props: { ...LABEL, orientation: 'vertical' } })

      expect(inputOf(getByTestId).getAttribute('aria-orientation')).toBe('vertical')
      expect(getByTestId('slider').getAttribute('data-orientation')).toBe('vertical')
    })

    it('leaves aria-orientation to the native default when horizontal', () => {
      const { getByTestId } = render(Slider, { props: LABEL })

      expect(inputOf(getByTestId).hasAttribute('aria-orientation')).toBe(false)
      expect(getByTestId('slider').getAttribute('data-orientation')).toBe('horizontal')
    })

    it('moves up with ArrowUp, and with the inline next key under rtl', async () => {
      const value = ref(40)
      const { getByTestId } = render({
        setup: () => () =>
          h('div', { dir: 'rtl' }, [
            h(Slider, {
              ...LABEL,
              orientation: 'vertical',
              modelValue: value.value,
              'onUpdate:modelValue': (next: SliderValue) => {
                if (typeof next === 'number') value.value = next
              }
            })
          ])
      })
      await press(inputOf(getByTestId), 'ArrowUp')
      expect(value.value).toBe(41)
      await press(inputOf(getByTestId), 'ArrowLeft')
      expect(value.value).toBe(42)
      await press(inputOf(getByTestId), 'ArrowDown')
      expect(value.value).toBe(41)
    })
  })

  describe('a11y', () => {
    it('has no violations in the default render', async () => {
      const { container } = render(Slider, { props: LABEL })
      await expectNoA11yViolations(container)
    })

    it('has no violations with ticks, reference values and a unit', async () => {
      const { container } = render(Slider, {
        props: { ...LABEL, step: 10, ticks: true, referenceValues: [0, 50, 100], unit: '%' }
      })
      await expectNoA11yViolations(container)
    })

    it.each([{ readonly: true }, { disabled: true }, { invalid: true }])(
      'has no violations with %o',
      async (state) => {
        const { container } = render(Slider, { props: { ...LABEL, ...state } })
        await expectNoA11yViolations(container)
      }
    )
  })

  describe('documented examples', () => {
    it.each([
      ['Default', Default],
      ['Disabled', Disabled],
      ['Invalid', Invalid],
      ['Readonly', Readonly],
      ['ReferenceValues', ReferenceValues],
      ['Ticks', Ticks],
      ['Range', Range],
      ['RangeReferenceValues', RangeReferenceValues],
      ['RangeWithTooltip', RangeWithTooltip],
      ['Vertical', Vertical]
    ] as const)(
      'renders the %s example with a named slider and no axe violations',
      async (_, example) => {
        const view = render(example)
        expect(view.getAllByRole('slider').length).toBeGreaterThan(0)
        await expectNoA11yViolations(view.container)
      }
    )

    it('renders the Disabled example with a disabled slider', () => {
      const view = render(Disabled)
      const slider = view.getAllByRole('slider')[0] as HTMLInputElement
      expect(slider.disabled || slider.getAttribute('aria-disabled') === 'true').toBe(true)
    })
  })

  describe('examples', () => {
    it('Default names the slider with a visible label and shows the value it moves to', async () => {
      const { getByRole, getByText, getByTestId } = render(Default)
      const input = inputOf(getByTestId)
      expect(input.labels?.[0]?.textContent).toContain('Alert threshold')
      expect(getByRole('slider', { name: 'Alert threshold' })).toBe(input)
      expect(getByText('40%')).toBeTruthy()
      await press(input, 'ArrowRight')
      expect(getByText('41%')).toBeTruthy()
    })

    it('Readonly keeps the slider focusable and its value unchanged on a key press', async () => {
      const { getByTestId, getByText } = render(Readonly)
      const input = inputOf(getByTestId)
      expect(getByTestId('slider').hasAttribute('data-readonly')).toBe(true)
      expect(input.getAttribute('aria-readonly')).toBe('true')
      expect(input.disabled).toBe(false)
      await press(input, 'ArrowRight')
      expect(getByText('40%')).toBeTruthy()
    })

    it('Invalid says what to change in a Field.Error tied to the slider', async () => {
      const { getByTestId, getByText } = render(Invalid)
      const message = getByText('Set the threshold to 50% or more.')
      await vi.waitFor(() =>
        expect(
          (inputOf(getByTestId).getAttribute('aria-describedby') ?? '').split(/\s+/)
        ).toContain(message.closest('[id]')?.id)
      )
    })
  })

  describe('assistive technology and the end of the track', () => {
    const nativeSet = (input: HTMLInputElement, value: string) => {
      input.value = value
      input.dispatchEvent(new Event('input', { bubbles: true }))
      input.dispatchEvent(new Event('change', { bubbles: true }))
    }

    it('commits a value the native range reports without a key press', () => {
      const { getByTestId, emitted } = render(Slider, { props: { ...LABEL, modelValue: 40 } })
      nativeSet(inputOf(getByTestId), '45')
      expect(emitted('change')).toEqual([[45]])
      nativeSet(inputOf(getByTestId), '45')
      expect(emitted('change')).toEqual([[45]])
    })

    it('commits the whole range from one native thumb', () => {
      const { getAllByTestId, emitted } = render(Slider, {
        props: { ...LABEL, modelValue: [20, 60] as SliderValue }
      })
      nativeSet(getAllByTestId('slider__input')[1] as HTMLInputElement, '70')
      expect(emitted('change')).toEqual([[[20, 70]]])
    })

    it('commits nothing while readonly', () => {
      const { getByTestId, emitted } = render(Slider, {
        props: { ...LABEL, modelValue: 40, readonly: true }
      })
      nativeSet(inputOf(getByTestId), '45')
      expect(emitted('change')).toBeUndefined()
    })

    it('stops on the last whole step when the step does not divide the range', async () => {
      const { getByTestId, emitted } = render(Slider, {
        props: { ...LABEL, step: 30, modelValue: 60 }
      })
      const input = inputOf(getByTestId)
      await press(input, 'End')
      expect(emitted('change')).toEqual([[90]])
    })

    it('snaps inside the range and reaches a fractional maximum', () => {
      const scale = { min: 0, max: 100, step: 30 }
      expect([95, 100, 110, 120, -40].map((value) => snapTo(scale, value))).toEqual([
        90, 90, 90, 90, 0
      ])
      expect(snapTo({ min: 0, max: 0.3, step: 0.1 }, 0.3)).toBe(0.3)
      expect(stepValuesOf({ min: 0, max: 0.3, step: 0.1 }, true)).toHaveLength(4)
      expect(snapTo({ min: 0, max: 1, step: 0.1 }, 2)).toBe(1)
    })
  })
})

describeSliderPattern(Default)
describeSliderPattern(Vertical)
describeSliderPattern(Range)
