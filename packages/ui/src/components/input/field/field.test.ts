import '../../../test/reflow.css'

import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { defineComponent, nextTick, ref } from 'vue'

import ChoiceCard from '../../../../examples/field/choice-card.vue'
import CollapsibleFieldSet from '../../../../examples/field/collapsible-field-set.vue'
import Default from '../../../../examples/field/default.vue'
import DisabledExample from '../../../../examples/field/disabled.vue'
import Fieldset from '../../../../examples/field/fieldset.vue'
import Horizontal from '../../../../examples/field/horizontal.vue'
import InputGroupExample from '../../../../examples/field/input-group.vue'
import InvalidExample from '../../../../examples/field/invalid.vue'
import ReadonlyExample from '../../../../examples/field/readonly.vue'
import RequiredExample from '../../../../examples/field/required.vue'
import Responsive from '../../../../examples/field/responsive.vue'
import Validation from '../../../../examples/field/validation.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { hostable } from '../../../test/hostable'
import Checkbox from '../checkbox/checkbox.vue'
import DatePicker from '../date-picker/date-picker.vue'
import DateRangePicker from '../date-range-picker/date-range-picker.vue'
import FileDropzone from '../file-dropzone/file-dropzone.vue'
import Input from '../input/input.vue'
import InputGroup from '../input-group/input-group.vue'
import InputGroupInput from '../input-group/input-group-input/input-group-input.vue'
import PasswordInput from '../password-input/password-input.vue'
import SelectRoot from '../select/select.vue'
import SelectContent from '../select/select-content/select-content.vue'
import SelectItem from '../select/select-item/select-item.vue'
import SelectTrigger from '../select/select-trigger/select-trigger.vue'
import Slider from '../slider/slider.vue'
import Switch from '../switch/switch.vue'
import TagEditor from '../tag-editor/tag-editor.vue'
import Textarea from '../textarea/textarea.vue'
import Field, {
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle
} from './index'

const Select = hostable(SelectRoot)

const components = {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldContent,
  FieldTitle,
  FieldGroup,
  FieldSet,
  FieldLegend,
  FieldSeparator,
  Input,
  Textarea,
  Checkbox,
  Switch,
  InputGroup,
  InputGroupInput,
  PasswordInput,
  Slider,
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  DatePicker,
  DateRangePicker,
  FileDropzone,
  TagEditor
}

const mount = (template: string, setup: () => Record<string, unknown> = () => ({})) =>
  render(defineComponent({ components, setup, template }))

