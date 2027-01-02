import { cleanup, fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'

import DetailDomainsCard from '../../../../blocks/detail/detail-domains-card/detail-domains-card.vue'
import { sampleDomains } from '../../../../blocks/detail/detail-domains-card/sample'
import Preview from '../../../../blocks/detail/detail-domains-card/variants/preview.vue'

afterEach(() => cleanup())

describe('detail/detail-domains-card', () => {
  it('shows the empty state and no sample when no domains are given', () => {
    const view = render(DetailDomainsCard)
    expect(view.container.textContent).toContain('No domains yet')
    expect(view.container.textContent).toContain('0 domains')
    expect(view.container.textContent).not.toContain('shop.example.com')
  })

  it('renders the domains the preview passes', () => {
    const view = render(Preview)
    expect(view.container.textContent).toContain('shop.example.com')
    expect(view.container.textContent).toContain('3 domains')
  })

  it('links each domain to its page when domainHref is given', () => {
    const text = render(Preview)
    expect(text.queryByRole('link')).toBeNull()
    cleanup()
    const view = render(DetailDomainsCard, {
      props: {
        domains: sampleDomains,
        domainHref: (domain: { id: string }) => `/domains/${domain.id}`
      }
    })
    const link = view.getByRole('link', { name: 'shop.example.com' })
    expect(link.getAttribute('href')).toMatch(/^\/domains\/.+/)
  })

  it('prints no count while the domains load', () => {
    const view = render(DetailDomainsCard, { props: { loading: true } })
    expect(view.container.textContent).not.toMatch(/\d+ domains?/)
  })

  it('pins the row actions on the end edge so cells scroll under them', () => {
    const view = render(Preview)
    const actions = view.getAllByRole('button', { name: /actions/i })[0]?.closest('[data-frozen]')
    expect(actions?.getAttribute('data-frozen')).toBe('end')
  })

  it('stacks each domain into a card on a phone, so the environment is never cut', async () => {
    const host = document.createElement('div')
    host.style.width = '320px'
    document.body.appendChild(host)
    const view = render(Preview, { container: host })
    const table = view.getByTestId('data-table')
    await waitFor(() => expect(table.hasAttribute('data-stacked')).toBe(true))
    const labels = view.getAllByTestId('data-table__stacked-label').map((el) => el.textContent)
    expect(labels).toContain('Environment')
    host.remove()
  })

  it('renders the domains it is given and emits Add domain', async () => {
    const view = render(DetailDomainsCard, {
      props: {
        domains: [
          {
            id: 'docs',
            domain: 'docs.example.org',
            environment: 'Production',
            policy: 'Single',
            certificate: 'Managed',
            generated: false
          }
        ]
      }
    })
    expect(view.container.textContent).toContain('docs.example.org')
    expect(view.container.textContent).not.toContain('shop.example.com')
    expect(view.container.textContent).toContain('1 domain')
    await fireEvent.click(view.getByRole('button', { name: 'Add domain' }))
    expect(view.emitted<unknown[]>('create')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
  })

  it('shows the error with Try again instead of the sample', async () => {
    const view = render(DetailDomainsCard, {
      props: { error: 'Could not load the domains.' }
    })
    expect(view.container.textContent).toContain('Could not load the domains.')
    expect(view.container.textContent).not.toContain('shop.example.com')
    expect(view.container.textContent).not.toContain('0 domains')
    expect(view.container.querySelector('[data-slot="alert"]')).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted<unknown[]>('retry')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
  })

  it('rewords its columns, count and action through labels', () => {
    const view = render(DetailDomainsCard, {
      props: {
        domains: sampleDomains,
        labels: {
          columnDomain: 'Domínio',
          addDomain: 'Adicionar domínio',
          domainsCount: (count: number) => `${count} domínios`
        }
      }
    })
    expect(view.container.textContent).toContain('Domínio')
    expect(view.container.textContent).toContain('Adicionar domínio')
    expect(view.container.textContent).toContain('3 domínios')
    expect(view.container.textContent).toContain('Environment')
  })
})
