import userEvent from '@testing-library/user-event'
import { fireEvent, render, waitFor } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import DefaultExample from '../../../../examples/markdown-editor/default.vue'
import DisabledExample from '../../../../examples/markdown-editor/disabled.vue'
import InvalidExample from '../../../../examples/markdown-editor/invalid.vue'
import ReadonlyExample from '../../../../examples/markdown-editor/readonly.vue'
import WithFooterExample from '../../../../examples/markdown-editor/with-footer.vue'
import janeDoeAvatar from '../../../assets/placeholders/placeholder-avatar-1.jpg'
import { expectNoA11yViolations } from '../../../test/axe'
import { describeToolbarPattern } from '../../../test/patterns'
import { formatMarkdown } from './lib/markdown-format'
import MarkdownEditor from './markdown-editor.vue'

const PEOPLE = [
  { value: 'jane.doe', label: 'Jane Doe', description: 'jane.doe@example.com' },
  { value: 'john.smith', label: 'John Smith', description: 'john.smith@example.com' },
  { value: 'priya.patel', label: 'Priya Patel' }
]

const apple = /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent)
const MOD = apple ? { metaKey: true } : { ctrlKey: true }

function mountEditor(props: Record<string, unknown> = {}, attrs: Record<string, unknown> = {}) {
  const value = ref((props['modelValue'] as string | undefined) ?? '')
  const onMention = vi.fn()
  const Host = defineComponent({
    setup: () => () =>
      h(MarkdownEditor, {
        ...props,
        ...attrs,
        modelValue: value.value,
        'onUpdate:modelValue': (next: string) => {
          value.value = next
        },
        'onMention-select': onMention
      })
  })
  const utils = render(Host)
  const field = utils.getByTestId('markdown-editor__field') as HTMLTextAreaElement
  return { ...utils, value, field, onMention }
}

function mountReadonly(modelValue: string) {
  return render(MarkdownEditor, { props: { modelValue, readonly: true } })
}

function select(field: HTMLTextAreaElement, start: number, end: number) {
  field.focus()
  field.setSelectionRange(start, end)
}

