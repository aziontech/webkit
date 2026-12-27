import { cleanup, fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'

import ScanResults, {
  type ScanResultsSubmission
} from '../../../../blocks/dashboard/dashboard-scan-results/dashboard-scan-results.vue'
import { scanSample } from './sample-props'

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
    const view = render(ScanResults, { props: scanSample })
    expect(view.getByRole('heading', { level: 1, name: 'Scan results' })).toBeTruthy()
    expect(view.container.textContent).toContain('quarterly-report.pdf')
  })

  it('renders the submissions it is given and nothing else', () => {
    const view = render(ScanResults, { props: { submissions: [submission] } })
    expect(view.container.textContent).toContain('acme-contract.pdf')
    expect(view.container.textContent).not.toContain('quarterly-report.pdf')
  })

  it('formats the last-seen time for the locale instead of printing the raw string', async () => {
    const view = render(ScanResults, { props: { ...scanSample, submissions: [submission] } })
    const time = await waitFor(() => {
      const found = view.container.querySelector('[data-testid="table-cell-time__time"]')
      if (!found) throw new Error('no time')
      return found
    })
    expect(time.getAttribute('datetime')).toBe('2026-11-10T14:00:00.000Z')
    expect(view.container.textContent).not.toContain('2026-11-10T14:00:00Z')
  })

  it('shows each size through FileSize, with the byte count as its machine value', () => {
    const view = render(ScanResults, { props: { ...scanSample, submissions: [submission] } })
    const size = view.container.querySelector('[data-slot="file-size"]')
    expect(size?.tagName).toBe('DATA')
    expect(size?.getAttribute('value')).toBe('120000')
  })

  it('shows one empty state when there are no submissions', () => {
    const view = render(ScanResults, { props: { ...scanSample, submissions: [] } })
    expect(view.container.textContent).toContain('No items yet')
    expect(view.queryByRole('combobox', { name: 'Filter submissions' })).toBeNull()
  })

  it('filters the submissions with the property filter and clears to the full set', async () => {
    const other: ScanResultsSubmission = {
      ...submission,
      id: 'submission-held',
      name: 'pending-invoice.zip',
      verdict: 'pending',
      submitter: 'sam.lee'
    }
    const view = render(ScanResults, { props: { ...scanSample, submissions: [submission, other] } })
    const input = view.getByRole('combobox', { name: 'Filter submissions' })
    await fireEvent.update(input, 'invoice')
    await fireEvent.keyDown(input, { key: 'Enter' })
    await waitFor(() => expect(view.container.textContent).not.toContain('acme-contract.pdf'))
    expect(view.container.textContent).toContain('pending-invoice.zip')
  })

  it('opens with the default search as a free-text token and shows no match', async () => {
    const view = render(ScanResults, { props: { ...scanSample, defaultSearch: 'kubernetes' } })
    await waitFor(() => expect(view.container.textContent).toContain('No matching items'))
    await fireEvent.click(view.getByRole('button', { name: 'Clear filters' }))
    await waitFor(() => expect(view.container.textContent).toContain('quarterly-report.pdf'))
  })

  it('narrows the submissions to the bound query and writes a cleared filter back', async () => {
    const flagged: ScanResultsSubmission = {
      ...submission,
      id: 'submission-flagged',
      name: 'macro-report.xlsm',
      verdict: 'flagged'
    }
    const view = render(ScanResults, {
      props: {
        ...scanSample,
        submissions: [submission, flagged],
        query: {
          tokens: [{ propertyKey: 'verdict', operator: '=', value: 'flagged' }],
          operation: 'and'
        }
      }
    })
    const region = view.getByRole('region', { name: 'Submissions' })
    expect(region.textContent).toContain('macro-report.xlsm')
    expect(region.textContent).not.toContain('acme-contract.pdf')
    await fireEvent.click(view.getByRole('button', { name: 'Clear filters' }))
    expect(view.emitted<unknown[]>('update:query')?.at(-1)?.[0]).toMatchObject({ tokens: [] })
  })

  it('rewords its title, cards and filters through labels', () => {
    const view = render(ScanResults, {
      props: {
        ...scanSample,
        labels: {
          title: 'Resultados da análise',
          verdicts: 'Vereditos',
          filterSubmissions: 'Filtrar envios'
        }
      }
    })
    expect(view.getByRole('heading', { level: 1, name: 'Resultados da análise' })).toBeTruthy()
    expect(view.container.textContent).toContain('Vereditos')
    expect(view.getAllByLabelText('Filtrar envios').length).toBeGreaterThan(0)
    expect(view.container.textContent).toContain('Held and flagged')
  })

  it('emits refresh from the page heading', async () => {
    const view = render(ScanResults, { props: scanSample })
    await fireEvent.click(view.getByRole('button', { name: 'Refresh' }))
    expect(view.emitted('refresh')).toHaveLength(1)
  })

  it('names what failed in each card and emits retry', async () => {
    const view = render(ScanResults, { props: { error: 'Check your connection and retry.' } })
    expect(view.container.textContent).toContain(
      'Could not load the scan results. Check your connection and retry.'
    )
    expect(view.container.textContent).not.toContain('quarterly-report.pdf')
    await fireEvent.click(view.getAllByRole('button', { name: 'Try again' })[0])
    expect(view.emitted('retry')).toHaveLength(1)
  })

  it('stacks each submission as a card on a phone instead of scrolling sideways', async () => {
    const host = document.createElement('div')
    host.style.width = '360px'
    document.body.appendChild(host)
    const view = render(ScanResults, {
      props: { ...scanSample, submissions: [submission] },
      container: host
    })
    await waitFor(() =>
      expect(view.getByTestId('data-table').hasAttribute('data-stacked')).toBe(true)
    )
    host.remove()
  })
})
