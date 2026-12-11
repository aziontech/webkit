import { fireEvent, render, waitFor } from '@testing-library/vue'
import { beforeEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'

import { sampleResources } from '../../../../blocks/view/view-table/sample'
import TableViewDeployments from '../../../../blocks/view/view-table/variants/deployments.vue'
import TableViewEmpty from '../../../../blocks/view/view-table/variants/empty.vue'
import TableViewFailed from '../../../../blocks/view/view-table/variants/error.vue'
import TableViewLoading from '../../../../blocks/view/view-table/variants/loading.vue'
import ViewTable from '../../../../blocks/view/view-table/view-table.vue'
import { expectNoA11yViolations } from '../../axe'
import { useToastRegion } from '../../toast-region'

useToastRegion()

const resourceNames = (root: HTMLElement) =>
  Array.from(root.querySelectorAll('tr a'))
    .map((a) => a.textContent?.trim() ?? '')
    .filter((text) => /^resource-\d+$/.test(text))
describe('view/view-table block', () => {
  it('sorts Last modified on the timestamp, not on a relative string', async () => {
    const view = render(ViewTable)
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
    expect(view.getByRole('button', { name: 'Download CSV' }).hasAttribute('disabled')).toBe(true)
  })

  it('replaces the table with a danger alert whose Retry emits retry', async () => {
    const failed = render(TableViewFailed)
    expect(failed.container.textContent).toContain("Couldn't load the resources.")
    expect(failed.container.querySelector('table, [role=grid]')).toBeNull()
    failed.unmount()
    const view = render(ViewTable, { props: { error: 'The API answered 503.' } })
    expect(view.container.textContent).toContain('The API answered 503.')
    expect(view.container.textContent).not.toContain('resource-01')
    await fireEvent.click(view.getByRole('button', { name: 'Retry' }))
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
  })

  it('keeps an acronym noun as written and links each row through hrefFor', async () => {
    const view = render(ViewTable, {
      props: {
        noun: 'WAF rule',
        resources: [{ id: '7', name: 'Block bots' }],
        hrefFor: (row: { id: string }) => `/waf/12/rules/${row.id}`
      }
    })
    await waitFor(() => expect(view.getByRole('link', { name: 'Create WAF rule' })).toBeTruthy())
    expect(view.getByLabelText('Filter WAF rules')).toBeTruthy()
    expect(view.getByRole('link', { name: /Block bots/ }).getAttribute('href')).toBe(
      '/waf/12/rules/7'
    )
  })

  it('tells a permission error and a missing list from a server error', async () => {
    const denied = render(ViewTable, {
      props: { noun: 'DNS zone', error: { status: 403, title: 'Forbidden' } }
    })
    expect(denied.container.textContent).toContain("You can't view these DNS zones")
    expect(denied.queryByRole('button', { name: 'Retry' })).toBeNull()
    denied.unmount()
    const gone = render(ViewTable, { props: { error: { status: 404 } } })
    expect(gone.container.textContent).toContain('Resources not found')
    gone.unmount()
    const failed = render(ViewTable, {
      props: { error: { status: 500, detail: 'The API answered 500.', requestId: 'req_1' } }
    })
    expect(failed.container.textContent).toContain('The API answered 500. Request ID req_1.')
    await fireEvent.click(failed.getByRole('button', { name: 'Retry' }))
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
    await waitFor(() => expect(emptied.container.textContent).toContain('Create resource'))
    expect(emptied.container.textContent).not.toContain('Create your first application')
    expect(emptied.container.textContent).not.toContain('No matching resources')
    emptied.unmount()
    const noMatch = render(ViewTable, {
      props: { resources: [{ id: '1', name: 'shop' }], defaultText: 'nothing-like-this' },
      slots: { 'first-use': '<p>Create your first application</p>' }
    })
    await waitFor(() => expect(noMatch.container.textContent).toContain('No matching resources'))
    expect(noMatch.container.textContent).not.toContain('Create your first application')
  })

  it('emits create, refresh and the row actions instead of faking them', async () => {
    const view = render(ViewTable)
    const create = view.getByRole('link', { name: 'Create resource' })
    expect(create.getAttribute('href')).toBe('/resources/create')
    create.addEventListener('click', (event) => event.preventDefault())
    await fireEvent.click(create)
    await fireEvent.click(view.getByRole('button', { name: 'Refresh' }))
    expect(view.emitted<unknown[]>('create')).toHaveLength(1)
    expect(view.emitted<unknown[]>('refresh')).toHaveLength(1)
    expect(view.container.querySelector('[aria-busy="true"]')).toBeNull()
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
    expect(view.getByRole('link', { name: 'edge-guard' }).getAttribute('href')).toBe(
      '/firewalls/41'
    )
    const headers = Array.from(view.container.querySelectorAll('th')).map((th) =>
      th.textContent?.trim()
    )
    expect(headers.some((text) => text?.startsWith('Domains'))).toBe(false)
    expect(headers.some((text) => text?.startsWith('Last modified'))).toBe(false)
    expect(headers.some((text) => text?.startsWith('Status'))).toBe(true)
    view.unmount()
    const regions = [{ id: '1', name: 'one', region: 'sa-east' }]
    const custom = render(ViewTable, {
      props: {
        resources: regions,
        columns: [
          { accessorKey: 'name', header: 'Name', principal: true, hideable: false },
          { accessorKey: 'region', header: 'Region' }
        ]
      }
    })
    await waitFor(() => expect(custom.container.textContent).toContain('sa-east'))
  })

  describe('keyboard', () => {
    const bodyRows = () =>
      Array.from(document.body.querySelectorAll<HTMLElement>('[data-focus-row]'))
    const key = (target: Element, init: ConstructorParameters<typeof KeyboardEvent>[1]) =>
      target.dispatchEvent(
        new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init })
      )

    it('asks before deleting the focused row on Delete and then focuses the next row', async () => {
      const view = render(ViewTable)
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
      await waitFor(() => expect(document.body.querySelector('[role=alertdialog]')).toBeNull())
      await waitFor(() => {
        expect(document.activeElement?.hasAttribute('data-focus-row')).toBe(true)
        expect(document.activeElement?.textContent).toContain(nextName)
      })
      expect(view.emitted<unknown[]>('delete')).toHaveLength(1)
    })

    it('opens the focused row on Enter as View details does', async () => {
      const view = render(ViewTable)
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
      const view = render(ViewTable)
      await nextTick()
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

describe('view/view-table column controls', () => {
  beforeEach(() => localStorage.clear())

  const headers = () =>
    Array.from(document.querySelectorAll<HTMLElement>('th[data-column-id]')).map(
      (head) => head.getAttribute('data-column-id') ?? ''
    )
  const saved = () => JSON.parse(localStorage.getItem('resources-table') ?? '{}')
  const openSettings = async (view: ReturnType<typeof render>) => {
    await fireEvent.click(view.getByRole('button', { name: 'View settings' }))
    return waitFor(() => view.getByRole('switch', { name: 'Movable columns' }))
  }

  it('lists the columns in groups, with Name always shown, and hides or shows one from the menu', async () => {
    const view = render(ViewTable)
    expect(view.queryByRole('button', { name: 'Table preferences' })).toBeNull()
    expect(headers()).toEqual(['name', 'status', 'domain', 'modifiedAt', 'actions'])
    await fireEvent.click(view.getByRole('button', { name: 'Columns' }))
    const status = await waitFor(() => view.getByRole('menuitemcheckbox', { name: 'Status' }))
    expect(view.getByText('General')).toBeTruthy()
    expect(view.getByText('Activity')).toBeTruthy()
    const name = view.getByRole('menuitemcheckbox', { name: /Name/ })
    expect(name.getAttribute('aria-checked')).toBe('true')
    expect(name.getAttribute('aria-disabled')).toBe('true')
    expect(view.getByRole('menuitemcheckbox', { name: 'ID' }).getAttribute('aria-checked')).toBe(
      'false'
    )
    await fireEvent.click(status)
    await waitFor(() => expect(headers()).toEqual(['name', 'domain', 'modifiedAt', 'actions']))
    await fireEvent.click(view.getByRole('menuitemcheckbox', { name: 'ID' }))
    await waitFor(() =>
      expect(headers()).toEqual(['name', 'id', 'domain', 'modifiedAt', 'actions'])
    )
    expect(saved().columns).toContainEqual({ id: 'status', visible: false })
  })

  it('saves the appearance settings to the collection preferences', async () => {
    const view = render(ViewTable)
    await openSettings(view)
    for (const name of ['Column lines', 'Row stripes', 'Wrap lines', 'Resizable columns'])
      expect(view.getByRole('switch', { name }).getAttribute('aria-checked')).toBe('false')
    expect(document.querySelector('[data-divided]')).toBeNull()
    await fireEvent.click(view.getByRole('switch', { name: 'Column lines' }))
    await fireEvent.click(view.getByRole('switch', { name: 'Row stripes' }))
    await fireEvent.click(view.getByRole('switch', { name: 'Wrap lines' }))
    await waitFor(() =>
      expect(saved()).toMatchObject({ columnLines: true, striped: true, wrapLines: true })
    )
    expect(document.querySelectorAll('th[data-divided]').length).toBe(4)
    const panel = view
      .getByRole('switch', { name: 'Row stripes' })
      .closest('[data-slot="popover-content"]')
    await expectNoA11yViolations(panel as Element)
  })

  it('turns the grips on, saves a moved column and resets the columns', async () => {
    const view = render(ViewTable)
    expect(document.querySelector('[data-column-grip]')).toBeNull()
    await fireEvent.click(await openSettings(view))
    await waitFor(() => expect(document.querySelectorAll('[data-column-grip]').length).toBe(4))
    expect(saved().movableColumns).toBe(true)
    const grip = document.querySelector<HTMLElement>(
      'th[data-column-id="status"] [data-column-grip]'
    )
    await fireEvent.keyDown(grip as HTMLElement, { key: 'ArrowRight' })
    await waitFor(() =>
      expect(headers()).toEqual(['name', 'domain', 'status', 'modifiedAt', 'actions'])
    )
    expect(saved().columns.map((column: { id: string }) => column.id)).toEqual([
      'name',
      'id',
      'domain',
      'status',
      'modifiedAt'
    ])
    await fireEvent.click(view.getByRole('button', { name: 'Reset Columns' }))
    await waitFor(() =>
      expect(headers()).toEqual(['name', 'status', 'domain', 'modifiedAt', 'actions'])
    )
    expect(saved().columns).toBeUndefined()
    expect(saved().movableColumns).toBe(true)
  })

  it('turns column resizing on from the settings and keeps it for the next visit', async () => {
    const resizers = () =>
      document.querySelectorAll('th[data-column-id] > span[aria-hidden]:last-child')
    const view = render(ViewTable)
    expect(resizers().length).toBe(0)
    await openSettings(view)
    await fireEvent.click(view.getByRole('switch', { name: 'Resizable columns' }))
    await waitFor(() => expect(resizers().length).toBe(4))
    expect(saved().resizableColumns).toBe(true)
    view.unmount()
    render(ViewTable)
    await waitFor(() => expect(resizers().length).toBe(4))
  })
})
