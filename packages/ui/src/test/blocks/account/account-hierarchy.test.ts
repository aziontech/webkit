import { render, waitFor, within } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'

import ManageResources from '../../../../blocks/account/account-hierarchy/account-hierarchy.vue'
import {
  sampleCurrentId,
  sampleResources,
  sampleRoleBindings
} from '../../../../blocks/account/account-hierarchy/sample'
import Selected from '../../../../blocks/account/account-hierarchy/variants/selected.vue'
import { expectDeleteWaits } from '../../delete-waits'
import { useToastRegion } from '../../toast-region'

const renderPage = (options: { props?: Record<string, unknown> } = {}) =>
  render(ManageResources, {
    ...options,
    props: {
      resources: sampleResources,
      currentId: sampleCurrentId,
      roleBindings: sampleRoleBindings,
      ...options.props
    }
  })

useToastRegion()

const rowNames = (): string[] =>
  Array.from(document.querySelectorAll<HTMLElement>('[data-tree-row]')).map(
    (row) => row.getAttribute('data-tree-row') ?? ''
  )

const row = (id: string): HTMLElement =>
  document.querySelector<HTMLElement>(`[data-tree-row="${id}"]`) as HTMLElement

const checkboxOf = (id: string): HTMLElement =>
  row(id).querySelector<HTMLElement>('[role="checkbox"], input[type="checkbox"]') as HTMLElement
