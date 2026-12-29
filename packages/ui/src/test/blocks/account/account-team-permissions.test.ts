import { cleanup, fireEvent, render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'

import AccountTeamPermissions from '../../../../blocks/account/account-team-permissions/account-team-permissions.vue'
import CreateTeamPage from '../../../../blocks/account/account-team-permissions/parts/create-team-page.vue'
import EditTeamPage from '../../../../blocks/account/account-team-permissions/parts/edit-team-page.vue'
import {
  sampleEditedTeam,
  sampleTeams
} from '../../../../blocks/account/account-team-permissions/sample'
import CreateTeam from '../../../../blocks/account/account-team-permissions/variants/create-team.vue'
import EditTeam from '../../../../blocks/account/account-team-permissions/variants/edit-team.vue'
import { installLeaveGuard, type LeaveGuardHook } from '../../../composables/use-leave-guard'
import { expectNoA11yViolations } from '../../axe'
import { expectDeleteWaits } from '../../delete-waits'
import { useToastRegion } from '../../toast-region'

const renderPage = (options: { props?: Record<string, unknown> } = {}) =>
  render(AccountTeamPermissions, { ...options, props: { teams: sampleTeams, ...options.props } })

useToastRegion()

const uninstalls: (() => void)[] = []
afterEach(() => {
  cleanup()
  uninstalls.splice(0).forEach((uninstall) => uninstall())
})

const leaveVia = () => {
  const hooks: LeaveGuardHook[] = []
  uninstalls.push(installLeaveGuard({ beforeEach: (hook: LeaveGuardHook) => hooks.push(hook) }))
  return () => hooks[0]!({ path: '/account/teams' }, { path: '/account/teams/1' })
}

const visibleText = (element: HTMLElement) => {
  const copy = element.cloneNode(true) as HTMLElement
  copy.querySelectorAll('[aria-hidden="true"]').forEach((node) => node.remove())
  return copy.textContent?.trim()
}

const buttonByText = (text: string, root: Document | HTMLElement = document) =>
  Array.from(root.querySelectorAll('button')).find(
    (button) => visibleText(button) === text
  ) as HTMLButtonElement

const memberNames = () =>
  Array.from(document.querySelectorAll('ul[aria-label="Members"] [data-member-name]')).map((name) =>
    name.textContent?.trim()
  )
describe('account-team-permissions', () => {
  it('rewords the list and the team pages through labels', async () => {
    const view = renderPage({
      props: {
        labels: { title: 'Times e permissões', createTeam: 'Criar time', statusActive: 'Ativo' }
      }
    })
    expect(view.getByRole('heading', { name: 'Times e permissões' })).toBeTruthy()
    expect(view.getAllByText('Criar time').length).toBeGreaterThan(0)
    expect(view.getAllByText('Ativo').length).toBeGreaterThan(0)
    expect(view.getByRole('button', { name: 'Refresh' })).toBeTruthy()
    cleanup()
    const create = render(CreateTeamPage, { props: { labels: { selectAll: 'Selecionar tudo' } } })
    expect(create.getByRole('button', { name: 'Selecionar tudo' })).toBeTruthy()
    expect(create.getByRole('button', { name: 'Clear' })).toBeTruthy()
  })

  it('repeats each team status in the name cell for a phone', () => {
    const view = renderPage()
    const summaries = [
      ...view.container.querySelectorAll<HTMLElement>('[data-slot="narrow-summary"]')
    ].map((summary) => summary.textContent?.trim())
    expect(summaries).toContain('Inactive')
    expect(summaries).toContain('Active')
  })

  it('filters by the status as the cell names it', async () => {
    const view = renderPage({
      props: { labels: { statusActive: 'Ativo', statusInactive: 'Pausado' } }
    })
    const filter = view.getByRole('combobox', { name: 'Filter teams' })
    await userEvent.click(filter)
    await userEvent.fill(filter, 'Status = ')
    expect(await view.findByRole('option', { name: /Pausado/ })).toBeTruthy()
    expect(view.queryByRole('option', { name: /Inactive/ })).toBeNull()
  })

  it('says the access model the same way as Users: role for the account, teams for resources', () => {
    const view = renderPage()
    expect(view.container.textContent).toContain(
      "A person's role decides what they can do on the account; their teams decide which resources they reach."
    )
    expect(view.container.textContent).not.toContain('nothing is granted per person')
  })

  it('shows the view-table controls row over the teams', async () => {
    const view = renderPage()
    expect(view.getByRole('button', { name: 'Download CSV' })).not.toBeDisabled()
    expect(view.getByRole('button', { name: 'Refresh' })).toBeTruthy()
    expect(view.getByText('Administrators')).toBeTruthy()
  })

  it('renders the teams it is given instead of the sample, and the empty card for none', async () => {
    const view = render(AccountTeamPermissions, {
      props: {
        teams: [
          {
            id: 't-1',
            name: 'Acme support',
            description: 'Answers tickets',
            permissions: ['logs.view'],
            members: 2,
            status: 'Active'
          }
        ]
      }
    })
    await waitFor(() => expect(view.container.textContent).toContain('Acme support'))
    expect(view.container.textContent).not.toContain('Administrators')
    view.unmount()
    const empty = render(AccountTeamPermissions)
    expect(empty.container.textContent).toContain('No teams yet')
    expect(empty.container.textContent).not.toContain('Administrators')
  })

  it('emits the row actions and the confirmed delete instead of faking them', async () => {
    const view = renderPage()
    await fireEvent.click(view.getByRole('button', { name: /Actions for Developers/ }))
    await fireEvent.click(await waitFor(() => view.getByRole('menuitem', { name: 'Duplicate' })))
    expect(view.emitted<unknown[]>('row-action')![0][1]).toMatchObject({
      value: 'duplicate',
      team: { id: 'team-2' }
    })
    await fireEvent.click(view.getByRole('button', { name: /Actions for Contractors/ }))
    await fireEvent.click(await waitFor(() => view.getByRole('menuitem', { name: 'Delete' })))
    const confirm = await waitFor(() => {
      const node = document.querySelector('[role="alertdialog"], [role="dialog"]') as HTMLElement
      expect(node).not.toBeNull()
      return node
    })
    await fireEvent.click(buttonByText('Delete team', confirm))
    expect(view.emitted<unknown[]>('delete')![0][1]).toMatchObject({ id: 'team-5' })
    await view.rerender({ teams: sampleTeams.filter((team) => team.id !== 'team-5') })
    await waitFor(() => expect(view.container.textContent).not.toContain('Contractors'))
    await fireEvent.click(view.getByRole('button', { name: 'Refresh' }))
    expect(view.emitted<unknown[]>('refresh')).toHaveLength(1)
  })

  it('keeps the row until the server confirms the delete, and shows why it was refused', async () => {
    const view = renderPage()
    await expectDeleteWaits({
      view,
      ask: async () => {
        await fireEvent.click(view.getByRole('button', { name: /Actions for Contractors/ }))
        await fireEvent.click(await view.findByRole('menuitem', { name: 'Delete' }))
      },
      confirm: 'Delete team',
      listed: () => view.container.textContent!.includes('Contractors'),
      removed: { teams: sampleTeams.filter((team) => team.id !== 'team-5') }
    })
  })

  it('shows the error message with Try again in place of the table', async () => {
    const view = render(AccountTeamPermissions, { props: { error: 'The API answered 503.' } })
    expect(view.container.textContent).toContain('The API answered 503.')
    expect(view.queryByRole('button', { name: 'Refresh' })).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted<unknown[]>('retry')).toHaveLength(1)
  })
})

