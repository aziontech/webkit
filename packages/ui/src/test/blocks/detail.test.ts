import { cleanup, render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'

import DnsZoneEmpty from '../../../blocks/detail/detail-dns-zone/variants/empty.vue'
import DnsZoneError from '../../../blocks/detail/detail-dns-zone/variants/error.vue'
import DnsZoneLoading from '../../../blocks/detail/detail-dns-zone/variants/loading.vue'
import DomainsCardEmpty from '../../../blocks/detail/detail-domains-card/variants/empty.vue'
import DomainsCardError from '../../../blocks/detail/detail-domains-card/variants/error.vue'
import DomainsCardLoading from '../../../blocks/detail/detail-domains-card/variants/loading.vue'
import { useToastRegion } from '../toast-region'

useToastRegion()

afterEach(() => cleanup())

describe('the load states of the detail blocks', () => {
  it.each([
    ['detail-dns-zone', DnsZoneLoading, '192.0.2.1'],
    ['detail-domains-card', DomainsCardLoading, 'shop.example.com']
  ])(
    '%s marks its table busy while loading and shows no sample row',
    async (_name, variant, row) => {
      const view = render(variant)
      await waitFor(() => expect(view.container.querySelector('[aria-busy="true"]')).not.toBeNull())
      expect(view.container.textContent).not.toContain(row)
      expect(view.container.querySelector('[role="alert"]')).toBeNull()
    }
  )

  it.each([['detail-dns-zone', DnsZoneError, 'Could not load the records.']])(
    '%s shows a failed load as a danger alert with Try again, never as empty',
    async (_name, variant, copy) => {
      const view = render(variant)
      const alert = await waitFor(() => {
        const found = view.container.querySelector('[role="alert"]')
        expect(found?.textContent).toContain(copy)
        return found as HTMLElement
      })
      expect(
        Array.from(alert.querySelectorAll('button')).some(
          (button) => button.textContent?.trim() === 'Try again'
        )
      ).toBe(true)
      expect(view.container.textContent).not.toContain('No records yet')
      expect(view.container.textContent).not.toContain('0 domains')
    }
  )

  it('detail-domains-card shows a failed load in the table frame with Try again, never as empty', async () => {
    const view = render(DomainsCardError)
    const failed = await waitFor(() => {
      const table = view.container.querySelector<HTMLElement>('[data-slot="data-table"]')
      expect(table?.textContent ?? '').toContain('Could not load the domains.')
      return table as HTMLElement
    })
    expect(within(failed).getByRole('button', { name: 'Try again' })).toBeTruthy()
    expect(view.container.querySelector('[data-slot="alert"]')).toBeNull()
    expect(view.container.textContent).not.toContain('No domains yet')
    expect(view.container.textContent).not.toContain('0 domains')
  })

  it('detail-dns-zone says No records yet with both ways to add one', async () => {
    const view = render(DnsZoneEmpty)
    const status = await waitFor(() => {
      const found = Array.from(view.container.querySelectorAll('[role="status"]')).find((node) =>
        node.textContent?.includes('No records yet')
      )
      expect(found).toBeTruthy()
      return found as HTMLElement
    })
    const labels = Array.from(status.querySelectorAll('button')).map((button) =>
      button.textContent?.trim()
    )
    expect(labels).toEqual(expect.arrayContaining(['Add record', 'Import zone file']))
  })

  it('detail-domains-card keeps its footer with 0 domains and Add domain when there are none', async () => {
    const view = render(DomainsCardEmpty)
    await waitFor(() => expect(view.container.textContent).toContain('0 domains'))
    expect(view.container.textContent).toContain('No domains yet')
    expect(view.container.textContent).not.toContain('No data yet')
    expect(view.getAllByRole('button', { name: 'Add domain' })).toHaveLength(1)
    expect(view.container.querySelector('[role="alert"]')).toBeNull()
  })
})
