import { fireEvent, render, waitFor, within } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import CustomField from '../../../../examples/schema-form/custom-field.vue'
import Default from '../../../../examples/schema-form/default.vue'
import Disabled from '../../../../examples/schema-form/disabled.vue'
import DynamicFields from '../../../../examples/schema-form/dynamic-fields.vue'
import Readonly from '../../../../examples/schema-form/readonly.vue'
import RequestSchema from '../../../../examples/schema-form/request-schema.vue'
import WithValidation from '../../../../examples/schema-form/with-validation.vue'
import { en, provideLocale } from '../../../composables/use-locale'
import { expectNoA11yViolations } from '../../../test/axe'
import { LOCALES } from '../../../test/locales'
import { buildNodes, expand, getAt, seedDefaults, setAt, validateNode } from './schema'
import SchemaForm, { type SchemaFormProps } from './schema-form.vue'

const schema = {
  type: 'object' as const,
  required: ['name', 'region'],
  properties: {
    name: { type: 'string' as const, title: 'Name', minLength: 3, pattern: '^[a-z-]+$' },
    region: { type: 'string' as const, title: 'Region', enum: ['sa-east', 'us-east'] },
    timeout: {
      type: 'integer' as const,
      title: 'Timeout',
      description: 'In milliseconds.',
      minimum: 100,
      default: 3000
    },
    debug: { type: 'boolean' as const, title: 'Debug', default: false },
    paths: { type: 'array' as const, title: 'Paths', items: { type: 'string' as const } },
    origin: {
      type: 'object' as const,
      title: 'Origin',
      required: ['host'],
      properties: { host: { type: 'string' as const, title: 'Host' } }
    }
  }
}

const lastValue = (emitted: Record<string, unknown[][]>) =>
  emitted['update:modelValue']?.at(-1)?.[0] as Record<string, unknown> | undefined

