import { cleanup, fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { ANALYTICS_COPY } from '../../../../blocks/dashboard/dashboard-analytics/analytics-copy'
import type { Period, Product } from '../../../../blocks/dashboard/dashboard-analytics/metrics-data'
import { statusClassProperties } from '../../../../blocks/dashboard/dashboard-analytics/metrics-data'
import MetricsPage from '../../../../blocks/dashboard/dashboard-analytics/parts/metrics-page.vue'
import SearchTable from '../../../../blocks/dashboard/dashboard-analytics/parts/search-table.vue'
import { metricsSample } from './sample-props'

afterEach(() => cleanup())

type View = ReturnType<typeof render>

const openMenu = async (view: View, card: string) => {
  await fireEvent.click(view.getByRole('button', { name: `More options for ${card}` }))
  await waitFor(() => expect(document.querySelector('[role="menu"]')).not.toBeNull())
}

const menuItem = (name: string) =>
  [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((item) =>
    item.textContent?.includes(name)
  )!

const period: Period = {
  value: '1h',
  label: 'Last hour',
  begin: '2026-12-06T10:00:00',
  end: '2026-12-06T11:00:00',
  comparison: 'vs previous hour'
}

const product: Product = {
  id: 'edge',
  label: 'Edge',
  description: 'Traffic of every edge application.',
  dataset: 'workloadMetrics',
  measure: 'requests',
  tiles: [
    { id: 'requests', label: 'Requests', description: '', format: 'count' },
    {
      id: 'errors',
      label: 'Errors',
      description: 'Requests that failed.',
      format: 'count'
    }
  ],
  panels: [
    {
      id: 'requests',
      title: 'Requests',
      hint: '',
      aggregation: 'Sum',
      format: 'count',
      form: 'area',
      series: [{ id: 'requests', name: 'Requests' }]
    }
  ]
}

describe('dashboard/dashboard-analytics Metrics', () => {
  it('renders the products, periods and figures it is given and nothing else', () => {
    const view = render(MetricsPage, {
      props: {
        products: [product],
        periods: [period],
        period: '1h',
        product: 'edge',
        data: {
          labels: ['10:00', '10:30'],
          tiles: { requests: { value: 4200, delta: 5, trend: [1, 2] } },
          panels: { requests: [{ id: 'requests', name: 'Requests', values: [10, 20] }] },
          breakdowns: {}
        }
      }
    })
    expect(view.getByRole('tab', { name: 'Edge' })).toBeTruthy()
    expect(view.queryByRole('tab', { name: 'Functions' })).toBeNull()
    expect(view.container.textContent).toContain('4.2K')
    expect(view.container.textContent).not.toContain('Data transferred')
  })

  it('emits view-events with the product, period and filter tokens on screen', async () => {
    const view = render(MetricsPage, { props: { ...metricsSample, period: '1h' } })
    await fireEvent.click(view.getByTestId('metrics-page__view-events'))
    const [event, filters] = view.emitted<unknown[]>('view-events')![0]!
    expect(event).toBeInstanceOf(MouseEvent)
    expect(filters).toEqual({
      product: 'applications',
      view: 'overview',
      period: '1h',
      range: null,
      filters: { tokens: [], operation: 'and' }
    })
  })

  it('binds the filter bar tokens to v-model:filters', () => {
    const view = render(MetricsPage, {
      props: {
        ...metricsSample,
        filters: {
          tokens: [{ propertyKey: 'domain', operator: '=', value: 'api.example.com' }],
          operation: 'and'
        }
      }
    })
    expect(view.getByTestId('metrics-page__filters').textContent).toContain('api.example.com')
  })

  it('filters a breakdown table by status class through its property filter', () => {
    const view = render(SearchTable, {
      props: {
        rows: [
          { id: 'ok', status: '200', statusClass: '2', requests: 10 },
          { id: 'down', status: '503', statusClass: '5', requests: 2 }
        ],
        columns: [{ id: 'status', accessorKey: 'status', header: 'Status' }],
        filterLabel: 'Filter status codes',
        formatCount: String,
        filterProperties: statusClassProperties(ANALYTICS_COPY),
        query: {
          tokens: [{ propertyKey: 'statusClass', operator: '=', value: '5' }],
          operation: 'and'
        }
      }
    })
    expect(view.getByRole('combobox', { name: 'Filter status codes' })).toBeTruthy()
    expect(view.container.textContent).toContain('503')
    expect(view.container.textContent).not.toContain('200')
  })

  it('offers Custom range in the Period Select and shows a range picker for it', async () => {
    const view = render(MetricsPage, { props: { ...metricsSample, period: 'custom' } })
    await waitFor(() => expect(view.getByTestId('period-header__range')).toBeTruthy())
    expect(view.getByRole('combobox', { name: 'Period' }).textContent).toContain('Custom range')
  })

  it('shows a filter bar of the fields it is given, and hides it with none', () => {
    const view = render(MetricsPage, { props: metricsSample })
    expect(view.getByRole('combobox', { name: 'Filter Applications metrics' })).toBeTruthy()
    view.unmount()
    const bare = render(MetricsPage, { props: { ...metricsSample, filterProperties: [] } })
    expect(bare.queryByRole('combobox', { name: /Filter .* metrics/ })).toBeNull()
  })

  it('never shows the sample while loading or failed, and emits retry', async () => {
    const view = render(MetricsPage, { props: { error: 'The API answered 503.' } })
    expect(view.getByTestId('metrics-page__error').textContent).toContain('The API answered 503.')
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('retry')).toHaveLength(1)
  })

  it('hides a card Hint when the panel has none', () => {
    const view = render(MetricsPage, {
      props: { products: [product], periods: [period], period: '1h', product: 'edge' }
    })
    expect(
      view.container.querySelectorAll('[data-testid="metric-card__aggregation"]')
    ).toHaveLength(1)
    expect(view.container.querySelectorAll('[data-testid="hint"]')).toHaveLength(1)
  })

  it('marks its root and reads its strings from labels', () => {
    const view = render(MetricsPage, {
      props: {
        ...metricsSample,
        labels: { viewInEvents: 'Abrir em Events', realTimeMetrics: 'Métricas' }
      }
    })
    expect(
      view.container.querySelector('[data-block="dashboard/dashboard-analytics"]')
    ).toBeTruthy()
    expect(view.getByTestId('metrics-page__view-events').textContent).toContain('Abrir em Events')
    expect(view.container.textContent).toContain('Métricas')
  })

  it('shows quiet cards with no empty copy when the request failed', async () => {
    const view = render(MetricsPage, {
      props: { error: 'The API answered 503.', view: 'status-codes' }
    })
    expect(view.container.textContent).not.toContain('No traffic yet')
    expect(view.container.textContent).not.toContain('No matching rows')
    expect(view.container.querySelectorAll('[data-slot="unavailable-band"]')).toHaveLength(2)
    await openMenu(view, 'Status codes')
    expect(menuItem('Download CSV').getAttribute('aria-disabled')).toBe('true')
  })

  it('reads a loaded breakdown with no rows as no traffic, not as a filter miss', () => {
    const view = render(MetricsPage, {
      props: {
        ...metricsSample,
        view: 'status-codes',
        data: { labels: [], tiles: {}, panels: {}, breakdowns: { 'status-upstream': [] } }
      }
    })
    expect(view.container.textContent).toContain('No traffic yet')
    expect(view.container.textContent).not.toContain('No matching rows')
  })

  it('copies the query of the panel it was asked for, over the custom range', async () => {
    const copied = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
    const view = render(MetricsPage, {
      props: {
        ...metricsSample,
        period: 'custom',
        range: {
          type: 'absolute',
          start: '2026-12-01T00:00:00.000Z',
          end: '2026-12-03T00:00:00.000Z'
        }
      }
    })
    expect(view.container.textContent).toContain('vs previous period')
    expect(view.container.textContent).not.toContain('vs previous 24 hours')
    await openMenu(view, 'Data transferred')
    await fireEvent.click(menuItem('Copy query'))
    await waitFor(() => expect(copied).toHaveBeenCalledTimes(1))
    expect(copied.mock.calls[0]![0]).toContain('sum: bytesSent')
    expect(copied.mock.calls[0]![0]).toContain(
      'begin: "2026-12-01T00:00:00", end: "2026-12-03T00:00:00"'
    )
    await openMenu(view, 'Status codes')
    await fireEvent.click(menuItem('Copy query'))
    await waitFor(() => expect(copied).toHaveBeenCalledTimes(2))
    expect(copied.mock.calls[1]![0]).toContain('groupBy: [ts, status]')
    copied.mockRestore()
  })

  it('disables Copy query on a figure the API has no field for', async () => {
    const view = render(MetricsPage, { props: { ...metricsSample, product: 'functions' } })
    await openMenu(view, 'Errors')
    expect(menuItem('Copy query').getAttribute('aria-disabled')).toBe('true')
  })
})