describe('account-team-permissions#CreateTeam', () => {
  it('renders in the creation frame with a way back to the list', async () => {
    const view = render(CreateTeam)
    const back = view.getByRole('link', { name: 'Back to Teams and permissions' })
    expect(back.getAttribute('href')).toBe('/settings/teams')
    expect(view.getByRole('main')).toBeTruthy()
    expect(view.getByRole('navigation', { name: /breadcrumb/i }).textContent).toContain(
      'Teams and permissions'
    )
  })

  it('asks before the router leaves Create team with unsaved changes', async () => {
    const leave = leaveVia()
    const view = render(CreateTeam)
    await fireEvent.update(view.getByRole('textbox', { name: /Name/ }), 'Platform')
    const leaving = leave()
    await waitFor(() =>
      expect(document.querySelector('[role="alertdialog"], [role="dialog"]')).not.toBeNull()
    )
    await fireEvent.click(buttonByText('Keep editing'))
    expect(await leaving).toBe(false)
    await waitFor(() =>
      expect(document.querySelector('[role="alertdialog"], [role="dialog"]')).toBeNull()
    )
    expect((view.getByRole('textbox', { name: /Name/ }) as HTMLInputElement).value).toBe('Platform')
  })

  it('makes Edit imply View and marks a partly checked group as mixed', async () => {
    const view = render(CreateTeam)
    const editFirewall = view.getByRole('checkbox', { name: 'Edit Firewall' })
    const viewFirewall = view.getByRole('checkbox', { name: 'View Firewall' })
    await fireEvent.click(editFirewall)
    await waitFor(() => expect(viewFirewall).toBeChecked())
    await fireEvent.click(viewFirewall)
    await waitFor(() => expect(editFirewall).not.toBeChecked())
    await fireEvent.click(viewFirewall)
    const group = view.getByRole('checkbox', { name: 'Security' })
    await waitFor(() => expect(group).toBePartiallyChecked())
    expect(view.getByRole('table', { name: 'Permissions granted by this team' })).toBeTruthy()
  })

  it('builds the matrix with the Table and shows an EmptyState when the filter matches nothing', async () => {
    const view = render(CreateTeam)
    const table = await view.findByRole('table', { name: 'Permissions granted by this team' })
    expect(table.getAttribute('data-testid')).toBe('table__table')
    expect(view.queryByRole('button', { name: 'Account settings' })).toBeNull()
    await fireEvent.update(view.getByLabelText('Filter permissions'), 'nothing-like-this')
    await waitFor(() => expect(view.getByText('No matching permissions')).toBeTruthy())
    expect(view.queryByRole('table')).toBeNull()
    await fireEvent.click(buttonByText('Clear filter'))
    await waitFor(() =>
      expect(view.getByRole('table', { name: 'Permissions granted by this team' })).toBeTruthy()
    )
  })

  it('requires a name and at least one permission', async () => {
    const view = render(CreateTeam)
    await fireEvent.click(buttonByText('Clear'))
    await fireEvent.click(buttonByText('Create'))
    expect(view.getByText('This field is required.')).toBeTruthy()
    await waitFor(() => expect(document.activeElement).toBe(view.getByLabelText(/^Name/)))
    await userEvent.type(view.getByLabelText(/^Name/), 'Support')
    await fireEvent.click(buttonByText('Create'))
    expect(view.getByText('Select at least one permission.')).toBeTruthy()
    await expectNoA11yViolations(view.container)
  })
})