describe('Field', () => {
  it('attaches every part to the compound', () => {
    expect(Field.Label).toBe(FieldLabel)
    expect(Field.Description).toBe(FieldDescription)
    expect(Field.Error).toBe(FieldError)
    expect(Field.Group).toBe(FieldGroup)
    expect(Field.Set).toBe(FieldSet)
    expect(Field.Legend).toBe(FieldLegend)
    expect(Field.Content).toBe(FieldContent)
    expect(Field.Title).toBe(FieldTitle)
    expect(Field.Separator).toBe(FieldSeparator)
  })

  it('renders a group root with the default testid and orientation', () => {
    const { getByTestId } = mount('<Field><FieldLabel>Name</FieldLabel><Input /></Field>')
    const root = getByTestId('field')
    expect(root.getAttribute('role')).toBe('group')
    expect(root.getAttribute('data-orientation')).toBe('vertical')
    expect(root.getAttribute('data-slot')).toBe('field')
  })

  it('honours a consumer data-testid on the root', () => {
    const { getByTestId } = mount('<Field data-testid="email"><Input /></Field>')
    expect(getByTestId('email').getAttribute('data-slot')).toBe('field')
  })

  it('wires the label to the control through a generated id', () => {
    const { getByLabelText, getByTestId } = mount(
      '<Field><FieldLabel>Email</FieldLabel><Input /></Field>'
    )
    const input = getByLabelText('Email') as HTMLInputElement
    expect(input.tagName).toBe('INPUT')
    expect(input.id).toBeTruthy()
    expect(getByTestId('field-label').getAttribute('for')).toBe(input.id)
  })

  it('shows the Required marker from its own required prop outside a Field', () => {
    const { getByTestId, getByLabelText } = mount(
      '<FieldLabel for="key" required>Key</FieldLabel><Input id="key" />'
    )
    expect(getByTestId('field-label').hasAttribute('data-required')).toBe(true)
    expect(getByTestId('field-label__required')).toBeTruthy()
    expect(getByLabelText(/Key/).id).toBe('key')
  })

  it('keeps the Required marker when its own required is set and the Field is not required', () => {
    const { getByTestId } = mount('<Field><FieldLabel required>Key</FieldLabel><Input /></Field>')
    expect(getByTestId('field-label__required')).toBeTruthy()
    expect(getByTestId('input').hasAttribute('required')).toBe(false)
  })

  it('keeps an explicit id on the control and for on the label', () => {
    const { getByLabelText } = mount(
      '<Field><FieldLabel for="mail">Email</FieldLabel><Input id="mail" /></Field>'
    )
    expect(getByLabelText('Email').id).toBe('mail')
  })

  it('describes the control by every description and error', async () => {
    const { getByRole, getByTestId } = mount(
      '<Field><FieldLabel>Slug</FieldLabel><Input /><FieldDescription>Lowercase.</FieldDescription><FieldError>Taken.</FieldError></Field>'
    )
    await nextTick()
    const ids = getByRole('textbox').getAttribute('aria-describedby')?.split(' ')
    expect(ids).toEqual([getByTestId('field-description').id, getByTestId('field-error').id])
    expect(getByRole('alert').textContent).toContain('Taken.')
  })

  it('joins a consumer aria-describedby with the field description and error', async () => {
    const { getByRole, getByTestId } = mount(
      '<Field><FieldLabel>Slug</FieldLabel><Input aria-describedby="slug-hint" /><FieldDescription>Lowercase.</FieldDescription><FieldError>Taken.</FieldError></Field>'
    )
    await nextTick()
    expect(getByRole('textbox').getAttribute('aria-describedby')?.split(' ')).toEqual([
      'slug-hint',
      getByTestId('field-description').id,
      getByTestId('field-error').id
    ])
  })

  it.each([
    ['Checkbox', '<Checkbox aria-describedby="own-hint" />', 'input[type=checkbox]'],
    ['Switch', '<Switch aria-describedby="own-hint" />', '[role=switch]'],
    ['Slider', '<Slider aria-describedby="own-hint" />', 'input[type=range]'],
    ['PasswordInput', '<PasswordInput aria-describedby="own-hint" />', 'input'],
    [
      'InputGroup.Input',
      '<InputGroup><InputGroupInput aria-describedby="own-hint" /></InputGroup>',
      'input'
    ]
  ])(
    'keeps the field ids next to a consumer aria-describedby on %s (A7-R1-25)',
    async (_name, control, selector) => {
      const { container, getByTestId } = mount(
        `<Field><FieldLabel>Option</FieldLabel>${control}<FieldDescription>Hint.</FieldDescription><FieldError>Wrong.</FieldError></Field>`
      )
      await nextTick()
      const ids = container.querySelector(selector)?.getAttribute('aria-describedby')?.split(' ')
      expect(ids).toEqual([
        'own-hint',
        getByTestId('field-description').id,
        getByTestId('field-error').id
      ])
    }
  )

  it('marks the control invalid while a Field.Error is mounted', async () => {
    const error = ref(true)
    const { getByRole, getByTestId } = mount(
      '<Field><FieldLabel>Slug</FieldLabel><Input /><FieldError v-if="error">Taken.</FieldError></Field>',
      () => ({ error })
    )
    await nextTick()
    expect(getByRole('textbox').getAttribute('aria-invalid')).toBe('true')
    expect(getByTestId('field').hasAttribute('data-invalid')).toBe(true)
    error.value = false
    await nextTick()
    await nextTick()
    expect(getByRole('textbox').getAttribute('aria-invalid')).not.toBe('true')
  })

  it('drops a description id once the description unmounts', async () => {
    const show = ref(true)
    const { getByRole } = mount(
      '<Field><Input /><FieldDescription v-if="show">Hint</FieldDescription></Field>',
      () => ({ show })
    )
    await nextTick()
    expect(getByRole('textbox').getAttribute('aria-describedby')).toBeTruthy()
    show.value = false
    await nextTick()
    await nextTick()
    expect(getByRole('textbox').getAttribute('aria-describedby')).toBeNull()
  })

  it('passes invalid, required and disabled to the control', () => {
    const { getByRole, getByTestId } = mount(
      '<Field invalid required disabled><FieldLabel>Name</FieldLabel><Input /></Field>'
    )
    const input = getByRole('textbox') as HTMLInputElement
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(input.required).toBe(true)
    expect(input.disabled).toBe(true)
    expect(getByTestId('field-label__required').textContent?.trim()).toBe('*')
    expect(getByTestId('field-label__required').getAttribute('aria-hidden')).toBe('true')
    expect(input.getAttribute('aria-describedby')).toBeNull()
  })

  it('lets a control prop win over a calm Field', () => {
    const { getByRole } = mount('<Field><Textarea invalid /></Field>')
    expect(getByRole('textbox').getAttribute('aria-invalid')).toBe('true')
  })

  it('tones the description from the field state, keeping a required field neutral', async () => {
    const state = ref<Record<string, boolean>>({})
    const { getByTestId } = mount(
      '<Field v-bind="state"><Input /><FieldDescription>Note</FieldDescription></Field>',
      () => ({ state })
    )
    const description = () => getByTestId('field-description').getAttribute('data-type')
    expect(description()).toBe('helper')
    state.value = { required: true }
    await nextTick()
    expect(description()).toBe('helper')
    state.value = { invalid: true }
    await nextTick()
    expect(description()).toBe('invalid')
    state.value = { disabled: true, invalid: true }
    await nextTick()
    expect(description()).toBe('disabled')
  })

  it('shows the lock only for a field that can never be edited, never for a busy disabled one (OD-1129-6)', async () => {
    const state = ref<Record<string, boolean>>({ disabled: true })
    const { getByTestId, queryByTestId } = mount(
      '<Field v-bind="state"><Input /><FieldDescription>Note</FieldDescription></Field>',
      () => ({ state })
    )
    expect(getByTestId('field-description').getAttribute('data-type')).toBe('disabled')
    expect(queryByTestId('field-description__icon')).toBeNull()
    state.value = { readonly: true }
    await nextTick()
    expect(getByTestId('field-description').getAttribute('data-type')).toBe('readonly')
    expect(getByTestId('field-description__icon')).toHaveClass('az-lock')
    expect(getByTestId('field-description__icon')).toHaveAttribute('aria-hidden', 'true')
    expect(getByTestId('field')).toHaveAttribute('data-readonly')
  })

  it('keeps the description neutral when a FieldError carries the invalid message', async () => {
    const { getByTestId } = mount(
      '<Field invalid><Input /><FieldDescription>Note</FieldDescription><FieldError>Bad</FieldError></Field>'
    )
    await nextTick()
    expect(getByTestId('field-description').getAttribute('data-type')).toBe('helper')
    expect(getByTestId('field-error').getAttribute('data-type')).toBe('invalid')
  })

  it('leads the error with a hidden danger icon and keeps it out of the message', () => {
    const { getByTestId, getByRole } = mount(
      '<Field><Input /><FieldError>Enter a name.</FieldError></Field>'
    )
    const icon = getByTestId('field-error__icon')
    expect(icon.classList.contains('az-circle-alert')).toBe(true)
    expect(icon.getAttribute('aria-hidden')).toBe('true')
    expect(getByRole('alert').textContent?.trim()).toBe('Enter a name.')
  })

  it('keeps the error icon on the first line of a message that wraps', () => {
    const { getByTestId } = mount(
      '<div style="width: 160px"><Field><Input /><FieldError>Enter a name between 3 and 63 characters, letters and hyphens only.</FieldError></Field></div>'
    )
    const icon = getByTestId('field-error__icon').getBoundingClientRect()
    const text = getByTestId('field-error__text')
    const lineHeight = parseFloat(getComputedStyle(text).lineHeight)
    const textBox = text.getBoundingClientRect()
    expect(textBox.height).toBeGreaterThan(lineHeight * 1.5)
    expect(
      Math.abs(icon.top + icon.height / 2 - (textBox.top + lineHeight / 2))
    ).toBeLessThanOrEqual(1)
    expect(icon.height).toBeLessThanOrEqual(lineHeight + 1)
  })

  it('wires the Select trigger as the control and isolates its inner parts', async () => {
    const { getByLabelText } = mount(
      '<Field invalid><FieldLabel>Region</FieldLabel><Select><SelectTrigger /><SelectContent><SelectItem value="a">a</SelectItem></SelectContent></Select><FieldDescription>Pick one</FieldDescription></Field>'
    )
    await nextTick()
    const trigger = getByLabelText('Region')
    expect(trigger.getAttribute('role')).toBe('combobox')
    expect(trigger.getAttribute('aria-invalid')).toBe('true')
    expect(trigger.getAttribute('aria-describedby')).toBeTruthy()
  })

  it('wires InputGroup.Input and styles the group from the field', () => {
    const { getByLabelText, getByTestId } = mount(
      '<Field invalid><FieldLabel>Domain</FieldLabel><InputGroup><InputGroupInput /></InputGroup></Field>'
    )
    expect(getByLabelText('Domain').getAttribute('aria-invalid')).toBe('true')
    expect(getByTestId('input-group').getAttribute('data-invalid')).not.toBeNull()
  })

  it('toggles a checkbox through a horizontal field label', async () => {
    const checked = ref(false)
    const { getByText } = mount(
      '<Field orientation="horizontal"><Checkbox v-model="checked" /><FieldContent><FieldLabel>Terms</FieldLabel></FieldContent></Field>',
      () => ({ checked })
    )
    await fireEvent.click(getByText('Terms'))
    expect(checked.value).toBe(true)
  })

  it('turns a FieldLabel wrapping a Field into a choice card that toggles the switch', async () => {
    const on = ref(false)
    const { getByText, getByRole } = mount(
      '<FieldLabel><Field orientation="horizontal"><Switch v-model="on" /><FieldContent><FieldTitle>WAF</FieldTitle><FieldDescription>Blocks attacks</FieldDescription></FieldContent></Field></FieldLabel>',
      () => ({ on })
    )
    await fireEvent.click(getByText('WAF'))
    expect(on.value).toBe(true)
    expect(getByRole('switch').getAttribute('aria-checked')).toBe('true')
  })

  it('gives a selected choice card the RadioGroup card fill, --primary-selected', () => {
    const { container } = mount(
      '<FieldLabel><Field orientation="horizontal"><Switch /><FieldContent><FieldTitle>WAF</FieldTitle></FieldContent></Field></FieldLabel>'
    )
    const card = container.querySelector('label') as HTMLElement
    expect(card.classList).toContain(
      'has-[>[data-slot=field]]:has-[[data-checked]]:bg-(--primary-selected)'
    )
    expect(card.className).not.toContain('bg-(--bg-selected)')
  })

  it('renders a fieldset named by its legend', () => {
    const { getByRole } = mount(
      '<FieldSet><FieldLegend type="label">Plan</FieldLegend><FieldSeparator>Or</FieldSeparator></FieldSet>'
    )
    expect(getByRole('group', { name: 'Plan' }).tagName).toBe('FIELDSET')
    expect(getByRole('separator')).toBeTruthy()
  })

  it("keeps a legend hint glyph out of the group's name", async () => {
    const view = mount(
      '<FieldSet><FieldLegend type="label" hint="Which plan bills the account.">Plan</FieldLegend></FieldSet>'
    )
    const glyph = await view.findByRole('button', { name: 'More information' })
    const group = view.getByRole('group', { name: 'Plan' })
    expect(group.contains(glyph)).toBe(true)
    const text = view.getByTestId('field-legend__text')
    expect(group.getAttribute('aria-labelledby')).toBe(text.id)
    expect(text.contains(glyph)).toBe(false)
    expect(view.getByTestId('field-legend').hasAttribute('id')).toBe(false)
  })

  describe('a collapsible FieldSet', () => {
    const template =
      '<FieldSet collapsible :default-open="defaultOpen" v-model:open="open"><FieldLegend>Advanced settings</FieldLegend><FieldDescription>Timeout 3000 ms</FieldDescription><FieldGroup><FieldGroup><Field><FieldLabel>Timeout</FieldLabel><Input /></Field></FieldGroup></FieldGroup></FieldSet>'

    it('folds its FieldGroup behind a legend button that controls it', async () => {
      const open = ref<boolean | undefined>(undefined)
      const view = mount(template, () => ({ open, defaultOpen: false }))
      await nextTick()
      const set = view.getByTestId('field-set')
      expect(set.hasAttribute('data-collapsible')).toBe(true)
      expect(set.getAttribute('data-state')).toBe('closed')
      const button = view.getByRole('button', { name: 'Advanced settings' })
      expect(button.getAttribute('aria-expanded')).toBe('false')
      const panel = document.getElementById(button.getAttribute('aria-controls') ?? '')
      expect(panel?.getAttribute('data-slot')).toBe('field-set-panel')
      expect(panel?.style.display).toBe('none')
      expect(view.container.querySelectorAll('[data-slot=field-set-panel]').length).toBe(1)
      expect(button.getAttribute('aria-describedby')).toBe(view.getByTestId('field-description').id)
      expect(view.getByRole('group', { name: 'Advanced settings' }).tagName).toBe('FIELDSET')

      await userEvent.click(button)
      expect(open.value).toBe(true)
      expect(button.getAttribute('aria-expanded')).toBe('true')
      expect(set.getAttribute('data-state')).toBe('open')
      expect(view.getByTestId('field-legend__chevron').getAttribute('data-state')).toBe('open')

      button.focus()
      await userEvent.keyboard('{Enter}')
      expect(open.value).toBe(false)
    })

    it('starts open from defaultOpen and follows v-model:open', async () => {
      const open = ref<boolean | undefined>(undefined)
      const view = mount(template, () => ({ open, defaultOpen: true }))
      const button = view.getByRole('button', { name: 'Advanced settings' })
      expect(button.getAttribute('aria-expanded')).toBe('true')
      open.value = false
      await nextTick()
      expect(button.getAttribute('aria-expanded')).toBe('false')
    })

    it('renders a plain set with no button and no panel when not collapsible', () => {
      const view = mount(
        '<FieldSet><FieldLegend>Deployment</FieldLegend><FieldGroup><Field><FieldLabel>Name</FieldLabel><Input /></Field></FieldGroup></FieldSet>'
      )
      expect(view.queryByRole('button')).toBeNull()
      expect(view.container.querySelector('[data-slot=field-set-panel]')).toBeNull()
      expect(view.getByTestId('field-set').hasAttribute('data-state')).toBe(false)
      expect(view.getByTestId('field-set').hasAttribute('data-collapsible')).toBe(false)
    })

    it('opens the CollapsibleFieldSet example and has no axe violations either way', async () => {
      const { container, getByRole } = render(CollapsibleFieldSet)
      await expectNoA11yViolations(container)
      await userEvent.click(getByRole('button', { name: 'Advanced settings' }))
      await nextTick()
      expect(getByRole('spinbutton')).toBeTruthy()
      await expectNoA11yViolations(container)
    })
  })

  describe('a11y', () => {
    it.each([
      ['Default', Default],
      ['Required', RequiredExample],
      ['Disabled', DisabledExample],
      ['Invalid', InvalidExample],
      ['Readonly', ReadonlyExample],
      ['Horizontal', Horizontal],
      ['Responsive', Responsive],
      ['ChoiceCard', ChoiceCard],
      ['FieldSet', Fieldset],
      ['InputGroup', InputGroupExample]
    ])('%s example has no axe violations', async (_, example) => {
      const { container } = render(example)
      await nextTick()
      await expectNoA11yViolations(container)
    })
  })

  const boxOf = (width: number) => {
    const host = document.createElement('div')
    host.style.width = `${width}px`
    document.body.appendChild(host)
    return host
  }

  describe('orientation="responsive" in any container', () => {
    const mountIn = (width: number) =>
      render(
        {
          components,
          template:
            '<div class="@container"><Field orientation="responsive"><FieldLabel>Name</FieldLabel><Input /></Field></div>'
        },
        { container: boxOf(width) }
      )

    it('stacks the label above the control in a narrow container', () => {
      const view = mountIn(320)

      expect(getComputedStyle(view.getByTestId('field')).flexDirection).toBe('column')
    })

    it('puts the label beside the control in a wide container outside a FieldGroup', () => {
      const view = mountIn(800)

      expect(getComputedStyle(view.getByTestId('field')).flexDirection).toBe('row')
    })
  })

  describe('Field.Label hint and the Required example', () => {
    it('renders the hint glyph beside a label with hint, described by the hint text', async () => {
      const view = render(RequiredExample)
      const glyph = await view.findByRole('button', { name: 'More information' })
      expect(glyph).toHaveAccessibleDescription(
        "The name appears in the console and in the application's default domain."
      )
    })

    it("keeps the hint glyph out of the labelled control's name (A7-R1-7)", async () => {
      const view = render(RequiredExample)
      const glyph = await view.findByRole('button', { name: 'More information' })
      expect(glyph.closest('label')).toBeNull()
      expect(glyph.closest('[data-slot="field-label-row"]')).not.toBeNull()
      expect(view.getByRole('textbox', { name: 'Application name' })).toBeTruthy()
    })

    it('opens the hint on a click without focusing or toggling the labelled control', async () => {
      const checked = ref(false)
      const view = render(
        defineComponent({
          components: { Field, FieldLabel, Checkbox },
          setup: () => ({ checked }),
          template:
            '<Field orientation="horizontal"><Checkbox v-model="checked" /><FieldLabel hint="Values are encrypted at rest.">Sensitive</FieldLabel></Field>'
        })
      )
      const glyph = await view.findByTestId('field-label__hint__trigger')
      await userEvent.click(glyph)
      await nextTick()
      expect(checked.value).toBe(false)
      expect(document.activeElement).toBe(glyph)
      expect(glyph.getAttribute('aria-expanded')).toBe('true')
      expect(
        document.body.querySelector('[data-testid="field-label__hint__panel"]')?.textContent
      ).toContain('Values are encrypted at rest.')
    })
  })

  describe('each state example shows the state its name says', () => {
    it('marks the field and its input required in the Required example', () => {
      const view = render(RequiredExample)
      expect(view.getByTestId('field')).toHaveAttribute('data-required')
      expect(
        (view.getByRole('textbox', { name: 'Application name' }) as HTMLInputElement).required
      ).toBe(true)
      expect(view.getByTestId('field-label__required-text').textContent).toBe('Required')
    })

    it('disables the field and its input in the Disabled example', () => {
      const view = render(DisabledExample)
      expect(view.getByTestId('field')).toHaveAttribute('data-disabled')
      expect((view.getByRole('textbox', { name: 'Region' }) as HTMLInputElement).disabled).toBe(
        true
      )
      expect(view.getByTestId('field-description').getAttribute('data-type')).toBe('disabled')
    })

    it('marks the input invalid and describes it by the error in the Invalid example', async () => {
      const view = render(InvalidExample)
      await nextTick()
      const input = view.getByRole('textbox', { name: 'Project slug' })
      expect(view.getByTestId('field')).toHaveAttribute('data-invalid')
      expect(view.getByTestId('field')).not.toHaveAttribute('data-required')
      expect(input).toHaveAttribute('aria-invalid', 'true')
      expect(input).toHaveAccessibleDescription(
        'Used in the project URL. Use lowercase letters, numbers and hyphens only.'
      )
    })

    it('locks the description of a read-only value in the Readonly example', () => {
      const view = render(ReadonlyExample)
      expect(view.getByTestId('field')).toHaveAttribute('data-readonly')
      expect((view.getByRole('textbox', { name: 'Account ID' }) as HTMLInputElement).readOnly).toBe(
        true
      )
      expect(view.getByTestId('field-description__icon')).toHaveClass('az-lock')
    })

    it('lays every field of the Responsive example out with the responsive orientation', () => {
      const fields = render(Responsive).getAllByTestId('field')
      expect(fields).toHaveLength(2)
      for (const field of fields) expect(field.getAttribute('data-orientation')).toBe('responsive')
    })

    it('keeps each label of the Responsive example on one line and starts the inputs on one edge', () => {
      const view = render(Responsive, { container: boxOf(800) })
      for (const label of view.getAllByTestId('field-label')) {
        const range = document.createRange()
        range.selectNodeContents(label)
        const line = Number.parseFloat(getComputedStyle(label).fontSize)
        expect(range.getBoundingClientRect().height).toBeLessThan(line * 2)
      }
      const starts = view.getAllByTestId('input').map((input) => input.getBoundingClientRect().left)
      expect(starts[0]).toBeCloseTo(starts[1]!, 1)
    })

    it('dims the marker, the placeholder and the icon of a disabled field', () => {
      const view = render({
        components: { Field, FieldLabel, Input },
        template:
          '<Field disabled required><FieldLabel>Name</FieldLabel><Input placeholder="Search"><template #leading><i data-testid="glyph" /></template></Input></Field>'
      })
      const probe = document.createElement('i')
      view.container.append(probe)
      const colorOf = (token: string): string => {
        probe.style.color = `var(${token})`
        return getComputedStyle(probe).color
      }
      const disabled = colorOf('--text-disabled')
      expect(getComputedStyle(view.getByTestId('field-label__required')).color).toBe(
        colorOf('--text-muted')
      )
      expect(getComputedStyle(view.getByTestId('input'), '::placeholder').color).toBe(disabled)
      expect(getComputedStyle(view.getByTestId('glyph')).color).toBe(disabled)
    })
  })

  describe('the hidden Required text of controls that cannot take aria-required', () => {
    const controls = ['DatePicker', 'DateRangePicker', 'FileDropzone', 'TagEditor']

    const describedIds = (): string[] =>
      [...document.body.querySelectorAll('[aria-describedby]')].flatMap((el) =>
        (el.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean)
      )

    const requiredTextOf = (view: ReturnType<typeof mount>): HTMLElement | null =>
      view.queryByTestId('field-label__required-text')

    for (const control of controls) {
      it(`describes ${control} by the Required text a Field.Label renders`, async () => {
        const view = mount(`<Field required><FieldLabel>Name</FieldLabel><${control} /></Field>`)
        await nextTick()
        const text = requiredTextOf(view)!
        expect(text.textContent).toBe('Required')
        expect(describedIds()).toContain(text.id)
      })

      it(`points ${control} at no missing id when a required Field has no Field.Label`, async () => {
        mount(`<Field required><FieldTitle>Name</FieldTitle><${control} /></Field>`)
        await nextTick()
        for (const id of describedIds()) expect(document.getElementById(id)).not.toBeNull()
      })
    }

    it('adds and drops the Required text from the description as required changes', async () => {
      const required = ref(false)
      const view = mount(
        '<Field :required="required"><FieldLabel>Name</FieldLabel><TagEditor /></Field>',
        () => ({ required })
      )
      const editor = (): HTMLElement => view.getByTestId('tag-editor')
      await nextTick()
      expect(requiredTextOf(view)).toBeNull()
      expect(editor().hasAttribute('aria-describedby')).toBe(false)
      required.value = true
      await nextTick()
      await nextTick()
      expect(editor().getAttribute('aria-describedby')).toBe(requiredTextOf(view)!.id)
      required.value = false
      await nextTick()
      await nextTick()
      expect(editor().hasAttribute('aria-describedby')).toBe(false)
    })
  })

  it('moves focus to the first invalid field after a failed submit in the Validation example', async () => {
    const view = render(Validation)
    await userEvent.click(view.getByRole('button', { name: 'Save' }))
    await vi.waitFor(() => expect(document.activeElement).toBe(view.getByLabelText(/^Name/)))
    expect(document.activeElement?.getAttribute('aria-invalid')).toBe('true')
  })
})