describe('MarkdownEditor', () => {
  describe('render', () => {
    it('renders the root with its own test id, one box and an empty field', () => {
      const { getByTestId, field, queryByRole } = mountEditor({ placeholder: 'Write a reply' })
      const root = getByTestId('markdown-editor')
      expect(queryByRole('tablist')).toBeNull()
      expect(getByTestId('markdown-editor__box')).toContainElement(field)
      expect(getByTestId('markdown-editor__box')).toContainElement(
        getByTestId('markdown-editor__toolbar')
      )
      expect(root).toHaveAttribute('data-slot', 'markdown-editor')
      expect(root).toHaveAttribute('data-mention-state', 'closed')
      expect(field.tagName).toBe('TEXTAREA')
      expect(field).toHaveAttribute('placeholder', 'Write a reply')
      expect(field).toHaveAttribute('data-auto-resize')
    })

    it('lets a consumer data-testid win and keeps the consumer class on the root', () => {
      const { getByTestId } = render(MarkdownEditor, {
        attrs: { 'data-testid': 'reply', class: 'max-w-(--container-md)' }
      })
      expect(getByTestId('reply')).toHaveClass('max-w-(--container-md)')
      expect(getByTestId('reply__field').tagName).toBe('TEXTAREA')
    })

    it('forwards other attributes to the field', () => {
      const { field } = mountEditor({}, { name: 'reply', maxlength: 500 })
      expect(field).toHaveAttribute('name', 'reply')
      expect(field).toHaveAttribute('maxlength', '500')
    })

    it('renders the footer slot only when it is filled', () => {
      const empty = render(MarkdownEditor)
      expect(empty.queryByTestId('markdown-editor__footer')).toBeNull()
      empty.unmount()
      const { getByTestId, getByText } = render(WithFooterExample)
      expect(getByTestId('markdown-editor__footer')).toContainElement(
        getByText('Only your team sees internal notes')
      )
      expect(getByTestId('markdown-editor__actions')).toContainElement(
        getByTestId('markdown-editor__footer')
      )
    })
  })

  describe('accessible name', () => {
    it('falls back to the built-in Message label', () => {
      const { field } = mountEditor()
      expect(field).toHaveAccessibleName('Message')
    })

    it('takes the ariaLabel prop', () => {
      const { field } = mountEditor({ ariaLabel: 'Internal note' })
      expect(field).toHaveAccessibleName('Internal note')
    })

    it('is named by the wrapping Field label, with no built-in label', () => {
      const { getByRole } = render(DefaultExample)
      const field = getByRole('textbox', { name: 'Reply to Acme Inc.' })
      expect(field).not.toHaveAttribute('aria-label')
    })
  })

  describe('fences', () => {
    const run = (value: string, start: number, end: number, format: 'code' | 'code-block') => {
      const edit = formatMarkdown({ value, start, end }, format, 'url')
      const next = value.slice(0, edit.from) + edit.text + value.slice(edit.to)
      return [next, next.slice(edit.selectStart, edit.selectEnd)]
    }

    it('puts the closing fence on its own line', () => {
      expect(run('Run npm test now', 4, 12, 'code-block')).toEqual([
        'Run \n```\nnpm test\n```\n now',
        'npm test'
      ])
      expect(run('hello', 0, 0, 'code-block')).toEqual(['```\n\n```\nhello', ''])
      expect(run('one\ntwo three', 0, 7, 'code')).toEqual([
        '```\none\ntwo\n```\n three',
        'one\ntwo'
      ])
      expect(run('one\ntwo', 0, 3, 'code-block')[0]).toBe('```\none\n```\ntwo')
    })
  })

  describe('toolbar', () => {
    it('is a labelled toolbar that controls the field, with one tab stop', () => {
      const { getByRole, field } = mountEditor()
      const toolbar = getByRole('toolbar', { name: 'Formatting' })
      expect(toolbar).toHaveAttribute('aria-controls', field.id)
      const buttons = toolbar.querySelectorAll('button')
      expect(buttons).toHaveLength(10)
      expect([...buttons].filter((button) => button.tabIndex === 0)).toHaveLength(1)
    })

    it('names each button and declares the three shortcuts', () => {
      const { getByRole } = mountEditor()
      for (const name of [
        'Bold',
        'Italic',
        'Link',
        'Bulleted list',
        'Numbered list',
        'Quote',
        'Code',
        'Code block',
        'Divider',
        'Show formatting'
      ])
        expect(getByRole('button', { name })).toBeInTheDocument()
      expect(getByRole('button', { name: 'Bold' })).toHaveAttribute(
        'aria-keyshortcuts',
        'Meta+B Control+B'
      )
      expect(getByRole('button', { name: 'Quote' })).not.toHaveAttribute('aria-keyshortcuts')
    })

    it('wraps the selection in bold and keeps the text selected', async () => {
      const { getByRole, field, value } = mountEditor({ modelValue: 'ship it now' })
      select(field, 5, 7)
      await userEvent.click(getByRole('button', { name: 'Bold' }))
      expect(value.value).toBe('ship **it** now')
      expect(document.activeElement).toBe(field)
      expect(field.value.slice(field.selectionStart, field.selectionEnd)).toBe('it')
    })

    it('prefixes every selected line for a bulleted list and removes it on a second press', async () => {
      const { getByRole, field, value } = mountEditor({ modelValue: 'one\ntwo' })
      select(field, 0, 7)
      await userEvent.click(getByRole('button', { name: 'Bulleted list' }))
      expect(value.value).toBe('- one\n- two')
      select(field, 0, field.value.length)
      await userEvent.click(getByRole('button', { name: 'Bulleted list' }))
      expect(value.value).toBe('one\ntwo')
    })

    it('keeps the same button node while its lazy tooltip loads and opens', async () => {
      const { getByRole, findByRole } = mountEditor()
      const button = getByRole('button', { name: 'Bulleted list' })
      await nextTick()
      await vi.dynamicImportSettled()
      await nextTick()
      expect(getByRole('button', { name: 'Bulleted list' })).toBe(button)
      await userEvent.hover(button)
      await findByRole('tooltip', {}, { timeout: 3000 })
      expect(getByRole('button', { name: 'Bulleted list' })).toBe(button)
      await userEvent.unhover(button)
    })

    it('moves focus with the arrow keys, Home and End', async () => {
      const { getByRole } = mountEditor()
      const toggle = getByRole('button', { name: 'Show formatting' })
      getByRole('button', { name: 'Bold' }).focus()
      await userEvent.keyboard('{ArrowRight}')
      expect(document.activeElement).toBe(getByRole('button', { name: 'Italic' }))
      await userEvent.keyboard('{End}')
      expect(document.activeElement).toBe(getByRole('button', { name: 'Divider' }))
      await userEvent.keyboard('{Home}')
      expect(document.activeElement).toBe(toggle)
      await userEvent.keyboard('{ArrowLeft}')
      expect(document.activeElement).toBe(getByRole('button', { name: 'Divider' }))
    })

    it('hides and shows the formatting buttons with the Show formatting toggle', async () => {
      const { getByRole, queryByRole, getByTestId } = mountEditor()
      const toggle = getByRole('button', { name: 'Show formatting' })
      expect(toggle).toHaveAttribute('aria-pressed', 'true')
      await userEvent.click(toggle)
      expect(toggle).toHaveAttribute('aria-pressed', 'false')
      expect(getByTestId('markdown-editor__toolbar')).toHaveAttribute('data-state', 'closed')
      expect(queryByRole('button', { name: 'Bold' })).toBeNull()
      await userEvent.click(toggle)
      expect(getByTestId('markdown-editor__toolbar')).toHaveAttribute('data-state', 'open')
      expect(getByRole('button', { name: 'Bold' })).toBeInTheDocument()
    })

    it('frames the formatting buttons in three contained groups', () => {
      const { getAllByTestId } = mountEditor()
      const groups = getAllByTestId('markdown-editor__toolbar-group')
      expect(groups.map((group) => group.querySelectorAll('[data-tool=format]').length)).toEqual([
        2, 3, 4
      ])
      expect(groups[0]).toHaveAttribute('data-slot', 'toolbar-group')
    })

    it('inserts a fenced code block and a divider', async () => {
      const { getByRole, field, value } = mountEditor({ modelValue: 'npm run build' })
      select(field, 0, 13)
      await userEvent.click(getByRole('button', { name: 'Code block' }))
      expect(value.value).toBe('```\nnpm run build\n```')
      select(field, field.value.length, field.value.length)
      await userEvent.click(getByRole('button', { name: 'Divider' }))
      expect(value.value).toBe('```\nnpm run build\n```\n\n---\n')
    })

    it('expands the field and collapses it back', async () => {
      const { getByRole, field } = mountEditor()
      await userEvent.click(getByRole('button', { name: 'Expand' }))
      expect(field).not.toHaveAttribute('data-max-rows')
      expect(field.style.getPropertyValue('--textarea-min-rows')).toBe('12')
      await userEvent.click(getByRole('button', { name: 'Collapse' }))
      expect(field.style.getPropertyValue('--textarea-min-rows')).toBe('4')
      expect(field).toHaveAttribute('data-max-rows', '12')
    })

    it('swaps the arrow keys under dir="rtl"', async () => {
      const Host = defineComponent({
        setup: () => () => h('div', { dir: 'rtl' }, [h(MarkdownEditor)])
      })
      const { getByRole } = render(Host)
      getByRole('button', { name: 'Bold' }).focus()
      await userEvent.keyboard('{ArrowLeft}')
      expect(document.activeElement).toBe(getByRole('button', { name: 'Italic' }))
    })
  })

  describe('keyboard shortcuts', () => {
    it('applies bold, italic and link from Ctrl or Command with B, I and K', async () => {
      const { field, value } = mountEditor({ modelValue: 'docs' })
      select(field, 0, 4)
      await fireEvent.keyDown(field, { key: 'b', code: 'KeyB', ...MOD })
      expect(value.value).toBe('**docs**')
      select(field, 0, 0)
      await fireEvent.keyDown(field, { key: 'i', code: 'KeyI', ...MOD })
      expect(value.value).toBe('__**docs**')
      field.value = 'docs'
      await fireEvent.input(field)
      select(field, 0, 4)
      await fireEvent.keyDown(field, { key: 'k', code: 'KeyK', ...MOD })
      expect(value.value).toBe('[docs](url)')
      expect(field.value.slice(field.selectionStart, field.selectionEnd)).toBe('url')
    })
  })

  describe('suppression', () => {
    it('disables the field and the toolbar when disabled', () => {
      const { getByRole, getByTestId } = render(DisabledExample)
      expect(getByTestId('markdown-editor')).toHaveAttribute('data-disabled')
      expect(getByTestId('markdown-editor__box')).toHaveAttribute('data-disabled')
      expect(getByRole('textbox')).toBeDisabled()
      expect(getByRole('button', { name: 'Bold' })).toBeDisabled()
      expect(getByRole('button', { name: 'Show formatting' })).toBeDisabled()
    })

    it('renders a readonly value as Markdown, with no field and no toolbar', async () => {
      const { queryByRole, getByTestId, queryByTestId } = render(MarkdownEditor, {
        props: { modelValue: '**Jane**', readonly: true }
      })
      expect(queryByTestId('markdown-editor__field')).toBeNull()
      expect(queryByRole('toolbar')).toBeNull()
      expect(getByTestId('markdown-editor__preview-box')).toBeInTheDocument()
      expect(queryByTestId('markdown-editor__actions')).toBeNull()
    })

    it('keeps the value unchanged and the menu closed when readonly', async () => {
      const value = ref('hello')
      const Host = defineComponent({
        setup: () => () =>
          h(MarkdownEditor, {
            modelValue: value.value,
            readonly: true,
            mentions: PEOPLE,
            'onUpdate:modelValue': (next: string) => {
              value.value = next
            }
          })
      })
      const { getByTestId } = render(Host)
      expect(getByTestId('markdown-editor')).toHaveAttribute('data-readonly')
      await fireEvent.keyDown(getByTestId('markdown-editor__preview-box'), {
        key: 'b',
        code: 'KeyB',
        ...MOD
      })
      expect(value.value).toBe('hello')
      expect(getByTestId('markdown-editor')).toHaveAttribute('data-mention-state', 'closed')
    })
  })

  describe('mentions', () => {
    it('opens a filtered listbox after @ and wires the combobox attributes', async () => {
      const { field, findByRole, getByTestId } = mountEditor({ mentions: PEOPLE })
      expect(field).toHaveAttribute('aria-autocomplete', 'list')
      await userEvent.click(field)
      await userEvent.keyboard('Hi @jo')
      const list = await findByRole('listbox', { name: 'People' })
      expect(getByTestId('markdown-editor')).toHaveAttribute('data-mention-state', 'open')
      expect(list.querySelectorAll('[role="option"]')).toHaveLength(1)
      expect(field).toHaveAttribute('aria-controls', list.id)
      expect(field).toHaveAttribute('aria-activedescendant', `${list.id}-0`)
    })

    it('does not open in the middle of a word', async () => {
      const { field, queryByRole } = mountEditor({ mentions: PEOPLE })
      await userEvent.click(field)
      await userEvent.keyboard('jane@exa')
      expect(queryByRole('listbox')).toBeNull()
    })

    it('moves with the arrows and inserts @value on Enter, emitting mention-select', async () => {
      const { field, value, onMention, queryByRole } = mountEditor({ mentions: PEOPLE })
      await userEvent.click(field)
      await userEvent.keyboard('cc @')
      await userEvent.keyboard('{ArrowDown}')
      expect(field.getAttribute('aria-activedescendant')).toMatch(/-1$/)
      await userEvent.keyboard('{Enter}')
      expect(value.value).toBe('cc @john.smith ')
      expect(queryByRole('listbox')).toBeNull()
      expect(onMention).toHaveBeenCalledTimes(1)
      const [event, mention] = onMention.mock.calls[0]!
      expect(event).toBeInstanceOf(KeyboardEvent)
      expect(mention).toEqual(PEOPLE[1])
    })

    it('inserts on Tab and keeps focus in the field', async () => {
      const { field, value } = mountEditor({ mentions: PEOPLE })
      await userEvent.click(field)
      await userEvent.keyboard('@pri{Tab}')
      expect(value.value).toBe('@priya.patel ')
      expect(document.activeElement).toBe(field)
    })

    it('inserts on a click with a MouseEvent payload', async () => {
      const { field, value, getByRole, onMention } = mountEditor({ mentions: PEOPLE })
      await userEvent.click(field)
      await userEvent.keyboard('@ja')
      await userEvent.click(getByRole('option', { name: /Jane Doe/ }))
      expect(value.value).toBe('@jane.doe ')
      expect(onMention.mock.calls[0]![0]).toBeInstanceOf(MouseEvent)
      expect(onMention.mock.calls[0]![1]).toEqual(PEOPLE[0])
    })

    it('closes on Escape without letting the key reach a parent', async () => {
      const onParentKeydown = vi.fn()
      const Host = defineComponent({
        setup: () => () =>
          h('div', { onKeydown: onParentKeydown }, [h(MarkdownEditor, { mentions: PEOPLE })])
      })
      const { getByRole, queryByRole } = render(Host)
      await userEvent.click(getByRole('textbox'))
      await userEvent.keyboard('@')
      expect(getByRole('listbox')).toBeInTheDocument()
      onParentKeydown.mockClear()
      await userEvent.keyboard('{Escape}')
      expect(queryByRole('listbox')).toBeNull()
      expect(onParentKeydown).not.toHaveBeenCalled()
    })

    it('shows each person with an avatar, the image when given and initials otherwise', async () => {
      const people = [{ ...PEOPLE[0]!, avatar: janeDoeAvatar }, PEOPLE[1]!]
      const { field, findAllByTestId } = mountEditor({ mentions: people })
      await userEvent.click(field)
      await userEvent.keyboard('@j')
      const avatars = await findAllByTestId('markdown-editor__menu-avatar')
      expect(avatars).toHaveLength(2)
      expect(avatars[0]!.querySelector('img')).toHaveAttribute('src', janeDoeAvatar)
      expect(avatars[1]!).toHaveTextContent('JS')
    })

    it('renders the option text with dir="auto"', async () => {
      const { field, getByRole } = mountEditor({ mentions: PEOPLE })
      await userEvent.click(field)
      await userEvent.keyboard('@jane')
      const option = getByRole('option', { name: /Jane Doe/ })
      expect(option.querySelectorAll('[dir="auto"]')).toHaveLength(2)
    })
  })

  describe('readonly preview', () => {
    it('shows the empty text when there is nothing to show', () => {
      const { getByTestId } = mountReadonly('')
      expect(getByTestId('markdown-editor__empty')).toMatchTextContent('Nothing to preview')
    })

    it('renders the Markdown with the field typography in a focusable box', async () => {
      const { getByTestId } = mountReadonly('Hi **Jane**')
      const box = getByTestId('markdown-editor__preview-box')
      expect(box).toHaveAttribute('tabindex', '0')
      expect(box).toHaveAttribute('dir', 'auto')
      const rendered = await waitFor(() => getByTestId('markdown-editor__rendered'), {
        timeout: 5000
      })
      expect(rendered.querySelector('strong')).toMatchTextContent('Jane')
      expect(rendered).toHaveClass('text-body-xs')
      await waitFor(() => expect(box).not.toHaveAttribute('aria-busy'), { timeout: 5000 })
    })

    it('names and describes the focusable note like the field', async () => {
      const example = render(ReadonlyExample)
      const note = example.getByRole('group', { name: 'Internal note' })
      expect(note).toBe(example.getByTestId('markdown-editor__preview-box'))
      await waitFor(() =>
        expect(note).toHaveAccessibleDescription('Notes are locked once the ticket is closed.')
      )
      example.unmount()

      const plain = mountReadonly('Hi')
      expect(plain.getByRole('group', { name: 'Message' })).toHaveAttribute('tabindex', '0')
      plain.unmount()

      const named = render(MarkdownEditor, {
        props: { modelValue: 'Hi', readonly: true, ariaLabel: 'Reply' },
        attrs: { id: 'reply', name: 'reply' }
      })
      const reply = named.getByRole('group', { name: 'Reply' })
      expect(reply).toHaveAttribute('id', 'reply')
      expect(reply).not.toHaveAttribute('name')
    })

    it('renders the Readonly example as the note, with no field and no toolbar', async () => {
      const { getByTestId, queryByRole, queryByTestId } = render(ReadonlyExample)
      expect(getByTestId('markdown-editor')).toHaveAttribute('data-readonly')
      expect(queryByTestId('markdown-editor__field')).toBeNull()
      expect(queryByRole('toolbar')).toBeNull()
      expect(queryByRole('button', { name: 'Bold' })).toBeNull()
      await waitFor(() => getByTestId('markdown-editor__rendered'), { timeout: 5000 })
    })

    it('marks the invalid state on the editor box', () => {
      const { getByTestId } = render(MarkdownEditor, { props: { readonly: true, invalid: true } })
      expect(getByTestId('markdown-editor__box')).toHaveAttribute('data-invalid')
    })
  })

  describe('field composition', () => {
    it('takes invalid and required from the wrapping Field', () => {
      const { getByRole, getByTestId } = render(InvalidExample)
      const field = getByRole('textbox', { name: /Reply/ })
      expect(field).toHaveAttribute('aria-invalid', 'true')
      expect(field).toHaveAttribute('aria-required', 'true')
      expect(getByTestId('markdown-editor')).toHaveAttribute('data-invalid')
    })

    it('exposes focus(), which moves focus to the field', async () => {
      const editor = ref<InstanceType<typeof MarkdownEditor> | null>(null)
      const Host = defineComponent({
        setup: () => () => h(MarkdownEditor, { ref: editor })
      })
      const { getByRole } = render(Host)
      editor.value?.focus()
      await nextTick()
      await nextTick()
      expect(document.activeElement).toBe(getByRole('textbox'))
    })
  })

  describe('insert()', () => {
    function mountWithRef(props: Record<string, unknown> = {}) {
      const editor = ref<InstanceType<typeof MarkdownEditor> | null>(null)
      const value = ref((props['modelValue'] as string | undefined) ?? '')
      const Host = defineComponent({
        setup: () => () =>
          h('div', [
            h(MarkdownEditor, {
              ...props,
              ref: editor,
              modelValue: value.value,
              'onUpdate:modelValue': (next: string) => {
                value.value = next
              }
            }),
            h('button', { type: 'button', 'data-testid': 'other' }, 'Other')
          ])
      })
      const utils = render(Host)
      const field = utils.queryByTestId('markdown-editor__field') as HTMLTextAreaElement
      return { ...utils, editor, value, field }
    }

    it('inserts at the caret, updates v-model and leaves the caret after the text', async () => {
      const { editor, value, field } = mountWithRef({ modelValue: 'Hi , thanks' })
      select(field, 3, 3)
      await editor.value?.insert('{{requester.name}}')
      expect(value.value).toBe('Hi {{requester.name}}, thanks')
      expect(document.activeElement).toBe(field)
      expect(field.selectionStart).toBe(21)
      expect(field.selectionEnd).toBe(21)
    })

    it('replaces the selected text', async () => {
      const { editor, value, field } = mountWithRef({ modelValue: 'Hello NAME' })
      select(field, 6, 10)
      await editor.value?.insert('Jane')
      expect(value.value).toBe('Hello Jane')
      expect(field.selectionStart).toBe(10)
    })

    it('is undone in one step', async () => {
      const { editor, value, field } = mountWithRef({ modelValue: 'Hello ' })
      select(field, 6, 6)
      await editor.value?.insert('{{ticket.id}}')
      expect(value.value).toBe('Hello {{ticket.id}}')
      document.execCommand('undo')
      await nextTick()
      expect(value.value).toBe('Hello ')
    })

    it('keeps focus in the field when another control takes it in the same task', async () => {
      const { editor, value, field, getByTestId } = mountWithRef({ modelValue: '' })
      const pending = editor.value?.insert('{{agent.name}}')
      getByTestId('other').focus()
      await pending
      expect(value.value).toBe('{{agent.name}}')
      expect(document.activeElement).toBe(field)
    })

    it('inserts at the end of the value when the field never had focus', async () => {
      const { editor, value } = mountWithRef({ modelValue: 'Thanks, ' })
      await editor.value?.insert('{{agent.name}}')
      expect(value.value).toBe('Thanks, {{agent.name}}')
    })

    it('never opens the mention menu', async () => {
      const { editor, value, getByTestId } = mountWithRef({ modelValue: '', mentions: PEOPLE })
      await editor.value?.insert('@ja')
      expect(value.value).toBe('@ja')
      expect(getByTestId('markdown-editor')).toHaveAttribute('data-mention-state', 'closed')
    })

    it('does nothing when disabled, readonly or given empty text', async () => {
      for (const props of [{ disabled: true }, { readonly: true }, {}]) {
        const { editor, value, unmount } = mountWithRef({ ...props, modelValue: 'Hi' })
        await editor.value?.insert(Object.keys(props).length ? 'x' : '')
        expect(value.value).toBe('Hi')
        unmount()
      }
    })
  })

  describe('a11y', () => {
    it.each([
      ['default', DefaultExample],
      ['readonly', ReadonlyExample],
      ['invalid', InvalidExample],
      ['with footer', WithFooterExample]
    ])('has no axe violations (%s)', async (_name, example) => {
      const { container } = render(example)
      await expectNoA11yViolations(container)
    })

    it('has no axe violations with the mention menu open and the formatting hidden', async () => {
      const { container, getByRole } = render(DefaultExample)
      await userEvent.click(getByRole('textbox'))
      await userEvent.keyboard('@')
      await vi.waitFor(() => expect(document.body.querySelector('[role="listbox"]')).not.toBeNull())
      await expectNoA11yViolations(container)
      await userEvent.keyboard('{Escape}')
      await userEvent.click(getByRole('button', { name: 'Show formatting' }))
      await expectNoA11yViolations(container)
    })
  })

  describe('formatMarkdown', () => {
    const at = (value: string, start: number, end = start) => ({ value, start, end })

    it('inserts empty markers with the caret between them', () => {
      expect(formatMarkdown(at('', 0), 'italic', 'url')).toMatchObject({
        text: '__',
        selectStart: 1,
        selectEnd: 1
      })
    })

    it('unwraps a selection already wrapped in the markers', () => {
      expect(formatMarkdown(at('a **b** c', 4, 5), 'bold', 'url')).toMatchObject({
        from: 2,
        to: 7,
        text: 'b'
      })
    })

    it('writes an empty link with the caret inside the brackets', () => {
      expect(formatMarkdown(at('', 0), 'link', 'url')).toMatchObject({
        text: '[](url)',
        selectStart: 1
      })
    })

    it('numbers each line, and strips the numbers when every line has one', () => {
      expect(formatMarkdown(at('a\nb', 0, 3), 'numbered-list', 'url').text).toBe('1. a\n2. b')
      expect(formatMarkdown(at('1. a\n2. b', 0, 9), 'numbered-list', 'url').text).toBe('a\nb')
    })

    it('quotes the whole line around the caret', () => {
      expect(formatMarkdown(at('first\nsecond', 8), 'quote', 'url')).toMatchObject({
        from: 6,
        to: 12,
        text: '> second',
        selectStart: 10
      })
    })

    it('makes inline code for one line and a fenced block for several', () => {
      expect(formatMarkdown(at('run npm i', 4, 9), 'code', 'url').text).toBe('`npm i`')
      expect(formatMarkdown(at('see\na\nb', 4, 7), 'code', 'url').text).toBe('```\na\nb\n```')
      expect(formatMarkdown(at('x a\nb', 2, 5), 'code', 'url').text).toBe('\n```\na\nb\n```')
    })
  })
})

describeToolbarPattern(DefaultExample)