describe('account/account-team-permissions EditTeam', () => {
  it('starts from the saved team with no SaveBar until something changes', () => {
    const view = render(EditTeam)
    expect(view.getByRole('heading', { name: 'Edit team' })).toBeTruthy()
    expect((view.getByLabelText(/^Name\b/) as HTMLInputElement).value).toBe('Developers')
    expect(memberNames()).toEqual(['Ava Wilson', 'Brian Hughes', 'Chloe Park'])
    expect(view.queryByRole('button', { name: 'Save' })).toBeNull()
    expect(view.getByRole('checkbox', { name: 'Edit Applications' })).toBeChecked()
  })

  it('opens an API record with extra keys and any order as saved, and keeps a permission it does not know', async () => {
    const team = {
      id: 'team-1',
      members: ['ava.wilson@example.com'],
      name: 'Developers',
      description: 'Ships the apps.',
      active: true,
      permissions: ['queues.view', 'domains.view', 'applications.view']
    }
    const view = render(EditTeamPage, { props: { team } })
    expect(view.queryByTestId('save-bar')).toBeNull()
    const logs = view.getByRole('checkbox', { name: 'View logs' })
    await userEvent.click(logs)
    await userEvent.click(await view.findByRole('button', { name: 'Save' }))
    const [saved] = view.emitted('submit')![0] as [{ permissions: string[] }]
    expect([...saved.permissions].sort()).toEqual([
      'applications.view',
      'domains.view',
      'logs.view',
      'queues.view'
    ])
    expect(saved).not.toHaveProperty('id')
    await userEvent.click(logs)
    await waitFor(() => expect(view.queryByTestId('save-bar')).toBeNull())
    await userEvent.click(view.getByRole('button', { name: 'Select all' }))
    await userEvent.click(await view.findByRole('button', { name: 'Save' }))
    const [all] = view.emitted('submit')![1] as [{ permissions: string[] }]
    expect(all.permissions).toHaveLength(18)
  })

  it('says the team was not found, never a sample, when no team is passed', () => {
    const view = render(EditTeamPage)
    expect(view.getByText('Team not found')).toBeTruthy()
    expect(view.getByRole('link', { name: 'Back to Teams and permissions' })).toHaveAttribute(
      'href',
      '/settings/teams'
    )
    expect(view.queryByLabelText(/^Name\b/)).toBeNull()
  })

  it('asks for a user before Add and adds the one chosen', async () => {
    const view = render(EditTeam)
    await userEvent.click(view.getByRole('button', { name: 'Add' }))
    expect(await view.findByText('Choose a user to add.')).toBeTruthy()
    const combo = view.getByRole('combobox', { name: 'Add member' })
    await userEvent.click(combo)
    await userEvent.keyboard('Dylan')
    await userEvent.click(await view.findByRole('option', { name: /Dylan Ross/ }))
    await userEvent.click(view.getByRole('button', { name: 'Add' }))
    await waitFor(() =>
      expect(memberNames()).toEqual(['Ava Wilson', 'Brian Hughes', 'Chloe Park', 'Dylan Ross'])
    )
    expect(await view.findByRole('button', { name: 'Save' })).toBeEnabled()
  })

  it('removes a member, moves focus to the next Remove, and Discard restores them', async () => {
    const view = render(EditTeam)
    await userEvent.click(await view.findByRole('button', { name: 'Remove Brian Hughes' }))
    await waitFor(() => expect(memberNames()).toEqual(['Ava Wilson', 'Chloe Park']))
    await waitFor(() =>
      expect(document.activeElement).toBe(view.getByRole('button', { name: 'Remove Chloe Park' }))
    )
    // The announcer repeats the sentence in its own region; read the SaveBar's message.
    expect(view.getByTestId('save-bar__message').textContent).toContain('You have unsaved changes.')
    await userEvent.click(view.getByRole('button', { name: 'Discard' }))
    await waitFor(() => expect(memberNames()).toEqual(['Ava Wilson', 'Brian Hughes', 'Chloe Park']))
    await waitFor(() => expect(view.queryByRole('button', { name: 'Save' })).toBeNull())
  })

  it('asks before the router leaves Edit team with unsaved changes, and lets it go when unchanged', async () => {
    const leave = leaveVia()
    const view = render(EditTeam)
    expect(await leave()).toBe(true)
    expect(document.querySelector('[role="alertdialog"], [role="dialog"]')).toBeNull()

    await fireEvent.update(view.getByLabelText(/^Name\b/), 'Platform')
    const leaving = leave()
    await waitFor(() =>
      expect(document.querySelector('[role="alertdialog"], [role="dialog"]')).not.toBeNull()
    )
    expect(document.body.textContent).toContain('Unsaved changes')
    await fireEvent.click(buttonByText('Keep editing'))
    expect(await leaving).toBe(false)
    await waitFor(() =>
      expect(document.querySelector('[role="alertdialog"], [role="dialog"]')).toBeNull()
    )
    expect((view.getByLabelText(/^Name\b/) as HTMLInputElement).value).toBe('Platform')
  })

  it('asks before deleting the team and says how many members lose access', async () => {
    const view = render(EditTeam)
    await userEvent.click(await view.findByRole('button', { name: 'Delete team' }))
    const dialog = await view.findByRole('alertdialog', { name: 'Delete team' })
    expect(dialog.textContent).toContain('Its 3 members lose the permissions it grants.')
  })
})

