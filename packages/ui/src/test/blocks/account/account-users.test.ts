import { toast } from '@aziontech/ui/toast'
import { fireEvent, render, waitFor } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'

import AccountUsers from '../../../../blocks/account/account-users/account-users.vue'
import {
  sampleInviteTeams,
  sampleTeams,
  sampleUsers
} from '../../../../blocks/account/account-users/sample'
import EditRole from '../../../../blocks/account/account-users/variants/edit-role.vue'
import Invite from '../../../../blocks/account/account-users/variants/invite.vue'
import Preview from '../../../../blocks/account/account-users/variants/preview.vue'
import { expectDeleteWaits } from '../../delete-waits'
import { useToastRegion } from '../../toast-region'

const renderPage = (options: { props?: Record<string, unknown> } = {}) =>
  render(AccountUsers, {
    ...options,
    props: {
      users: sampleUsers,
      teams: sampleTeams,
      inviteTeams: sampleInviteTeams,
      ...options.props
    }
  })

useToastRegion()

const dialog = () =>
  document.querySelector('[role="dialog"], [role="alertdialog"]') as HTMLElement | null

const labelOf = (button: HTMLElement) => {
  const copy = button.cloneNode(true) as HTMLElement
  copy.querySelectorAll('[aria-hidden="true"]').forEach((node) => node.remove())
  return copy.textContent?.trim()
}
const button = (root: HTMLElement, label: string) =>
  Array.from(root.querySelectorAll('button')).find(
    (item) => labelOf(item) === label
  ) as HTMLButtonElement
