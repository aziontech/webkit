import { userEvent } from '@testing-library/user-event'
import { cleanup, fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'

import Home from '../../../../blocks/dashboard/dashboard-home/dashboard-home.vue'
import HomeFailed from '../../../../blocks/dashboard/dashboard-home/variants/error.vue'
import HomeSummary from '../../../../blocks/dashboard/dashboard-home/variants/summary.vue'
import { announced } from '../../announcer'
import { useToastRegion } from '../../toast-region'
import { homeSample } from './sample-props'

useToastRegion()

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})
describe('dashboard/dashboard-home', () => {
  it('tags every Recent activity operation, Edited included', () => {
    const view = render(HomeSummary)
    const tags = Array.from(view.container.querySelectorAll('[data-testid="tag"]')).map((tag) =>
      tag.textContent?.trim()
    )
    for (const operation of ['Created', 'Deleted', 'Edited']) expect(tags).toContain(operation)
  })

  it('says what every usage delta compares against', () => {
    const view = render(Home, {
      props: { ...homeSample, metrics: { 'data-transferred': { value: 110, delta: 12.4 } } }
    })
    expect(view.container.textContent).toContain('vs previous 24 hours')
  })

  it('links every resource row and panel heading to a real destination', () => {
    const view = render(Home, { props: homeSample })
    const rows = view.getAllByRole('link', { name: /marketing-site/ })
    expect(rows.every((row) => row.getAttribute('href') === '/workloads/4410203040')).toBe(true)
    expect(view.getByRole('link', { name: 'View all workloads' }).getAttribute('href')).toBe(
      '/workloads'
    )
    expect(view.getByRole('link', { name: 'View all applications' }).getAttribute('href')).toBe(
      '/applications'
    )
    expect(view.queryByRole('region', { name: 'Set up your coding agent' })).toBeNull()
  })

  it('renames its tiles, panels and load error through labels', () => {
    const labels = {
      dataTransferred: 'Dados transferidos',
      workloads: 'Cargas de trabalho',
      viewAll: 'Ver tudo',
      greeting: 'Bom dia',
      retry: 'Tentar de novo'
    }
    const view = render(Home, { props: { ...homeSample, labels } })
    expect(view.container.textContent).toContain('Dados transferidos')
    expect(view.container.textContent).toContain('Cargas de trabalho')
    expect(view.container.textContent).toContain('Bom dia')
    expect(view.container.textContent).toContain('Ver tudo')
    expect(view.container.textContent).toContain('Requests per second')
    cleanup()
    const failed = render(Home, { props: { labels, error: 'Timed out.' } })
    expect(failed.getAllByRole('button', { name: 'Tentar de novo' }).length).toBeGreaterThan(0)
  })

  it('explains each usage tile with a focusable Hint', () => {
    const view = render(Home, { props: homeSample })
    const usage = view.getByRole('complementary', { name: 'Usage' })
    expect(usage.querySelectorAll('button').length).toBeGreaterThanOrEqual(4)
  })

  it('shows one Try again alert for the page when Home fails', () => {
    const view = render(HomeFailed)
    const retries = Array.from(view.container.querySelectorAll('button')).filter(
      (button) => button.textContent?.trim() === 'Try again'
    )
    expect(retries.length).toBe(1)
    expect(view.queryByRole('link', { name: /hello-world/ })).toBeNull()
    expect(view.getByRole('link', { name: /marketing-site/ })).toBeTruthy()
  })
})

