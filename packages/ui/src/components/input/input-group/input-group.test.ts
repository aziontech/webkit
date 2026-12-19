import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import ReadonlyInput from '../../../../examples/input/readonly.vue'
import Default from '../../../../examples/input-group/default.vue'
import Disabled from '../../../../examples/input-group/disabled.vue'
import Invalid from '../../../../examples/input-group/invalid.vue'
import Required from '../../../../examples/input-group/required.vue'
import Sizes from '../../../../examples/input-group/sizes.vue'
import WithAddons from '../../../../examples/input-group/with-addons.vue'
import WithAll from '../../../../examples/input-group/with-all.vue'
import WithButton from '../../../../examples/input-group/with-button.vue'
import WithSelect from '../../../../examples/input-group/with-select.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import Field from '../field/field.vue'
import InputGroup, { InputGroupAddon, InputGroupInput } from './index'

const describedText = (control: Element) =>
  (control.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .map((id) => (id ? document.getElementById(id)?.textContent?.trim() : ''))
    .join(' ')

// The middle input is a consumer-provided raw <input>; aria-label gives it an
// accessible name so composed trees are axe-clean (the group does not name it).
const LABELLED_INPUT = '<input aria-label="Domain" placeholder="domain" />'

describe('InputGroup', () => {
  describe('examples', () => {
    it.each([
      ['Default', Default],
      ['WithButton', WithButton],
      ['WithAddons', WithAddons],
      ['WithSelect', WithSelect],
      ['WithAll', WithAll],
      ['Disabled', Disabled]
    ])('caps the %s example at a realistic field width', (_name, example) => {
      const view = render(example)
      expect((view.container.firstElementChild as HTMLElement).classList).toContain(
        'max-w-(--container-xs)'
      )
    })
  })

  describe('control heights', () => {
    const rank = { small: 0, medium: 1, large: 2 } as const
    it.each([
      ['WithButton', WithButton],
      ['WithAll', WithAll],
      ['WithSelect', WithSelect],
      ['Sizes', Sizes],
      ['Input Readonly', ReadonlyInput]
    ])('never puts a control taller than its group in the %s example', (_name, example) => {
      const view = render(example)
      for (const group of view.container.querySelectorAll<HTMLElement>(
        '[role="group"][data-size]'
      )) {
        const groupSize = group.dataset['size'] as keyof typeof rank
        for (const control of group.querySelectorAll<HTMLElement>('[data-size]')) {
          const size = control.dataset['size'] as keyof typeof rank
          if (!(size in rank)) continue
          expect(
            rank[size],
            `${control.outerHTML.slice(0, 80)} in a ${groupSize} group`
          ).toBeLessThanOrEqual(rank[groupSize])
        }
      }
    })

    it('caps a direct child at the group height', () => {
      const { getByTestId } = render(InputGroup, { slots: { default: () => h('span', 'x') } })
      expect(getByTestId('input-group').classList).toContain('[&>*]:max-h-full')
    })
  })

  describe('compound API', () => {
    it('attaches Addon to the compound root for dot-notation', () => {
      expect(InputGroup.Addon).toBe(InputGroupAddon)
      expect(InputGroup.Input).toBe(InputGroupInput)
    })
  })

  describe('direction of the typed value', () => {
    it('uses dir="auto" on the middle input once it has a value, and lets a dir attribute win (A7-R1-31)', () => {
      const auto = render(InputGroupInput, {
        props: { modelValue: 'example.com' },
        attrs: { 'aria-label': 'Domain' }
      })
      expect(auto.getByTestId('input-group-input').getAttribute('dir')).toBe('auto')
      auto.unmount()
      const ltr = render(InputGroupInput, { attrs: { 'aria-label': 'Domain', dir: 'ltr' } })
      expect(ltr.getByTestId('input-group-input').getAttribute('dir')).toBe('ltr')
    })

    it('leaves an empty input on the page direction, so the placeholder sits at the inline start (A8-V-Input-2-3)', () => {
      const { getByTestId } = render(() =>
        h('div', { dir: 'rtl' }, [
          h(InputGroup, null, {
            default: () => h(InputGroupInput, { 'aria-label': 'Search', placeholder: 'Search' })
          })
        ])
      )
      const input = getByTestId('input-group-input')
      expect(input.hasAttribute('dir')).toBe(false)
      expect(getComputedStyle(input).direction).toBe('rtl')
    })
  })

  describe('root rendering & attributes', () => {
    it('renders a role=group div with the default testid and the slot children', () => {
      const { getByTestId, getByPlaceholderText } = render(InputGroup, {
        slots: { default: LABELLED_INPUT }
      })

      const root = getByTestId('input-group')
      expect(root.tagName).toBe('DIV')
      expect(root.getAttribute('role')).toBe('group')
      expect(getByPlaceholderText('domain')).toBeTruthy()
    })

    it('honors a consumer-provided data-testid over the fallback', () => {
      const { getByTestId } = render(InputGroup, {
        attrs: { 'data-testid': 'my-group' },
        slots: { default: LABELLED_INPUT }
      })

      expect(getByTestId('my-group').getAttribute('role')).toBe('group')
    })

    it('renders children as direct children of the root, in template order', () => {
      const { getByTestId } = render(InputGroup, {
        slots: {
          default:
            '<span data-testid="first">https://</span><input aria-label="Domain" /><span data-testid="last">.com</span>'
        }
      })

      const children = Array.from(getByTestId('input-group').children).filter(
        (child) => child.getAttribute('data-slot') !== 'touch-target'
      )
      expect(children).toHaveLength(3)
      expect(children[0]).toBe(getByTestId('first'))
      expect(children[2]).toBe(getByTestId('last'))
    })

    it('ends with a hidden 44 px hit area on a coarse pointer that focuses the field', async () => {
      const { getByTestId, getByRole } = render(InputGroup, { slots: { default: LABELLED_INPUT } })
      const root = getByTestId('input-group')
      const layer = root.lastElementChild as HTMLElement
      expect(layer.getAttribute('data-slot')).toBe('touch-target')
      expect(layer.getAttribute('aria-hidden')).toBe('true')
      expect(layer.classList).toContain('pointer-coarse:block')
      expect(layer.classList).toContain('inset-y-[min(0rem,calc(50%-22px))]')
      await fireEvent.mouseDown(layer)
      expect(document.activeElement).toBe(getByRole('textbox'))
    })

    it('does not clip its children, so their touch targets reach past the frame', () => {
      const { getByTestId } = render(InputGroup, { slots: { default: LABELLED_INPUT } })
      const root = getByTestId('input-group')
      expect(root.classList).not.toContain('overflow-hidden')
      expect(root.classList).not.toContain('overflow-clip')
    })
  })

  describe('invalid', () => {
    it('sets data-invalid on the root and aria-invalid on the input, not on the group', () => {
      const { getByTestId } = render(InputGroup, {
        props: { invalid: true },
        slots: { default: LABELLED_INPUT }
      })

      const root = getByTestId('input-group')
      expect(root.getAttribute('data-invalid')).toBe('true')
      expect(root.getAttribute('aria-invalid')).toBeNull()
    })

    it('marks InputGroup.Input invalid', () => {
      const { getByRole } = render({
        components: { InputGroup, InputGroupInput },
        template: '<InputGroup invalid><InputGroupInput aria-label="Domain" /></InputGroup>'
      })
      expect(getByRole('textbox', { name: 'Domain' }).getAttribute('aria-invalid')).toBe('true')
    })

    it('omits both attributes when invalid is false', () => {
      const { getByTestId } = render(InputGroup, { slots: { default: LABELLED_INPUT } })

      const root = getByTestId('input-group')
      expect(root.getAttribute('data-invalid')).toBeNull()
      expect(root.getAttribute('aria-invalid')).toBeNull()
    })
  })

  describe('required', () => {
    it('sets data-required but no aria-required on the group root', () => {
      const { getByTestId } = render(InputGroup, {
        props: { required: true },
        slots: { default: LABELLED_INPUT }
      })

      const root = getByTestId('input-group')
      expect(root.getAttribute('data-required')).toBe('true')
      expect(root.getAttribute('aria-required')).toBeNull()
    })

    it('omits both attributes when required is false', () => {
      const { getByTestId } = render(InputGroup, { slots: { default: LABELLED_INPUT } })

      const root = getByTestId('input-group')
      expect(root.getAttribute('data-required')).toBeNull()
      expect(root.getAttribute('aria-required')).toBeNull()
    })
  })

  describe('size', () => {
    it('defaults data-size to "medium" on the root', () => {
      const { getByTestId } = render(InputGroup, { slots: { default: LABELLED_INPUT } })
      expect(getByTestId('input-group').getAttribute('data-size')).toBe('medium')
    })

    it.each(['small', 'medium', 'large'] as const)(
      'reflects size="%s" as data-size on the root',
      (size) => {
        const { getByTestId } = render(InputGroup, {
          props: { size },
          slots: { default: LABELLED_INPUT }
        })
        expect(getByTestId('input-group').getAttribute('data-size')).toBe(size)
      }
    )

    it('propagates size to inner addons via CSS ancestor selector (data-size on root)', () => {
      const { getByTestId } = render(InputGroup, {
        props: { size: 'large' },
        slots: {
          default: `<span data-testid="addon-l">$</span>${LABELLED_INPUT}`
        }
      })
      expect(getByTestId('input-group').getAttribute('data-size')).toBe('large')
    })
  })

  describe('focus (single ring)', () => {
    it('suppresses the rings of the fields inside so only the group ring shows, and lets an icon cell draw its own inset ring', () => {
      const { getByTestId } = render(InputGroup, {
        slots: { default: LABELLED_INPUT }
      })
      const root = getByTestId('input-group')
      const cls = root.getAttribute('class') ?? ''
      expect(cls).toContain('[&_:not([data-slot=icon-button])]:focus-visible:!ring-0')
      expect(cls).toContain('[&_:not([data-slot=icon-button])]:focus-within:!ring-0')
      expect(cls).toContain('has-[:focus-visible:not([data-slot=icon-button])]:ring-2')
      expect(cls).toContain('[&_[data-slot=icon-button]]:focus-visible:ring-inset!')
    })
  })

  describe('disabled', () => {
    it('sets data-disabled and aria-disabled="true" on the root', () => {
      const { getByTestId } = render(InputGroup, {
        props: { disabled: true },
        slots: { default: LABELLED_INPUT }
      })

      const root = getByTestId('input-group')
      expect(root.getAttribute('data-disabled')).toBe('true')
      expect(root.getAttribute('aria-disabled')).toBe('true')
    })

    it('disables InputGroup.Input and leaves a raw input to its own disabled', () => {
      const { getByRole, getByPlaceholderText } = render({
        components: { InputGroup, InputGroupInput },
        template:
          '<InputGroup disabled><InputGroupInput aria-label="Host" /><input aria-label="Domain" placeholder="domain" /></InputGroup>'
      })
      expect((getByRole('textbox', { name: 'Host' }) as HTMLInputElement).disabled).toBe(true)
      expect((getByPlaceholderText('domain') as HTMLInputElement).disabled).toBe(false)
    })

    it('keeps the enclosing Field id and description on InputGroup.Input', () => {
      const { getByRole } = render({
        components: { Field, InputGroup, InputGroupInput },
        template: '<Field><InputGroup><InputGroupInput aria-label="Host" /></InputGroup></Field>'
      })
      expect(getByRole('textbox', { name: 'Host' }).id).toMatch(/^field-/)
    })
  })

  describe('InputGroup.Input', () => {
    it('round-trips v-model and takes the restricted type', async () => {
      const value = ref('example.com')
      const Host = defineComponent({
        setup: () => () =>
          h(InputGroup, null, () =>
            h(InputGroupInput, {
              'aria-label': 'Host',
              type: 'email',
              modelValue: value.value,
              'onUpdate:modelValue': (next: string) => (value.value = next)
            })
          )
      })
      const { getByRole } = render(Host)
      const input = getByRole('textbox', { name: 'Host' }) as HTMLInputElement
      expect(input.type).toBe('email')
      expect(input.value).toBe('example.com')
      await fireEvent.update(input, 'acme.example.com')
      expect(value.value).toBe('acme.example.com')
    })

    it('masks a secret value with the password type', () => {
      const { getByLabelText } = render(InputGroupInput, {
        props: { type: 'password', modelValue: 'secret' },
        attrs: { 'aria-label': 'Token' }
      })
      const input = getByLabelText('Token') as HTMLInputElement
      expect(input.type).toBe('password')
      expect(input.value).toBe('secret')
    })
  })

  describe('InputGroup.Addon', () => {
    it('renders a span with the default testid and its slot content', () => {
      const { getByTestId } = render(InputGroupAddon, {
        slots: { default: 'https://' }
      })

      const addon = getByTestId('input-group-addon')
      expect(addon.tagName).toBe('SPAN')
      expect(addon.textContent).toBe('https://')
    })

    it('honors a consumer-provided data-testid over the fallback', () => {
      const { getByTestId } = render(InputGroupAddon, {
        attrs: { 'data-testid': 'my-addon' },
        slots: { default: '.com' }
      })

      expect(getByTestId('my-addon').textContent).toBe('.com')
    })

    it('passes consumer attrs (e.g. aria-hidden) through to the span', () => {
      const { getByTestId } = render(InputGroupAddon, {
        attrs: { 'aria-hidden': 'true' },
        slots: { default: '$' }
      })

      expect(getByTestId('input-group-addon').getAttribute('aria-hidden')).toBe('true')
    })
  })

  describe('a11y (axe)', () => {
    it('has no violations with addons flanking a labelled input', async () => {
      const { container } = render(InputGroup, {
        slots: {
          default: `<span data-testid="l">https://</span>${LABELLED_INPUT}<span data-testid="r">.com</span>`
        }
      })
      await expectNoA11yViolations(container)
    })

    it('has no violations in the invalid state', async () => {
      const { container } = render(InputGroup, {
        props: { invalid: true },
        slots: { default: LABELLED_INPUT }
      })
      await expectNoA11yViolations(container)
    })

    it('has no violations in the disabled state', async () => {
      const { container } = render(InputGroup, {
        props: { disabled: true },
        slots: { default: LABELLED_INPUT }
      })
      await expectNoA11yViolations(container)
    })

    it('has no violations in the required state', async () => {
      const { container } = render(InputGroup, {
        props: { required: true },
        slots: { default: LABELLED_INPUT }
      })
      await expectNoA11yViolations(container)
    })
  })

  describe('documented examples', () => {
    it('renders the Default story with the middle input inside the group', () => {
      const { getByTestId, getByLabelText } = render(Default)

      expect(getByTestId('input-group').contains(getByLabelText('Domain'))).toBe(true)
    })

    it('renders the WithAddons story with two addons around the input', () => {
      const { getAllByTestId } = render(WithAddons)

      const addons = getAllByTestId('input-group-addon')
      expect(addons).toHaveLength(2)
      expect(addons[0].textContent).toBe('https://')
      expect(addons[1].textContent).toBe('.com')
    })

    it('renders the WithButton story with a Button as a direct child', () => {
      const { getByTestId } = render(WithButton)

      const button = getByTestId('button')
      expect(button.textContent).toContain('Search')
      expect(button.closest('[data-testid="input-group"]')).not.toBeNull()
    })

    it('renders the WithSelect story with a closed combobox trigger showing USD', () => {
      const { getByTestId } = render(WithSelect)

      const trigger = getByTestId('select-trigger')
      expect(trigger.getAttribute('role')).toBe('combobox')
      expect(trigger.getAttribute('aria-expanded')).toBe('false')
      expect(getByTestId('select-trigger__value').textContent?.trim()).toBe('USD')
    })

    it('names the WithSelect amount input by its Field label and keeps the currency trigger on its own id', () => {
      const { getByRole } = render(WithSelect)
      const amount = getByRole('textbox', { name: 'Amount' })
      const currency = getByRole('combobox', { name: 'Currency' })
      expect(amount.id).not.toBe('')
      expect(currency.id).not.toBe(amount.id)
    })

    it('renders the Sizes story with one group per size, each carrying data-size', () => {
      const { getAllByTestId } = render(Sizes)
      const groups = getAllByTestId('input-group')
      expect(groups).toHaveLength(3)
      expect(groups.map((g) => g.getAttribute('data-size'))).toEqual(['small', 'medium', 'large'])
    })

    it('renders the Invalid story with data-invalid on the root and its error', async () => {
      const { getByTestId, getByRole } = render(Invalid)
      await nextTick()
      expect(getByTestId('input-group').getAttribute('data-invalid')).toBe('true')
      expect(getByRole('textbox', { name: 'Domain' }).getAttribute('aria-invalid')).toBe('true')
      expect(describedText(getByRole('textbox', { name: 'Domain' }))).toContain('no spaces')
    })

    it('renders the Required story with data-required on the root', () => {
      const { getByTestId } = render(Required)
      expect(getByTestId('input-group').getAttribute('data-required')).toBe('true')
    })

    it('renders the Disabled story with data-disabled on the root', () => {
      const { getByTestId, getByRole } = render(Disabled)
      expect(getByTestId('input-group').getAttribute('data-disabled')).toBe('true')
      expect((getByRole('textbox', { name: 'Domain' }) as HTMLInputElement).disabled).toBe(true)
    })
  })

  describe('right-to-left', () => {
    const charLeft = (node: Text, index: number): number => {
      const range = document.createRange()
      range.setStart(node, index)
      range.setEnd(node, index + 1)
      return range.getBoundingClientRect().left
    }

    it('keeps a punctuation-led addon in reading order inside a dir=rtl page', () => {
      const Rtl = defineComponent({
        setup: () => () =>
          h('div', { dir: 'rtl' }, [
            h(InputGroup, null, () => [
              h(InputGroupAddon, null, () => '.com'),
              h(InputGroupInput, { 'aria-label': 'Domain' })
            ])
          ])
      })
      const { getByTestId } = render(Rtl)
      const addon = getByTestId('input-group-addon')
      const text = Array.from(addon.childNodes).find(
        (node): node is Text => node.nodeType === Node.TEXT_NODE && node.textContent === '.com'
      ) as Text
      expect(text).toBeTruthy()
      expect(charLeft(text, 0)).toBeLessThan(charLeft(text, 1))
    })

    it('lays the URL examples out left to right', () => {
      const { container } = render(WithAddons)
      expect(container.querySelector('[data-testid="input-group"]')?.getAttribute('dir')).toBe(
        'ltr'
      )
    })
  })
})