describe('account/account-hierarchy', () => {
  it('rewords the page through labels', () => {
    const view = renderPage({
      props: {
        labels: { title: 'Gerenciar recursos', createGroup: 'Criar grupo', typeWorkspace: 'Espaço' }
      }
    })
    expect(view.getByRole('heading', { name: 'Gerenciar recursos' })).toBeTruthy()
    expect(view.container.textContent).toContain('Criar grupo')
    expect(view.container.textContent).toContain('Espaço')
    expect(view.container.textContent).toContain('Create workspace')
  })

  it('offers the details toggle only for a selection in a list that loaded', async () => {
    const view = render(ManageResources, { props: { error: 'The API answered 503.' } })
    expect(view.queryByRole('button', { name: /details/ })).toBeNull()
    view.unmount()
    const loaded = renderPage()
    expect(loaded.queryByRole('button', { name: /details/ })).toBeNull()
    await userEvent.click(checkboxOf('ws-30422'))
    await waitFor(() => expect(loaded.getByRole('button', { name: 'Hide details' })).toBeTruthy())
  })

  it('shows the hierarchy as a treegrid with the first branch open', () => {
    const view = renderPage()
    expect(view.getByRole('treegrid', { name: 'Resources' })).toBeTruthy()
    expect(rowNames()).toEqual([
      'org-1001',
      'grp-2101',
      'ws-30418',
      'ws-30422',
      'ws-30437',
      'grp-2102',
      'org-1002'
    ])
    expect(row('org-1001').getAttribute('aria-expanded')).toBe('true')
    expect(row('grp-2102').getAttribute('aria-expanded')).toBe('false')
    expect(row('ws-30418').getAttribute('aria-level')).toBe('3')
    expect(view.queryByRole('button', { name: 'Move' })).toBeNull()
    expect(view.getByRole('columnheader', { name: 'ID' })).toBeTruthy()
  })

  it('marks organizations with their onboarding mark, groups with initials and workspaces with a folder', async () => {
    renderPage()
    await waitFor(() =>
      expect(row('org-1001').querySelector('[data-testid="avatar__pattern"]')).not.toBeNull()
    )
    expect(row('grp-2101').querySelector('[data-testid="avatar__pattern"]')).toBeNull()
    expect(row('grp-2101').textContent).toContain('RA')
    expect(row('ws-30422').querySelector('.az-folder')).not.toBeNull()
    expect(row('ws-30418').textContent).toContain('Current')
  })

  it('finds a nested resource by name and keeps its ancestors open', async () => {
    const view = renderPage()
    expect(view.getByRole('link', { name: 'Create workspace' })).toBeTruthy()
    await userEvent.type(view.getByRole('combobox', { name: 'Filter resources' }), 'media{Enter}')
    await waitFor(() => expect(rowNames()).toEqual(['org-1001', 'grp-2102', 'ws-30455']))
  })

  it('shows an EmptyState with Clear filters when no resource matches', async () => {
    const view = renderPage()
    await userEvent.type(view.getByRole('combobox', { name: 'Filter resources' }), 'zzz{Enter}')
    await waitFor(() => expect(view.getByText('No matching resources')).toBeTruthy())
    expect(view.queryByRole('treegrid')).toBeNull()
    await userEvent.click(view.getByRole('button', { name: 'Clear filters' }))
    await waitFor(() => expect(view.getByRole('treegrid', { name: 'Resources' })).toBeTruthy())
  })

  it('explains the Charges column with a Hint beside its header', () => {
    const view = renderPage()
    const header = view.getByRole('columnheader', { name: /Charges/ })
    expect(header.querySelector('[data-testid="hint__trigger"]')).not.toBeNull()
    expect(header.querySelector('.az-circle-help')).toBeNull()
  })

  it('marks an empty charge as such', () => {
    renderPage()
    const charge = row('grp-2101').querySelector('[data-empty]')
    expect(charge?.textContent).toBe('—')
  })

  it('opens a branch from the keyboard', async () => {
    renderPage()
    row('grp-2102').focus()
    await userEvent.keyboard('{ArrowRight}')
    await waitFor(() => expect(rowNames()).toContain('ws-30455'))
    await userEvent.keyboard('{ArrowRight}')
    await waitFor(() => expect(document.activeElement).toBe(row('ws-30455')))
  })

  it('inspects one selected resource with the bindings that reach it and where each is set', async () => {
    const view = renderPage()
    await userEvent.click(checkboxOf('ws-30422'))
    await waitFor(() => expect(view.getByRole('heading', { name: 'Checkout' })).toBeTruthy())
    const bindings = view.getByLabelText('Role bindings').textContent ?? ''
    expect(bindings).toContain('Inherited from Acme Inc.')
    expect(bindings).toContain('Inherited from Retail and marketplace')
    expect(bindings).not.toContain('Viewer')
    expect(view.container.textContent).toContain(
      'Moving Checkout out of Retail and marketplace removes Editor access for 5 members.'
    )
    expect(view.queryByRole('columnheader', { name: 'ID' })).toBeNull()
    await userEvent.click(checkboxOf('ws-30437'))
    await waitFor(() =>
      expect(view.getByRole('heading', { name: '2 resources selected' })).toBeTruthy()
    )
    expect(view.getByLabelText('Selected resources').textContent).toContain('Loyalty program')
    await userEvent.click(view.getByRole('button', { name: 'Clear selection' }))
    await waitFor(() => expect(view.queryByRole('button', { name: 'Move' })).toBeNull())
    expect(view.getByRole('columnheader', { name: 'ID' })).toBeTruthy()
  })

  it('sums an organization over the workspaces inside it and lists only the bindings set on it', async () => {
    const view = renderPage()
    await userEvent.click(checkboxOf('org-1001'))
    await waitFor(() => expect(view.getByRole('heading', { name: 'Acme Inc.' })).toBeTruthy())
    const about = view.getByLabelText('About this organization').textContent ?? ''
    expect(about).toContain('5')
    expect(about).toContain('$5,849.25')
    const bindings = view.getByLabelText('Role bindings').textContent ?? ''
    expect(bindings).toContain('Set on this organization')
    expect(bindings).not.toContain('Editor')
  })

  it('opens the inspector on a row click and closes it without dropping the selection', async () => {
    const view = renderPage()
    await userEvent.click(within(row('ws-30437')).getByText('Loyalty program'))
    await waitFor(() => expect(view.getByRole('heading', { name: 'Loyalty program' })).toBeTruthy())
    expect(row('ws-30437').getAttribute('aria-selected')).toBe('true')
    await userEvent.click(view.getByRole('button', { name: 'Close details' }))
    await waitFor(() =>
      expect(document.activeElement).toBe(view.getByRole('button', { name: 'Show details' }))
    )
    expect(view.getByRole('columnheader', { name: 'ID' })).toBeTruthy()
    expect(row('ws-30437').getAttribute('aria-selected')).toBe('true')
  })

  it(
    'moves the selection under a new parent and never offers a resource as its own parent',
    { timeout: 30_000 },
    async () => {
      const view = renderPage()
      await userEvent.click(checkboxOf('grp-2101'))
      await userEvent.click(view.getByRole('button', { name: 'Move' }))
      const dialog = await view.findByRole('dialog', { name: 'Move Retail and marketplace' })
      expect(dialog.getAttribute('data-slot')).toBe('drawer-content')
      const confirm = (): HTMLElement =>
        Array.from(dialog.querySelectorAll<HTMLElement>('button')).find((button) =>
          button.textContent?.trim().startsWith('Move')
        ) as HTMLElement
      expect(confirm().getAttribute('aria-keyshortcuts')).toBe('Meta+Enter Control+Enter')
      await userEvent.click(confirm())
      expect(dialog.textContent).toContain('Choose where to move the resources.')
      await userEvent.click(dialog.querySelector<HTMLElement>('[role="combobox"]') as HTMLElement)
      const options = await view.findAllByRole('option')
      const labels = options.map((option) => option.textContent?.trim())
      expect(labels).not.toContain('Retail and marketplace, Group')
      await userEvent.click(
        options.find((o) => o.textContent?.includes('Acme Partners')) as HTMLElement
      )
      await userEvent.click(confirm())
      await waitFor(() => expect(row('grp-2101').getAttribute('aria-level')).toBe('2'))
      expect(rowNames().indexOf('grp-2101')).toBeGreaterThan(rowNames().indexOf('org-1002'))
      const [event, payload] = view.emitted('move')![0] as [
        Event,
        { resources: { id: string }[]; destination: { id: string } }
      ]
      expect(event).toBeInstanceOf(Event)
      expect(payload.destination.id).toBe('org-1002')
      expect(payload.resources.map((item) => item.id)).toEqual(['grp-2101'])
    }
  )

  it('moves a group selected with a workspace inside it as one branch', async () => {
    const view = renderPage()
    await userEvent.click(checkboxOf('grp-2101'))
    await userEvent.click(checkboxOf('ws-30418'))
    await userEvent.click(await view.findByRole('button', { name: 'Move' }))
    const dialog = await view.findByRole('dialog', { name: 'Move Retail and marketplace' })
    await userEvent.click(within(dialog).getByRole('combobox'))
    const options = await view.findAllByRole('option')
    await userEvent.click(
      options.find((option) => option.textContent?.includes('Acme Partners')) as HTMLElement
    )
    await userEvent.click(within(dialog).getByRole('button', { name: /^Move/ }))
    await waitFor(() => expect(row('grp-2101').getAttribute('aria-level')).toBe('2'))
    expect(row('ws-30418').getAttribute('aria-level')).toBe('3')
    const [, payload] = view.emitted('move')![0] as [Event, { resources: { id: string }[] }]
    expect(payload.resources.map((item) => item.id)).toEqual(['grp-2101'])
  })

  it('edits labels in a drawer, never a dialog, with Save labels off until a label is chosen', async () => {
    const view = renderPage()
    await userEvent.click(checkboxOf('ws-30418'))
    await userEvent.click(await view.findByRole('button', { name: 'Edit labels' }))
    const drawer = await view.findByRole('dialog', { name: /^Labels of / })
    expect(drawer.getAttribute('data-slot')).toBe('drawer-content')
    const save = Array.from(drawer.querySelectorAll<HTMLButtonElement>('button')).find((button) =>
      button.textContent?.trim().startsWith('Save labels')
    )
    expect(save?.disabled).toBe(true)
  })

  it('counts what is inside before deleting a branch', async () => {
    const view = renderPage()
    await userEvent.click(checkboxOf('grp-2101'))
    await userEvent.click(view.getByRole('button', { name: 'Delete' }))
    const dialog = await view.findByRole('alertdialog', { name: 'Delete Retail and marketplace' })
    expect(dialog.textContent).toContain('This also deletes the 3 resources inside.')
    await userEvent.click(
      Array.from(dialog.querySelectorAll<HTMLElement>('button')).find(
        (button) => button.textContent?.trim() === 'Delete'
      ) as HTMLElement
    )
    await waitFor(() => expect(view.emitted('delete')).toHaveLength(1))
    const [, removed] = view.emitted('delete')![0] as [Event, { id: string }[]]
    expect(removed.map((item) => item.id).sort()).toEqual(
      ['grp-2101', 'ws-30418', 'ws-30422', 'ws-30437'].sort()
    )
    expect(rowNames()).toContain('grp-2101')
  })

  it('keeps the branch until the server confirms the delete, and shows why it was refused', async () => {
    const view = renderPage()
    await userEvent.click(checkboxOf('grp-2101'))
    const gone = ['grp-2101', 'ws-30418', 'ws-30422', 'ws-30437']
    await expectDeleteWaits({
      view,
      ask: () => userEvent.click(view.getByRole('button', { name: 'Delete' })),
      confirm: 'Delete',
      listed: () => rowNames().includes('grp-2101'),
      removed: { resources: sampleResources.filter((item) => !gone.includes(item.id)) }
    })
    expect(view.queryByRole('button', { name: 'Delete' })).toBeNull()
  })

  it('renders the resources it is given instead of the sample, and the empty card for none', async () => {
    const view = render(ManageResources, {
      props: {
        resources: [
          { id: 'org-9', name: 'Acme Labs', type: 'organization', parentId: null },
          {
            id: 'ws-9',
            name: 'acme-store',
            type: 'workspace',
            parentId: 'org-9',
            status: 'Active'
          }
        ]
      }
    })
    expect(rowNames()).toEqual(['org-9', 'ws-9'])
    expect(view.container.textContent).toContain('Acme Labs')
    expect(view.container.textContent).not.toContain('Storefront')
    await view.rerender({ resources: [] })
    await waitFor(() => expect(view.getByText('No resources yet')).toBeTruthy())
  })

  it('emits refresh and retry instead of faking a reload', async () => {
    const view = render(ManageResources, { props: { error: 'The API answered 503.' } })
    expect(view.container.textContent).toContain('The API answered 503.')
    expect(view.container.textContent).not.toContain('Storefront')
    await userEvent.click(view.getByRole('button', { name: 'Try again' }))
    await userEvent.click(view.getByRole('button', { name: 'Refresh resources' }))
    expect(view.emitted('retry')).toHaveLength(1)
    expect(view.emitted('refresh')).toHaveLength(1)
  })

  it('starts the Selected variant with the inspector filled', () => {
    const view = render(Selected)
    expect(view.getByRole('heading', { name: 'Storefront' })).toBeTruthy()
    expect(row('ws-30418').getAttribute('aria-selected')).toBe('true')
  })

  it('counts every resource of the tree in the footer, not the top-level rows', () => {
    const view = renderPage()
    expect(view.container.textContent).toContain(`${sampleResources.length} resources`)
    expect(view.container.textContent).not.toMatch(/Showing 1 to 2 of 2/)
  })

  it('drops the details panel and the pending-deletion link while the list is in error', () => {
    const view = render(ManageResources, { props: { error: 'The API answered 503.' } })
    expect(view.queryByRole('button', { name: /details/ })).toBeNull()
    expect(view.queryByRole('link', { name: 'Resources pending deletion' })).toBeNull()
  })

  it('repeats the id under the name for the narrow table and sets the count in its own direction', () => {
    const view = renderPage()
    const summary = row('org-1001').querySelector('[data-slot="narrow-summary"]')
    expect(summary?.textContent?.trim()).toBe('org-1001')
    expect(view.getByText(/\d+ resources?$/).tagName).toBe('BDI')
  })

  it('sets a resource name at the table body size, not smaller than its ID', () => {
    renderPage()
    const name = Array.from(row('org-1001').querySelectorAll<HTMLElement>('span')).find(
      (span) => span.textContent === 'Acme Inc.'
    )
    expect(name?.classList.contains('text-label-md')).toBe(true)
  })

  it('shows the empty state and no sample data when the page passes nothing', async () => {
    const view = render(ManageResources)
    await waitFor(() => expect(view.getByText('No resources yet')).toBeTruthy())
    for (const { name } of sampleResources) expect(view.container.textContent).not.toContain(name)
  })

  it('opens the first branch of the resources it is given, also when they arrive later', async () => {
    const view = render(ManageResources, { props: { resources: [], loading: true } })
    await view.rerender({
      loading: false,
      resources: [
        { id: 'org-9', name: 'Acme Labs', type: 'organization', parentId: null },
        { id: 'grp-9', name: 'Edge', type: 'group', parentId: 'org-9' },
        { id: 'ws-9', name: 'acme-store', type: 'workspace', parentId: 'grp-9' }
      ]
    })
    await waitFor(() => expect(rowNames()).toEqual(['org-9', 'grp-9', 'ws-9']))
  })

  it('puts a deleted branch back from Undo on the preview page', async () => {
    const view = render(Selected)
    await userEvent.click(view.getByRole('button', { name: 'Delete' }))
    const dialog = await view.findByRole('alertdialog')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }))
    await waitFor(() => expect(rowNames()).not.toContain('ws-30418'))
    await userEvent.click(
      await waitFor(
        () =>
          Array.from(document.querySelectorAll<HTMLElement>('button')).find(
            (item) => item.textContent?.trim() === 'Undo'
          ) as HTMLElement
      )
    )
    await waitFor(() => expect(rowNames()).toContain('ws-30418'))
  })
})