describe('SchemaForm', () => {
  describe('schema helpers', () => {
    it('ships the Default example without a debug dump of the model', () => {
      const view = render(Default)
      expect(view.container.querySelector('pre')).toBeNull()
      expect(view.container.textContent).not.toContain('"greeting"')
    })

    it('maps types to widgets, infers types and orders keys', () => {
      const nodes = buildNodes(
        {
          properties: {
            a: { default: 1.5 },
            b: { enum: ['x'] },
            c: { type: 'array', items: { type: 'object', properties: {} } },
            d: { type: 'string', 'x-multiline': true }
          }
        },
        { '': { order: ['d'] }, b: { hidden: true } }
      )
      expect(nodes.map((n) => [n.key, n.widget])).toEqual([
        ['d', 'textarea'],
        ['a', 'number'],
        ['c', 'json']
      ])
    })

    it('seeds defaults only where the value has none', () => {
      const nodes = buildNodes(schema)
      expect(seedDefaults(nodes, { timeout: 10 })).toEqual({ timeout: 10, debug: false })
      expect(seedDefaults(nodes, { timeout: 10, debug: true })).toBeNull()
    })

    it('validates the supported keywords', () => {
      const [name, region, timeout, , paths] = buildNodes(schema)
      expect(validateNode(name!, undefined)).toEqual({ key: 'required' })
      expect(validateNode(name!, 'ab')).toEqual({ key: 'minLength', params: { min: 3, count: 3 } })
      expect(validateNode(name!, 'ABC')).toEqual({ key: 'pattern' })
      expect(validateNode(region!, 'eu')).toEqual({ key: 'enum' })
      expect(validateNode(timeout!, undefined, '12x')).toEqual({ key: 'integer' })
      expect(validateNode(timeout!, 50)).toEqual({ key: 'minimum', params: { min: 100 } })
      expect(validateNode(timeout!, 1.5)).toEqual({ key: 'integer' })
      expect(validateNode(paths!, ['a'])).toBeNull()
    })

    it('names an exclusive bound as more than or less than the bound', () => {
      const [low, high] = buildNodes({
        type: 'object',
        properties: {
          low: { type: 'number', title: 'Low', exclusiveMinimum: 0 },
          high: { type: 'number', title: 'High', exclusiveMaximum: 10 }
        }
      })
      expect(validateNode(low!, 0)).toEqual({ key: 'greaterThan', params: { min: 0 } })
      expect(validateNode(low!, 0.5)).toBeNull()
      expect(validateNode(high!, 10)).toEqual({ key: 'lessThan', params: { max: 10 } })
      expect(validateNode(high!, 9)).toBeNull()
    })
  })

  it('reads a length bound of one in the singular', async () => {
    const model = ref<Record<string, unknown>>({})
    const view = render(
      defineComponent(
        () => () =>
          h(SchemaForm, {
            schema: {
              type: 'object',
              properties: { code: { type: 'string', title: 'Code', maxLength: 1 } }
            },
            validateOn: 'blur',
            modelValue: model.value,
            'onUpdate:modelValue': (v: Record<string, unknown>) => (model.value = v)
          })
      )
    )
    const code = view.getByLabelText(/Code/)
    await fireEvent.update(code, 'ab')
    await fireEvent.focusOut(code)
    expect(view.getByText('Use at most 1 character.')).toBeTruthy()
  })

  it('renders one labelled Field per property and a fieldset per object', async () => {
    const view = render(SchemaForm, { props: { schema } })
    await nextTick()
    expect(view.getByLabelText(/Name/)).toBeTruthy()
    expect(view.getByRole('switch', { name: /Debug/ })).toBeTruthy()
    expect(view.getByRole('group', { name: 'Origin' }).tagName).toBe('FIELDSET')
    expect(view.getByLabelText(/Host/)).toBeTruthy()
    const timeout = view.getByLabelText(/Timeout/) as HTMLInputElement
    expect(timeout.getAttribute('inputmode')).toBe('numeric')
    expect(timeout.getAttribute('aria-describedby')).toBeTruthy()
  })

  it('seeds defaults into v-model and writes typed values', async () => {
    const view = render(SchemaForm, { props: { schema, modelValue: {} } })
    expect(lastValue(view.emitted())).toEqual({ timeout: 3000, debug: false })
    await view.rerender({ modelValue: lastValue(view.emitted()) })
    await fireEvent.update(view.getByLabelText(/Timeout/), '250')
    expect(lastValue(view.emitted())).toMatchObject({ timeout: 250 })
    await fireEvent.update(view.getByLabelText(/Paths/), '/a\n\n /b ')
    expect(lastValue(view.emitted())).toMatchObject({ paths: ['/a', '/b'] })
    await fireEvent.update(view.getByLabelText(/Host/), 'origin.example.com')
    expect(lastValue(view.emitted())).toMatchObject({ origin: { host: 'origin.example.com' } })
  })

  it('removes the key when a field is emptied', async () => {
    const view = render(SchemaForm, { props: { schema, modelValue: { name: 'edge' } } })
    await fireEvent.update(view.getByLabelText(/Name/), '')
    expect(lastValue(view.emitted())).not.toHaveProperty('name')
  })

  it('shows no message on leaving a field by default, only after validate()', async () => {
    const view = render(SchemaForm, { props: { schema, modelValue: {} } })
    const name = view.getByLabelText(/Name/)
    await fireEvent.update(name, 'ab')
    await fireEvent.focusOut(name)
    expect(view.queryByText('Use at least 3 characters.')).toBeNull()
    expect(name.getAttribute('aria-invalid')).toBeNull()
  })

  it('shows a field message after the field is left, not before, with validate-on blur', async () => {
    const model = ref<Record<string, unknown>>({})
    const view = render(
      defineComponent(
        () => () =>
          h(SchemaForm, {
            schema,
            validateOn: 'blur',
            modelValue: model.value,
            'onUpdate:modelValue': (v: Record<string, unknown>) => (model.value = v)
          })
      )
    )
    const name = view.getByLabelText(/Name/)
    await fireEvent.update(name, 'ab')
    expect(view.queryByText('Use at least 3 characters.')).toBeNull()
    await fireEvent.focusOut(name)
    expect(view.getByText('Use at least 3 characters.')).toBeTruthy()
    expect(name.getAttribute('aria-invalid')).toBe('true')
    await fireEvent.update(name, 'abc')
    expect(view.queryByText('Use at least 3 characters.')).toBeNull()
  })

  it('reads a decimal comma in a number field and in a list', async () => {
    const view = render(SchemaForm, {
      props: {
        schema: {
          type: 'object',
          properties: {
            ratio: { type: 'number', title: 'Ratio' },
            weights: { type: 'array', title: 'Weights', items: { type: 'number' } }
          }
        },
        validateOn: 'blur',
        modelValue: {}
      }
    })
    const ratio = view.getByLabelText(/Ratio/) as HTMLInputElement
    await fireEvent.update(ratio, '1,5')
    await fireEvent.focusOut(ratio)
    expect(ratio.value).toBe('1,5')
    expect(view.queryByText('Enter a number.')).toBeNull()
    expect(lastValue(view.emitted())).toMatchObject({ ratio: 1.5 })

    await fireEvent.update(view.getByLabelText(/Weights/), '0,25\n2.5\n-3,5\nx')
    expect(lastValue(view.emitted())).toMatchObject({ weights: [0.25, 2.5, -3.5] })
    await fireEvent.update(ratio, '1,234')
    await fireEvent.focusOut(ratio)
    expect(view.getByText('Enter a number.')).toBeTruthy()
  })

  it('keeps unparsable number text and reports it', async () => {
    const view = render(SchemaForm, {
      props: { schema, validateOn: 'blur', modelValue: { timeout: 3000, debug: false } }
    })
    const timeout = view.getByLabelText(/Timeout/) as HTMLInputElement
    await fireEvent.update(timeout, '12x')
    await fireEvent.focusOut(timeout)
    expect(timeout.value).toBe('12x')
    expect(view.getByText('Enter a whole number.')).toBeTruthy()
    expect(lastValue(view.emitted())).not.toHaveProperty('timeout')
  })

  it('validate() shows every message in the default submit mode and focuses the first invalid field', async () => {
    const form = ref<InstanceType<typeof SchemaForm> | null>(null)
    const view = render(
      defineComponent(() => () => h(SchemaForm, { ref: form, schema, modelValue: {} }))
    )
    await fireEvent.focusOut(view.getByLabelText(/Name/))
    expect(view.queryByText('This field is required.')).toBeNull()
    const result = await form.value!.validate()
    expect(result.valid).toBe(false)
    expect(Object.keys(result.errors)).toEqual(['name', 'region', 'origin.host'])
    expect(view.getAllByText('This field is required.')).toHaveLength(3)
    await waitFor(() => expect(document.activeElement).toBe(view.getByLabelText(/Name/)))
    form.value!.clearValidation()
    await nextTick()
    expect(view.queryByText('This field is required.')).toBeNull()
  })

  it('keeps a readOnly node focusable and read-only in an editable form, out of validate() (A7-R1-11)', async () => {
    const withId = {
      type: 'object' as const,
      required: ['id', 'name'],
      properties: {
        id: { type: 'string' as const, title: 'ID', readOnly: true },
        name: { type: 'string' as const, title: 'Name' }
      }
    }
    const form = ref<InstanceType<typeof SchemaForm> | null>(null)
    const view = render(
      defineComponent(() => () => h(SchemaForm, { ref: form, schema: withId, modelValue: {} }))
    )
    const id = view.getByLabelText(/ID/) as HTMLInputElement
    expect(id.disabled).toBe(false)
    expect(id.readOnly).toBe(true)
    const result = await form.value!.validate()
    expect(Object.keys(result.errors)).toEqual(['name'])
    await waitFor(() => expect(document.activeElement).toBe(view.getByLabelText(/Name/)))
  })

  it('restates a pattern field description in its error, so the rule stays on screen', async () => {
    const view = render(WithValidation)
    const name = view.getByLabelText(/Name/)
    await fireEvent.update(name, 'Bad Name')
    await fireEvent.click(view.getByRole('button', { name: 'Save' }))
    await waitFor(() =>
      expect(
        view.getByText('Check the format: Lowercase letters, numbers and hyphens.')
      ).toBeTruthy()
    )
  })

  it('keeps a boolean field of a read-only form focusable and unchanged, not disabled', async () => {
    const view = render(SchemaForm, {
      props: { schema, readonly: true, modelValue: { debug: true } }
    })
    const debug = view.getByRole('switch', { name: /Debug/ }) as HTMLButtonElement
    expect(debug.disabled).toBe(false)
    expect(debug.getAttribute('aria-readonly')).toBe('true')
    expect(debug.getAttribute('aria-checked')).toBe('true')
    const before = view.emitted('update:modelValue')?.length ?? 0
    await fireEvent.click(debug)
    expect(debug.getAttribute('aria-checked')).toBe('true')
    expect(view.emitted('update:modelValue')?.length ?? 0).toBe(before)
  })

  it('shows a lock on the hints of a read-only form, never of a disabled (busy) one', () => {
    const props = { schema, modelValue: { name: 'shop' } }
    const locked = render(SchemaForm, { props: { ...props, readonly: true } })
    expect((locked.getByLabelText(/Name/) as HTMLInputElement).readOnly).toBe(true)
    expect(locked.container.querySelector('[data-testid="field-description__icon"]')).not.toBeNull()
    locked.unmount()
    const busy = render(SchemaForm, { props: { ...props, disabled: true } })
    expect(busy.container.querySelector('[data-testid="field-description__icon"]')).toBeNull()
  })

  it('shows server errors by path until the field is edited', async () => {
    const view = render(SchemaForm, {
      props: {
        schema,
        modelValue: { origin: { host: 'a' } },
        errors: { 'origin.host': 'This host does not answer.' }
      }
    })
    const host = view.getByLabelText(/Host/)
    expect(view.getByText('This host does not answer.')).toBeTruthy()
    expect(host.getAttribute('aria-invalid')).toBe('true')
    await fireEvent.update(host, 'b')
    expect(view.queryByText('This host does not answer.')).toBeNull()
  })

  it('replaces a control through a field:<path> slot and keeps the label', async () => {
    const view = render(SchemaForm, {
      props: { schema, modelValue: {} },
      slots: {
        'field:region': (scope: { setValue: (v: unknown) => void; required: boolean }) =>
          h(
            'button',
            {
              type: 'button',
              'data-required': String(scope.required),
              onClick: () => scope.setValue('us-east')
            },
            'Pick us-east'
          )
      }
    })
    const button = view.getByText('Pick us-east')
    expect(button.getAttribute('data-required')).toBe('true')
    expect(view.getByText('Region')).toBeTruthy()
    await fireEvent.click(button)
    expect(lastValue(view.emitted())).toMatchObject({ region: 'us-east' })
  })

  it('disables or locks every field', () => {
    const view = render(SchemaForm, { props: { schema, disabled: true, readonly: true } })
    expect(view.getByTestId('schema-form').hasAttribute('data-disabled')).toBe(true)
    expect((view.getByLabelText(/Name/) as HTMLInputElement).readOnly).toBe(true)
    expect(view.getByRole('switch', { name: /Debug/ }).hasAttribute('disabled')).toBe(true)
  })

  it('locks every field of the Readonly example and keeps them focusable', async () => {
    const view = render(Readonly)
    await nextTick()
    expect(view.getByTestId('schema-form').hasAttribute('data-readonly')).toBe(true)
    const greeting = view.getByLabelText(/Greeting/) as HTMLInputElement
    expect(greeting.readOnly).toBe(true)
    expect(greeting.disabled).toBe(false)
    expect(greeting.value).toBe('Hello from the edge')
    const debug = view.getByRole('switch', { name: /Debug headers/ })
    expect(debug.getAttribute('aria-readonly')).toBe('true')
    await expectNoA11yViolations(view.container)
  })

  it('disables every field of the Disabled example', async () => {
    const view = render(Disabled)
    await nextTick()
    expect(view.getByTestId('schema-form').hasAttribute('data-disabled')).toBe(true)
    expect(view.getByLabelText(/Greeting/).matches(':disabled')).toBe(true)
    expect(view.getByRole('switch', { name: /Debug headers/ }).hasAttribute('disabled')).toBe(true)
    await expectNoA11yViolations(view.container)
  })

  it('uses the locale catalog for built-in messages', async () => {
    const Wrapper = defineComponent(() => {
      provideLocale({ locale: 'pt-BR', catalogs: { en, ...LOCALES } })
      return () => h(SchemaForm, { schema, validateOn: 'blur', modelValue: {} })
    })
    const view = render(Wrapper)
    await fireEvent.focusOut(view.getByLabelText(/Name/))
    expect(view.getByText('Este campo é obrigatório.')).toBeTruthy()
  })

  it('renders under rtl', () => {
    const view = render(
      defineComponent(() => () => h('div', { dir: 'rtl' }, [h(SchemaForm, { schema })]))
    )
    expect(view.getByTestId('schema-form')).toBeTruthy()
  })

  it.each([
    ['Default', Default],
    ['WithValidation', WithValidation],
    ['CustomField', CustomField],
    ['DynamicFields', DynamicFields],
    ['RequestSchema', RequestSchema]
  ])('the %s example has no axe violations', async (_name, Example) => {
    const { container } = render(Example)
    await expectNoA11yViolations(container)
  })

  it('describes a repeat and a nested object by their descriptions (A7-R1-13)', () => {
    const view = render(DynamicFields)
    const sets = view.getAllByRole('group').filter((set) => set.tagName === 'FIELDSET')
    const rules = sets.find((set) => set.getAttribute('data-path') === 'rules')!
    expect(rules).toHaveAccessibleDescription(
      'Checked in order; the first rule that matches the path wins.'
    )
  })

  it('has no axe violations with messages showing', async () => {
    const form = ref<InstanceType<typeof SchemaForm> | null>(null)
    const { container } = render(
      defineComponent(() => () => h(SchemaForm, { ref: form, schema, modelValue: {} }))
    )
    await form.value!.validate()
    await nextTick()
    await expectNoA11yViolations(container)
  })

  const bound = (props: SchemaFormProps, start: Record<string, unknown> = {}) => {
    const model = ref<Record<string, unknown>>(start)
    const form = ref<InstanceType<typeof SchemaForm> | null>(null)
    const view = render(
      defineComponent(
        () => () =>
          h(SchemaForm, {
            ref: form,
            ...props,
            modelValue: model.value,
            'onUpdate:modelValue': (v: Record<string, unknown>) => (model.value = v)
          })
      )
    )
    return { view, model, form }
  }

  describe('paths and expansion', () => {
    it('reads and writes through array indexes', () => {
      const value = { rules: [{ path: '/a' }, { path: '/b' }] }
      expect(getAt(value, 'rules.1.path')).toBe('/b')
      expect(setAt(value, 'rules.0.path', '/x')).toEqual({
        rules: [{ path: '/x' }, { path: '/b' }]
      })
      expect(setAt(value, 'rules.0.path', undefined)).toEqual({ rules: [{}, { path: '/b' }] })
      expect(value.rules[0]).toEqual({ path: '/a' })
    })

    it('lists the fields a when predicate and an unchosen variant hide', () => {
      const nodes = buildNodes(
        {
          properties: {
            on: { type: 'boolean' },
            ttl: { type: 'integer' },
            auth: {
              discriminator: { propertyName: 'kind' },
              oneOf: [
                { properties: { kind: { const: 'a' }, token: { type: 'string' } } },
                { properties: { kind: { const: 'b' }, user: { type: 'string' } } }
              ]
            }
          }
        },
        { ttl: { when: (value) => value.on === true } }
      )
      const view = expand(nodes, { on: false, auth: { kind: 'a' } })
      expect(view.hidden.sort()).toEqual(['auth.user', 'ttl'])
    })
  })

  it('gives the when predicate of a top-level field the whole value as its parent', () => {
    const nodes = buildNodes(
      { properties: { cache: { type: 'boolean' }, ttl: { type: 'integer' } } },
      { ttl: { when: (_value, parent) => parent['cache'] === true } }
    )
    expect(expand(nodes, { cache: true, ttl: 60 }).hidden).toEqual([])
    expect(expand(nodes, { cache: false, ttl: 60 }).hidden).toEqual(['ttl'])
  })

  describe('conditional fields', () => {
    const conditional = {
      type: 'object' as const,
      properties: {
        cache: { type: 'boolean' as const, title: 'Cache', default: false },
        ttl: { type: 'integer' as const, title: 'TTL', minimum: 60, default: 3600 }
      },
      required: ['ttl']
    }
    const ui = { ttl: { when: (value: Record<string, unknown>) => value.cache === true } }

    it('hides a field, leaves it out of the value and brings it back with its value', async () => {
      const { view, model } = bound({ schema: conditional, ui })
      await nextTick()
      expect(view.queryByLabelText(/TTL/)).toBeNull()
      expect(model.value).toEqual({ cache: false })
      await fireEvent.click(view.getByRole('switch', { name: /Cache/ }))
      await waitFor(() => expect(view.getByLabelText(/TTL/)).toBeTruthy())
      expect(model.value).toEqual({ cache: true, ttl: 3600 })
      await fireEvent.update(view.getByLabelText(/TTL/), '120')
      await fireEvent.click(view.getByRole('switch', { name: /Cache/ }))
      await nextTick()
      expect(model.value).toEqual({ cache: false })
      await fireEvent.click(view.getByRole('switch', { name: /Cache/ }))
      await nextTick()
      expect(model.value).toEqual({ cache: true, ttl: 120 })
    })

    it('does not validate a hidden required field', async () => {
      const { form } = bound({ schema: conditional, ui }, { cache: false })
      await nextTick()
      const result = await form.value!.validate()
      expect(result).toEqual({ valid: true, errors: {} })
    })
  })

  describe('option loaders', () => {
    const options = [
      { value: 'o1', label: 'origin.example.com' },
      { value: 'o2', label: 'assets.example.com' }
    ]

    it('loads options on mount, searches through the loader and writes the value', async () => {
      const calls: string[] = []
      const load = async (query: string) => {
        calls.push(query)
        return options.filter((option) => option.label.includes(query))
      }
      const { view, model } = bound({
        schema: { type: 'object', properties: { origin: { type: 'string', title: 'Origin' } } },
        ui: { origin: { options: load } }
      })
      await waitFor(() => expect(calls).toEqual(['']))
      const input = view.getByLabelText(/Origin/) as HTMLInputElement
      expect(input.getAttribute('role')).toBe('combobox')
      await fireEvent.update(input, 'assets')
      await waitFor(() => expect(calls).toEqual(['', 'assets']), { timeout: 1500 })
      const option = await waitFor(() => {
        const row = document.querySelector('[role="option"]')
        expect(row?.textContent).toContain('assets.example.com')
        return row as HTMLElement
      })
      await fireEvent.click(option)
      await waitFor(() => expect(model.value).toEqual({ origin: 'o2' }))
    })

    it('selects several values for an array', async () => {
      const { view, model } = bound({
        schema: {
          type: 'object',
          properties: {
            origins: { type: 'array', title: 'Origins', items: { type: 'string' } }
          }
        },
        ui: { origins: { options: async () => options } }
      })
      const field = view.getByTestId('schema-form__field')
      expect(field.getAttribute('data-widget')).toBe('multiselect')
      await fireEvent.click(view.getByRole('combobox'))
      const first = await waitFor(() => {
        const row = Array.from(document.querySelectorAll('[role="option"]')).find((el) =>
          el.textContent?.includes('origin.example.com')
        )
        expect(row).toBeTruthy()
        return row as HTMLElement
      })
      await fireEvent.click(first)
      await waitFor(() => expect(model.value).toEqual({ origins: ['o1'] }))
    })

    it('tells the user when the loader fails', async () => {
      const { view } = bound({
        schema: { type: 'object', properties: { origin: { type: 'string', title: 'Origin' } } },
        ui: { origin: { options: () => Promise.reject(new Error('offline')) } }
      })
      await fireEvent.update(view.getByLabelText(/Origin/), 'x')
      await waitFor(
        () => expect(document.body.textContent).toContain('Could not load the options.'),
        {
          timeout: 1500
        }
      )
    })
  })

  describe('a failed option loader', () => {
    const failing = (type: 'string' | 'array') => {
      const calls: string[] = []
      let settle: (list: { value: string; label: string }[] | null) => void = () => {}
      const load = (query: string) => {
        calls.push(query)
        return new Promise<{ value: string; label: string }[]>((resolve, reject) => {
          settle = (list) => (list ? resolve(list) : reject(new Error('offline')))
        })
      }
      const property =
        type === 'array'
          ? { type, title: 'Origins', items: { type: 'string' as const } }
          : { type, title: 'Origins' }
      const { view } = bound({
        schema: { type: 'object', properties: { origins: property } },
        ui: { origins: { options: load } }
      })
      const settleWith = (list: { value: string; label: string }[] | null) => settle(list)
      return { view, calls, settleWith }
    }
    const list = [{ value: 'o1', label: 'origin.example.com' }]
    const body = within(document.body)

    it.each(['string', 'array'] as const)('loads again on Try again (%s)', async (type) => {
      const { view, calls, settleWith } = failing(type)
      await fireEvent.click(view.getByRole('combobox'))
      settleWith(null)
      const retry = await body.findByRole('button', { name: 'Try again' })
      expect(document.body.textContent).toContain('Could not load the options.')
      await fireEvent.click(retry)
      expect(calls).toEqual(['', ''])
      settleWith(list)
      expect((await body.findByRole('option')).textContent).toContain('origin.example.com')
    })

    it('repeats the search that failed', async () => {
      const { view, calls, settleWith } = failing('string')
      settleWith([])
      await fireEvent.update(view.getByRole('combobox'), 'assets')
      await waitFor(() => expect(calls).toEqual(['', 'assets']), { timeout: 1500 })
      settleWith(null)
      await fireEvent.click(await body.findByRole('button', { name: 'Try again' }))
      expect(calls).toEqual(['', 'assets', 'assets'])
    })

    it('says a multiple field is loading instead of showing an empty list', async () => {
      const { view } = failing('array')
      await fireEvent.click(view.getByRole('combobox'))
      await waitFor(() =>
        expect(document.querySelector('[role="listbox"]')?.getAttribute('aria-busy')).toBe('true')
      )
    })
  })

  describe('repeat', () => {
    const repeat = {
      type: 'object' as const,
      properties: {
        rules: {
          type: 'array' as const,
          title: 'Rules',
          items: {
            type: 'object' as const,
            title: 'Rule',
            required: ['path'],
            properties: {
              path: { type: 'string' as const, title: 'Path', default: '/' },
              behavior: { type: 'string' as const, title: 'Behavior', enum: ['cache', 'redirect'] },
              target: { type: 'string' as const, title: 'Target' }
            }
          }
        }
      }
    }
    const ui = {
      rules: { widget: 'repeat' as const },
      'rules.*.target': {
        when: (_value: Record<string, unknown>, rule: Record<string, unknown>) =>
          rule.behavior === 'redirect'
      }
    }

    it('keeps arrays of objects as JSON unless the repeat widget is asked for', () => {
      const [node] = buildNodes(repeat)
      expect(node!.widget).toBe('json')
      expect(buildNodes(repeat, ui)[0]!.widget).toBe('repeat')
    })

    it('adds, edits and removes items as fieldsets', async () => {
      const { view, model } = bound({ schema: repeat, ui })
      await nextTick()
      expect(view.getByRole('group', { name: 'Rules' }).tagName).toBe('FIELDSET')
      expect(view.getByRole('button', { name: 'Add rule' })).toBeTruthy()
      expect(view.queryByRole('button', { name: 'Add new item' })).toBeNull()
      await fireEvent.click(view.getByRole('button', { name: /Add/ }))
      await waitFor(() => expect(model.value).toEqual({ rules: [{ path: '/' }] }))
      expect(view.getByRole('group', { name: 'Rule 1' })).toBeTruthy()
      const path = view.getByLabelText(/Path/) as HTMLInputElement
      path.focus()
      await fireEvent.update(path, '/images')
      expect(model.value).toEqual({ rules: [{ path: '/images' }] })
      await nextTick()
      expect(document.activeElement).toBe(view.getByLabelText(/Path/))
      expect(view.queryByLabelText(/Target/)).toBeNull()
      await fireEvent.click(view.getByRole('button', { name: /Add/ }))
      await waitFor(() => expect(view.getAllByLabelText(/Path/)).toHaveLength(2))
      await fireEvent.click(view.getAllByRole('button', { name: /Remove/ })[0]!)
      await waitFor(() => expect(model.value).toEqual({ rules: [{ path: '/' }] }))
    })

    it('seeds item defaults and validates item fields by indexed path', async () => {
      const { view, form, model } = bound(
        { schema: repeat, ui },
        { rules: [{ behavior: 'cache' }] }
      )
      await nextTick()
      expect(model.value).toEqual({ rules: [{ behavior: 'cache', path: '/' }] })
      await fireEvent.update(view.getByLabelText(/Path/), '')
      expect(model.value).toEqual({ rules: [{ behavior: 'cache' }] })
      const failed = await form.value!.validate()
      expect(failed.errors).toEqual({ 'rules.0.path': 'This field is required.' })
    })

    describe('removing an item above another', () => {
      const ports = {
        type: 'object' as const,
        properties: {
          rules: {
            type: 'array' as const,
            title: 'Rules',
            items: {
              type: 'object' as const,
              title: 'Rule',
              properties: {
                path: { type: 'string' as const, title: 'Path' },
                port: { type: 'integer' as const, title: 'Port', default: 80 },
                headers: {
                  type: 'object' as const,
                  title: 'Headers',
                  additionalProperties: { type: 'string' as const }
                },
                origin: { type: 'string' as const, title: 'Origin' }
              }
            }
          }
        }
      }
      const portsUi = { rules: { widget: 'repeat' as const } }
      const portsOf = (view: ReturnType<typeof render>) =>
        (view.getAllByLabelText(/Port/) as HTMLInputElement[]).map((input) => input.value)
      const removeFirst = async (view: ReturnType<typeof render>) => {
        await fireEvent.click(view.getAllByTestId('schema-form__remove')[0]!)
        await nextTick()
      }

      it('keeps a server error on the item it names, and drops it with that item', async () => {
        const errors = { 'rules.1.path': 'Already used.' }
        const { view, form, model } = bound(
          { schema: ports, ui: portsUi, errors },
          { rules: [{ path: '/a' }, { path: '/b' }, { path: '/c' }] }
        )
        await nextTick()
        await removeFirst(view)
        expect(model.value.rules).toHaveLength(2)
        expect((await form.value!.validate()).errors).toEqual({ 'rules.0.path': 'Already used.' })
        await removeFirst(view)
        expect(await form.value!.validate()).toEqual({ valid: true, errors: {} })
      })

      it('moves the text a person typed with its item', async () => {
        const { view, form } = bound(
          { schema: ports, ui: portsUi },
          { rules: [{ path: '/a' }, { path: '/b' }, { path: '/c' }] }
        )
        await nextTick()
        await fireEvent.update(view.getAllByLabelText(/Port/)[1]!, '1e')
        await fireEvent.update(view.getAllByLabelText(/Port/)[2]!, '')
        const typed = portsOf(view)
        expect(typed).toEqual(['80', '1e', ''])
        await removeFirst(view)
        expect(portsOf(view)).toEqual(typed.slice(1))
        expect(Object.keys((await form.value!.validate()).errors)).toEqual(['rules.0.port'])
        await removeFirst(view)
        expect(portsOf(view)).toEqual([''])
        expect((await form.value!.validate()).valid).toBe(true)
      })

      it('moves an unfinished map row and the choices a search left', async () => {
        const load = async (query: string) =>
          query ? [{ value: query, label: `${query}.example.com` }] : []
        const { view } = bound(
          { schema: ports, ui: { ...portsUi, 'rules.*.origin': { options: load } } },
          { rules: [{ path: '/a' }, { path: '/b' }] }
        )
        await nextTick()
        const second = view.getAllByTestId('schema-form__item')[1]!
        await fireEvent.click(within(second).getByRole('button', { name: /Add/ }))
        await fireEvent.update(within(second).getByLabelText('Value'), 'draft')
        await fireEvent.update(within(second).getByLabelText(/Origin/), 'assets')
        await removeFirst(view)
        const left = view.getByTestId('schema-form__item')
        expect((within(left).getByLabelText('Value') as HTMLInputElement).value).toBe('draft')
        await new Promise((resolve) => setTimeout(resolve, 400))
        await fireEvent.click(within(left).getByLabelText(/Origin/))
        await waitFor(() =>
          expect(document.querySelector('[role="option"]')?.textContent).toContain(
            'assets.example.com'
          )
        )
      })
    })
  })

  describe('OpenAPI keywords', () => {
    it('renders oneOf with a discriminator as a choice and the chosen variant', async () => {
      const { view, model } = bound(
        {
          schema: {
            type: 'object',
            properties: {
              auth: {
                title: 'Authentication',
                discriminator: { propertyName: 'method' },
                oneOf: [
                  {
                    title: 'API token',
                    properties: {
                      method: { const: 'token' },
                      token: { type: 'string', title: 'Token' }
                    }
                  },
                  {
                    title: 'Basic',
                    properties: {
                      method: { const: 'basic' },
                      user: { type: 'string', title: 'User' }
                    }
                  }
                ]
              }
            }
          }
        },
        { auth: { method: 'basic', user: 'jane.doe' } }
      )
      await nextTick()
      expect(view.getByRole('group', { name: 'Authentication' })).toBeTruthy()
      expect(view.getByLabelText(/User/)).toBeTruthy()
      expect(view.queryByLabelText(/Token/)).toBeNull()
      expect(view.getByRole('combobox', { name: /method/ }).textContent).toContain('Basic')
      await fireEvent.click(view.getByRole('combobox', { name: /method/ }))
      const token = await waitFor(() => {
        const row = Array.from(document.querySelectorAll('[role="option"]')).find((el) =>
          el.textContent?.includes('API token')
        )
        expect(row).toBeTruthy()
        return row as HTMLElement
      })
      await fireEvent.click(token)
      await waitFor(() => expect(model.value).toEqual({ auth: { method: 'token' } }))
      expect(view.getByLabelText(/Token/)).toBeTruthy()
    })

    it('edits a string map as key and value rows and flags duplicate keys', async () => {
      const { view, model, form } = bound(
        {
          schema: {
            type: 'object',
            properties: {
              headers: {
                type: 'object',
                title: 'Headers',
                additionalProperties: { type: 'string' }
              }
            }
          }
        },
        { headers: { 'X-Team': 'platform' } }
      )
      await nextTick()
      expect(view.getByTestId('schema-form__set').getAttribute('data-widget')).toBe('map')
      expect((view.getByDisplayValue('X-Team') as HTMLInputElement).value).toBe('X-Team')
      await fireEvent.click(view.getByRole('button', { name: /Add/ }))
      expect(model.value).toEqual({ headers: { 'X-Team': 'platform' } })
      const keys = view.getAllByLabelText('Key')
      await fireEvent.update(keys[1]!, 'X-Team')
      await waitFor(() => expect(view.getByText('Each key must be unique.')).toBeTruthy())
      const result = await form.value!.validate()
      expect(result.errors).toEqual({ headers: 'Each key must be unique.' })
      await fireEvent.update(view.getAllByLabelText('Key')[1]!, 'X-Env')
      await fireEvent.update(view.getAllByLabelText('Value')[1]!, 'prod')
      expect(model.value).toEqual({ headers: { 'X-Team': 'platform', 'X-Env': 'prod' } })
    })

    it('checks email, uri and date formats', async () => {
      const nodes = buildNodes({
        properties: {
          email: { type: 'string', format: 'email' },
          url: { type: 'string', format: 'uri' },
          day: { type: 'string', format: 'date' }
        }
      })
      const [email, url, day] = nodes
      expect(validateNode(email!, 'jane.doe')).toEqual({ key: 'email' })
      expect(validateNode(email!, 'jane.doe@example.com')).toBeNull()
      expect(validateNode(url!, 'example.com')).toEqual({ key: 'uri' })
      expect(validateNode(url!, 'https://example.com/docs')).toBeNull()
      expect(validateNode(day!, '2026-02-30')).toEqual({ key: 'date' })
      expect(validateNode(day!, '2026-02-28')).toBeNull()
      const view = render(SchemaForm, {
        props: {
          schema: { properties: { email: { type: 'string', title: 'Email', format: 'email' } } }
        }
      })
      expect((view.getByLabelText(/Email/) as HTMLInputElement).type).toBe('email')
    })

    it('renders writeOnly as a password field that omits the key when empty', async () => {
      const { view, model } = bound({
        schema: {
          type: 'object',
          properties: { secret: { type: 'string', title: 'Secret', writeOnly: true } }
        }
      })
      const secret = view.getByLabelText(/Secret/) as HTMLInputElement
      expect(secret.type).toBe('password')
      expect(secret.placeholder).toBe('Leave empty to keep the current value')
      await fireEvent.update(secret, 's3cret')
      expect(model.value).toEqual({ secret: 's3cret' })
      await fireEvent.update(secret, '')
      expect(model.value).toEqual({})
    })
  })

  describe('labelled choices and JSON', () => {
    const choices = {
      type: 'object' as const,
      properties: {
        layer: {
          type: 'string' as const,
          title: 'Layer',
          enum: ['edge_cache', 'tiered_cache'],
          'x-enum-labels': { edge_cache: 'Edge cache', tiered_cache: 'Tiered cache' }
        },
        mode: {
          type: 'string' as const,
          title: 'Mode',
          enum: ['block_all', 'learn'],
          'x-enum-labels': ['Block all', 'Learn']
        },
        action: {
          type: 'string' as const,
          title: 'Action',
          oneOf: [
            { const: 'deny_request', title: 'Deny the request' },
            { const: 'allow_request', title: 'Allow the request' }
          ]
        }
      }
    }

    it('labels enum values from x-enum-labels, ui labels and a oneOf of consts', () => {
      const [layer, mode, action] = buildNodes(choices, { mode: { labels: { learn: 'Learning' } } })
      expect(layer!.optionLabels).toEqual({
        edge_cache: 'Edge cache',
        tiered_cache: 'Tiered cache'
      })
      expect(mode!.optionLabels).toEqual({ block_all: 'Block all', learn: 'Learning' })
      expect(action!.widget).toBe('select')
      expect(action!.options).toEqual(['deny_request', 'allow_request'])
      expect(action!.optionLabels.deny_request).toBe('Deny the request')
      expect(validateNode(action!, 'deny_request')).toBeNull()
      expect(validateNode(action!, 'other')).toEqual({ key: 'enum' })
    })

    it('shows the label of each choice and keeps the code in the value', async () => {
      const { view, model } = bound({ schema: choices })
      await nextTick()
      await fireEvent.click(view.getByRole('combobox', { name: /Action/ }))
      const deny = await waitFor(() => {
        const options = Array.from(document.querySelectorAll('[role="option"]'))
        expect(options.map((el) => el.textContent?.trim())).toContain('Deny the request')
        expect(options.some((el) => el.textContent?.includes('_'))).toBe(false)
        return options.find((el) => el.textContent?.includes('Deny')) as HTMLElement
      })
      await fireEvent.click(deny)
      await waitFor(() => expect(model.value.action).toBe('deny_request'))
      expect(view.getByRole('combobox', { name: /Action/ }).textContent).toContain(
        'Deny the request'
      )
    })

    it('edits a free-form object in the code editor and parses its JSON', async () => {
      const { view, model } = bound({
        schema: { type: 'object', properties: { headers: { type: 'object', title: 'Headers' } } }
      })
      const editor = await waitFor(() => {
        const box = view.container.querySelector('[data-testid="code-editor"] textarea')
        expect(box).toBeTruthy()
        return box as HTMLTextAreaElement
      })
      expect(view.getByLabelText(/Headers/)).toBe(editor)
      await fireEvent.update(editor, '{ "x-env": "prod" }')
      await waitFor(() => expect(model.value.headers).toEqual({ 'x-env': 'prod' }))
    })
  })

  describe('sections', () => {
    const sectioned = {
      type: 'object' as const,
      required: ['retries'],
      properties: {
        name: { type: 'string' as const, title: 'Name' },
        region: { type: 'string' as const, title: 'Region' },
        retries: { type: 'integer' as const, title: 'Retries', minimum: 1 }
      }
    }
    const ui = {
      '': {
        sections: [
          { title: 'Placement', keys: ['region'] },
          { keys: ['retries'], collapsed: true }
        ]
      }
    }

    it('groups keys under a legend and folds the collapsed one', async () => {
      const view = render(SchemaForm, { props: { schema: sectioned, ui } })
      await nextTick()
      expect(view.getByRole('group', { name: 'Placement' }).tagName).toBe('FIELDSET')
      const trigger = view.getByRole('button', { name: 'Advanced settings' })
      expect(trigger.getAttribute('aria-expanded')).toBe('false')
      const folded = trigger.closest('[data-widget="section"]')!
      expect(folded.tagName).toBe('FIELDSET')
      expect(folded.getAttribute('data-state')).toBe('closed')
      expect(view.queryByLabelText(/Retries/)).toBeNull()
      await fireEvent.click(trigger)
      await waitFor(() => expect(view.getByLabelText(/Retries/)).toBeTruthy())
      expect(trigger.getAttribute('aria-expanded')).toBe('true')
      expect(document.getElementById(trigger.getAttribute('aria-controls')!)).toBeTruthy()
      expect(folded.getAttribute('data-state')).toBe('open')
    })

    it('states the values in effect while the section is closed', async () => {
      const view = render(SchemaForm, {
        props: { schema: sectioned, ui, modelValue: { retries: 3 } }
      })
      await nextTick()
      const trigger = view.getByRole('button', { name: 'Advanced settings' })
      const summary = document.getElementById(trigger.getAttribute('aria-describedby')!)!
      expect(summary.textContent?.trim()).toBe('Retries: 3')
    })

    it('states a switch as on or off in the closed summary', async () => {
      const toggles = {
        type: 'object' as const,
        properties: {
          retries: { type: 'integer' as const, title: 'Retries' },
          compression: { type: 'boolean' as const, title: 'Compression' },
          caching: { type: 'boolean' as const, title: 'Caching' }
        }
      }
      const view = render(SchemaForm, {
        props: {
          schema: toggles,
          ui: {
            '': { sections: [{ keys: ['retries', 'compression', 'caching'], collapsed: true }] }
          },
          modelValue: { retries: 3, compression: true, caching: false }
        }
      })
      await nextTick()
      const trigger = view.getByRole('button', { name: 'Advanced settings' })
      const summary = document.getElementById(trigger.getAttribute('aria-describedby')!)!
      expect(summary.textContent?.trim()).toBe('Retries: 3, Compression: On, Caching: Off')
    })

    it('opens a folded section when validate() lands on it', async () => {
      const { view, form } = bound({ schema: sectioned, ui })
      await nextTick()
      const result = await form.value!.validate()
      expect(Object.keys(result.errors)).toEqual(['retries'])
      await waitFor(() => expect(document.activeElement).toBe(view.getByLabelText(/Retries/)))
    })
  })
  describe('rows', () => {
    const rowed = {
      type: 'object' as const,
      required: ['port'],
      properties: {
        name: { type: 'string' as const, title: 'Name' },
        host: { type: 'string' as const, title: 'Host' },
        tls: { type: 'boolean' as const, title: 'TLS' },
        port: { type: 'integer' as const, title: 'Port', minimum: 1 },
        origin: {
          type: 'object' as const,
          title: 'Origin',
          properties: { path: { type: 'string' as const, title: 'Path' } }
        },
        retries: { type: 'integer' as const, title: 'Retries' },
        timeout: { type: 'integer' as const, title: 'Timeout' }
      }
    }
    const ui = {
      '': {
        rows: [
          ['port', 'host'],
          ['name', 'origin'],
          ['retries', 'timeout']
        ]
      }
    }

    it('places a row of plain fields at its first key, in its own order', () => {
      const nodes = buildNodes(rowed, ui)
      expect(nodes.map((node) => node.key)).toEqual(['name', '#row-0', 'tls', 'origin', '#row-2'])
      expect(nodes[1]!.widget).toBe('row')
      expect(nodes[1]!.children.map((node) => node.key)).toEqual(['port', 'host'])
    })

    it('builds rows inside a section and never across sections', () => {
      const nodes = buildNodes(rowed, {
        '': { sections: [{ title: 'Limits', keys: ['retries'] }], rows: [['retries', 'timeout']] }
      })
      expect(nodes.map((node) => node.widget)).not.toContain('row')
      const inside = buildNodes(rowed, {
        '': {
          sections: [{ title: 'Limits', keys: ['retries', 'timeout'] }],
          rows: [['retries', 'timeout']]
        }
      })
      const section = inside.find((node) => node.widget === 'section')!
      expect(section.children.map((node) => node.widget)).toEqual(['row'])
    })

    it('renders the row as a grid that goes side by side on a wide form', async () => {
      const view = render(SchemaForm, { props: { schema: rowed, ui } })
      await nextTick()
      const [row] = view.getAllByTestId('schema-form__row')
      expect(row!.getAttribute('data-widget')).toBe('row')
      expect(row!.classList).toContain('@sm/schema-form:grid-flow-col')
      const labels = [...row!.querySelectorAll('label')].map((label) => label.textContent)
      expect(labels[0]).toMatch(/Port/)
      expect(labels[1]).toMatch(/Host/)
    })

    it('keeps a field of a row in the value, validation and when', async () => {
      const { view, form, model } = bound({
        schema: rowed,
        ui: { ...ui, host: { when: (value: Record<string, unknown>) => value.tls === true } }
      })
      await nextTick()
      const [row] = view.getAllByTestId('schema-form__row')
      expect(row!.querySelectorAll('[data-path]')).toHaveLength(1)
      const result = await form.value!.validate()
      expect(Object.keys(result.errors)).toEqual(['port'])
      await waitFor(() => expect(document.activeElement).toBe(view.getByLabelText(/Port/)))
      await fireEvent.update(view.getByLabelText(/Port/), '8080')
      await waitFor(() => expect(model.value.port).toBe(8080))
    })

    it('puts Host and Port side by side in the WithValidation example', async () => {
      const view = render(WithValidation)
      await nextTick()
      const row = view.getByTestId('schema-form__row')
      expect(row.getAttribute('data-path')).toBe('origin.#row-0')
      expect(row.textContent).toMatch(/Host.*Port/s)
    })
  })
})
