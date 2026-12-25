import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import AtLimit from '../../../../examples/tag-editor/at-limit.vue'
import Default from '../../../../examples/tag-editor/default.vue'
import Disabled from '../../../../examples/tag-editor/disabled.vue'
import Empty from '../../../../examples/tag-editor/empty.vue'
import ServerErrors from '../../../../examples/tag-editor/server-errors.vue'
import Validation from '../../../../examples/tag-editor/validation.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import Field from '../field'
import TagEditor, { type TagEditorTag } from './tag-editor.vue'

const Harness = (initial: TagEditorTag[], extra: Record<string, unknown> = {}) =>
  defineComponent({
    setup() {
      const tags = ref(initial)
      return () =>
        h(TagEditor, {
          tags: tags.value,
          'onUpdate:tags': (next: TagEditorTag[]) => (tags.value = next),
          ...extra
        })
    }
  })

const keys = (view: ReturnType<typeof render>) =>
  view.getAllByLabelText(/^Key/) as HTMLInputElement[]

const errorOf = (input: HTMLElement) =>
  (input.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .map((id) => document.getElementById(id)?.textContent ?? '')
    .join(' ')

describe('TagEditor', () => {
  it('renders saved tags with a read-only key and new tags editable', () => {
    const view = render(
      Harness([
        { key: 'team', value: 'payments', existing: true },
        { key: 'env', value: 'dev' }
      ])
    )
    expect(keys(view)[0]?.readOnly).toBe(true)
    expect(keys(view)[1]?.readOnly).toBe(false)
    expect(view.getByRole('list', { name: 'Tags' })).toBeTruthy()
  })

  it('marks a saved tag for removal and restores it with Undo', async () => {
    const view = render(Harness([{ key: 'team', value: 'payments', existing: true }]))
    await fireEvent.click(view.getByRole('button', { name: 'Remove tag team' }))
    expect(view.getByTestId('tag-editor__marked').textContent).toBe('Removed on save')
    expect(keys(view)[0]?.disabled).toBe(true)
    await fireEvent.click(view.getByRole('button', { name: 'Undo removal of tag team' }))
    expect(view.queryByTestId('tag-editor__marked')).toBeNull()
  })

  it('moves focus to Undo after Remove, and back to Remove after Undo (A7-R1-19)', async () => {
    const view = render(Harness([{ key: 'team', value: 'payments', existing: true }]))
    const remove = view.getByRole('button', { name: 'Remove tag team' })
    remove.focus()
    await fireEvent.click(remove)
    await nextTick()
    const undo = view.getByRole('button', { name: 'Undo removal of tag team' })
    expect(document.activeElement).toBe(undo)
    expect(document.querySelector('[data-azion-announcer]')?.textContent).toContain(
      'This tag will be removed when you save.'
    )
    await fireEvent.click(undo)
    await nextTick()
    expect(document.activeElement).toBe(view.getByRole('button', { name: 'Remove tag team' }))
  })

  it('names Remove by the tag key, and by position only while the key is empty', () => {
    const view = render(
      Harness([
        { key: 'env', value: 'dev' },
        { key: '', value: '' }
      ])
    )
    expect(view.getByRole('button', { name: 'Remove tag env' })).toBeTruthy()
    expect(view.getByRole('button', { name: 'Remove tag 2' })).toBeTruthy()
  })

  it('falls back to the tag-editor test id and lets a passed one win', () => {
    expect(render(TagEditor).getByTestId('tag-editor')).toBeTruthy()
    const custom = render(TagEditor, { attrs: { 'data-testid': 'resource-tags' } })
    expect(custom.getByTestId('resource-tags')).toBeTruthy()
    expect(custom.getByTestId('resource-tags__editor')).toBeTruthy()
  })

  it('reserves no prefix by default', async () => {
    const view = render(Harness([{ key: 'azion:managed', value: 'true' }]))
    await nextTick()
    expect(errorOf(keys(view)[0] as HTMLElement)).not.toContain('cannot start')
  })

  it('keeps its own tags when v-model:tags is not bound', async () => {
    const view = render(TagEditor, { props: { tags: [{ key: 'env', value: 'dev' }] } })
    await fireEvent.click(view.getByRole('button', { name: 'Remove tag env' }))
    expect(view.getByText('No tags associated with the resource.')).toBeTruthy()
  })

  it('deletes a new tag on Remove', async () => {
    const view = render(Harness([{ key: 'env', value: 'dev' }]))
    await fireEvent.click(view.getByRole('button', { name: 'Remove tag env' }))
    expect(view.getByText('No tags associated with the resource.')).toBeTruthy()
  })

  it('flags reserved prefixes, duplicates, invalid characters and long keys while typing', async () => {
    const view = render(
      Harness(
        [
          { key: 'acme:managed', value: '' },
          { key: 'region', value: 'a' },
          { key: 'region', value: 'b' },
          { key: 'bad#key', value: '' },
          { key: 'x'.repeat(10), value: '' }
        ],
        { keyMaxLength: 8, reservedPrefix: 'acme:' }
      )
    )
    await nextTick()
    const inputs = keys(view)
    expect(errorOf(inputs[0] as HTMLElement)).toContain('Keys cannot start with "acme:".')
    expect(errorOf(inputs[1] as HTMLElement)).toContain('already used')
    expect(errorOf(inputs[3] as HTMLElement)).toContain('Use letters, numbers')
    expect(errorOf(inputs[4] as HTMLElement)).toContain('Use 8 characters or fewer.')
  })

  it('reads a length limit of one in the singular', async () => {
    const view = render(Harness([{ key: 'ab', value: '' }], { keyMaxLength: 1 }))
    await nextTick()
    expect(errorOf(keys(view)[0] as HTMLElement)).toContain('Use 1 character or fewer.')
  })

  it('does not flag an empty new row while typing', () => {
    const view = render(Harness([{ key: '', value: '' }]))
    expect(keys(view)[0]?.getAttribute('aria-invalid')).not.toBe('true')
  })

  it('validate() returns false and shows the required error', async () => {
    const tags = ref<TagEditorTag[]>([{ key: '', value: '' }])
    const editor = ref<{ validate: () => boolean } | null>(null)
    const view = render(
      defineComponent({
        setup: () => () =>
          h(TagEditor, {
            ref: editor,
            tags: tags.value,
            'onUpdate:tags': (next: TagEditorTag[]) => (tags.value = next)
          })
      })
    )
    expect(editor.value?.validate()).toBe(false)
    await nextTick()
    await nextTick()
    expect(errorOf(keys(view)[0] as HTMLElement)).toContain('Enter a key.')
  })

  it('does not count tags marked for removal toward the limit', () => {
    const view = render(
      Harness(
        [
          { key: 'a', value: '1', existing: true, markedForRemoval: true },
          { key: 'b', value: '2' }
        ],
        { limit: 2 }
      )
    )
    expect(view.getByText('You can add 1 more tag.')).toBeTruthy()
    expect((view.getByRole('button', { name: 'Add new tag' }) as HTMLButtonElement).disabled).toBe(
      false
    )
  })

  it('drops the tags-left line and its description of Add while disabled', async () => {
    const tags = [{ key: 'team', value: 'payments' }]
    const view = render(Harness(tags, { limit: 3 }))
    const limit = view.getByTestId('tag-editor__editor__limit')
    expect(limit.textContent).toContain('You can add 2 more tags.')
    expect(view.getByRole('button', { name: 'Add new tag' }).getAttribute('aria-describedby')).toBe(
      limit.id
    )
    view.unmount()

    const disabled = render(Harness(tags, { limit: 3, disabled: true }))
    expect(disabled.getByTestId('tag-editor').getAttribute('data-disabled')).toBe('true')
    expect(disabled.queryByTestId('tag-editor__editor__limit')).toBeNull()
    expect(disabled.container.textContent).not.toMatch(/You can add|reached the limit/)
    const add = disabled.getByRole('button', { name: 'Add new tag' }) as HTMLButtonElement
    expect(add.disabled).toBe(true)
    expect(add.hasAttribute('aria-describedby')).toBe(false)
    await expectNoA11yViolations(disabled.container)
  })

  it('keeps Undo focusable with the reason when the limit is reached', () => {
    const view = render(
      Harness(
        [
          { key: 'a', value: '1', existing: true, markedForRemoval: true },
          { key: 'b', value: '2' }
        ],
        { limit: 1 }
      )
    )
    const undo = view.getByRole('button', { name: 'Undo removal of tag a' }) as HTMLButtonElement
    expect(undo.getAttribute('aria-disabled')).toBe('true')
    expect(undo.getAttribute('title')).toBe('You have reached the limit of 1 tag.')
  })

  it('reads a tag limit above one in the plural', () => {
    const view = render(
      Harness(
        [
          { key: 'a', value: '1' },
          { key: 'b', value: '2' }
        ],
        { limit: 2 }
      )
    )
    expect(view.getByTestId('tag-editor__editor__limit').textContent).toContain(
      'You have reached the limit of 2 tags.'
    )
  })

  it('adds a tag and shows the server error passed through errors', async () => {
    const view = render(Harness([{ key: 'a', value: '1' }], { errors: [{ value: 'Rejected.' }] }))
    await nextTick()
    expect(errorOf(view.getAllByLabelText('Value')[0] as HTMLElement)).toContain('Rejected.')
    await fireEvent.click(view.getByRole('button', { name: 'Add new tag' }))
    expect(keys(view)).toHaveLength(2)
  })

  it('disables every field and Add, and renders no Remove, when disabled', () => {
    const view = render(
      Harness(
        [
          { key: 'team', value: 'payments', existing: true },
          { key: 'cost-center', value: 'cc-1042', existing: true }
        ],
        { disabled: true }
      )
    )
    expect(view.getByTestId('tag-editor').hasAttribute('data-disabled')).toBe(true)
    const fields = [...keys(view), ...(view.getAllByLabelText('Value') as HTMLInputElement[])]
    expect(fields).toHaveLength(4)
    expect(fields.every((field) => field.disabled)).toBe(true)
    expect(view.queryByRole('button', { name: /^Remove tag/ })).toBeNull()
    expect((view.getByRole('button', { name: 'Add new tag' }) as HTMLButtonElement).disabled).toBe(
      true
    )
  })

  it('takes its name, description, invalid and disabled state from Field', async () => {
    const Host = defineComponent({
      components: {
        TagEditor,
        Field,
        FieldTitle: Field.Title,
        FieldDescription: Field.Description
      },
      setup: () => ({ tags: ref<TagEditorTag[]>([{ key: 'team', value: 'payments' }]) }),
      template: `
        <Field invalid disabled>
          <FieldTitle>Resource tags</FieldTitle>
          <TagEditor v-model:tags="tags" />
          <FieldDescription>Tags help you find resources.</FieldDescription>
        </Field>`
    })
    const view = render(Host)
    await nextTick()
    const group = view.getByRole('group', { name: 'Resource tags' })
    expect(group.getAttribute('data-testid')).toBe('tag-editor')
    expect(group.getAttribute('aria-invalid')).toBe('true')
    expect(group.getAttribute('data-invalid')).toBe('true')
    expect(group.getAttribute('data-disabled')).toBe('true')
    expect(errorOf(group)).toContain('Tags help you find resources.')
    expect(keys(view)[0]?.disabled).toBe(true)
    await expectNoA11yViolations(view.container)
    view.unmount()
  })

  it('offers key suggestions in a Combobox list, not a native datalist', async () => {
    const view = render(Harness([{ key: '', value: '' }], { keySuggestions: ['team', 'owner'] }))
    await view.findAllByRole('combobox')
    const key = keys(view)[0] as HTMLInputElement
    expect(key.getAttribute('role')).toBe('combobox')
    expect(key.hasAttribute('list')).toBe(false)
    expect(document.querySelector('datalist')).toBeNull()
    await fireEvent.focus(key)
    const listbox = document.getElementById(key.getAttribute('aria-controls') as string)
    expect(listbox?.querySelectorAll('[role="option"]')).toHaveLength(2)
    view.unmount()
  })

  it('keeps a typed key that matches no suggestion and validates it while typing', async () => {
    const view = render(
      Harness(
        [
          { key: 'team', value: '' },
          { key: '', value: '' }
        ],
        { keySuggestions: ['team', 'owner'] }
      )
    )
    await view.findAllByRole('combobox')
    const key = keys(view)[1] as HTMLInputElement
    await fireEvent.update(key, 'team')
    await nextTick()
    expect(errorOf(keys(view)[1] as HTMLElement)).toContain('already used')
    await fireEvent.update(keys(view)[1] as HTMLInputElement, 'cost-center')
    await fireEvent.blur(keys(view)[1] as HTMLInputElement)
    await nextTick()
    expect((keys(view)[1] as HTMLInputElement).value).toBe('cost-center')
    view.unmount()
  })

  it('picks a value suggestion for the row key', async () => {
    const view = render(
      Harness([{ key: 'env', value: '' }], { valueSuggestions: { env: ['dev', 'prod'] } })
    )
    await view.findAllByRole('combobox')
    const value = view.getAllByLabelText(/^Value/)[0] as HTMLInputElement
    expect(value.getAttribute('role')).toBe('combobox')
    await fireEvent.focus(value)
    const listbox = document.getElementById(value.getAttribute('aria-controls') as string)
    const prod = [...(listbox?.querySelectorAll<HTMLElement>('[role="option"]') ?? [])].find(
      (option) => option.textContent?.includes('prod')
    )
    await fireEvent.click(prod as HTMLElement)
    await nextTick()
    expect((view.getAllByLabelText(/^Value/)[0] as HTMLInputElement).value).toBe('prod')
    view.unmount()
  })

  it('keeps plain fields when there is nothing to suggest', () => {
    const view = render(Harness([{ key: '', value: '' }]))
    expect(keys(view)[0]?.getAttribute('role')).not.toBe('combobox')
  })

  it('renders under dir="rtl" with no axe violations', async () => {
    const holder = document.body.appendChild(
      Object.assign(document.createElement('div'), { dir: 'rtl' })
    )
    const view = render(Harness([{ key: 'team', value: 'payments' }]), { container: holder })
    await expectNoA11yViolations(view.container as HTMLElement)
  })

  it.each([
    ['Default', Default],
    ['Validation', Validation],
    ['ServerErrors', ServerErrors],
    ['AtLimit', AtLimit],
    ['Empty', Empty],
    ['Disabled', Disabled]
  ])('renders the %s example with no axe violations', async (name, Example) => {
    const view = render(Example)
    if (name === 'Default') await view.findAllByRole('combobox')
    await expectNoA11yViolations(view.container)
  })

  it('shows the server error on its cell in the ServerErrors example', async () => {
    const view = render(ServerErrors)
    await nextTick()
    const values = view.getAllByLabelText(/^Value/)
    expect(errorOf(values[1] as HTMLElement)).toContain('This cost center is closed.')
    expect(errorOf(values[0] as HTMLElement)).not.toContain('cost center')
  })

  it('disables Add and keeps Undo focusable with the reason in the AtLimit example', () => {
    const view = render(AtLimit)
    expect(view.getByTestId('tag-editor__editor__limit').textContent).toContain(
      'You have reached the limit of 3 tags.'
    )
    expect((view.getByRole('button', { name: 'Add new tag' }) as HTMLButtonElement).disabled).toBe(
      true
    )
    const undo = view.getByRole('button', { name: /^Undo removal of tag/ })
    expect(undo.getAttribute('aria-disabled')).toBe('true')
    expect(undo.getAttribute('title')).toBe('You have reached the limit of 3 tags.')
  })

  it('shows the empty line and keeps Add available in the Empty example', () => {
    const view = render(Empty)
    expect(view.getByTestId('tag-editor__editor__empty').textContent).toContain(
      'No tags associated with the resource.'
    )
    expect((view.getByRole('button', { name: 'Add new tag' }) as HTMLButtonElement).disabled).toBe(
      false
    )
  })

  it('disables every control and drops the tags-left line in the Disabled example', () => {
    const view = render(Disabled)
    expect(view.getByTestId('tag-editor').getAttribute('data-disabled')).toBe('true')
    expect(view.queryByTestId('tag-editor__editor__limit')).toBeNull()
    expect((view.getByRole('button', { name: 'Add new tag' }) as HTMLButtonElement).disabled).toBe(
      true
    )
  })

  it('accepts a key that names an Object.prototype member', async () => {
    const view = render(Harness([{ key: '', value: '' }]))
    for (const key of ['constructor', 'toString']) {
      await fireEvent.update(keys(view)[0]!, key)
      expect(keys(view)[0]!.value).toBe(key)
      expect(view.getAllByLabelText(/^Value/)).toHaveLength(1)
    }
  })
})
