import { userEvent } from '@testing-library/user-event'
import { fireEvent, render, waitFor, within } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'

import { sampleExportAll, sampleFetch } from '../../../../blocks/view/view-table/lib/sample-fetch'
import DeploymentsPage from '../../../../blocks/view/view-table/parts/deployments-page.vue'
import { sampleDeployments, sampleResources } from '../../../../blocks/view/view-table/sample'
import TableViewDeployments from '../../../../blocks/view/view-table/variants/deployments.vue'
import TableViewEmpty from '../../../../blocks/view/view-table/variants/empty.vue'
import TableViewFailed from '../../../../blocks/view/view-table/variants/error.vue'
import TableViewForbidden from '../../../../blocks/view/view-table/variants/forbidden.vue'
import TableViewLoading from '../../../../blocks/view/view-table/variants/loading.vue'
import TableViewServer from '../../../../blocks/view/view-table/variants/server.vue'
import ViewTable from '../../../../blocks/view/view-table/view-table.vue'
import type {
  CollectionExportParams,
  CollectionFetchParams
} from '../../../composables/use-collection'
import { expectNoA11yViolations } from '../../axe'
import { useToastRegion } from '../../toast-region'

useToastRegion()

const resourceNames = (root: HTMLElement) =>
  Array.from(root.querySelectorAll('tr a'))
    .map((a) => a.textContent?.trim() ?? '')
    .filter((text) => /^resource-\d+$/.test(text))
