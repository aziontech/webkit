import { cleanup, fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'

import DashboardConfigurable from '../../../../blocks/dashboard/dashboard-configurable/dashboard-configurable.vue'
import ConfigurableEmpty from '../../../../blocks/dashboard/dashboard-configurable/variants/empty.vue'
import { configurableSample } from './sample-props'

afterEach(() => cleanup())

describe('dashboard/dashboard-configurable', () => {
  it('renders the sources it is given and nothing else', async () => {
    const view = render(DashboardConfigurable, {
      props: { sources: [{ id: 'acme-store', name: 'acme-store', value: 1200 }] }
    })
    await waitFor(() => expect(view.container.textContent).toContain('acme-store'))
    expect(view.container.textContent).not.toContain('payments-api')
  })

  it('is a page with the one h1 by default, and a section with an h2, no boundary and no Edit layout at headingLevel 2', () => {
    const page = render(DashboardConfigurable, { props: configurableSample })
    expect(page.getByRole('heading', { level: 1, name: 'Traffic overview' })).toBeTruthy()
    expect(page.container.firstElementChild?.hasAttribute('data-page')).toBe(true)
    cleanup()
    const section = render(DashboardConfigurable, {
      props: { ...configurableSample, headingLevel: 2 }
    })
    expect(section.getByRole('heading', { level: 2, name: 'Traffic overview' })).toBeTruthy()
    expect(section.queryByRole('heading', { level: 1 })).toBeNull()
    expect(section.container.firstElementChild?.hasAttribute('data-page')).toBe(false)
    expect(section.queryByRole('button', { name: 'Edit layout' })).toBeNull()
  })

  it('emits editing and the reset layout through its models', async () => {
    const view = render(DashboardConfigurable, {
      props: { ...configurableSample, layout: [{ id: 'latency', span: 12 }] }
    })
    await fireEvent.click(view.getByRole('button', { name: 'Edit layout' }))
    expect(view.emitted<unknown[]>('update:editing')?.[0]).toEqual([true])
    await fireEvent.click(view.getByRole('button', { name: 'Reset layout' }))
    const reset = view.emitted<unknown[]>('update:layout')?.at(-1)?.[0] as { id: string }[]
    expect(reset.map((card) => card.id)).toEqual([
      'requests',
      'regions',
      'transfer',
      'errors',
      'sources',
      'latency'
    ])
  })

  it('shows one page alert with one Try again when the period fails, and quiet cards', async () => {
    const view = render(DashboardConfigurable, { props: { error: 'The API answered 503.' } })
    expect(view.getAllByRole('alert')).toHaveLength(1)
    expect(view.getByRole('alert').textContent).toContain(
      'Could not load the traffic overview. The API answered 503.'
    )
    expect(view.container.textContent).not.toContain('payments-api')
    expect(view.container.textContent).not.toContain('Not available')
    const bands = view.container.querySelectorAll('[data-slot="unavailable-band"]')
    expect(bands.length).toBeGreaterThan(1)
    for (const band of bands) expect(band.getAttribute('aria-hidden')).toBe('true')
    const retries = view.getAllByRole('button', { name: 'Try again' })
    expect(retries).toHaveLength(1)
    await fireEvent.click(retries[0]!)
    expect(view.emitted<unknown[]>('retry')).toHaveLength(1)
  })

  it('shows one page-level empty state with a next step instead of six empty cards', () => {
    const view = render(ConfigurableEmpty)
    expect(view.getAllByText('No requests yet')).toHaveLength(1)
    expect(
      view.container.querySelector('[data-testid="dashboard-configurable__empty"]')
    ).not.toBeNull()
    expect(view.getByRole('link', { name: 'Create application' }).getAttribute('href')).toBe(
      '/applications/new'
    )
    expect(view.queryByRole('button', { name: 'Edit layout' })).toBeNull()
  })

  it('renames its heading, cards and controls through labels', () => {
    const view = render(DashboardConfigurable, {
      props: {
        ...configurableSample,
        labels: {
          title: 'Visão geral do tráfego',
          editLayout: 'Editar layout',
          requestsTitle: 'Requisições ao longo do tempo'
        }
      }
    })
    expect(view.container.textContent).toContain('Visão geral do tráfego')
    expect(view.container.textContent).toContain('Requisições ao longo do tempo')
    expect(view.getByRole('button', { name: 'Editar layout' })).not.toBeNull()
    expect(view.container.textContent).toContain('Requests by region')
  })

  it('moves a card with Move up and Move down while editing', async () => {
    const view = render(DashboardConfigurable, {
      props: {
        ...configurableSample,
        layout: [
          { id: 'requests', span: 12 },
          { id: 'latency', span: 12 }
        ]
      }
    })
    await fireEvent.click(view.getByRole('button', { name: 'Edit layout' }))
    const up = view.getAllByRole('button', { name: /^Move .* up$/ })
    expect((up[0] as HTMLButtonElement).disabled).toBe(true)
    await fireEvent.click(up[1]!)
    const moved = view.emitted<unknown[]>('update:layout')?.at(-1)?.[0] as { id: string }[]
    expect(moved.map((card) => card.id)).toEqual(['latency', 'requests'])
  })

  it('keeps focus on the moved card, and on the edit button after a reset', async () => {
    const view = render(DashboardConfigurable, { props: { ...configurableSample, editing: true } })
    const press = async (name: string) => {
      const button = view.getByRole('button', { name })
      button.focus()
      await fireEvent.click(button)
    }
    await press('Move Requests by region up')
    await waitFor(() =>
      expect(document.activeElement?.getAttribute('aria-label')).toBe(
        'Move Requests by region down'
      )
    )
    await press('Move Data transferred up')
    await waitFor(() =>
      expect(document.activeElement?.getAttribute('aria-label')).toBe('Move Data transferred up')
    )
    await press('Reset layout')
    await waitFor(() => expect(document.activeElement?.textContent).toContain('Done'))
  })
})
