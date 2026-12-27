import { cleanup, fireEvent, render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'

import DashboardAlerts from '../../../../blocks/dashboard/dashboard-alerts/dashboard-alerts.vue'
import OpenAlertTable from '../../../../blocks/dashboard/dashboard-alerts/parts/open-alert-table.vue'
import AlertsDashboardEmpty from '../../../../blocks/dashboard/dashboard-alerts/variants/empty.vue'
import { alertsSample } from './sample-props'

afterEach(() => cleanup())

describe('dashboard/dashboard-alerts', () => {
  it('renders the records it is given and nothing else', async () => {
    const view = render(DashboardAlerts, {
      props: {
        kpis: { open: { value: 7, delta: null } },
        openByLevel: [{ id: 'high', count: 7 }],
        entities: [
          { id: 'e1', name: 'jane.doe', type: 'User', score: 70, level: 'high', alerts: 7 }
        ],
        alerts: [
          {
            id: 'a1',
            level: 'high',
            rank: 4,
            title: 'Acme token leaked',
            entity: 'jane.doe',
            opened: '2026-11-10T08:00:00Z',
            status: 'open'
          }
        ]
      }
    })
    await waitFor(() => expect(view.container.textContent).toContain('Acme token leaked'))
    expect(view.container.textContent).toContain('jane.doe')
    expect(view.container.textContent).toContain('100%')
    expect(view.container.textContent).not.toContain('ava.wilson')
  })

  it('rewords the page through labels', () => {
    const view = render(DashboardAlerts, {
      props: {
        ...alertsSample,
        labels: {
          title: 'Alertas',
          openBySeverity: 'Abertos por severidade',
          highestRisk: 'Maior risco'
        }
      }
    })
    expect(view.container.textContent).toContain('Alertas')
    expect(view.container.textContent).toContain('Abertos por severidade')
    expect(view.getByRole('table', { name: /Maior risco/ })).toBeTruthy()
    expect(view.container.textContent).toContain('Alerts per day')
  })

  it('reads the status words from the catalog and formats the opened time', async () => {
    const view = render(OpenAlertTable, {
      props: {
        alerts: [
          {
            id: 'a1',
            level: 'high',
            rank: 4,
            title: 'Acme token leaked',
            entity: 'jane.doe',
            opened: '2026-11-10T08:00:00Z',
            status: 'investigating'
          }
        ],
        labels: { statusInvestigating: 'Em análise' }
      }
    })
    await waitFor(() => expect(view.container.textContent).toContain('Em análise'))
    expect(view.container.textContent).not.toContain('investigating')
    const time = view.container.querySelector('[data-testid="table-cell-time__time"]')
    expect(time?.getAttribute('datetime')).toBe('2026-11-10T08:00:00.000Z')
  })

  it('takes the chart days as periods', () => {
    const view = render(DashboardAlerts, { props: { ...alertsSample, periods: [], series: [] } })
    expect(view.container.textContent).toContain('No alerts in this period')
  })

  it('shows one page-level empty state with a next step, and zeros in the tiles', async () => {
    const view = render(AlertsDashboardEmpty)
    const empty = view.container.querySelector('[data-testid="dashboard-alerts__empty"]')!
    expect(empty.textContent).toContain('No alerts in the last 30 days')
    expect(view.container.textContent).not.toContain('No entities at risk yet')
    expect(view.container.textContent).not.toContain('ava.wilson')
    const values = [...view.container.querySelectorAll('[data-testid="stat-tile__value"]')]
    expect(values.map((value) => value.textContent?.trim())).toEqual(['0', '0', '0', '0%'])
    await fireEvent.click(view.getByRole('button', { name: 'Show the last 90 days' }))
    await waitFor(() => expect(empty.textContent).toContain('No alerts in the last 90 days'))
  })

  it('loads Highest risk with as many skeleton rows as it shows, and tiles that keep their delta line', async () => {
    const loaded = render(DashboardAlerts, { props: alertsSample })
    const tableOf = (root: HTMLElement) =>
      within(root).getByRole('table', { name: /Highest risk/ }) as HTMLElement
    const bodyRows = (table: HTMLElement) =>
      table.querySelectorAll('[data-testid="table-body"] [data-testid="table-row"]').length
    const shown = await waitFor(() => {
      const count = bodyRows(tableOf(loaded.container as HTMLElement))
      expect(count).toBeGreaterThan(0)
      return count
    })
    loaded.unmount()
    const loading = render(DashboardAlerts, { props: { loading: true } })
    const skeletonRows = () =>
      within(tableOf(loading.container as HTMLElement))
        .getByTestId('data-table-skeleton')
        .querySelectorAll('[data-testid="table-row"]').length
    await waitFor(() => expect(skeletonRows()).toBe(shown))
    expect(shown).toBe(6)
    const tile = loading.container.querySelector('[data-testid="stat-tile"]')!
    expect(tile.querySelectorAll('[data-testid="skeleton"]').length).toBe(1)
  })

  it('filters Open alerts by the query it is given, and clears it from the no-match state', async () => {
    const view = render(DashboardAlerts, {
      props: {
        ...alertsSample,
        filterable: true,
        query: {
          tokens: [{ propertyKey: 'entity', operator: '=', value: 'reporting-api' }],
          operation: 'and'
        }
      }
    })
    const table = () => view.getByRole('table', { name: /Open alerts/ })
    const rows = () => table().querySelectorAll('[data-testid="table-body"] tr').length
    await waitFor(() => expect(table().textContent).toContain('reporting-api'))
    expect(table().textContent).not.toContain('laptop-0418')
    expect(rows()).toBe(1)
    await view.rerender({
      query: {
        tokens: [{ propertyKey: 'level', operator: '=', value: 'none' }],
        operation: 'and'
      }
    })
    await waitFor(() => expect(view.container.textContent).toContain('No matching alerts'))
    await fireEvent.click(view.getByRole('button', { name: 'Clear filters' }))
    expect(view.emitted()['update:query']?.at(-1)).toEqual([{ tokens: [], operation: 'and' }])
    await waitFor(() => expect(table().textContent).toContain('laptop-0418'))
  })

  it('shows no filter unless it is filterable', () => {
    const view = render(DashboardAlerts, { props: alertsSample })
    expect(view.container.querySelector('[data-testid="property-filter"]')).toBeNull()
  })

  it('hides the sample while loading', () => {
    const view = render(DashboardAlerts, { props: { loading: true } })
    expect(view.container.querySelector('[aria-busy="true"]')).not.toBeNull()
    expect(view.container.textContent).not.toContain('ava.wilson')
  })

  it('names each region in its error alert and emits retry', async () => {
    const view = render(DashboardAlerts, { props: { error: 'The API answered 503.' } })
    expect(view.container.textContent).toContain('Could not load the alerts. The API answered 503.')
    expect(view.container.textContent).not.toContain('ava.wilson')
    await fireEvent.click(view.getAllByRole('button', { name: 'Try again' })[0])
    expect(view.emitted('retry')).toHaveLength(1)
  })

  it('lets the ghost period trigger size to its label instead of a fixed box', () => {
    const view = render(DashboardAlerts, { props: alertsSample })
    const wrapper = view.getByRole('combobox', { name: 'Period' }).closest('div.shrink-0')
    expect(wrapper).not.toBeNull()
    expect(wrapper!.className).not.toMatch(/\bw-(?:\d|full)/)
  })

  it('emits the period the reader picks', async () => {
    const view = render(DashboardAlerts, { props: alertsSample })
    await userEvent.click(view.getByRole('combobox', { name: 'Period' }))
    const option = await waitFor(() => {
      const found = Array.from(document.querySelectorAll('[role="option"]')).find(
        (node) => node.textContent?.trim() === 'Last 7 days'
      )
      if (!found) throw new Error('no option')
      return found as HTMLElement
    })
    await userEvent.click(option)
    await waitFor(() => expect(view.emitted('update:period')?.[0]).toEqual(['7d']))
  })

  it('stacks the Open alerts rows as cards on a phone instead of scrolling sideways', async () => {
    const host = document.createElement('div')
    host.style.width = '360px'
    document.body.appendChild(host)
    const view = render(OpenAlertTable, {
      props: {
        alerts: [
          {
            id: 'a1',
            level: 'high',
            rank: 4,
            title: 'Acme token leaked',
            entity: 'jane.doe',
            opened: '2026-11-10T08:00:00Z',
            status: 'open'
          }
        ]
      },
      container: host
    })
    await waitFor(() =>
      expect(view.getByTestId('data-table').hasAttribute('data-stacked')).toBe(true)
    )
    host.remove()
  })

  it('reads a count of 0 on every level as no open alerts, never NaN%', async () => {
    const levels = [
      { id: 'critical' as const, count: 0 },
      { id: 'high' as const, count: 0 }
    ]
    const view = render(DashboardAlerts, { props: { ...alertsSample, openByLevel: levels } })
    expect(view.container.textContent).not.toContain('NaN')
    await waitFor(() => expect(view.container.textContent).toContain('No open alerts'))
    cleanup()
    const quiet = render(DashboardAlerts, {
      props: {
        ...alertsSample,
        kpis: {},
        series: [],
        openByLevel: levels,
        types: [],
        entities: [],
        alerts: []
      }
    })
    expect(quiet.getByTestId('dashboard-alerts__empty')).toBeTruthy()
  })
})