describe('view/view-table block', () => {
  it('renames its heading, filter and columns through labels', () => {
    const view = render(ViewTable, {
      props: {
        resources: sampleResources,
        labels: {
          create: (noun) => `Criar ${noun.singular}`,
          filter: (noun) => `Filtrar ${noun.plural}`,
          noun: { singular: 'recurso', plural: 'recursos' },
          columnStatus: 'Situação'
        }
      }
    })
    expect(view.getByRole('link', { name: 'Criar recurso' })).toBeTruthy()
    expect(view.getByRole('combobox', { name: 'Filtrar recursos' })).toBeTruthy()
    expect(view.container.textContent).toContain('Situação')
    expect(view.container.textContent).toContain('Last modified')
  })

  it('keeps an acronym noun as written and links each row through hrefFor', async () => {
    const view = render(ViewTable, {
      props: {
        noun: { singular: 'WAF rule', plural: 'WAF rules' },
        resources: [{ id: '7', name: 'Block bots' }],
        hrefFor: (row: { id: string }) => `/waf/12/rules/${row.id}`,
        docsHref: 'https://example.com/docs'
      }
    })
    await waitFor(() => expect(view.getByRole('link', { name: 'Create WAF rule' })).toBeTruthy())
    expect(view.getByLabelText('Filter WAF rules')).toBeTruthy()
    expect(view.getByRole('link', { name: /Block bots/ }).getAttribute('href')).toBe(
      '/waf/12/rules/7'
    )
    expect(view.getByRole('link', { name: 'Documentation (opens in a new tab)' })).toBeTruthy()
  })

  it('tells a permission error and a missing list from a server error', async () => {
    const denied = render(ViewTable, {
      props: {
        noun: { singular: 'DNS zone', plural: 'DNS zones' },
        error: { status: 403, title: 'Forbidden' }
      }
    })
    expect(denied.container.textContent).toContain("You can't view these DNS zones")
    expect(denied.queryByRole('button', { name: 'Try again' })).toBeNull()
    denied.unmount()
    const gone = render(ViewTable, { props: { error: { status: 404 } } })
    expect(gone.container.textContent).toContain('Resources not found')
    gone.unmount()
    const failed = render(ViewTable, {
      props: { error: { status: 500, detail: 'The API answered 500.', requestId: 'req_1' } }
    })
    await waitFor(() =>
      expect(failed.container.textContent).toContain('The API answered 500. Request ID req_1.')
    )
    expect(failed.container.textContent).toContain('Could not load the resources')
    await fireEvent.click(await failed.findByRole('button', { name: 'Try again' }))
    expect(failed.emitted('retry')).toHaveLength(1)
  })

  it('renders the first-use slot on an empty collection and its own empty state on no match', async () => {
    const first = render(ViewTable, {
      props: { resources: [] },
      slots: { 'first-use': '<p>Create your first application</p>' }
    })
    await waitFor(() =>
      expect(first.container.textContent).toContain('Create your first application')
    )
    expect(first.container.textContent).not.toContain('No resources yet')
    first.unmount()
    const emptied = render(ViewTable, {
      props: { resources: [], firstUse: false },
      slots: { 'first-use': '<p>Create your first application</p>' }
    })
    await waitFor(() => expect(emptied.container.textContent).toContain('No resources yet'))
    expect(emptied.container.textContent).not.toContain('Create your first application')
    emptied.unmount()
    const noMatch = render(ViewTable, {
      props: { resources: [{ id: '1', name: 'shop' }], defaultText: 'nothing-like-this' },
      slots: { 'first-use': '<p>Create your first application</p>' }
    })
    await waitFor(() => expect(noMatch.container.textContent).toContain('No matching resources'))
    expect(noMatch.container.textContent).not.toContain('Create your first application')
  })

  it('takes the noun as a plain string, with plural or the singular plus s', async () => {
    const view = render(ViewTable, {
      props: { noun: 'DNS zone', plural: 'DNS zones', resources: [{ id: '1', name: 'zone-a' }] }
    })
    await waitFor(() => expect(view.getByRole('link', { name: 'Create DNS zone' })).toBeTruthy())
    expect(view.getByLabelText('Filter DNS zones')).toBeTruthy()
    view.unmount()
    const plain = render(ViewTable, {
      props: { noun: 'certificate', resources: [{ id: '1', name: 'cert-a' }] }
    })
    await waitFor(() => expect(plain.getByLabelText('Filter certificates')).toBeTruthy())
    expect(plain.getByRole('link', { name: 'Create certificate' })).toBeTruthy()
  })

  it('shows the grouped Columns menu and View settings, not the Preferences dialog, and hides a column', async () => {
    const view = render(ViewTable, { props: { resources: sampleResources } })
    await waitFor(() => expect(view.container.querySelector('tbody tr')).toBeTruthy())
    expect(view.queryByTestId('collection-controls__preferences')).toBeNull()
    expect(await view.findByTestId('collection-controls__view-settings')).toBeTruthy()
    await userEvent.click(await view.findByRole('button', { name: 'Columns' }))
    const menu = await waitFor(() => {
      const node = document.body.querySelector<HTMLElement>('[role="menu"]')
      if (!node?.querySelector('[role="menuitemcheckbox"]')) throw new Error('no menu')
      return node
    })
    const headings = Array.from(
      menu.querySelectorAll<HTMLElement>('[role="group"][aria-labelledby]')
    ).map(
      (group) => document.getElementById(group.getAttribute('aria-labelledby') ?? '')?.textContent
    )
    expect(headings).toEqual(['General', 'Activity'])
    const name = within(menu).getByRole('menuitemcheckbox', { name: /Name/ })
    expect(name.getAttribute('aria-disabled')).toBe('true')
    await userEvent.click(within(menu).getByRole('menuitemcheckbox', { name: /Status/ }))
    await waitFor(() => {
      const headers = Array.from(view.container.querySelectorAll('th')).map((th) =>
        th.textContent?.trim()
      )
      expect(headers.some((text) => text?.startsWith('Status'))).toBe(false)
    })
    await userEvent.keyboard('{Escape}')
    expect(view.container.querySelector('[data-wrap]')).toBeNull()
    view.unmount()
    localStorage.clear()
  })

  it('takes its copy, noun, base path and columns from props, with no domains column without domains', async () => {
    const view = render(ViewTable, {
      props: {
        title: 'Firewalls',
        description: 'Rules that guard your applications.',
        noun: { singular: 'firewall', plural: 'firewalls' },
        basePath: '/firewalls',
        resources: [
          { id: '41', name: 'edge-guard', status: 'Active', statusSeverity: 'success' as const }
        ]
      }
    })
    await waitFor(() => expect(view.container.textContent).toContain('edge-guard'))
    expect(view.getByRole('heading', { name: 'Firewalls' })).toBeTruthy()
    expect(view.getByRole('link', { name: 'Create firewall' }).getAttribute('href')).toBe(
      '/firewalls/create'
    )
    expect(view.getByRole('link', { name: /edge-guard/ }).getAttribute('href')).toBe(
      '/firewalls/41'
    )
    const headers = Array.from(view.container.querySelectorAll('th')).map((th) =>
      th.textContent?.trim()
    )
    expect(headers.some((text) => text?.startsWith('Domains'))).toBe(false)
    expect(headers.some((text) => text?.startsWith('Last modified'))).toBe(false)
    expect(headers.some((text) => text?.startsWith('Status'))).toBe(true)
    view.unmount()
    const regionRows = [{ id: '1', name: 'one', region: 'sa-east' }]
    const custom = render(ViewTable, {
      props: {
        resources: regionRows,
        columns: [
          { accessorKey: 'name', header: 'Name', principal: true, hideable: false },
          { accessorKey: 'region', header: 'Region' }
        ]
      }
    })
    await waitFor(() => expect(custom.container.textContent).toContain('sa-east'))
  })

  it('sorts Last modified on the timestamp, not on a relative string', async () => {
    const view = render(ViewTable, { props: { resources: sampleResources } })
    await waitFor(() => expect(resourceNames(view.container as HTMLElement)).toHaveLength(10))
    const head = Array.from(view.container.querySelectorAll('th')).find((th) =>
      th.textContent?.includes('Last modified')
    )
    await fireEvent.click(head!.querySelector('button')!)
    await waitFor(() =>
      expect(['resource-01', 'resource-10']).toContain(
        resourceNames(view.container as HTMLElement)[0]
      )
    )
    const first = resourceNames(view.container as HTMLElement)[0]
    const expected = Array.from(
      { length: 10 },
      (_, i) => `resource-${String(i + 1).padStart(2, '0')}`
    )
    expect(resourceNames(view.container as HTMLElement)).toEqual(
      first === 'resource-01' ? expected : [...expected].reverse()
    )
  })

  it('shows the skeleton table with the filter disabled while loading', () => {
    const view = render(TableViewLoading)
    expect(view.container.querySelector('[aria-busy="true"]')).not.toBeNull()
    const heads = [...view.container.querySelectorAll('th')].map((th) => th.textContent).join(' ')
    for (const name of ['Name', 'Status', 'Domains', 'Last modified']) expect(heads).toContain(name)
    const download = view.getByRole('button', { name: 'Download CSV' })
    expect(download.getAttribute('aria-disabled')).toBe('true')
    expect(download.getAttribute('title')).toBe('Available once the list loads.')
  })

  it('announces a failure and an emptied list when they happen after the rows', async () => {
    const said = () => document.querySelector('[aria-live="polite"]')?.textContent
    const resources = sampleResources.slice(0, 1)
    const view = render(ViewTable, { props: { resources } })
    await waitFor(() => expect(resourceNames(view.container as HTMLElement)).toHaveLength(1))
    await view.rerender({ resources, error: 'The API answered 503.' })
    await waitFor(() => expect(said()).toContain('The API answered 503.'))
    await view.rerender({ resources: [], error: '' })
    await waitFor(() => expect(said()).toContain('No resources yet'))
  })

  it('Forbidden says who can give access, keeps the heading and offers no Try again', async () => {
    const view = render(TableViewForbidden)
    expect(view.getByRole('heading', { name: 'Resources' })).toBeTruthy()
    expect(view.container.textContent).toContain("You can't view these resources")
    expect(view.container.textContent).toContain('Ask an account owner for access.')
    expect(view.queryByRole('button', { name: 'Try again' })).toBeNull()
    expect(view.getByRole('button', { name: 'Download CSV' }).getAttribute('aria-disabled')).toBe(
      'true'
    )
    await expectNoA11yViolations(view.container)
  })

  it('keeps the rows on screen while a refresh loads, and spins only the Refresh button', async () => {
    const view = render(ViewTable, { props: { resources: sampleResources, loading: true } })
    await waitFor(() =>
      expect(resourceNames(view.container as HTMLElement).length).toBeGreaterThan(0)
    )
    expect(view.container.querySelector('table[aria-busy="true"]')).toBeNull()
    expect(
      view.getByRole('button', { name: 'Refresh' }).getAttribute('aria-busy') === 'true' ||
        view.getByRole('button', { name: 'Refresh' }).hasAttribute('data-loading')
    ).toBe(true)
  })

  it('replaces the table with the failed list state whose Try again emits retry', async () => {
    const failed = render(TableViewFailed)
    await waitFor(() =>
      expect(failed.container.textContent).toContain('Could not load the resources')
    )
    const state = failed.container.querySelector('[data-slot="list-state"]')
    expect(state?.getAttribute('data-type')).toBe('error')
    expect(failed.container.querySelector('table, [role=grid]')).toBeNull()
    failed.unmount()
    const view = render(ViewTable, { props: { error: 'The API answered 503.' } })
    await waitFor(() => expect(view.container.textContent).toContain('The API answered 503.'))
    expect(view.container.textContent).not.toContain('resource-01')
    await fireEvent.click(await view.findByRole('button', { name: 'Try again' }))
    expect(view.emitted<unknown[]>('retry')).toHaveLength(1)
  })

  it('renders the rows it is given instead of the sample, and the empty card for none', async () => {
    const view = render(ViewTable, {
      props: {
        resources: [
          {
            id: '7',
            name: 'acme-store',
            domain: 'store.example.com',
            domains: ['store.example.com'],
            status: 'Live',
            owner: 'Jane Doe',
            modifiedAt: new Date(Date.UTC(2026, 10, 1))
          }
        ]
      }
    })
    await waitFor(() => expect(view.container.textContent).toContain('acme-store'))
    expect(resourceNames(view.container as HTMLElement)).toEqual([])
    view.unmount()
    const empty = render(TableViewEmpty)
    await waitFor(() => expect(empty.container.textContent).toContain('No resources yet'))
    expect(empty.getAllByRole('link', { name: 'Create resource' })).toHaveLength(1)
    expect(empty.queryByRole('link', { name: 'Documentation (opens in a new tab)' })).toBeNull()
    const create = empty.getByRole('link', { name: 'Create resource' })
    create.addEventListener('click', (event) => event.preventDefault())
    await fireEvent.click(create)
  })

  it('emits create, refresh and the row actions instead of faking them', async () => {
    const view = render(ViewTable, { props: { resources: sampleResources } })
    await waitFor(() => expect(resourceNames(view.container as HTMLElement)).toHaveLength(10))
    const create = view.getByRole('link', { name: 'Create resource' })
    expect(create.getAttribute('href')).toBe('/resources/create')
    create.addEventListener('click', (event) => event.preventDefault())
    await fireEvent.click(create)
    await fireEvent.click(view.getByRole('button', { name: 'Refresh' }))
    expect(view.emitted<unknown[]>('create')).toHaveLength(1)
    expect(view.emitted<unknown[]>('refresh')).toHaveLength(1)
    expect(view.container.querySelector('[aria-busy="true"]')).toBeNull()
  })

  describe('keyboard', () => {
    const bodyRows = () =>
      Array.from(document.body.querySelectorAll<HTMLElement>('[data-focus-row]'))
    const key = (target: Element, init: ConstructorParameters<typeof KeyboardEvent>[1]) =>
      target.dispatchEvent(
        new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init })
      )

    it('asks before deleting the focused row on Delete and then focuses the next row', async () => {
      const view = render(ViewTable, { props: { resources: sampleResources } })
      await waitFor(() => expect(bodyRows().length).toBeGreaterThan(2))
      const doomed = bodyRows()[1]!
      const doomedName = doomed.querySelector('a')!.textContent!.trim()
      const nextName = bodyRows()[2]!.querySelector('a')!.textContent!.trim()
      doomed.focus()
      key(doomed, { key: 'Delete' })
      const dialog = await waitFor(() => {
        const el = document.body.querySelector<HTMLElement>('[role=alertdialog]')
        expect(el).not.toBeNull()
        return el!
      })
      expect(dialog.textContent).toContain(doomedName)
      const phrase = dialog.querySelector<HTMLInputElement>('input')!
      await fireEvent.update(phrase, doomedName)
      const confirm = Array.from(dialog.querySelectorAll('button')).find(
        (button) => button.textContent?.trim() === 'Delete resource'
      )!
      await waitFor(() => expect(confirm.hasAttribute('disabled')).toBe(false))
      await fireEvent.click(confirm)
      await view.rerender({ deleting: true })
      await view.rerender({
        deleting: false,
        resources: sampleResources.filter((resource) => resource.name !== doomedName)
      })
      await waitFor(() => expect(document.body.querySelector('[role=alertdialog]')).toBeNull())
      await waitFor(() => {
        expect(document.activeElement?.hasAttribute('data-focus-row')).toBe(true)
        expect(document.activeElement?.textContent).toContain(nextName)
      })
      expect(view.emitted<unknown[]>('delete')).toHaveLength(1)
    })

    it('reaches the row menu by keyboard and returns focus to its trigger when the delete is canceled', async () => {
      const user = userEvent.setup()
      render(ViewTable, { props: { resources: sampleResources } })
      await waitFor(() => expect(bodyRows().length).toBeGreaterThan(2))
      const row = bodyRows()[1]!
      const trigger = row.querySelector<HTMLElement>('[data-testid="table-cell-actions__trigger"]')!
      row.focus()
      for (let step = 0; step < 8 && document.activeElement !== trigger; step++)
        await user.keyboard('{ArrowRight}')
      expect(document.activeElement).toBe(trigger)
      await user.keyboard('{Enter}')
      await waitFor(() => expect(document.body.querySelector('[role=menu]')).not.toBeNull())
      await user.keyboard('{End}{Enter}')
      await waitFor(() => expect(document.body.querySelector('[role=alertdialog]')).not.toBeNull())
      await user.keyboard('{Escape}')
      await waitFor(() => expect(document.body.querySelector('[role=alertdialog]')).toBeNull())
      await waitFor(() => expect(document.activeElement).toBe(trigger))
    })

    it('opens the focused row on Enter as View details does', async () => {
      const view = render(ViewTable, { props: { resources: sampleResources } })
      await waitFor(() => expect(bodyRows().length).toBeGreaterThan(0))
      const row = bodyRows()[0]!
      row.focus()
      key(row, { key: 'Enter' })
      const emitted = view.emitted<[Event, { value: string }]>('row-action')
      expect(emitted).toHaveLength(1)
      expect(emitted[0]![0]).toBeInstanceOf(KeyboardEvent)
      expect(emitted[0]![1].value).toBe('view')
    })

    it('focuses the filter on / and types / while in it', async () => {
      const view = render(ViewTable, { props: { resources: sampleResources } })
      await waitFor(() => expect(bodyRows().length).toBeGreaterThan(0))
      const field = view.getByRole('combobox', { name: 'Filter resources' })
      key(document.body, { key: '/' })
      await waitFor(() => expect(document.activeElement).toBe(field))
      const event = new KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true })
      field.dispatchEvent(event)
      expect(event.defaultPrevented).toBe(false)
      expect(document.activeElement).toBe(field)
    })
  })
})

