import { cleanup, fireEvent, render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'

import DashboardAnalytics from '../../../../blocks/dashboard/dashboard-analytics/dashboard-analytics.vue'
import MetricCard from '../../../../blocks/dashboard/dashboard-analytics/parts/metric-card.vue'
import OverviewPage from '../../../../blocks/dashboard/dashboard-analytics/parts/overview-page.vue'
import { analyticsSample, overviewSample } from './sample-props'

afterEach(() => cleanup())

describe('dashboard/dashboard-analytics MetricsOverview', () => {
  it('emits refresh and fakes no reload of its own', async () => {
    const view = render(OverviewPage, { props: overviewSample })
    await fireEvent.click(view.getByRole('button', { name: 'Refresh metrics' }))
    expect(view.emitted('refresh')).toHaveLength(1)
    expect(view.container.querySelector('[data-refetching]')).toBeNull()
  })

  it('opens Top hosts with the default search as a filter token and clears it', async () => {
    const view = render(DashboardAnalytics, {
      props: { ...analyticsSample, defaultSearch: 'kubernetes' }
    })
    await waitFor(() => expect(view.container.textContent).toContain('No matching rows'))
    await fireEvent.click(await view.findByRole('button', { name: 'Clear filters' }))
    await waitFor(() => expect(view.container.textContent).not.toContain('No matching rows'))
  })

  it('holds the charts while the page passes refetching', () => {
    const view = render(OverviewPage, { props: { ...overviewSample, refetching: true } })
    expect(view.container.querySelectorAll('[data-refetching]').length).toBeGreaterThan(0)
  })

  it('writes the aggregation as muted text, not a tag that looks like a button', () => {
    const view = render(MetricCard, {
      props: { span: 6, title: 'Requests', hint: 'Requests served.' }
    })
    const aggregation = view.container.querySelector('[data-testid="metric-card__aggregation"]')!
    expect(aggregation.textContent?.trim()).toBe('Sum')
    expect(aggregation.closest('[data-testid="tag"]')).toBeNull()
    expect(view.container.querySelector('.az-calculator')).toBeNull()
  })

  it('opens Status codes as stacked bars', () => {
    const view = render(DashboardAnalytics, { props: analyticsSample })
    const forms = view.getByRole('radiogroup', {
      name: 'Chart form for Status codes',
      hidden: true
    })
    expect(
      within(forms).getByRole('radio', { name: 'Bar', hidden: true }).getAttribute('aria-checked')
    ).toBe('true')
  })

  it('renames its titles, menus and load error through labels', () => {
    const labels = {
      title: 'Análises',
      requestsOverTime: 'Requisições ao longo do tempo',
      retry: 'Tentar de novo'
    }
    const view = render(DashboardAnalytics, { props: { ...analyticsSample, labels } })
    expect(view.container.textContent).toContain('Análises')
    expect(view.container.textContent).toContain('Requisições ao longo do tempo')
    expect(view.container.textContent).toContain('Top hosts')
    cleanup()
    const failed = render(DashboardAnalytics, { props: { labels, error: 'Timed out.' } })
    expect(failed.getByRole('button', { name: 'Tentar de novo' })).toBeTruthy()
  })

  it('holds the card opened by default while loading, and keeps it closed after a failure', async () => {
    const view = render(DashboardAnalytics, {
      props: { defaultExpanded: 'requests', loading: true }
    })
    const dialog = await view.findByRole('dialog')
    expect(dialog.textContent).not.toContain('No traffic yet')
    await view.rerender({ loading: false, error: 'The API answered 503.' })
    await waitFor(() => expect(view.queryByRole('dialog')).toBeNull())
    await view.rerender({ error: '' })
    expect(await view.findByRole('dialog')).toBeTruthy()
  })
})