const apple = /mac/i.test(navigator.platform || navigator.userAgent)
const pressShortcut = (key: string, target: Element = document.body) => {
  const event = new KeyboardEvent('keydown', {
    key,
    metaKey: apple,
    ctrlKey: !apple,
    bubbles: true,
    cancelable: true
  })
  target.dispatchEvent(event)
  return event
}

describe('account/account-team-permissions keyboard', () => {
  it('submits Create team on Command Enter', async () => {
    const view = render(CreateTeam)
    const name = view.getByLabelText(/^Name/) as HTMLInputElement
    const create = buttonByText('Create')
    expect(create.getAttribute('aria-keyshortcuts')).toBe('Meta+Enter Control+Enter')
    expect(create.querySelector('[data-testid="kbd"]')?.classList).toContain(
      'pointer-coarse:in-[button]:hidden'
    )
    await fireEvent.update(name, '')
    expect(pressShortcut('Enter', name).defaultPrevented).toBe(true)
    await waitFor(() => expect(view.getByText('This field is required.')).toBeTruthy())
  })

  it('saves Edit team on Command S only once it has changes', async () => {
    const view = render(EditTeam)
    expect(pressShortcut('s').defaultPrevented).toBe(false)
    const name = view.getByLabelText(/^Name\b/) as HTMLInputElement
    await fireEvent.update(name, 'Developers and QA')
    const save = await view.findByRole('button', { name: 'Save' })
    expect(save.getAttribute('aria-keyshortcuts')).toBe('Meta+S Control+S')
    expect(save.querySelector('[data-testid="kbd"]')?.classList).toContain(
      'pointer-coarse:in-[button]:hidden'
    )
    name.focus()
    expect(pressShortcut('s', name).defaultPrevented).toBe(true)
    await waitFor(() => expect(save.getAttribute('aria-busy')).toBe('true'))
  })
})