describe('view/view-table#Deployments', () => {
  it('queues a new run from the row menu Redeploy instead of a dead item', async () => {
    const view = render(TableViewDeployments)
    const versionCells = () =>
      Array.from(document.body.querySelectorAll('[data-focus-row]')).filter((row) =>
        row.textContent?.includes('AY3MQWWR')
      )
    await waitFor(() => expect(versionCells()).toHaveLength(1))
    await fireEvent.click(view.getByRole('button', { name: 'Actions for AY3MQWWR' }))
    const redeploy = await waitFor(() => {
      const item = Array.from(document.body.querySelectorAll<HTMLElement>('[role=menuitem]')).find(
        (el) => el.textContent?.includes('Redeploy')
      )
      expect(item).toBeDefined()
      return item!
    })
    await fireEvent.click(redeploy)
    await waitFor(() => expect(versionCells()).toHaveLength(2))
    await waitFor(() =>
      expect(document.body.textContent).toContain('AY3MQWWR queued for redeploy.')
    )
  })
})

describe('view/view-table DeploymentsPage data contract (A8-B04-1)', () => {
  const openMenuItem = async (version: string, label: string) => {
    await fireEvent.click(
      document.body.querySelector<HTMLElement>(`button[aria-label="Actions for ${version}"]`)!
    )
    return waitFor(() => {
      const item = Array.from(document.body.querySelectorAll<HTMLElement>('[role=menuitem]')).find(
        (el) => el.textContent?.includes(label)
      )
      expect(item).toBeDefined()
      return item!
    })
  }
  const runs = () =>
    Array.from(document.body.querySelectorAll('[data-focus-row]')).filter((row) =>
      row.textContent?.includes('AY3MQWWR')
    )

  it('offers the grouped Columns menu and View settings on the deployments page', async () => {
    const view = render(DeploymentsPage, { props: { deployments: sampleDeployments } })
    expect(view.queryByTestId('collection-controls__preferences')).toBeNull()
    await userEvent.click(await view.findByRole('button', { name: 'Columns' }))
    const menu = await waitFor(() => {
      const node = document.body.querySelector<HTMLElement>('[role="menu"]')
      if (!node?.querySelector('[role="menuitemcheckbox"]')) throw new Error('no menu')
      return node
    })
    const headings = Array.from(
      menu.querySelectorAll<HTMLElement>('[role="group"][aria-labelledby]')
    ).map(
      (group) => document.getElementById(group.getAttribute('aria-labelledby') ?? '')?.textContent
    )
    expect(headings).toEqual(['General', 'Settings', 'Activity'])
    await userEvent.keyboard('{Escape}')
    view.unmount()
  })

  it('emits redeploy, event first, and adds no row or toast of its own', async () => {
    const view = render(DeploymentsPage, { props: { deployments: sampleDeployments } })
    await waitFor(() => expect(runs()).toHaveLength(1))
    await fireEvent.click(await openMenuItem('AY3MQWWR', 'Redeploy'))
    const [[event, row]] = view.emitted<[Event, { version: string }]>('redeploy')
    expect(event).toBeInstanceOf(Event)
    expect(row.version).toBe('AY3MQWWR')
    await nextTick()
    expect(runs()).toHaveLength(1)
    expect(document.body.textContent).not.toContain('queued for redeploy')
  })

  it('shows Documentation only with docsHref, and the empty state for no runs', async () => {
    const view = render(DeploymentsPage, { props: { deployments: [] } })
    const docs = { name: 'Documentation (opens in a new tab)' }
    await waitFor(() => expect(view.container.textContent).toContain('No deployments yet'))
    expect(view.queryByRole('link', docs)).toBeNull()
    await view.rerender({ deployments: [], docsHref: 'https://example.com/docs/deployments' })
    expect(view.getAllByRole('link', docs)[0]!.getAttribute('href')).toBe(
      'https://example.com/docs/deployments'
    )
  })

  it('emits open from View details instead of navigating', async () => {
    const view = render(DeploymentsPage, { props: { deployments: sampleDeployments } })
    await waitFor(() => expect(runs()).toHaveLength(1))
    await fireEvent.click(await openMenuItem('AY3MQWWR', 'View details'))
    expect(view.emitted('open')).toHaveLength(1)
  })

  it('refresh and retry emit; a load error shows the failed list state in place of the table', async () => {
    const view = render(DeploymentsPage, { props: { error: 'The deployments could not load.' } })
    await waitFor(() =>
      expect(view.container.textContent).toContain('The deployments could not load.')
    )
    const state = view.container.querySelector('[data-slot="list-state"]')
    expect(state?.getAttribute('data-type')).toBe('error')
    expect(state?.textContent).toContain('Could not load the deployments')
    expect(view.container.querySelector('table, [role=grid]')).toBeNull()
    await fireEvent.click(await view.findByRole('button', { name: 'Try again' }))
    expect(view.emitted('retry')).toHaveLength(1)
    await view.rerender({ error: '', deployments: sampleDeployments })
    await fireEvent.click(view.getByRole('button', { name: 'Refresh' }))
    expect(view.emitted('refresh')).toHaveLength(1)
  })

  it('keeps the promote dialog open while promoting, shows a refusal, and closes when it ends', async () => {
    const deployments = sampleDeployments.map((row) =>
      row.environment === 'Staging' ? { ...row, status: 'Ready' as const } : row
    )
    const ready = deployments.find((row) => row.environment === 'Staging')!
    const view = render(DeploymentsPage, {
      props: {
        deployments,
        onPromote: () => void view.rerender({ deployments, promoting: true })
      }
    })
    await waitFor(() => expect(document.body.querySelector('[data-focus-row]')).not.toBeNull())
    await fireEvent.click(await openMenuItem(ready.version, 'Promote to production'))
    const dialog = await waitFor(() => {
      const el = document.body.querySelector<HTMLElement>('[role=alertdialog]')
      expect(el).not.toBeNull()
      return el!
    })
    await fireEvent.click(dialog.querySelector<HTMLElement>('[data-testid$="__confirm"]')!)
    expect(view.emitted<[MouseEvent, { id: string }]>('promote')![0]![1].id).toBe(ready.id)
    await nextTick()
    await nextTick()
    expect(document.body.querySelector('[role=alertdialog]')).not.toBeNull()
    await view.rerender({ deployments, promoting: false, promoteError: 'Production is locked.' })
    await nextTick()
    expect(document.body.querySelector('[role=alertdialog]')?.textContent).toContain(
      'Production is locked.'
    )
    await view.rerender({ deployments, promoting: true, promoteError: '' })
    await view.rerender({ deployments, promoting: false })
    await waitFor(() => expect(document.body.querySelector('[role=alertdialog]')).toBeNull())
  })

  it('closes the promote dialog at once when the app sets no promoting', async () => {
    const deployments = sampleDeployments.map((row) =>
      row.environment === 'Staging' ? { ...row, status: 'Ready' as const } : row
    )
    const ready = deployments.find((row) => row.environment === 'Staging')!
    const view = render(DeploymentsPage, { props: { deployments } })
    await waitFor(() => expect(document.body.querySelector('[data-focus-row]')).not.toBeNull())
    await fireEvent.click(await openMenuItem(ready.version, 'Promote to production'))
    const dialog = await waitFor(() => {
      const el = document.body.querySelector<HTMLElement>('[role=alertdialog]')
      expect(el).not.toBeNull()
      return el!
    })
    await fireEvent.click(dialog.querySelector<HTMLElement>('[data-testid$="__confirm"]')!)
    expect(view.emitted('promote')).toHaveLength(1)
    await waitFor(() => expect(document.body.querySelector('[role=alertdialog]')).toBeNull())
  })

  it('says why Promote to production is unavailable, and labels statuses from the copy', async () => {
    const production = sampleDeployments.find((row) => row.environment === 'Production')!
    render(DeploymentsPage, {
      props: { deployments: sampleDeployments, labels: { deploymentReady: 'Pronto' } }
    })
    await waitFor(() => expect(document.body.querySelector('[data-focus-row]')).not.toBeNull())
    expect(document.body.textContent).toContain('Pronto')
    const item = await openMenuItem(production.version, 'Promote to production')
    expect(item.getAttribute('aria-disabled')).toBe('true')
    expect(item.getAttribute('title')).toBe('This deployment already runs in production.')
  })
})

