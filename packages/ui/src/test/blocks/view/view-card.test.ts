import '../../reflow.css'

import { fireEvent, render, waitFor } from '@testing-library/vue'
import { beforeEach, describe, expect, it } from 'vitest'
import { userEvent as browserUser } from 'vitest/browser'

import ApplicationName from '../../../../blocks/view/view-card/parts/application-name.vue'
import { sampleApplications } from '../../../../blocks/view/view-card/sample'
import CardViewEmpty from '../../../../blocks/view/view-card/variants/empty.vue'
import CardViewFailed from '../../../../blocks/view/view-card/variants/error.vue'
import CardViewLoading from '../../../../blocks/view/view-card/variants/loading.vue'
import ViewCard from '../../../../blocks/view/view-card/view-card.vue'
import { expectDeleteWaits } from '../../delete-waits'

const viewCardProps = { applications: sampleApplications }

describe('view/view-card block', () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.history.replaceState(null, '', window.location.pathname)
  })

  it('renames its heading, actions and filter through labels', async () => {
    const view = render(ViewCard, {
      props: {
        ...viewCardProps,
        labels: {
          title: 'Aplicações',
          createApplication: 'Criar aplicação',
          filterAriaLabel: 'Filtrar aplicações',
          statusLabel: (status: string) => (status === 'Active' ? 'Ativa' : status)
        }
      }
    })
    expect(view.container.textContent).toContain('Aplicações')
    expect(view.getByRole('button', { name: 'Criar aplicação' })).toBeTruthy()
    expect(view.getByRole('combobox', { name: 'Filtrar aplicações' })).toBeTruthy()
    expect(view.getByRole('button', { name: 'View settings' })).toBeTruthy()
    await waitFor(() => expect(view.container.textContent).toContain('Ativa'))
    expect(view.container.textContent).toContain('Documentation')
  })

  it('lists the applications by default, with the framework logo or the application glyph', () => {
    const view = render(ViewCard, { props: viewCardProps })
    expect(view.getByRole('table')).toBeInTheDocument()
    expect(view.getByRole('checkbox', { name: 'Select row storefront' })).toBeInTheDocument()
    expect(
      view.container.querySelector('i[data-framework="next"].az-color.az-nextjs')
    ).not.toBeNull()
    expect(view.container.querySelector('[title="Next.js"]')).not.toBeNull()
    expect(view.container.querySelectorAll('i.az.az-applications').length).toBeGreaterThan(0)
    expect(view.queryByRole('link', { name: 'storefront' })).toBeNull()
  })

  it('switches to cards from the view settings popover and keeps the same glyphs', async () => {
    const view = render(ViewCard, { props: viewCardProps })
    await view.findByTestId('collection-controls__view-settings')
    await fireEvent.click(view.getByRole('button', { name: 'View settings' }))
    const cards = await waitFor(() => {
      const radio = Array.from(document.body.querySelectorAll<HTMLElement>('[role="radio"]')).find(
        (item) => item.textContent?.includes('Cards')
      )
      expect(radio).toBeDefined()
      return radio!
    })
    expect(document.body.textContent).toContain('Row stripes')
    await fireEvent.click(cards)
    await waitFor(() =>
      expect(view.getByRole('checkbox', { name: 'storefront' })).toBeInTheDocument()
    )
    expect(view.queryByRole('table')).toBeNull()
    expect(document.body.textContent).not.toContain('Row stripes')
    expect(view.container.querySelector('[data-framework="next"] i.az-nextjs')).not.toBeNull()
    expect(JSON.parse(window.localStorage.getItem('applications') ?? '{}').view).toBe('cards')
  })

  it('shows placeholder cards while loading and a Try again alert when loading fails', async () => {
    const loading = render(CardViewLoading)
    expect(loading.container.querySelector('[aria-busy="true"]')).not.toBeNull()
    expect(loading.container.textContent).not.toContain('storefront')
    loading.unmount()
    const failed = render(CardViewFailed)
    expect(failed.container.textContent).toContain('Could not load the applications.')
    failed.unmount()
    const view = render(ViewCard, { props: { error: 'The API answered 503.' } })
    expect(view.container.textContent).toContain('The API answered 503.')
    expect(view.container.textContent).not.toContain('storefront')
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('retry')).toHaveLength(1)
  })

  it('renders the applications it is given instead of the sample, and the empty state for none', async () => {
    const view = render(ViewCard, {
      props: {
        applications: [
          {
            id: 'app-77',
            name: 'acme-store',
            status: 'Active',
            domain: 'store.example.com',
            region: 'us-east',
            requests: 1200,
            owner: 'Jane Doe'
          }
        ]
      }
    })
    await waitFor(() =>
      expect(view.getByRole('checkbox', { name: 'Select row acme-store' })).toBeInTheDocument()
    )
    expect(view.queryByRole('checkbox', { name: 'Select row storefront' })).toBeNull()
    view.unmount()
    const empty = render(CardViewEmpty)
    await waitFor(() => expect(empty.container.textContent).toContain('No applications yet'))
    expect(empty.getAllByRole('button', { name: 'Create application' })).toHaveLength(1)
  })

  it('links every name to its application page when applicationHref is set', async () => {
    const view = render(ViewCard, {
      props: {
        ...viewCardProps,
        applicationHref: (application: { name: string }) => `/applications/${application.name}`
      }
    })
    const link = await waitFor(() => view.getByRole('link', { name: 'storefront' }))
    expect(link).toHaveAttribute('href', '/applications/storefront')
    await fireEvent.click(view.getByRole('button', { name: 'View settings' }))
    const cards = await waitFor(() => {
      const radio = Array.from(document.body.querySelectorAll<HTMLElement>('[role="radio"]')).find(
        (item) => item.textContent?.includes('Cards')
      )
      expect(radio).toBeDefined()
      return radio!
    })
    await fireEvent.click(cards)
    await waitFor(() =>
      expect(view.getByRole('checkbox', { name: 'storefront' })).toBeInTheDocument()
    )
    expect(view.getByRole('link', { name: 'storefront' })).toHaveAttribute(
      'href',
      '/applications/storefront'
    )
  })

  it('emits create and delete with the selected applications', async () => {
    const view = render(ViewCard, { props: viewCardProps })
    await fireEvent.click(view.getByRole('button', { name: 'Create application' }))
    expect(view.emitted('create')).toHaveLength(1)
    await fireEvent.click(view.getByRole('checkbox', { name: 'Select row storefront' }))
    await fireEvent.click(view.getByRole('button', { name: 'Delete (1)' }))
    const input = await waitFor(() => {
      const el = document.body.querySelector<HTMLInputElement>('[role=alertdialog] input')
      expect(el).not.toBeNull()
      return el!
    })
    const confirm = Array.from(
      document.body.querySelectorAll<HTMLButtonElement>('[role=alertdialog] button')
    ).find((button) => button.textContent?.includes('Delete application'))
    await fireEvent.update(input, 'Storefront')
    expect(confirm).toBeDisabled()
    await fireEvent.update(input, 'storefront')
    expect(confirm).toBeEnabled()
    await fireEvent.click(confirm!)
    const emitted = view.emitted('delete') as [Event, { id: string }[]][]
    expect(emitted).toHaveLength(1)
    expect(emitted[0][0]).toBeInstanceOf(Event)
    expect(emitted[0][1].map((item) => item.id)).toEqual(['app-01'])
  })

  it('keeps the applications until the server confirms the delete, then clears the selection', async () => {
    const view = render(ViewCard, { props: viewCardProps })
    await fireEvent.click(view.getByRole('checkbox', { name: 'Select row storefront' }))
    await expectDeleteWaits({
      view,
      ask: () => fireEvent.click(view.getByRole('button', { name: 'Delete (1)' })),
      confirm: 'Delete application',
      phrase: 'storefront',
      listed: () => view.queryByRole('checkbox', { name: 'Select row storefront' }) !== null,
      removed: { applications: sampleApplications.filter((item) => item.id !== 'app-01') }
    })
    expect(view.queryByRole('button', { name: 'Delete (1)' })).toBeNull()
  })
})

