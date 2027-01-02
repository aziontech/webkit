import { cleanup, fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'

import DashboardExecutiveSummary from '../../../../blocks/dashboard/dashboard-executive-summary/dashboard-executive-summary.vue'
import { trendMinimum } from '../../../../blocks/dashboard/dashboard-executive-summary/executive-summary-metrics'
import { sampleNotes } from '../../../../blocks/dashboard/dashboard-executive-summary/sample'
import ExecutiveSummaryEmpty from '../../../../blocks/dashboard/dashboard-executive-summary/variants/empty.vue'
import { useToastRegion } from '../../toast-region'
import { executiveSample } from './sample-props'

useToastRegion()

afterEach(() => cleanup())

describe('dashboard/dashboard-executive-summary', () => {
  it('renders the records it is given and nothing else', async () => {
    const view = render(DashboardExecutiveSummary, {
      props: {
        goals: [
          {
            id: 'signups',
            label: 'Acme sign-ups',
            current: 40,
            target: 50,
            format: 'score',
            status: { label: 'At risk', severity: 'warning' }
          }
        ],
        notes: [
          {
            id: 'n1',
            author: 'Jane Doe',
            initials: 'JD',
            role: 'Head of Sales',
            date: '2026-09-30',
            dateLabel: 'Sep 30, 2026',
            body: 'Sign-ups slowed in September.'
          }
        ]
      }
    })
    await waitFor(() => expect(view.container.textContent).toContain('Acme sign-ups'))
    const meter = view.getByRole('meter', { name: 'Acme sign-ups' })
    expect(meter.closest('[data-slot="meter"]')?.getAttribute('data-severity')).toBe('warning')
    expect(meter.getAttribute('aria-valuetext')).toContain('At risk')
    expect(view.container.textContent).toContain('Sign-ups slowed in September.')
    expect(view.container.textContent).not.toContain('Enterprise deals closed')
    expect(view.container.textContent).not.toContain('Emma Wilson')
  })

  it('writes Cost per request in dollars, like Revenue', async () => {
    const view = render(DashboardExecutiveSummary, { props: executiveSample })
    const tile = Array.from(view.container.querySelectorAll('[data-testid="stat-tile"]')).find(
      (node) => node.textContent?.includes('Cost per request')
    ) as HTMLElement
    await waitFor(() =>
      expect(tile.querySelector('[data-testid="stat-tile__value"]')?.textContent).toContain(
        '$0.0022'
      )
    )
  })

  it('gives every sample note the initials of its author', () => {
    for (const note of sampleNotes) {
      const initials = note.author
        .split(' ')
        .map((word) => word[0])
        .join('')
      expect(note.initials).toBe(initials)
    }
  })

  it('emits export and downloads the quarter', async () => {
    const view = render(DashboardExecutiveSummary, { props: executiveSample })
    await fireEvent.click(view.getByRole('button', { name: 'Export' }))
    expect(view.emitted('export')).toHaveLength(1)
    await waitFor(() =>
      expect(document.body.textContent).toContain('executive-summary-2026-q3.csv')
    )
  })

  it('takes its quarters as data and names them through their labels', async () => {
    const view = render(DashboardExecutiveSummary, {
      props: {
        ...executiveSample,
        quarter: '2026-t3',
        quarters: [
          { value: '2026-t4', label: 'T4 2026' },
          { value: '2026-t3', label: 'T3 2026' }
        ],
        kpis: {},
        goals: [],
        periods: [],
        trends: {},
        notes: []
      }
    })
    expect(view.getByRole('combobox', { name: 'Quarter' }).textContent).toContain('T3 2026')
    const empty = view.getByTestId('dashboard-executive-summary__empty')
    expect(empty.textContent).toContain('No results reported for T3 2026')
    await fireEvent.click(view.getByRole('button', { name: 'Show T4 2026' }))
    expect(view.emitted('update:quarter')?.at(-1)).toEqual(['2026-t4'])
  })

  it('names the quarter when nothing was reported and disables Export', () => {
    const view = render(ExecutiveSummaryEmpty)
    const empty = view.container.querySelector(
      '[data-testid="dashboard-executive-summary__empty"]'
    )!
    expect(empty.textContent).toContain('No results reported for Q3 2025')
    expect(view.container.textContent).not.toContain('No goal results for Q3 2025')
    expect(view.getByRole('button', { name: 'Show Q4 2025' })).toBeTruthy()
    expect((view.getByRole('button', { name: 'Export' }) as HTMLButtonElement).disabled).toBe(true)
  })

  it('names each card in its error alert and emits retry', async () => {
    const view = render(DashboardExecutiveSummary, {
      props: { error: 'The API answered 503.', quarter: '2026-q2' }
    })
    expect(view.container.textContent).toContain(
      'Could not load the executive summary. The API answered 503.'
    )
    await fireEvent.click(view.getAllByRole('button', { name: 'Try again' })[0])
    expect(view.emitted('retry')).toHaveLength(1)
  })

  it('rewords the page and its cards through labels', () => {
    const view = render(DashboardExecutiveSummary, {
      props: {
        ...executiveSample,
        labels: { title: 'Resumo executivo', commentary: 'Comentários', export: 'Exportar' }
      }
    })
    expect(view.container.textContent).toContain('Resumo executivo')
    expect(view.container.textContent).toContain('Comentários')
    expect(view.getByRole('button', { name: 'Exportar' })).toBeTruthy()
    expect(view.container.textContent).toContain('Net revenue retention')
  })

  it('lowers a trend minimum so no value draws below the plot', () => {
    expect(trendMinimum(100, 'percentage', [106, 112])).toBe(100)
    expect(trendMinimum(100, 'percentage', [96, null, 98])).toBe(95)
    expect(trendMinimum(0, 'score', [-12, 4])).toBe(-20)
    expect(trendMinimum(99.8, 'uptime', [99.95, 99.52])).toBe(99.5)
    expect(trendMinimum(99.8, 'uptime', [99.5])).toBe(99.5)
    expect(trendMinimum(100, 'percentage', [])).toBe(100)
  })

  it('draws a retention under 100% above the axis start', async () => {
    const view = render(DashboardExecutiveSummary, {
      props: {
        ...executiveSample,
        periods: ['Jul', 'Aug', 'Sep'],
        trends: { retention: { values: [96, 97, 98], change: null } }
      }
    })
    await waitFor(() => expect(view.container.textContent).toContain('95%'))
    expect(view.container.textContent).not.toContain('101%')
  })
})
