import { cleanup, fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'

import ScanResults, {
  type ScanResultsSubmission
} from '../../../../blocks/dashboard/dashboard-scan-results/dashboard-scan-results.vue'

afterEach(() => cleanup())

const submission: ScanResultsSubmission = {
  id: 'submission-acme',
  name: 'acme-contract.pdf',
  verdict: 'clean',
  category: 'Document',
  score: 2,
  type: 'PDF',
  size: 120000,
  source: 'upload',
  submitter: 'jane.doe',
  lastSeen: '2026-11-10T14:00:00Z'
}

describe('dashboard/dashboard-scan-results', () => {
  it('renders the sample when no data is passed', () => {
    const view = render(ScanResults)
    expect(view.getByRole('heading', { level: 1, name: 'Scan results' })).toBeTruthy()
    expect(view.container.textContent).toContain('quarterly-report.pdf')
  })

  it('renders the submissions it is given instead of the sample', () => {
    const view = render(ScanResults, { props: { submissions: [submission] } })
    expect(view.container.textContent).toContain('acme-contract.pdf')
    expect(view.container.textContent).not.toContain('quarterly-report.pdf')
  })

  it('formats the last-seen time for the locale instead of printing the raw string', async () => {
    const view = render(ScanResults, { props: { submissions: [submission] } })
    const time = await waitFor(() => {
      const found = view.container.querySelector('[data-testid="table-cell-time__time"]')
      if (!found) throw new Error('no time')
      return found
    })
    expect(time.getAttribute('datetime')).toBe('2026-11-10T14:00:00.000Z')
    expect(view.container.textContent).not.toContain('2026-11-10T14:00:00Z')
  })

  it('shows each size through FileSize, with the byte count as its machine value', () => {
    const view = render(ScanResults, { props: { submissions: [submission] } })
    const size = view.container.querySelector('[data-slot="file-size"]')
    expect(size?.tagName).toBe('DATA')
    expect(size?.getAttribute('value')).toBe('120000')
  })

  it('shows one empty state when there are no submissions', () => {
    const view = render(ScanResults, { props: { submissions: [] } })
    expect(view.container.textContent).toContain('No items yet')
    expect(view.queryByRole('textbox', { name: 'Search by name or submitter' })).toBeNull()
  })

  it('rewords its title, cards and filters through labels', () => {
    const view = render(ScanResults, {
      props: {
        labels: { title: 'Resultados da análise', verdicts: 'Vereditos', statusFilter: 'Situação' }
      }
    })
    expect(view.getByRole('heading', { level: 1, name: 'Resultados da análise' })).toBeTruthy()
    expect(view.container.textContent).toContain('Vereditos')
    expect(view.getByRole('combobox', { name: 'Situação' })).toBeTruthy()
    expect(view.container.textContent).toContain('Held and flagged')
  })

  it('emits refresh from the page heading', async () => {
    const view = render(ScanResults)
    await fireEvent.click(view.getByRole('button', { name: 'Refresh' }))
    expect(view.emitted('refresh')).toHaveLength(1)
  })

  it('names what failed in each card and emits retry', async () => {
    const view = render(ScanResults, { props: { error: 'Check your connection and retry.' } })
    expect(view.container.textContent).toContain(
      "Couldn't load the scan results. Check your connection and retry."
    )
    expect(view.container.textContent).not.toContain('quarterly-report.pdf')
    await fireEvent.click(view.getAllByRole('button', { name: 'Retry' })[0])
    expect(view.emitted('retry')).toHaveLength(1)
  })

  it('stacks each submission as a card on a phone instead of scrolling sideways', async () => {
    const host = document.createElement('div')
    host.style.width = '360px'
    document.body.appendChild(host)
    const view = render(ScanResults, { props: { submissions: [submission] }, container: host })
    await waitFor(() =>
      expect(view.getByTestId('data-table').hasAttribute('data-stacked')).toBe(true)
    )
    host.remove()
  })
})