describe('view/view-card linked names (A9-B06-11)', () => {
  it('draws a linked name in default text that wraps in its card and underlines on card hover', async () => {
    const name = 'storefront checkout regional failover production application two'
    const view = render(ApplicationName, {
      props: { name, href: '/applications/1', framed: true }
    })
    const link = view.getByRole('link', { name })
    expect(link).toHaveAttribute('href', '/applications/1')
    expect(link.classList.contains('text-(--text-default)')).toBe(true)
    const text = link.querySelector<HTMLElement>('[dir="auto"]')!
    expect(text).toHaveAttribute('data-wrap')

    const frame = document.createElement('div')
    frame.className = 'group/card-list-item'
    frame.style.width = '200px'
    const root = view.container.firstElementChild!
    view.container.append(frame)
    frame.append(root)
    expect(link.getBoundingClientRect().right).toBeLessThanOrEqual(
      frame.getBoundingClientRect().right
    )
    expect(getComputedStyle(text).textDecorationLine).toBe('none')
    await browserUser.hover(root.firstElementChild!)
    expect(getComputedStyle(text).textDecorationLine).toBe('underline')
  })
})

describe('view/view-card with no data passed', () => {
  it('shows the empty state, never the sample', async () => {
    const view = render(ViewCard)
    await waitFor(() => expect(view.container.textContent).toContain('No applications yet'))
    expect(view.container.textContent).not.toContain('acme-store')
  })
})