describe('account/account-team-permissions parts are props in, events out (A7-R6-3)', () => {
  it('EditTeam emits the values and delete, and says nothing itself', async () => {
    const view = render(EditTeamPage, { props: { team: sampleEditedTeam } })
    await fireEvent.update(view.getByLabelText(/^Name\b/), 'Platform')
    await userEvent.click(await view.findByRole('button', { name: 'Save' }))
    expect(view.emitted<[{ name: string }]>('submit')?.[0]?.[0]?.name).toBe('Platform')
    await userEvent.click(await view.findByRole('button', { name: 'Delete team' }))
    const dialog = await view.findByRole('alertdialog', { name: 'Delete team' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete team' }))
    expect(view.emitted('delete')).toHaveLength(1)
    await new Promise((resolve) => setTimeout(resolve, 900))
    expect(document.body.textContent).not.toMatch(/updated\.|deleted\./)
  })

  it('EditTeam keeps the dialog while the delete runs, and shows why it was refused', async () => {
    const view = render(EditTeamPage, { props: { team: sampleEditedTeam } })
    await expectDeleteWaits({
      view,
      ask: async () => userEvent.click(view.getByRole('button', { name: 'Delete team' })),
      confirm: 'Delete team',
      listed: () => !view.container.textContent!.includes('Team not found'),
      removed: { team: undefined }
    })
  })

  it('CreateTeam emits the values instead of announcing a team it never created', async () => {
    const view = render(CreateTeamPage)
    await userEvent.type(view.getByLabelText(/^Name/), 'Support')
    await fireEvent.click(buttonByText('Create'))
    expect(view.emitted<[{ name: string }]>('submit')?.[0]?.[0]?.name).toBe('Support')
    await new Promise((resolve) => setTimeout(resolve, 900))
    expect(document.body.textContent).not.toContain('created with')
  })
})