describe('view/view-table delete with app-owned resources (A7-R6-4)', () => {
  const openDialogFor = async (name: string) => {
    const actions = await waitFor(() => {
      const button = document.body.querySelector<HTMLElement>(
        `button[aria-label="Actions for ${name}"]`
      )
      expect(button).not.toBeNull()
      return button!
    })
    await fireEvent.click(actions)
    const item = await waitFor(() => {
      const el = Array.from(document.body.querySelectorAll<HTMLElement>('[role=menuitem]')).find(
        (node) => node.textContent?.trim() === 'Delete'
      )
      expect(el).toBeTruthy()
      return el!
    })
    await fireEvent.click(item)
    const dialog = await waitFor(() => {
      const el = document.body.querySelector<HTMLElement>('[role=alertdialog]')
      expect(el).not.toBeNull()
      return el!
    })
    await fireEvent.update(dialog.querySelector<HTMLInputElement>('input')!, name)
    const confirm = Array.from(dialog.querySelectorAll('button')).find(
      (button) => button.textContent?.trim() === 'Delete resource'
    )!
    await waitFor(() => expect(confirm.hasAttribute('disabled')).toBe(false))
    return { dialog, confirm }
  }

  it('keeps the row and the dialog until the app answers, and shows a refusal', async () => {
    const resources = sampleResources.slice(0, 3)
    const doomed = resources[0]!.name
    const view = render(ViewTable, { props: { resources } })
    const { dialog, confirm } = await openDialogFor(doomed)
    await fireEvent.click(confirm)
    expect(view.emitted<unknown[]>('delete')).toHaveLength(1)
    await view.rerender({ resources, deleting: true })
    expect(document.body.querySelector('[role=alertdialog]')).toBe(dialog)
    expect(resourceNames(document.body)).toContain(doomed)
    await view.rerender({ resources, deleting: false, deleteError: 'resource-01 is in use.' })
    await nextTick()
    expect(document.body.querySelector('[role=alertdialog]')?.textContent).toContain(
      'resource-01 is in use.'
    )
    expect(resourceNames(document.body)).toContain(doomed)
  })

  it('closes when the request ends with no error and drops the row from the new resources', async () => {
    const resources = sampleResources.slice(0, 3)
    const doomed = resources[0]!.name
    const view = render(ViewTable, { props: { resources } })
    const { confirm } = await openDialogFor(doomed)
    await fireEvent.click(confirm)
    await view.rerender({ resources, deleting: true })
    await view.rerender({ resources: resources.slice(1), deleting: false })
    await waitFor(() => expect(document.body.querySelector('[role=alertdialog]')).toBeNull())
    expect(resourceNames(document.body)).not.toContain(doomed)
  })
})