describe('account/account-users', () => {
  it('rewords the page and the table through labels', () => {
    const view = renderPage({
      props: {
        labels: {
          title: 'Usuários',
          inviteUser: 'Convidar usuário',
          lastActive: 'Última atividade'
        }
      }
    })
    expect(view.getByText('Usuários')).toBeTruthy()
    expect(view.getAllByRole('button', { name: 'Convidar usuário' }).length).toBeGreaterThan(0)
    expect(view.getAllByText('Última atividade').length).toBeGreaterThan(0)
    expect(view.container.textContent).toContain('Teams')
  })

  it('names roles and statuses through labels in the table, the filter, the search and the role picker', async () => {
    const view = renderPage({
      props: {
        labels: { roleDeveloper: 'Pessoa desenvolvedora', statusInvited: 'Convidado' }
      }
    })
    expect(view.getAllByText('Pessoa desenvolvedora').length).toBeGreaterThan(0)
    expect(view.getAllByText('Convidado').length).toBeGreaterThan(0)
    expect(view.queryByText('Developer')).toBeNull()
    expect(view.queryByText('Invited')).toBeNull()
    const filter = view.getByRole('combobox', { name: 'Filter users' })
    await userEvent.click(filter)
    await userEvent.fill(filter, 'Role = ')
    expect(await view.findByRole('option', { name: /Pessoa desenvolvedora/ })).toBeTruthy()
    await userEvent.fill(filter, 'convidado')
    await userEvent.keyboard('{Enter}')
    await waitFor(() => {
      const rows = Array.from(document.querySelectorAll('[data-focus-row]'))
      expect(rows.length).toBeGreaterThan(0)
      expect(rows.every((row) => row.textContent?.includes('Convidado'))).toBe(true)
    })
    await fireEvent.click(button(document.body, 'Invite user'))
    await waitFor(() =>
      expect(dialog()?.querySelector('#invite-role')?.textContent).toContain(
        'Pessoa desenvolvedora'
      )
    )
  })

  it('opens the profile on a row click as it does on Enter, but not from a control in the row', async () => {
    const view = renderPage()
    await fireEvent.click(view.getByRole('button', { name: 'Actions for Avery Stone' }))
    await waitFor(() => view.getByRole('menuitem', { name: 'View profile' }))
    expect(dialog()).toBeNull()
    await userEvent.keyboard('{Escape}')
    await fireEvent.click(
      view.getByText('avery.stone@example.com', { selector: 'span[dir="ltr"]' })
    )
    await waitFor(() => expect(dialog()?.textContent).toContain('avery.stone@example.com'))
  })

  it('validates the invitation after Send, then adds the person as Invited', async () => {
    const view = render(Invite)
    await waitFor(() => expect(dialog()).not.toBeNull())
    expect(button(dialog()!, 'Send invitation').getAttribute('aria-keyshortcuts')).toBe(
      'Meta+Enter Control+Enter'
    )
    await fireEvent.click(button(dialog()!, 'Send invitation'))
    await waitFor(() =>
      expect(dialog()!.textContent).toContain('Enter the email address to invite.')
    )
    const email = dialog()!.querySelector<HTMLInputElement>('#invite-email')!
    await fireEvent.update(email, 'priya.nair@example.com')
    await waitFor(() =>
      expect(dialog()!.textContent).toContain('This person is already in the account.')
    )
    await fireEvent.update(email, 'new.person@example.com')
    await fireEvent.click(button(dialog()!, 'Send invitation'))
    await waitFor(() => expect(dialog()).toBeNull(), { timeout: 3000 })
    expect(view.container.textContent).toContain('new.person@example.com')
    expect(view.getByRole('button', { name: 'Actions for new.person@example.com' })).toBeTruthy()
  })

  it('commits a Teams change once, when the picker closes, and leaves the toast to the page', async () => {
    const view = renderPage()
    const trigger = view.getByRole('combobox', { name: 'Teams of Priya Nair' })
    await fireEvent.click(trigger)
    const option = (name: string) =>
      Array.from(document.querySelectorAll<HTMLElement>('[role="option"]')).find((item) =>
        item.textContent?.includes(name)
      )!
    await waitFor(() => expect(option('Security')).toBeTruthy())
    await fireEvent.click(option('Security'))
    await fireEvent.click(option('Finance'))
    await fireEvent.click(option('Support'))
    expect(view.emitted('teams-change')).toBeUndefined()
    await fireEvent.keyDown(trigger, { key: 'Escape' })
    await waitFor(() => expect(view.emitted('teams-change')).toHaveLength(1))
    const [[payload]] = view.emitted('teams-change') as [[{ teams: string[] }]]
    expect(payload.teams).toEqual(['developers', 'security', 'finance', 'support'])
    expect(document.querySelectorAll('[data-testid="toast-title"]')).toHaveLength(0)
  })

  it('toasts a Teams change once on the preview page, and Undo puts the teams back', async () => {
    const view = render(Preview)
    const trigger = view.getByRole('combobox', { name: 'Teams of Priya Nair' })
    const before = trigger.textContent
    await userEvent.click(trigger)
    await userEvent.click(await view.findByRole('option', { name: 'Security' }))
    await userEvent.keyboard('{Escape}')
    const shown = () =>
      Array.from(document.querySelectorAll('[data-testid="toast-title"]')).filter((title) =>
        title.textContent?.includes('Teams updated for Priya Nair')
      )
    await waitFor(() => expect(shown()).toHaveLength(1))
    await waitFor(() => expect(trigger.textContent).not.toBe(before))
    await waitFor(() => expect(button(document.body, 'Undo')).toBeTruthy())
    await userEvent.click(button(document.body, 'Undo'))
    await waitFor(() => expect(trigger.textContent).toBe(before))
  })

  it('shows the empty table and no sample person when the page passes nothing', async () => {
    const view = render(AccountUsers)
    expect(await view.findByText('No users yet')).toBeTruthy()
    expect(view.container.textContent).not.toContain('Avery Stone')
  })

  it('asks for the role in the invite form and shows its hint', async () => {
    render(Invite)
    await waitFor(() => expect(dialog()).not.toBeNull())
    const role = dialog()!.querySelector<HTMLElement>('#invite-role')!
    expect(role.textContent).toContain('Developer')
    expect(dialog()!.textContent).toContain('Works on the resources their teams reach')
  })

  it('changes a role in the Edit role dialog and shows it in the Role column', async () => {
    const view = render(EditRole)
    await waitFor(() => expect(dialog()?.textContent).toContain('Edit role'))
    expect(dialog()!.textContent).toContain('Manages people, teams, billing')
    await userEvent.click(dialog()!.querySelector<HTMLElement>('#user-role')!)
    await userEvent.click(await view.findByRole('option', { name: 'Viewer' }))
    await waitFor(() => expect(dialog()!.textContent).toContain('changes nothing'))
    expect(button(dialog()!, 'Save role').getAttribute('aria-keyshortcuts')).toBe(
      'Meta+Enter Control+Enter'
    )
    dialog()!
      .querySelector('form')!
      .dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          bubbles: true,
          cancelable: true,
          ...(/mac/i.test(navigator.platform || navigator.userAgent)
            ? { metaKey: true }
            : { ctrlKey: true })
        })
      )
    await waitFor(() => expect(dialog()).toBeNull())
    const row = view.getByText('Jordan Reyes').closest('tr') as HTMLElement
    expect(row.textContent).toContain('Viewer')
    expect(row.textContent).not.toMatch(/\bAdmin\b/)
  })

  it('opens the profile from the row menu and offers Edit role for everyone but the owner', async () => {
    const view = renderPage()
    expect(view.getByRole('columnheader', { name: /Email/ })).toBeTruthy()
    expect(view.getByRole('columnheader', { name: /Role/ })).toBeTruthy()
    expect(view.getByRole('button', { name: 'Download CSV' })).toBeTruthy()
    await fireEvent.click(view.getByRole('button', { name: 'Actions for Avery Stone' }))
    await waitFor(() => view.getByRole('menuitem', { name: 'View profile' }))
    expect(view.queryByRole('menuitem', { name: 'Edit role' })).toBeNull()
    await fireEvent.click(view.getByRole('menuitem', { name: 'View profile' }))
    await waitFor(() => expect(dialog()?.textContent).toContain('avery.stone@example.com'))
    expect(button(dialog()!, 'Edit role')).toBeUndefined()
  })

  it('renders the users it is given and emits invite with no toast, leaving it to the page', async () => {
    const success = vi.spyOn(toast, 'success')
    const view = render(AccountUsers, {
      props: {
        defaultInviteOpen: true,
        teams: [{ value: 'ops', label: 'Operations' }],
        inviteTeams: ['ops'],
        users: [
          {
            id: 'u-9',
            name: 'Jane Doe',
            email: 'jane.doe@example.com',
            owner: true,
            role: 'Owner',
            teams: ['ops'],
            status: 'Active',
            lastActive: null
          }
        ]
      }
    })
    expect(view.container.textContent).toContain('Jane Doe')
    expect(view.container.textContent).not.toContain('Avery Stone')
    expect(view.container.textContent).toContain('You are the only user')
    await waitFor(() => expect(dialog()).not.toBeNull())
    await fireEvent.update(
      dialog()!.querySelector<HTMLInputElement>('#invite-email')!,
      'John.Smith@example.com'
    )
    await fireEvent.click(button(dialog()!, 'Send invitation'))
    await waitFor(() => expect(view.emitted('invite')).toHaveLength(1))
    const [event, values] = view.emitted('invite')![0] as [Event, unknown]
    expect(event).toBeInstanceOf(Event)
    expect(values).toEqual({
      email: 'john.smith@example.com',
      role: 'Developer',
      teams: ['ops']
    })
    expect(success).not.toHaveBeenCalled()
    success.mockRestore()
  })

  it('emits refresh and retry, and shows the error message in place of the table', async () => {
    const view = render(AccountUsers, { props: { error: 'The API answered 503.' } })
    expect(view.container.textContent).toContain('The API answered 503.')
    expect(view.queryByRole('table')).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('retry')).toHaveLength(1)
    view.unmount()
    const list = renderPage()
    await fireEvent.click(list.getByRole('button', { name: 'Refresh' }))
    expect(list.emitted('refresh')).toHaveLength(1)
  })

  it('spins Refresh only while existing rows refresh, not on the first load', () => {
    const first = render(AccountUsers, { props: { loading: true } })
    expect(first.getByRole('button', { name: 'Refresh' }).hasAttribute('data-loading')).toBe(false)
    first.unmount()
    const again = render(AccountUsers, {
      props: {
        loading: true,
        users: [
          {
            id: 'u1',
            name: '',
            email: 'operator@example.com',
            owner: false,
            role: 'Developer' as const,
            status: 'Invited' as const,
            teams: [],
            lastActive: null
          }
        ]
      }
    })
    expect(again.getByRole('button', { name: 'Refresh' }).hasAttribute('data-loading')).toBe(true)
    again.unmount()
  })

  it('lays a name cell out by its own text, so an email shown as the name truncates at its end', () => {
    const view = render(AccountUsers, {
      props: {
        users: [
          {
            id: 'u1',
            name: '',
            email: 'operator@example.com',
            owner: false,
            role: 'Developer' as const,
            status: 'Invited' as const,
            teams: [],
            lastActive: null
          }
        ]
      }
    })
    const cells = view.getAllByText('operator@example.com')
    expect(cells.some((cell) => cell.getAttribute('dir') === 'auto')).toBe(true)
  })

  it('shows the permission state for a 403 instead of the table, without Try again', () => {
    const view = render(AccountUsers, { props: { error: { status: 403, title: 'Forbidden' } } })
    expect(view.getByTestId('account-users__blocked').dataset['type']).toBe('permission')
    expect(view.container.textContent).toContain("You can't view users")
    expect(view.queryByRole('table')).toBeNull()
    expect(view.queryByRole('button', { name: 'Try again' })).toBeNull()
  })

  it('asks before Cancel discards a filled invitation', async () => {
    render(AccountUsers, { props: { defaultInviteOpen: true, users: [] } })
    await waitFor(() => expect(dialog()).not.toBeNull())
    await fireEvent.update(dialog()!.querySelector<HTMLInputElement>('#invite-email')!, 'a@b.co')
    await fireEvent.click(button(dialog()!, 'Cancel'))
    await waitFor(() => expect(document.body.textContent).toContain('Unsaved changes'))
    await fireEvent.click(button(document.body, 'Keep editing'))
    await waitFor(() => expect(document.body.textContent).not.toContain('Unsaved changes'))
    expect(document.querySelector<HTMLInputElement>('#invite-email')?.value).toBe('a@b.co')
  })

  it('edits a role in a drawer, never a dialog', async () => {
    render(EditRole)
    await waitFor(() => expect(dialog()?.textContent).toContain('Edit role'))
    expect(dialog()!.getAttribute('data-slot')).toBe('drawer-content')
  })

  it('keeps the person until the server confirms the removal, and shows why it was refused', async () => {
    const view = renderPage()
    await expectDeleteWaits({
      view,
      event: 'remove',
      ask: async () => {
        await userEvent.click(view.getByRole('button', { name: 'Actions for Jordan Reyes' }))
        await userEvent.click(await view.findByRole('menuitem', { name: 'Remove from account' }))
      },
      confirm: 'Remove user',
      listed: () => view.container.textContent!.includes('Jordan Reyes'),
      removed: { users: sampleUsers.filter((user) => user.id !== 'u-2') }
    })
  })

  it('keeps the person active until the server confirms the deactivation, and shows why it was refused', async () => {
    const success = vi.spyOn(toast, 'success')
    const view = renderPage({ props: { labels: { deactivate: 'Desativar' } } })
    const row = () => view.getByText('Jordan Reyes', { selector: 'td span' }).closest('tr')!
    await expectDeleteWaits({
      view,
      event: 'deactivate',
      request: { busy: 'deactivating', error: 'deactivateError' },
      ask: async () => {
        await userEvent.click(view.getByRole('button', { name: 'Actions for Jordan Reyes' }))
        await userEvent.click(await view.findByRole('menuitem', { name: 'Desativar' }))
      },
      confirm: 'Deactivate user',
      listed: () => !row().textContent!.includes('Inactive'),
      removed: {
        users: sampleUsers.map((user) =>
          user.id === 'u-2' ? { ...user, status: 'Inactive' as const } : user
        )
      }
    })
    expect(view.emitted<unknown[]>('deactivate')![0][1]).toMatchObject({
      id: 'u-2',
      status: 'Active'
    })
    expect(success).not.toHaveBeenCalled()
    success.mockRestore()
  })

  it('reactivates a person at once from the row menu, with no dialog', async () => {
    const view = renderPage({
      props: {
        users: sampleUsers.map((user) =>
          user.id === 'u-2' ? { ...user, status: 'Inactive' as const } : user
        )
      }
    })
    await userEvent.click(view.getByRole('button', { name: 'Actions for Jordan Reyes' }))
    await userEvent.click(await view.findByRole('menuitem', { name: 'Reactivate' }))
    await waitFor(() => expect(view.emitted('reactivate')).toHaveLength(1))
    expect(dialog()).toBeNull()
    expect(
      view.getByText('Jordan Reyes', { selector: 'td span' }).closest('tr')!.textContent
    ).not.toContain('Inactive')
  })

  it('answers a deactivation on the preview page: the dialog waits, then the row reads Inactive', async () => {
    const view = render(Preview)
    const row = () => view.getByText('Jordan Reyes', { selector: 'td span' }).closest('tr')!
    await userEvent.click(view.getByRole('button', { name: 'Actions for Jordan Reyes' }))
    await userEvent.click(await view.findByRole('menuitem', { name: 'Deactivate' }))
    await waitFor(() => expect(dialog()).not.toBeNull())
    await userEvent.click(button(dialog()!, 'Deactivate user'))
    await waitFor(() => expect(dialog()?.querySelector('[data-loading]')).toBeTruthy())
    expect(row().textContent).not.toContain('Inactive')
    await waitFor(() => expect(dialog()).toBeNull(), { timeout: 3000 })
    expect(row().textContent).toContain('Inactive')
  })
})
