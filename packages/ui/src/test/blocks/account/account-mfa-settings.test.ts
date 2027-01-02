import { fireEvent, render, waitFor, within } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import MfaManagement from '../../../../blocks/account/account-mfa-settings/account-mfa-settings.vue'
import { sampleMembers } from '../../../../blocks/account/account-mfa-settings/sample'
import Preview from '../../../../blocks/account/account-mfa-settings/variants/preview.vue'
import Required from '../../../../blocks/account/account-mfa-settings/variants/required.vue'
import { expectDeleteWaits } from '../../delete-waits'
import { useToastRegion } from '../../toast-region'

const renderPage = (options: { props?: Record<string, unknown> } = {}) =>
  render(MfaManagement, { ...options, props: { members: sampleMembers, ...options.props } })

useToastRegion()

const dialog = () =>
  document.querySelector('[role="dialog"], [role="alertdialog"]') as HTMLElement | null

const button = (root: HTMLElement, label: string) =>
  Array.from(root.querySelectorAll('button')).find(
    (item) => item.textContent?.trim() === label
  ) as HTMLButtonElement
describe('account/account-mfa-settings', () => {
  it('rewords the page and the table through labels', () => {
    const view = renderPage({
      props: { labels: { title: 'Autenticação multifator', enabled: 'Ativado', retry: 'Tentar' } }
    })
    expect(view.getByText('Autenticação multifator')).toBeTruthy()
    expect(view.getAllByText('Ativado').length).toBeGreaterThan(0)
    expect(view.getAllByText('Not set up').length).toBeGreaterThan(0)
  })

  it('names the password-only people, and requires MFA only once the server confirms', async () => {
    const view = renderPage()
    const toggle = view.getByRole('switch', { name: 'Require MFA', hidden: true })
    expect(view.container.textContent).toMatch(/2 of 5 people sign in with a password only/)
    await fireEvent.click(toggle)
    await waitFor(() => expect(dialog()).not.toBeNull())
    expect(dialog()!.textContent).toContain('Priya Nair, Marco Bianchi')
    await fireEvent.click(button(dialog()!, 'Cancel'))
    await waitFor(() => expect(dialog()).toBeNull())
    expect(view.emitted('require')).toBeUndefined()
    await expectDeleteWaits({
      view,
      event: 'require',
      request: { busy: 'requiring', error: 'requireError' },
      ask: () => fireEvent.click(toggle),
      confirm: 'Require MFA',
      listed: () => toggle.getAttribute('aria-checked') === 'false',
      removed: { required: true }
    })
    expect(view.container.textContent).not.toMatch(/sign in with a password only/)
  })

  it.each(['requiring', 'relaxing'])('locks the Switch while %s runs', async (busy) => {
    const view = renderPage({ props: { [busy]: true } })
    expect(view.getByRole('switch', { name: 'Require MFA' })).toBeDisabled()
    await view.rerender({ [busy]: false })
    expect(view.getByRole('switch', { name: 'Require MFA' })).not.toBeDisabled()
  })

  it('confirms before it stops requiring MFA, and changes nothing on Cancel', async () => {
    const view = renderPage({ props: { required: true } })
    const toggle = view.getByRole('switch', { name: 'Require MFA' })
    await fireEvent.click(toggle)
    await waitFor(() => expect(dialog()).not.toBeNull())
    expect(dialog()!.textContent).toContain('2 people without MFA can sign in again')
    await fireEvent.click(button(dialog()!, 'Cancel'))
    await waitFor(() => expect(dialog()).toBeNull())
    expect(view.emitted('relax')).toBeUndefined()
    expect(toggle.getAttribute('aria-checked')).toBe('true')
  })

  it('keeps requiring MFA until the server confirms, and shows why it was refused', async () => {
    const view = renderPage({ props: { required: true } })
    const toggle = view.getByRole('switch', { name: 'Require MFA', hidden: true })
    await expectDeleteWaits({
      view,
      event: 'relax',
      request: { busy: 'relaxing', error: 'relaxError' },
      ask: () => fireEvent.click(toggle),
      confirm: 'Stop requiring MFA',
      listed: () => toggle.getAttribute('aria-checked') === 'true',
      removed: { required: false }
    })
  })

  it('answers the preview: the dialog waits, then the Switch turns on and keeps the focus', async () => {
    const view = render(Preview)
    const toggle = view.getByRole('switch', { name: 'Require MFA' })
    toggle.focus()
    await fireEvent.click(toggle)
    await waitFor(() => expect(dialog()).not.toBeNull())
    await fireEvent.click(button(dialog()!, 'Require MFA'))
    await waitFor(() => expect(dialog()?.querySelector('[data-loading]')).toBeTruthy())
    expect(toggle.getAttribute('aria-checked')).toBe('false')
    await waitFor(() => expect(dialog()).toBeNull(), { timeout: 3000 })
    expect(toggle.getAttribute('aria-checked')).toBe('true')
    await waitFor(() => expect(toggle).toHaveFocus())
  })

  it('answers the stop on the required page: the dialog waits, then the Switch turns off', async () => {
    const view = render(Required)
    const toggle = view.getByRole('switch', { name: 'Require MFA' })
    await fireEvent.click(toggle)
    await waitFor(() => expect(dialog()).not.toBeNull())
    await fireEvent.click(button(dialog()!, 'Stop requiring MFA'))
    await waitFor(() => expect(dialog()?.querySelector('[data-loading]')).toBeTruthy())
    expect(toggle.getAttribute('aria-checked')).toBe('true')
    await waitFor(() => expect(dialog()).toBeNull(), { timeout: 3000 })
    expect(toggle.getAttribute('aria-checked')).toBe('false')
  })

  it('renders the people it is given instead of the sample and emits the row actions', async () => {
    const view = render(MfaManagement, {
      props: {
        members: [
          {
            id: 'u-1',
            name: 'Jane Doe',
            email: 'jane.doe@example.com',
            method: 'Authenticator app',
            enabled: true,
            since: new Date(Date.UTC(2026, 9, 1))
          },
          {
            id: 'u-2',
            name: 'John Smith',
            email: 'john.smith@example.com',
            method: '',
            enabled: false,
            since: null
          }
        ]
      }
    })
    await waitFor(() => expect(view.container.textContent).toContain('Jane Doe'))
    expect(view.container.textContent).not.toContain('Avery Stone')
    expect(view.container.textContent).toMatch(/1 of 2 people sign in with a password only/)
    await fireEvent.click(view.getByRole('button', { name: /Actions for John Smith/ }))
    const reminder = await waitFor(() =>
      view.getByRole('menuitem', { name: 'Send setup reminder' })
    )
    expect(reminder.closest('[role="group"]')?.getAttribute('aria-labelledby')).toBeTruthy()
    const groupLabel = document.getElementById(
      reminder.closest('[role="group"]')!.getAttribute('aria-labelledby')!
    )
    expect(groupLabel?.textContent?.trim()).toBe('John Smith')
    await fireEvent.click(reminder)
    expect(view.emitted<unknown[]>('remind')![0][1]).toMatchObject({ id: 'u-2' })
    await fireEvent.click(view.getByRole('button', { name: /Actions for Jane Doe/ }))
    await fireEvent.click(await waitFor(() => view.getByRole('menuitem', { name: 'Reset MFA' })))
    await waitFor(() => expect(dialog()).not.toBeNull())
    await fireEvent.click(button(dialog()!, 'Reset MFA'))
    expect(view.emitted<unknown[]>('reset')![0][1]).toMatchObject({ id: 'u-1' })
    expect(view.container.textContent).toMatch(/1 of 2 people sign in with a password only/)
  })

  it('keeps MFA enabled until the server confirms the reset, and shows why it was refused', async () => {
    const view = renderPage()
    const enabled = () =>
      /2 of 5 people sign in with a password only/.test(document.body.textContent!)
    await expectDeleteWaits({
      view,
      event: 'reset',
      request: { busy: 'resetting', error: 'resetError' },
      ask: async () => {
        await fireEvent.click(view.getByRole('button', { name: /Actions for Jordan Reyes/ }))
        await fireEvent.click(await view.findByRole('menuitem', { name: 'Reset MFA' }))
      },
      confirm: 'Reset MFA',
      listed: enabled,
      removed: {
        members: sampleMembers.map((member) =>
          member.name === 'Jordan Reyes'
            ? { ...member, enabled: false, method: '', since: null }
            : member
        )
      }
    })
  })

  it('says there is nobody yet, never a sample, when no people are passed', async () => {
    const view = render(MfaManagement)
    expect(await view.findByText('No people yet')).toBeTruthy()
    expect(view.container.textContent).not.toContain('Avery Stone')
    expect(view.container.textContent).not.toMatch(/sign in with a password only/)
  })

  it('disables the Switch and shows the error with Try again when the load failed', async () => {
    const view = render(MfaManagement, { props: { error: 'The API answered 503.' } })
    expect(view.container.textContent).toContain('The API answered 503.')
    expect(view.getByRole('switch', { name: 'Require MFA' })).toBeDisabled()
    expect(view.container.textContent).not.toContain('Avery Stone')
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted<unknown[]>('retry')).toHaveLength(1)
  })

  it('filters people by MFA status under the view-table controls row', async () => {
    const view = renderPage()
    expect(view.getByRole('button', { name: 'Refresh' })).toBeTruthy()
    expect(view.getByRole('button', { name: 'Download CSV' })).not.toBeDisabled()
    const input = view.getByRole('combobox', { name: 'Filter people' })
    await fireEvent.update(input, 'MFA = Not set up')
    await fireEvent.keyDown(input, { key: 'Enter' })
    await waitFor(() => expect(view.container.textContent).not.toContain('Avery Stone'))
    expect(view.container.textContent).toContain('Priya Nair')
  })

  it('shows an EmptyState with Clear filters when no person matches', async () => {
    const view = renderPage()
    const input = view.getByRole('combobox', { name: 'Filter people' })
    await fireEvent.update(input, 'nobody-here')
    await fireEvent.keyDown(input, { key: 'Enter' })
    const empty = await waitFor(() => {
      const node = view.getByText('No matching people').closest('[data-testid$="empty-state"]')
      expect(node).not.toBeNull()
      return node as HTMLElement
    })
    await fireEvent.click(within(empty).getByRole('button', { name: 'Clear filters' }))
    await waitFor(() => expect(view.container.textContent).toContain('Avery Stone'))
  })
})