describe('dashboard/dashboard-home data', () => {
  const project = {
    id: '9001',
    name: 'acme-store',
    href: '/workloads/9001',
    typeLabel: 'Workload'
  }

  it('keeps the local Recents on screen while the remote panels load or fail', () => {
    for (const state of [{ loading: true }, { error: 'The API answered 503.' }]) {
      const view = render(Home, { props: { ...homeSample, ...state, recents: [project] } })
      expect(view.getByRole('link', { name: /acme-store/ })).toBeTruthy()
      view.unmount()
    }
  })

  it('draws up to five tiles it is given', () => {
    const tile = (id: string) => ({ id, label: `Tile ${id}`, unit: 'GB', hint: `Defines ${id}.` })
    const view = render(Home, {
      props: {
        ...homeSample,
        tiles: ['a', 'b', 'c', 'd', 'e', 'f'].map(tile),
        metrics: { e: { value: 12, delta: 3 } }
      }
    })
    const usage = view.getByRole('complementary', { name: 'Usage' })
    expect(usage.textContent).toContain('Tile e')
    expect(usage.textContent).not.toContain('Tile f')
    expect(usage.textContent).not.toContain('Data transferred')
  })

  it('holds a page section under the panels and stops fitting the screen when the slot is filled', () => {
    const plain = render(Home, { props: homeSample })
    expect(plain.queryByTestId('dashboard-home__section')).toBeNull()
    expect(plain.container.querySelector('[data-fit]')).not.toBeNull()
    cleanup()
    const view = render(Home, {
      props: homeSample,
      slots: { default: () => h('h2', 'Traffic overview') }
    })
    const section = view.getByTestId('dashboard-home__section')
    expect(section.textContent).toContain('Traffic overview')
    const panels = view.getByRole('region', { name: 'Resources' })
    expect(
      panels.compareDocumentPosition(section) & globalThis.Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
    expect(view.container.querySelector('[data-fit]')).toBeNull()
    expect(view.getAllByRole('heading', { level: 1 })).toHaveLength(1)
  })

  it('leaves the slot out of the first-access screen', () => {
    const view = render(Home, {
      props: { ...homeSample, workloads: [], applications: [], domains: [], recents: [] },
      slots: { default: () => h('h2', 'Traffic overview') }
    })
    expect(view.queryByTestId('dashboard-home__section')).toBeNull()
  })

  it('renders the rows and figures it is given and nothing else', async () => {
    const view = render(Home, {
      props: {
        userName: 'Jane',
        metrics: { 'data-transferred': { value: 17, delta: null } },
        workloads: [project],
        applications: [],
        domains: [],
        recents: []
      }
    })
    expect(view.container.textContent).toContain('Jane')
    expect(view.container.textContent).not.toContain('Alex')
    expect(view.getByRole('link', { name: /acme-store/ }).getAttribute('href')).toBe(
      '/workloads/9001'
    )
    expect(view.queryByRole('link', { name: /marketing-site/ })).toBeNull()
    await waitFor(() => expect(view.container.textContent).toContain('No domains yet'))
  })

  it('hides a panel passed as null instead of calling it empty, and keeps the grid closed', () => {
    const resource = { ...project, id: '42', name: 'acme-api', href: '/applications/42' }
    const view = render(Home, {
      props: {
        ...homeSample,
        workloads: null,
        applications: [resource],
        domains: null,
        recents: []
      }
    })
    const grid = view.getByRole('region', { name: 'Resources' })
    const headings = Array.from(grid.querySelectorAll('h2')).map((h) => h.textContent?.trim())
    expect(headings).toEqual(expect.arrayContaining(['Applications', 'Recents']))
    expect(headings).not.toContain('Workloads')
    expect(headings).not.toContain('Domains')
    expect(view.container.textContent).not.toContain('No workloads yet')
    expect(view.container.textContent).not.toContain('No domains yet')
    expect(grid.getAttribute('data-columns')).toBe('3')
  })

  it('reads first access from the lists that have a source, ignoring the null ones', () => {
    const view = render(Home, {
      props: { ...homeSample, workloads: null, applications: [], domains: null, recents: [] }
    })
    expect(view.container.textContent).toContain("Let's build something new.")
  })

  it('marks resource rows with their product icon and every Recents row with the history icon', () => {
    const view = render(Home, {
      props: {
        ...homeSample,
        workloads: [project],
        applications: [],
        domains: [],
        recents: [{ ...project, id: '9002', href: '/domains/9002', icon: 'az az-domains' }]
      }
    })
    const icons = view
      .getAllByRole('link', { name: /acme-store/ })
      .map((row) => row.querySelector('i')?.className ?? '')
    expect(icons[0]).toContain('az-workloads')
    expect(icons[1]).toContain('az-history')
    expect(icons[1]).not.toContain('az-domains')
  })

  it('shows the first-access screen when every list is empty, and emits its actions', async () => {
    const view = render(Home, {
      props: { ...homeSample, workloads: [], applications: [], domains: [], recents: [] }
    })
    expect(view.container.textContent).toContain("Let's build something new.")
    await fireEvent.click(view.getByRole('button', { name: 'Create project' }))
    expect(view.emitted('create-project')).toHaveLength(1)
    expect(view.queryByRole('region', { name: 'Set up your coding agent' })).toBeNull()
  })

  it('emits check-domain after the debounce and shows the answer it is given', async () => {
    const view = render(Home, {
      props: {
        ...homeSample,
        workloads: [],
        applications: [],
        domains: [],
        recents: [],
        domainAvailability: { name: 'other.example.com', registered: true }
      }
    })
    await fireEvent.update(view.getByRole('textbox', { name: 'Domain to add' }), 'acme.example.com')
    await waitFor(() => expect(view.emitted('check-domain')).toHaveLength(1), { timeout: 3000 })
    const [event, name] = view.emitted<[Event, string]>('check-domain')[0]
    expect(event).toBeInstanceOf(Event)
    expect(name).toBe('acme.example.com')
    expect(document.body.textContent).toContain('Checking acme.example.com...')
    await view.rerender({
      checkingDomain: true,
      domainAvailability: { name: 'acme.example.com', registered: false }
    })
    expect(document.body.textContent).toContain('Checking acme.example.com...')
    await view.rerender({ checkingDomain: false })
    await waitFor(() =>
      expect(document.body.textContent).toContain('acme.example.com is available.')
    )
  })

  it('reads the domain check to a screen reader and opens a dismissed answer again', async () => {
    const name = 'acme.example.com'
    const view = render(Home, {
      props: { ...homeSample, workloads: [], applications: [], domains: [], recents: [] }
    })
    const field = view.getByRole('textbox', { name: 'Domain to add' })
    const panel = () => document.querySelector('[data-testid="popover-content"]')
    field.focus()
    await fireEvent.update(field, name)
    await waitFor(() => expect(panel()).not.toBeNull())
    expect(announced()).not.toContain('Checking')
    await fireEvent.submit(field.closest('form')!)
    expect(view.emitted('check-domain')).toHaveLength(1)
    expect(announced()).toBe(`Checking ${name}...`)
    await view.rerender({ domainAvailability: { name, registered: true } })
    expect(announced()).toBe(`${name} is already registered. Try another name.`)

    await userEvent.click(field)
    expect(panel()).not.toBeNull()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(panel()).toBeNull())
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(panel()?.textContent).toContain('already registered'))
    expect(view.emitted('check-domain')).toHaveLength(1)

    await view.rerender({ domainAvailability: { name, registered: false } })
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(panel()).toBeNull())
    await userEvent.click(field)
    await waitFor(() => expect(panel()?.textContent).toContain('is available'))
    await waitFor(() => expect(view.getByRole('button', { name: 'Register' })).toBeTruthy())
    expect(document.activeElement).toBe(field)
  })

  it('shows a failed domain check with Try again, which checks once more', async () => {
    const name = 'acme.example.com'
    const view = render(Home, {
      props: { ...homeSample, workloads: [], applications: [], domains: [], recents: [] }
    })
    const field = view.getByRole('textbox', { name: 'Domain to add' })
    await fireEvent.update(field, name)
    await fireEvent.submit(field.closest('form')!)
    await view.rerender({
      domainAvailability: { name, registered: false, error: `Could not check ${name}.` }
    })
    await waitFor(() => expect(announced()).toBe(`Could not check ${name}.`))
    const retry = await view.findByRole('button', { name: 'Try again' })
    expect(view.queryByRole('button', { name: 'Register' })).toBeNull()
    await userEvent.click(retry)
    expect(view.emitted('check-domain')).toHaveLength(2)
    expect(document.activeElement).toBe(field)
  })

  it('never shows the sample while loading, and emits retry', async () => {
    const loading = render(Home, { props: { loading: true } })
    expect(loading.queryByRole('link', { name: /marketing-site/ })).toBeNull()
    expect(loading.container.textContent).not.toContain("Let's build something new.")
    loading.unmount()
    const view = render(Home, { props: { error: 'The API answered 503.' } })
    expect(view.container.textContent).toContain(
      'Could not load your usage and resources. The API answered 503.'
    )
    await fireEvent.click(view.getAllByRole('button', { name: 'Try again' })[0])
    expect(view.emitted('retry')).toHaveLength(1)
  })

  it('moves focus to the heading when Try again removes the alert', async () => {
    const view = render(Home, { props: { error: 'The API answered 503.' } })
    view.getAllByRole('button', { name: 'Try again' })[0]!.focus()
    await view.rerender({ error: '', loading: true })
    await waitFor(() =>
      expect(document.activeElement).toBe(view.getByRole('heading', { level: 1 }))
    )
  })

  it('leaves focus alone when the error clears while it is elsewhere', async () => {
    const view = render(Home, { props: { ...homeSample, error: 'The API answered 503.' } })
    const link = view.getByRole('link', { name: 'View all workloads' })
    link.focus()
    await view.rerender({ error: '' })
    expect(document.activeElement).toBe(link)
  })

  it('reads a rise as bad on an inverse tile', () => {
    const tile = { id: 'errors', label: 'Server errors', unit: '%', hint: 'Responses with a 5xx.' }
    const metrics = { errors: { value: 2, delta: 12 } }
    const severityOf = (inverse: boolean) => {
      const view = render(Home, {
        props: { ...homeSample, tiles: [{ ...tile, inverse }], metrics }
      })
      const severity = view.container
        .querySelector('[data-testid="stat-tile"] [data-severity]')
        ?.getAttribute('data-severity')
      view.unmount()
      return severity
    }
    expect(severityOf(true)).toBe('danger')
    expect(severityOf(false)).toBe('success')
  })

  it('heads the two first-access cards at level 2', () => {
    const none = { workloads: [], applications: [], domains: [], recents: [] }
    const view = render(Home, { props: none })
    expect(view.getAllByRole('heading', { level: 2 })).toHaveLength(2)
    expect(view.queryByRole('heading', { level: 3 })).toBeNull()
  })

  it('marks its root for check --url', () => {
    const view = render(Home, { props: homeSample })
    expect(view.container.querySelector('[data-block="dashboard/dashboard-home"]')).toBeTruthy()
  })
})
