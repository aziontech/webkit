import userEvent from '@testing-library/user-event'
import { fireEvent, render, screen, within } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import Default from '../../../../examples/confirm-dialog/default.vue'
import RunAgain from '../../../../examples/confirm-dialog/run-again.vue'
import SaveOrDiscard from '../../../../examples/confirm-dialog/save-or-discard.vue'
import TypedConfirmation from '../../../../examples/confirm-dialog/typed-confirmation.vue'
import WaitForServer from '../../../../examples/confirm-dialog/wait-for-server.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { describeDialogPattern } from '../../../test/patterns'
import DropdownMenu, {
  DropdownMenuItem,
  DropdownMenuTrigger
} from '../../navigation/dropdown-menu/index'
import ConfirmDialog from './confirm-dialog.vue'

const settle = async () => {
  await nextTick()
  await nextTick()
}

const byTestId = (id: string) => document.body.querySelector<HTMLElement>(`[data-testid="${id}"]`)

describe('ConfirmDialog', () => {
  it('opens at the small width by default', async () => {
    const { getByTestId } = within(render(Default).container as HTMLElement)

    await fireEvent.click(getByTestId('confirm-dialog__trigger'))
    await settle()

    expect(document.body.querySelector('[role="alertdialog"] [data-size]')).toHaveAttribute(
      'data-size',
      'small'
    )
  })

  it.each([
    ['Default', Default, 'danger'],
    ['RunAgain', RunAgain, 'primary']
  ])('draws the confirm button of the %s example in its variant', async (_, Example, variant) => {
    const { getByTestId } = within(render(Example).container as HTMLElement)

    await fireEvent.click(getByTestId('confirm-dialog__trigger'))
    await settle()

    expect(byTestId('confirm-dialog__confirm')).toHaveAttribute('data-variant', variant)
  })

  it('stays closed until the trigger is activated, then teleports the dialog to body', async () => {
    const { getByTestId } = within(render(Default).container as HTMLElement)

    expect(byTestId('confirm-dialog__panel')).toBeNull()

    await fireEvent.click(getByTestId('confirm-dialog__trigger'))
    await settle()

    const dialog = document.body.querySelector<HTMLElement>('[role="alertdialog"]')
    expect(dialog).toBeTruthy()
    expect(
      within(dialog as HTMLElement).getByRole('heading', { name: 'Remove domain' })
    ).toBeTruthy()
    expect(
      within(dialog as HTMLElement).getByRole('button', { name: 'Remove domain' })
    ).toBeTruthy()
  })

  it('renders title, description and the default buttons when open', async () => {
    render(ConfirmDialog, {
      props: { open: true, title: 'Remove domain', description: 'It stops answering.' }
    })
    await settle()

    expect(byTestId('confirm-dialog')).toBeTruthy()
    expect(byTestId('confirm-dialog__cancel')?.textContent?.trim()).toBe('Cancel')
    expect(byTestId('confirm-dialog__confirm')?.textContent?.trim()).toBe('Confirm')
    expect(document.body.textContent).toContain('It stops answering.')
  })

  it('puts the description in the header and renders no body without content', async () => {
    render(ConfirmDialog, {
      props: { open: true, title: 'Remove domain', description: 'It stops answering.' }
    })
    await settle()

    const header = document.body.querySelector('[data-slot="panel-header"]')!
    expect(header.contains(byTestId('confirm-dialog__description'))).toBe(true)
    expect(document.body.querySelector('[data-slot="panel-body"]')).toBeNull()
  })

  it('stacks the actions in DOM order on phones, the confirm button last', async () => {
    render(ConfirmDialog, { props: { open: true, title: 'Remove domain' } })
    await settle()

    const actions = byTestId('confirm-dialog__actions')!
    expect(actions.classList.contains('flex-col')).toBe(true)
    expect(actions.classList.contains('flex-col-reverse')).toBe(false)
    const cancel = byTestId('confirm-dialog__cancel')!
    const confirm = byTestId('confirm-dialog__confirm')!
    expect(cancel.compareDocumentPosition(confirm) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('honours a consumer data-testid', async () => {
    render(ConfirmDialog, {
      props: { open: true, title: 'Remove domain' },
      attrs: { 'data-testid': 'remove-domain' }
    })
    await settle()

    expect(byTestId('remove-domain__confirm')).toBeTruthy()
  })

  it('emits confirm on the confirm button and cancel plus update:open on cancel', async () => {
    const { emitted } = render(ConfirmDialog, {
      props: { open: true, title: 'Remove domain', confirmLabel: 'Remove' }
    })
    await settle()

    await fireEvent.click(byTestId('confirm-dialog__confirm') as HTMLElement)
    const confirms = emitted()['confirm'] as [Event][]
    expect(confirms).toHaveLength(1)
    expect(confirms[0]![0]).toBeInstanceOf(MouseEvent)

    await fireEvent.click(byTestId('confirm-dialog__cancel') as HTMLElement)
    const cancels = emitted()['cancel'] as [Event][]
    expect(cancels).toHaveLength(1)
    expect(cancels[0]![0]).toBeInstanceOf(MouseEvent)
    expect(emitted()['update:open']).toContainEqual([false])
  })

  it('emits confirm with the event first when the confirm button is activated with Enter', async () => {
    const user = userEvent.setup()
    const { emitted } = render(ConfirmDialog, {
      props: { open: true, title: 'Remove domain', confirmLabel: 'Remove' }
    })
    await settle()

    ;(byTestId('confirm-dialog__confirm') as HTMLElement).focus()
    await user.keyboard('{Enter}')
    const confirms = emitted()['confirm'] as [Event][]
    expect(confirms).toHaveLength(1)
    expect(confirms[0]![0]).toBeInstanceOf(Event)
  })

  it.each([{ disabled: true }, { loading: true }])(
    'does not emit confirm when %o',
    async (state) => {
      const { emitted } = render(ConfirmDialog, {
        props: { open: true, title: 'Delete resource', ...state }
      })
      await settle()

      await fireEvent.click(byTestId('confirm-dialog__confirm') as HTMLElement)
      expect(emitted()['confirm']).toBeUndefined()
    }
  )

  it('locks Cancel and Escape while loading, then releases them', async () => {
    const { emitted, rerender } = render(ConfirmDialog, {
      props: { open: true, title: 'Delete resource', loading: true }
    })
    await settle()

    const cancel = byTestId('confirm-dialog__cancel') as HTMLButtonElement
    expect(cancel.disabled).toBe(true)
    await fireEvent.keyDown(document, { key: 'Escape' })
    expect(emitted()['update:open']).toBeUndefined()
    expect(emitted()['cancel']).toBeUndefined()

    await rerender({ loading: false })
    await fireEvent.keyDown(document, { key: 'Escape' })
    expect(emitted()['update:open']).toContainEqual([false])
  })

  it('keeps the dialog open on a backdrop press, while Escape still closes it', async () => {
    const { emitted } = render(ConfirmDialog, { props: { open: true, title: 'Delete resource' } })
    await settle()
    await fireEvent.click(byTestId('confirm-dialog__panel__backdrop')!)
    expect(emitted()['update:open']).toBeUndefined()
    await fireEvent.keyDown(document, { key: 'Escape' })
    expect(emitted()['update:open']).toContainEqual([false])
  })

  it('ignores Escape while an input method is composing text', async () => {
    const { emitted } = render(ConfirmDialog, { props: { open: true, title: 'Delete resource' } })
    await settle()
    await fireEvent.keyDown(document, { key: 'Escape', isComposing: true })
    expect(emitted()['update:open']).toBeUndefined()
  })

  it('opens with focus on Cancel, the least destructive action, and shows no close button', async () => {
    render(ConfirmDialog, { props: { open: true, title: 'Delete resource' } })
    await settle()
    await vi.waitFor(() => expect(document.activeElement).toBe(byTestId('confirm-dialog__cancel')))
    expect(byTestId('confirm-dialog__close')).toBeNull()
  })

  it('replaces the buttons with the actions slot', async () => {
    const { getByTestId } = within(render(SaveOrDiscard).container as HTMLElement)

    await fireEvent.click(getByTestId('confirm-dialog__trigger'))
    await settle()

    const dialog = document.body.querySelector<HTMLElement>('[role="alertdialog"]') as HTMLElement
    expect(within(dialog).getByRole('button', { name: 'Save changes' })).toBeTruthy()
    expect(byTestId('confirm-dialog__confirm')).toBeNull()
  })

  it('has no accessibility violations when open', async () => {
    render(ConfirmDialog, {
      props: { open: true, title: 'Remove domain', description: 'It stops answering.' }
    })
    await settle()

    await expectNoA11yViolations(document.body.querySelector('[role="alertdialog"]') as HTMLElement)
  })

  it('does not emit confirm while disabled', async () => {
    const { emitted } = render(ConfirmDialog, {
      props: { open: true, title: 'Type the name first', disabled: true }
    })
    await settle()
    await fireEvent.click(byTestId('confirm-dialog__confirm')!)
    expect(emitted()['confirm']).toBeUndefined()
  })

  it('round-trips a controlled v-model:open from the parent', async () => {
    const open = ref(false)
    render(
      defineComponent({
        components: { ConfirmDialog },
        setup: () => ({ open }),
        template: `<ConfirmDialog v-model:open="open" title="Remove domain" />`
      })
    )
    await settle()
    expect(document.body.querySelector('[role="alertdialog"]')).toBeNull()
    open.value = true
    await settle()
    expect(document.body.querySelector('[role="alertdialog"]')).not.toBeNull()
    await fireEvent.click(byTestId('confirm-dialog__cancel')!)
    await settle()
    expect(open.value).toBe(false)
  })

  it('opens at defaultOpen when uncontrolled, as an alertdialog', async () => {
    render(ConfirmDialog, { props: { defaultOpen: true, title: 'Remove domain' } })
    await settle()
    const panel = byTestId('confirm-dialog__panel')
    expect(panel?.getAttribute('role')).toBe('alertdialog')
  })

  describe('typed confirmation', () => {
    const phraseProps = {
      open: true,
      title: 'Delete application',
      confirmLabel: 'Delete application',
      confirmationPhrase: 'acme-store'
    }

    it('labels the field with the phrase and focuses it on open', async () => {
      const { getByTestId } = within(render(TypedConfirmation).container as HTMLElement)
      await userEvent.click(getByTestId('confirm-dialog__trigger'))
      await settle()
      await vi.waitFor(() =>
        expect(document.activeElement).toBe(byTestId('confirm-dialog__phrase'))
      )
      const field = byTestId('confirm-dialog__phrase') as HTMLInputElement
      expect(field).toHaveAccessibleName('Type acme-store to confirm.')
      expect(byTestId('confirm-dialog__phrase-text')).toHaveAttribute('data-slot', 'copy-text')
      expect(field.getAttribute('autocapitalize')).toBe('off')
      expect(field.getAttribute('autocorrect')).toBe('off')
      expect(field.getAttribute('spellcheck')).toBe('false')
      await expectNoA11yViolations(document.body)
    })

    it('keeps confirm disabled until the exact, case-sensitive phrase is typed', async () => {
      const onConfirm = vi.fn()
      render(ConfirmDialog, { props: { ...phraseProps, onConfirm } })
      await settle()
      const field = byTestId('confirm-dialog__phrase') as HTMLInputElement
      const confirm = byTestId('confirm-dialog__confirm') as HTMLButtonElement

      expect(confirm).toBeDisabled()
      await userEvent.type(field, 'Acme-Store')
      expect(confirm).toBeDisabled()
      await userEvent.click(confirm)
      expect(onConfirm).not.toHaveBeenCalled()

      await userEvent.clear(field)
      await userEvent.type(field, ' acme-store ')
      expect(confirm).toBeEnabled()
      await userEvent.click(confirm)
      expect(onConfirm).toHaveBeenCalledTimes(1)
      expect(onConfirm.mock.calls[0]?.[0]).toBeInstanceOf(MouseEvent)
    })

    it('confirms on Enter in the field only once the phrase matches', async () => {
      const onConfirm = vi.fn()
      render(ConfirmDialog, { props: { ...phraseProps, onConfirm } })
      await settle()
      const field = byTestId('confirm-dialog__phrase') as HTMLInputElement

      await userEvent.type(field, 'acme{Enter}')
      expect(onConfirm).not.toHaveBeenCalled()
      await userEvent.type(field, '-store{Enter}')
      expect(onConfirm).toHaveBeenCalledTimes(1)
    })

    it('keeps focus in the field while the action Enter started runs, and after it fails', async () => {
      const { rerender } = render(ConfirmDialog, { props: phraseProps })
      await settle()
      const field = byTestId('confirm-dialog__phrase') as HTMLInputElement
      await userEvent.type(field, 'acme-store{Enter}')
      await rerender({ loading: true })
      await settle()
      expect(field.readOnly).toBe(true)
      expect(document.activeElement).toBe(field)
      await rerender({ loading: false })
      await settle()
      expect(field.readOnly).toBe(false)
      expect(document.activeElement).toBe(field)
    })

    it('explains a phrase that does not match when Enter is pressed', async () => {
      const onConfirm = vi.fn()
      render(ConfirmDialog, { props: { ...phraseProps, onConfirm } })
      await settle()
      const field = byTestId('confirm-dialog__phrase') as HTMLInputElement

      await userEvent.type(field, 'acme-stor{Enter}')
      expect(onConfirm).not.toHaveBeenCalled()
      const message = byTestId('confirm-dialog__mismatch')!
      expect(message.textContent?.trim()).toBe(
        'This does not match acme-store. Type it exactly to confirm.'
      )
      expect(field.getAttribute('aria-invalid')).toBe('true')
      expect(field.getAttribute('aria-describedby')).toBe(message.id)

      await userEvent.type(field, 'e')
      expect(byTestId('confirm-dialog__mismatch')).toBeNull()
      expect(field.getAttribute('aria-invalid')).not.toBe('true')
    })

    it('empties the field every time the dialog opens', async () => {
      const { rerender } = render(ConfirmDialog, { props: phraseProps })
      await settle()
      await userEvent.type(byTestId('confirm-dialog__phrase') as HTMLInputElement, 'acme-store')
      await rerender({ ...phraseProps, open: false })
      await settle()
      await rerender({ ...phraseProps, open: true })
      await settle()
      expect((byTestId('confirm-dialog__phrase') as HTMLInputElement).value).toBe('')
      expect(byTestId('confirm-dialog__confirm')).toBeDisabled()
    })
  })

  describe('a request the server answers', () => {
    const REFUSED = 'The server refused this one.'
    const host = (extra: Record<string, unknown> = {}, slots = {}) => {
      const onOpen = vi.fn()
      const props = {
        open: true,
        title: 'Delete connector',
        warning: "This can't be undone.",
        loading: false,
        error: '',
        'onUpdate:open': onOpen,
        ...extra
      }
      const view = render(ConfirmDialog, { props, slots })
      const set = async (next: Record<string, unknown>) => {
        await view.rerender(next)
        await settle()
      }
      return { onOpen, set }
    }
    const error = () => byTestId('confirm-dialog__error')
    const warning = () => byTestId('confirm-dialog__warning')
    const press = () => fireEvent.click(byTestId('confirm-dialog__confirm')!)

    it('shows the warning over the body, spaced only when something follows it', async () => {
      host({}, { default: '<p>Applications lose it.</p>' })
      await settle()
      expect(warning()?.getAttribute('role')).toBe('alert')
      expect(byTestId('confirm-dialog__panel')?.textContent).toMatch(
        /This can't be undone\.\s*Applications lose it\./
      )
      expect(warning()).toHaveClass('mb-(--spacing-md)')
    })

    it('draws the warning alone with no space under it', async () => {
      host()
      await settle()
      expect(warning()).not.toHaveClass('mb-(--spacing-md)')
    })

    it('stays open while the request runs and closes when it ends with no error', async () => {
      const { onOpen, set } = host()
      await settle()
      await press()
      await set({ loading: true })
      expect(onOpen).not.toHaveBeenCalled()
      await set({ loading: false })
      expect(onOpen).toHaveBeenCalledExactlyOnceWith(false)
    })

    it('keeps the dialog open with the reason in place of the warning, then clears it on retry', async () => {
      const { onOpen, set } = host()
      await settle()
      await press()
      await set({ loading: true })
      await set({ loading: false, error: REFUSED })
      expect(onOpen).not.toHaveBeenCalled()
      expect(error()?.textContent).toContain(REFUSED)
      expect(error()?.getAttribute('role')).toBe('alert')
      expect(warning()).toBeNull()

      await press()
      await set({ loading: true })
      expect(error()).toBeNull()
      expect(warning()).not.toBeNull()
      await set({ loading: false, error: '' })
      expect(onOpen).toHaveBeenCalledExactlyOnceWith(false)
    })

    it('shows the same reason again when the next try fails with an error never cleared', async () => {
      const { set } = host()
      await settle()
      await press()
      await set({ loading: true })
      await set({ loading: false, error: REFUSED })
      await press()
      await set({ loading: true })
      await set({ loading: false })
      expect(error()?.textContent).toContain(REFUSED)
    })

    it('opens clean after a refusal the page never cleared', async () => {
      const { set } = host()
      await settle()
      await press()
      await set({ loading: true })
      await set({ loading: false, error: REFUSED })
      await set({ open: false })
      await set({ open: true })
      expect(error()).toBeNull()
      expect(warning()).not.toBeNull()
    })

    it('shows a standing reason with its action every time it opens', async () => {
      const { set } = host(
        { error: 'In use by 2 applications.' },
        { 'error-actions': '<a href="/applications">View applications</a>' }
      )
      await settle()
      expect(error()?.querySelector('a')?.textContent).toBe('View applications')
      await set({ open: false })
      await set({ open: true })
      expect(error()?.textContent).toContain('In use by 2 applications.')
    })

    it('never closes for a request it did not confirm', async () => {
      const { onOpen, set } = host()
      await settle()
      await set({ loading: true })
      await set({ loading: false })
      expect(onOpen).not.toHaveBeenCalled()
    })

    it('never closes for a request the actions slot started', async () => {
      const { onOpen, set } = host({}, { actions: '<button type="button">Save changes</button>' })
      await settle()
      await fireEvent.click(
        document.querySelector('[data-testid="confirm-dialog__actions"] button')!
      )
      await set({ loading: true })
      await set({ loading: false })
      expect(onOpen).not.toHaveBeenCalled()
    })

    it('forgets a confirm once the page closes the dialog', async () => {
      const { onOpen, set } = host()
      await settle()
      await press()
      await set({ open: false })
      await set({ open: true, loading: true })
      await set({ loading: false })
      expect(onOpen).not.toHaveBeenCalled()
    })

    it('keeps the typed phrase after a refusal', async () => {
      const { set } = host({ confirmationPhrase: 'acme' })
      await settle()
      await userEvent.type(byTestId('confirm-dialog__phrase') as HTMLInputElement, 'acme')
      await press()
      await set({ loading: true })
      await set({ loading: false, error: REFUSED })
      expect((byTestId('confirm-dialog__phrase') as HTMLInputElement).value).toBe('acme')
      expect(byTestId('confirm-dialog__confirm')).toBeEnabled()
    })

    it('has no accessibility violations with the warning and with the reason', async () => {
      const { set } = host({}, { default: '<p>Applications lose it.</p>' })
      await settle()
      await expectNoA11yViolations(document.body)
      await set({ error: REFUSED })
      await expectNoA11yViolations(document.body)
    })

    it('runs the example: refused once, then deleted', async () => {
      const { getByTestId } = within(render(WaitForServer).container as HTMLElement)
      await fireEvent.click(getByTestId('confirm-dialog__trigger'))
      await settle()
      await press()
      await vi.waitFor(() => expect(error()).not.toBeNull(), { timeout: 3000 })
      await press()
      await vi.waitFor(() => expect(byTestId('confirm-dialog__panel')).toBeNull(), {
        timeout: 3000
      })
    })
  })

  describe('opened by a menu item', () => {
    for (const key of ['', '{Enter}', ' '])
      it(`opens by ${key.trim() || (key ? 'Space' : 'pointer')}, leaves no nameless button and returns focus to the menu button`, async () => {
        render({
          render: () =>
            h(DropdownMenu, null, () => [
              h(DropdownMenuTrigger, null, () => h('button', 'Actions for shop')),
              h(
                ConfirmDialog,
                { title: 'Delete shop?' },
                { trigger: () => h(DropdownMenuItem, { value: 'delete', label: 'Delete' }) }
              )
            ])
        })
        await expectNoA11yViolations(document.body)
        const button = screen.getByRole('button')
        expect(button).toHaveAccessibleName('Actions for shop')
        await userEvent.click(button)
        const item = await screen.findByRole('menuitem', { name: 'Delete' })
        expect(item).toHaveAttribute('aria-haspopup', 'dialog')
        if (key) {
          await vi.waitFor(() => expect(item).toHaveFocus())
          await userEvent.keyboard(key)
        } else await userEvent.click(item)
        await screen.findByRole('alertdialog')
        await userEvent.click(byTestId('confirm-dialog__cancel')!)
        await vi.waitFor(() => expect(button).toHaveFocus())
      })
  })
})

describeDialogPattern(Default, { role: 'alertdialog' })