describe('view/view-table#Server', () => {
  it('pages, sorts and filters through fetch and counts the server total', async () => {
    const calls: CollectionFetchParams[] = []
    const answer = sampleFetch(sampleResources)
    const fetch = (params: CollectionFetchParams) => {
      calls.push(params)
      return answer(params)
    }
    const view = render(ViewTable, { props: { fetch } })
    await waitFor(() => expect(resourceNames(view.container as HTMLElement)).toHaveLength(10))
    expect(calls[0]).toMatchObject({ page: 1, pageSize: 10 })
    expect(view.container.textContent).toContain(String(sampleResources.length))
    await fireEvent.click(view.getByRole('button', { name: 'Refresh' }))
    await waitFor(() => expect(calls.length).toBeGreaterThan(1))
    expect(view.emitted<unknown[]>('refresh')).toHaveLength(1)
  })

  it('renders the Server variant from the sample answer', async () => {
    const view = render(TableViewServer)
    await waitFor(() =>
      expect(resourceNames(view.container as HTMLElement)[0]).toMatch(/resource-/)
    )
  })

  it('shows the failed state when fetch rejects, and Try again fetches again', async () => {
    let attempts = 0
    const fetch = async () => {
      attempts += 1
      throw new Error('503')
    }
    const view = render(ViewTable, { props: { fetch } })
    await waitFor(() =>
      expect(view.container.textContent).toContain('Could not load the resources')
    )
    await fireEvent.click(await view.findByRole('button', { name: 'Try again' }))
    await waitFor(() => expect(attempts).toBe(2))
    expect(view.emitted<unknown[]>('retry')).toHaveLength(1)
  })

  it.each([
    [403, "You can't view these resources"],
    [404, 'Resources not found']
  ])(
    'reads a fetch rejected with %i as its own state, with no Try again',
    async (status, title) => {
      const fetch = async () => {
        throw Object.assign(new Error('Refused'), { status })
      }
      const view = render(ViewTable, { props: { fetch } })
      expect(await view.findByText(title)).toBeTruthy()
      expect(view.queryByRole('button', { name: 'Try again' })).toBeNull()
    }
  )

  it('keeps the message and the request ID a rejected fetch carries', async () => {
    const fetch = async () => {
      throw Object.assign(new Error('The API is down.'), { status: 503, requestId: 'req-42' })
    }
    const view = render(ViewTable, { props: { fetch } })
    await waitFor(() => expect(view.container.textContent).toContain('The API is down.'))
    expect(view.container.textContent).toContain('req-42')
    expect(view.getByRole('button', { name: 'Try again' })).toBeTruthy()
  })
})

