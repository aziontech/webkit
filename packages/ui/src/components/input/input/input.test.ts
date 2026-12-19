import userEvent from '@testing-library/user-event'
import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import Default from '../../../../examples/input/default.vue'
import Disabled from '../../../../examples/input/disabled.vue'
import Email from '../../../../examples/input/email.vue'
import Filled from '../../../../examples/input/filled.vue'
import Invalid from '../../../../examples/input/invalid.vue'
import ReadonlyExample from '../../../../examples/input/readonly.vue'
import RequiredExample from '../../../../examples/input/required.vue'
import Sizes from '../../../../examples/input/sizes.vue'
import Url from '../../../../examples/input/url.vue'
import WithLeadingIcon from '../../../../examples/input/with-leading-icon.vue'
import WithTrailingIcon from '../../../../examples/input/with-trailing-icon.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import Input from './input.vue'

describe('Input', () => {
  describe('rendering & attributes', () => {
    it('renders an <input> with the default testid and reflects modelValue', () => {
      const { getByTestId } = render(Input, {
        props: { modelValue: 'hello' }
      })
      const input = getByTestId('input') as HTMLInputElement
      expect(input.tagName).toBe('INPUT')
      expect(input.value).toBe('hello')
    })

    it('defaults type to text and applies the given placeholder', () => {
      const { getByTestId } = render(Input, {
        props: { placeholder: 'Type here' }
      })
      const input = getByTestId('input') as HTMLInputElement
      expect(input.getAttribute('type')).toBe('text')
      expect(input.getAttribute('placeholder')).toBe('Type here')
    })

    it('passes type and maxlength through to the native input', () => {
      const { getByTestId } = render(Input, {
        props: { type: 'email', maxLength: 10 }
      })
      const input = getByTestId('input') as HTMLInputElement
      expect(input.getAttribute('type')).toBe('email')
      expect(input.getAttribute('maxlength')).toBe('10')
    })

    it('passes type url through for an endpoint address', () => {
      const { getByTestId } = render(Input, { props: { type: 'url' } })
      expect(getByTestId('input').getAttribute('type')).toBe('url')
    })

    it('honors a consumer-provided data-testid over the fallback', () => {
      const { getByTestId } = render(Input, {
        attrs: { 'data-testid': 'email-field' }
      })
      expect(getByTestId('email-field').tagName).toBe('INPUT')
    })

    it('mirrors size onto the root as data-size', () => {
      const { getByTestId } = render(Input, { props: { size: 'large' } })
      const root = getByTestId('input').closest('[data-size]')
      expect(root?.getAttribute('data-size')).toBe('large')
    })
  })

  describe('v-model (update:modelValue)', () => {
    it('emits update:modelValue with the new value on input', async () => {
      const { getByTestId, emitted } = render(Input, {
        props: { modelValue: '' }
      })
      const input = getByTestId('input') as HTMLInputElement
      await fireEvent.update(input, 'azion')
      const events = emitted()['update:modelValue'] as string[][]
      expect(events).toHaveLength(1)
      expect(events[0][0]).toBe('azion')
    })

    it('emits the latest value on successive inputs', async () => {
      const { getByTestId, emitted } = render(Input, {
        props: { modelValue: '' }
      })
      const input = getByTestId('input') as HTMLInputElement
      await fireEvent.update(input, 'a')
      await fireEvent.update(input, 'ab')
      const events = emitted()['update:modelValue'] as string[][]
      expect(events).toHaveLength(2)
      expect(events[1][0]).toBe('ab')
    })

    it('keeps its own value when no v-model is bound', async () => {
      const { getByTestId, emitted } = render(Input)
      const input = getByTestId('input') as HTMLInputElement
      await fireEvent.update(input, 'edge')
      await nextTick()
      expect(input.value).toBe('edge')
      expect(emitted()['update:modelValue']).toEqual([['edge']])
    })

    it('round-trips a controlled v-model in both directions', async () => {
      const value = ref('first')
      const Host = defineComponent({
        setup: () => () =>
          h(Input, {
            modelValue: value.value,
            'onUpdate:modelValue': (next: string) => {
              value.value = next
            }
          })
      })
      const { getByTestId } = render(Host)
      const input = getByTestId('input') as HTMLInputElement
      expect(input.value).toBe('first')
      await fireEvent.update(input, 'typed')
      expect(value.value).toBe('typed')
      value.value = 'from parent'
      await nextTick()
      expect(input.value).toBe('from parent')
    })
  })

  describe('disabled', () => {
    it('sets the native disabled attribute and data-disabled on the root', () => {
      const { getByTestId } = render(Input, { props: { disabled: true } })
      const input = getByTestId('input') as HTMLInputElement
      expect(input.disabled).toBe(true)
      expect(input.closest('[data-disabled]')).not.toBeNull()
    })
  })

  describe('readonly', () => {
    it('sets the native readonly attribute', () => {
      const { getByTestId } = render(Input, { props: { readonly: true } })
      const input = getByTestId('input') as HTMLInputElement
      expect(input.readOnly).toBe(true)
    })
  })

  describe('required', () => {
    it('sets native required, aria-required, and data-required on the root', () => {
      const { getByTestId } = render(Input, { props: { required: true } })
      const input = getByTestId('input') as HTMLInputElement
      expect(input.required).toBe(true)
      expect(input.getAttribute('aria-required')).toBe('true')
      expect(input.closest('[data-required]')).not.toBeNull()
    })

    it('omits aria-required when not required', () => {
      const { getByTestId } = render(Input)
      const input = getByTestId('input') as HTMLInputElement
      expect(input.getAttribute('aria-required')).toBeNull()
    })
  })

  describe('invalid', () => {
    it('sets aria-invalid on the input and data-invalid on the root', () => {
      const { getByTestId } = render(Input, { props: { invalid: true } })
      const input = getByTestId('input') as HTMLInputElement
      expect(input.getAttribute('aria-invalid')).toBe('true')
      expect(input.closest('[data-invalid]')).not.toBeNull()
    })

    it('omits aria-invalid when valid', () => {
      const { getByTestId } = render(Input)
      const input = getByTestId('input') as HTMLInputElement
      expect(input.getAttribute('aria-invalid')).toBeNull()
    })
  })

  describe('icon slots', () => {
    it('renders the leading and trailing slots and flags both sides', () => {
      const { getByTestId, getByText } = render(Input, {
        slots: { leading: '<i>P</i>', trailing: '<i>S</i>' }
      })
      expect(getByText('P')).toBeTruthy()
      expect(getByText('S')).toBeTruthy()
      const root = getByTestId('input').closest('[data-leading]')
      expect(root?.hasAttribute('data-trailing')).toBe(true)
    })

    it('ignores the removed iconLeft and iconRight slots', () => {
      const { getByTestId, queryByText } = render(Input, {
        slots: { iconLeft: '<i>Old</i>', iconRight: '<i>Gone</i>' }
      })
      expect(queryByText('Old')).toBeNull()
      expect(queryByText('Gone')).toBeNull()
      const root = getByTestId('input').parentElement
      expect(root?.hasAttribute('data-leading')).toBe(false)
      expect(root?.hasAttribute('data-trailing')).toBe(false)
    })

    it('renders leading slot content and flags data-leading on the root', () => {
      const { getByTestId, getByText } = render(Input, {
        slots: { leading: '<i data-testid="left-icon">L</i>' }
      })
      expect(getByText('L')).toBeTruthy()
      const root = getByTestId('input').closest('[data-leading]')
      expect(root).not.toBeNull()
    })

    it('renders trailing slot content and flags data-trailing on the root', () => {
      const { getByTestId, getByText } = render(Input, {
        slots: { trailing: '<i>R</i>' }
      })
      expect(getByText('R')).toBeTruthy()
      const root = getByTestId('input').closest('[data-trailing]')
      expect(root).not.toBeNull()
    })

    it('adds and removes the icon boxes when v-if slots toggle after mount', async () => {
      const shown = ref(false)
      const Host = defineComponent({
        setup: () => () =>
          h(
            Input,
            null,
            shown.value
              ? { leading: () => h('i', null, 'L'), trailing: () => h('i', null, 'R') }
              : {}
          )
      })
      const { getByTestId, queryByText } = render(Host)
      const root = getByTestId('input').closest('[data-size]') as HTMLElement
      expect(root.hasAttribute('data-leading')).toBe(false)
      expect(
        root.querySelectorAll('[aria-hidden="true"]:not([data-slot="touch-target"])').length
      ).toBe(0)

      shown.value = true
      await nextTick()
      expect(queryByText('L')).not.toBeNull()
      expect(queryByText('R')).not.toBeNull()
      expect(root.hasAttribute('data-leading')).toBe(true)
      expect(root.hasAttribute('data-trailing')).toBe(true)

      shown.value = false
      await nextTick()
      expect(queryByText('L')).toBeNull()
      expect(root.hasAttribute('data-leading')).toBe(false)
      expect(root.hasAttribute('data-trailing')).toBe(false)
      expect(
        root.querySelectorAll('[aria-hidden="true"]:not([data-slot="touch-target"])').length
      ).toBe(0)
    })
  })

  describe('size smoke (floor)', () => {
    it.each(['small', 'medium', 'large'] as const)('renders size=%s', (size) => {
      const { getByTestId } = render(Input, { props: { size } })
      const root = getByTestId('input').closest('[data-size]')
      expect(root?.getAttribute('data-size')).toBe(size)
    })
  })

  describe('clickable area', () => {
    const pressOn = (element: Element) =>
      element.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))

    it('focuses the input when the press lands on the wrapper chrome (padding band)', () => {
      const { getByTestId } = render(Input, { props: { size: 'large' } })
      const input = getByTestId('input') as HTMLInputElement
      const wrapper = input.closest('[data-size]') as HTMLElement
      const notPrevented = pressOn(wrapper)
      expect(document.activeElement).toBe(input)
      expect(notPrevented).toBe(false)
    })

    it('focuses the input when the press lands on a decorative icon', () => {
      const { getByTestId, getByText } = render(Input, {
        props: { size: 'large' },
        slots: { leading: '<i>L</i>' }
      })
      const input = getByTestId('input') as HTMLInputElement
      pressOn(getByText('L'))
      expect(document.activeElement).toBe(input)
    })

    it('leaves a press on the input itself untouched so the native caret still lands', () => {
      const { getByTestId } = render(Input, { props: { modelValue: 'azion' } })
      const input = getByTestId('input') as HTMLInputElement
      expect(pressOn(input)).toBe(true)
    })

    it('does not focus from the wrapper chrome when disabled', () => {
      const { getByTestId } = render(Input, { props: { size: 'large', disabled: true } })
      const input = getByTestId('input') as HTMLInputElement
      const wrapper = input.closest('[data-size]') as HTMLElement
      expect(pressOn(wrapper)).toBe(true)
      expect(document.activeElement).not.toBe(input)
    })
  })

  // This component is the FIELD ONLY — its label belongs to the wrapping form-field
  // layer (`field-text` binds one with useId()). A bare field named solely by its
  // placeholder loses that name the moment the user types, so these fixtures supply
  // the accessible name the wrapper would, keeping the render realistic.
  describe('a11y (axe against styled DOM)', () => {
    it('Default has no violations', async () => {
      const { container } = render(Input, {
        props: { placeholder: 'Search' },
        attrs: { 'aria-label': 'Search' }
      })
      await expectNoA11yViolations(container)
    })

    it('Invalid + required has no violations', async () => {
      const { container } = render(Input, {
        props: { invalid: true, required: true, modelValue: 'bad', placeholder: 'Email' },
        attrs: { 'aria-label': 'Email' }
      })
      await expectNoA11yViolations(container)
    })
  })

  describe('documented example (the story fixtures run in-test)', () => {
    it('Default story mounts an empty input', () => {
      const { getByTestId } = render(Default)
      expect((getByTestId('input') as HTMLInputElement).value).toBe('')
    })

    it('Filled story mounts with a value', () => {
      const { getByTestId } = render(Filled)
      expect((getByTestId('input') as HTMLInputElement).value).toBe('acme-store')
    })

    it('Invalid story sets aria-invalid', () => {
      const { getByTestId } = render(Invalid)
      expect(getByTestId('input').getAttribute('aria-invalid')).toBe('true')
    })

    it('Disabled story is disabled', () => {
      const { getByTestId } = render(Disabled)
      expect((getByTestId('input') as HTMLInputElement).disabled).toBe(true)
    })

    it('Sizes story renders the whole scale in order', () => {
      const { getAllByTestId } = render(Sizes)
      expect(
        getAllByTestId('input').map((input) =>
          input.closest('[data-size]')?.getAttribute('data-size')
        )
      ).toEqual(['small', 'medium', 'large'])
    })

    it.each([
      ['Default', Default, 'text'],
      ['Email', Email, 'email'],
      ['Url', Url, 'url']
    ])('%s example renders the type its name says', (_, example, type) => {
      const { getByTestId } = render(example)
      expect(getByTestId('input').getAttribute('type')).toBe(type)
    })

    it('Required example marks the input required from its Field', () => {
      const { getByTestId } = render(RequiredExample)
      const input = getByTestId('input') as HTMLInputElement
      expect(input.required).toBe(true)
      expect(input.getAttribute('aria-required')).toBe('true')
      expect(input.hasAttribute('aria-invalid')).toBe(false)
    })

    it('WithLeadingIcon example draws only the leading icon', () => {
      const { getByTestId } = render(WithLeadingIcon)
      const root = getByTestId('input').closest('[data-slot="input"]')
      expect(root?.hasAttribute('data-leading')).toBe(true)
      expect(root?.hasAttribute('data-trailing')).toBe(false)
      expect(root?.querySelector('.az-globe')).not.toBeNull()
    })

    it('WithTrailingIcon example draws only the trailing icon', () => {
      const { getByTestId } = render(WithTrailingIcon)
      const root = getByTestId('input').closest('[data-slot="input"]')
      expect(root?.hasAttribute('data-trailing')).toBe(true)
      expect(root?.hasAttribute('data-leading')).toBe(false)
      expect(root?.querySelector('.az-search')).not.toBeNull()
    })

    it.each([
      ['Url', Url],
      ['Required', RequiredExample],
      ['WithLeadingIcon', WithLeadingIcon],
      ['WithTrailingIcon', WithTrailingIcon]
    ])('%s example has no axe violations', async (_, example) => {
      const { container } = render(example)
      await nextTick()
      await expectNoA11yViolations(container)
    })
  })

  describe('rendered HTML stays stable', () => {
    it('renders the same HTML as before when autocomplete and spellcheck are absent', () => {
      const { container } = render(Input, {
        props: { placeholder: 'Type here' },
        attrs: { id: 'plain' }
      })
      expect(container.innerHTML).toMatchSnapshot()
    })
  })

  describe('autocomplete and spellcheck', () => {
    it('applies autocomplete and type to the <input>', () => {
      const { getByTestId } = render(Input, { props: { type: 'email', autocomplete: 'email' } })
      const input = getByTestId('input')

      expect(input.getAttribute('type')).toBe('email')
      expect(input.getAttribute('autocomplete')).toBe('email')
    })

    it('renders spellcheck="false" on the <input> when spellcheck is false', () => {
      const { getByTestId } = render(Input, { props: { spellcheck: false } })
      expect(getByTestId('input').getAttribute('spellcheck')).toBe('false')
    })

    it('turns off phone autocapitalize and autocorrect when spellcheck is false', () => {
      const { getByTestId } = render(Input, { props: { spellcheck: false } })
      expect(getByTestId('input').getAttribute('autocapitalize')).toBe('none')
      expect(getByTestId('input').getAttribute('autocorrect')).toBe('off')
    })

    it('lets a passed autocapitalize win over the identifier default', () => {
      const { getByTestId } = render(Input, {
        props: { spellcheck: false },
        attrs: { autocapitalize: 'characters' }
      })
      expect(getByTestId('input').getAttribute('autocapitalize')).toBe('characters')
    })

    it('omits autocomplete and spellcheck when they are not set', () => {
      const { getByTestId } = render(Input)
      const input = getByTestId('input')

      expect(input.hasAttribute('autocomplete')).toBe(false)
      expect(input.hasAttribute('spellcheck')).toBe(false)
    })
  })

  describe('read-only look', () => {
    it('marks a read-only field with data-readonly and keeps it focusable and copyable', () => {
      const { getByTestId, container } = render(Input, {
        props: { readonly: true, modelValue: '9757a' }
      })
      const root = container.firstElementChild as HTMLElement
      const input = getByTestId('input') as HTMLInputElement

      expect(input.readOnly).toBe(true)
      expect(input.disabled).toBe(false)
      expect(input.value).toBe('9757a')
      expect(root.hasAttribute('data-readonly')).toBe(true)
      input.focus()
      expect(document.activeElement).toBe(input)
    })

    it('does not emit update:modelValue from a read-only field', async () => {
      const { getByTestId, emitted } = render(Input, {
        props: { readonly: true, modelValue: '9757a' }
      })
      const input = getByTestId('input') as HTMLInputElement
      input.focus()
      await userEvent.keyboard('x')
      expect(input.value).toBe('9757a')
      expect(emitted()['update:modelValue']).toBeUndefined()
    })

    it('keeps the read-only state apart from the disabled state', () => {
      const readonly = render(Input, { props: { readonly: true } }).container
        .firstElementChild as HTMLElement
      const disabled = render(Input, { props: { disabled: true } }).container
        .firstElementChild as HTMLElement

      expect(readonly.hasAttribute('data-readonly')).toBe(true)
      expect(readonly.hasAttribute('data-disabled')).toBe(false)
      expect(disabled.hasAttribute('data-readonly')).toBe(false)
    })

    it('omits data-readonly on an editable field', () => {
      const { container } = render(Input)
      expect((container.firstElementChild as HTMLElement).hasAttribute('data-readonly')).toBe(false)
    })
  })

  describe('monospace', () => {
    it('renders the Readonly example: read-only monospace fields with a copy action', async () => {
      const { container, getByRole } = render(ReadonlyExample)
      const roots = container.querySelectorAll('[data-readonly][data-monospace]')
      expect(roots.length).toBe(2)
      expect(getByRole('button', { name: 'Copy the create function command' })).toBeTruthy()
      await expectNoA11yViolations(container)
    })

    it('omits data-monospace by default', () => {
      const { container } = render(Input)
      expect((container.firstElementChild as HTMLElement).hasAttribute('data-monospace')).toBe(
        false
      )
    })

    it('marks the field with data-monospace and still edits the value', async () => {
      const { container, getByTestId, emitted } = render(Input, {
        props: { monospace: true, spellcheck: false }
      })
      const root = container.firstElementChild as HTMLElement
      expect(root.hasAttribute('data-monospace')).toBe(true)
      const input = getByTestId('input') as HTMLInputElement
      expect(input.getAttribute('spellcheck')).toBe('false')
      await userEvent.type(input, 'ab')
      expect(emitted()['update:modelValue']).toEqual([['a'], ['ab']])
    })

    it('has no a11y violations as a read-only monospace command field', async () => {
      const { container } = render(Input, {
        props: { readonly: true, monospace: true, modelValue: 'azion create edge-function' },
        attrs: { 'aria-label': 'CLI command' }
      })
      await expectNoA11yViolations(container)
    })
  })

  describe('password managers', () => {
    it('hides a plain field from password managers so no sign-in prompt appears', () => {
      const input = render(Input).getByTestId('input')
      expect(input).toHaveAttribute('data-1p-ignore', 'true')
      expect(input).toHaveAttribute('data-lpignore', 'true')
      expect(input).toHaveAttribute('data-bwignore', 'true')
      expect(input).toHaveAttribute('data-form-type', 'other')
    })

    it('keeps a login field fillable (autocomplete="username", autocomplete="email")', () => {
      const username = render(Input, { props: { autocomplete: 'username' } }).getByTestId('input')
      expect(username).not.toHaveAttribute('data-1p-ignore')
      const email = render(Input, {
        props: { type: 'email', autocomplete: 'email' }
      }).getAllByTestId('input')[1]
      expect(email).not.toHaveAttribute('data-1p-ignore')
    })

    it('hides an email field with no autocomplete token, such as a profile address', () => {
      const input = render(Input, { props: { type: 'email' } }).getByTestId('input')
      expect(input).toHaveAttribute('data-1p-ignore', 'true')
      expect(input).toHaveAttribute('data-form-type', 'other')
    })

    it('hides read-only fields even when they carry an autocomplete token', () => {
      const input = render(Input, {
        props: { readonly: true, autocomplete: 'username' }
      }).getByTestId('input')
      expect(input).toHaveAttribute('data-1p-ignore', 'true')
    })

    it('lets a consumer override the hint through attrs', () => {
      const input = render(Input, { attrs: { 'data-1p-ignore': 'false' } }).getByTestId('input')
      expect(input).toHaveAttribute('data-1p-ignore', 'false')
    })
  })

  describe('direction of the typed value', () => {
    it('uses dir="auto" once there is a value, so a value in another script keeps its own direction', () => {
      const { getByTestId } = render(Input, { props: { modelValue: 'example' } })
      expect(getByTestId('input').getAttribute('dir')).toBe('auto')
    })

    it('leaves an empty field in the page direction, so its placeholder sits at the inline start', () => {
      const Host = defineComponent({
        render: () => h('div', { dir: 'rtl' }, [h(Input, { placeholder: 'Search' })])
      })
      const { getByTestId } = render(Host)
      const control = getByTestId('input')
      expect(control.hasAttribute('dir')).toBe(false)
      expect(getComputedStyle(control).direction).toBe('rtl')
    })

    it('lets a dir attribute override the default', () => {
      const { getByTestId } = render(Input, { attrs: { dir: 'ltr' } })
      expect(getByTestId('input').getAttribute('dir')).toBe('ltr')
    })
  })

  describe('exposed focus()', () => {
    it('focus() on a template ref moves focus to the native input', async () => {
      const field = ref<InstanceType<typeof Input> | null>(null)
      const Host = defineComponent({
        setup: () => () => h(Input, { ref: field, 'aria-label': 'Name' })
      })
      const { container } = render(Host)
      await nextTick()

      const native = container.querySelector('input')
      expect(native).not.toBeNull()
      expect(document.activeElement).not.toBe(native)

      field.value?.focus()

      expect(document.activeElement).toBe(native)
    })
  })
})