describe('view/view-table server-mode reduced states', () => {
  it('downloads every matching resource through exportAll, not the loaded page', async () => {
    const calls: CollectionExportParams[] = []
    const exportAll = async (params: CollectionExportParams) => {
      calls.push(params)
      return sampleResources
    }
    const view = render(ViewTable, { props: { fetch: sampleFetch(sampleResources), exportAll } })
    await waitFor(() => expect(resourceNames(view.container as HTMLElement)).toHaveLength(10))
    const download = view.getByRole('button', { name: 'Download CSV' })
    expect(download.getAttribute('aria-disabled')).not.toBe('true')
    await fireEvent.click(download)
    await waitFor(() => expect(calls).toHaveLength(1))
    expect(calls[0]).toMatchObject({ scope: 'filtered' })
  })

  it('a server list without exportAll offers the loaded page only, and says so', async () => {
    const view = render(ViewTable, { props: { fetch: sampleFetch(sampleResources) } })
    await waitFor(() => expect(resourceNames(view.container as HTMLElement)).toHaveLength(10))
    expect(view.queryByRole('button', { name: 'Download CSV' })).toBeNull()
    const download = view.getByRole('button', { name: 'Download this page as CSV' })
    expect(download.getAttribute('aria-disabled')).not.toBe('true')
    await expectNoA11yViolations(view.container)
  })

  it('filterableKeys leaves Domain out of the filter, keeps the column and names what can filter', async () => {
    const view = render(ViewTable, {
      props: {
        fetch: sampleFetch(sampleResources),
        exportAll: sampleExportAll(sampleResources),
        filterableKeys: ['name', 'owner', 'status']
      }
    })
    await waitFor(() => expect(resourceNames(view.container as HTMLElement)).toHaveLength(10))
    const note = view.getByTestId('collection-controls__note')
    expect(note.textContent).toContain('Filtering by Domain is not available for this list.')
    expect(view.getByRole('columnheader', { name: /Domains/ })).toBeTruthy()
    const field = view.getByRole('combobox', { name: 'Filter resources' })
    await fireEvent.focus(field)
    await fireEvent.update(field, 'Dom')
    await nextTick()
    const options = Array.from(document.body.querySelectorAll('[role=option]')).map(
      (option) => option.textContent ?? ''
    )
    expect(options.length).toBeGreaterThan(0)
    expect(options.some((text) => /^\s*Domain/.test(text))).toBe(false)
    await expectNoA11yViolations(view.container)
  })

  it('says nothing under the controls when every property filters', async () => {
    const view = render(TableViewServer)
    await waitFor(() => expect(resourceNames(view.container as HTMLElement)).toHaveLength(10))
    expect(view.queryByTestId('collection-controls__note')).toBeNull()
  })
})

describe('view/view-table with no data passed', () => {
  it('shows the empty list, never the sample', () => {
    const view = render(ViewTable)
    expect(view.getByText('No resources yet')).toBeTruthy()
    expect(view.container.textContent).not.toContain(sampleResources[0]!.name)
  })

  it('shows no deployments, never the sample', () => {
    const view = render(DeploymentsPage)
    expect(view.getByText('No deployments yet')).toBeTruthy()
    expect(view.container.textContent).not.toContain(sampleDeployments[0]!.id)
  })
})
