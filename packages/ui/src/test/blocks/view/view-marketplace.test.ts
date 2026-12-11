import { fireEvent, render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'

import ConfigurePage from '../../../../blocks/view/view-marketplace/parts/configure-page.vue'
import SolutionPage from '../../../../blocks/view/view-marketplace/parts/solution-page.vue'
import { sampleIntegrations } from '../../../../blocks/view/view-marketplace/sample'
import Detail from '../../../../blocks/view/view-marketplace/variants/detail.vue'
import MarketplaceEmpty from '../../../../blocks/view/view-marketplace/variants/empty.vue'
import MarketplaceError from '../../../../blocks/view/view-marketplace/variants/error.vue'
import Installed from '../../../../blocks/view/view-marketplace/variants/installed.vue'
import NoMatch from '../../../../blocks/view/view-marketplace/variants/no-match.vue'
import ViewMarketplace from '../../../../blocks/view/view-marketplace/view-marketplace.vue'
import { type MarketplaceIntegration } from '../../../../blocks/view/view-marketplace/view-marketplace.vue'
import { useToastRegion } from '../../toast-region'

useToastRegion()

const toastWith = (text: string) =>
  Array.from(document.querySelectorAll<HTMLElement>('[data-testid="toast-item"]')).find((el) =>
    el.textContent?.includes(text)
  )

afterEach(() => {
  window.history.replaceState(null, '', window.location.pathname)
})
describe('view/view-marketplace block', () => {
  it('links Configure from the drawer for an installed integration', async () => {
    const installed = sampleIntegrations.find((item) => item.id === 'signed-urls')!
    const view = render(ViewMarketplace, {
      props: {
        integrations: [installed],
        defaultIntegration: 'signed-urls'
      }
    })
    const drawer = await waitFor(() => view.getByRole('dialog'))
    expect(within(drawer).getByRole('link', { name: 'Configure' })).toBeTruthy()
  })

  it('hides the drawer Configure link for an integration with no settings page', async () => {
    const installed = sampleIntegrations.find((item) => item.id === 'signed-urls')!
    const closed = render(ViewMarketplace, {
      props: {
        integrations: [{ ...installed, configurable: false }],
        defaultIntegration: 'signed-urls'
      }
    })
    const without = await waitFor(() => closed.getByRole('dialog'))
    expect(within(without).queryByRole('link', { name: 'Configure' })).toBeNull()
  })

  it('renames its heading, search and sections through labels', () => {
    const view = render(ViewMarketplace, {
      props: {
        labels: {
          title: 'Mercado',
          searchAriaLabel: 'Buscar integrações',
          featured: 'Destaques'
        }
      }
    })
    expect(view.container.textContent).toContain('Mercado')
    expect(view.getByRole('combobox', { name: 'Buscar integrações' })).toBeTruthy()
    expect(view.getByRole('heading', { name: 'Destaques' })).toBeTruthy()
    expect(view.getByRole('heading', { name: 'More integrations' })).toBeTruthy()
  })

  it('lists integrations only, with no tabs and no template tiles', () => {
    const view = render(ViewMarketplace)
    expect(view.queryAllByRole('tab')).toEqual([])
    expect(view.queryByRole('combobox', { name: 'Search templates' })).toBeNull()
    expect(view.queryByRole('link', { name: 'Astro Blog' })).toBeNull()
    expect(view.getByRole('combobox', { name: 'Search integrations' })).toBeTruthy()
    expect(view.getByRole('button', { name: 'Install Rate Guard' })).toBeTruthy()
  })

  it('opens an integration from its tile and refuses Install until an application is chosen', async () => {
    const view = render(ViewMarketplace)
    await fireEvent.click(view.getByRole('button', { name: 'Install Rate Guard' }))
    const drawer = await waitFor(() => view.getByRole('dialog'))
    expect(
      within(drawer).getByText('Rate Guard', { selector: 'h2, [role="heading"], *' })
    ).toBeTruthy()

    await fireEvent.click(within(drawer).getByRole('button', { name: 'Install' }))

    await waitFor(() =>
      expect(
        within(drawer).getByText('Select the application to install Rate Guard on.')
      ).toBeTruthy()
    )
  })

  it('opens the integration drawer on its title, so its details are not scrolled away', async () => {
    const view = render(Detail)
    const drawer = await waitFor(() => view.getByRole('dialog'))
    await waitFor(() =>
      expect(document.activeElement?.getAttribute('data-autofocus')).not.toBeNull()
    )
    expect(document.activeElement?.textContent).toContain('Request Signer')
    expect(drawer.contains(document.activeElement)).toBe(true)
    expect(document.activeElement?.closest('[data-testid="field"]')).toBeNull()
  })

  it('shows the installed state in the drawer, then in a toast with Configure and Open application once it closes', async () => {
    const view = render(Installed)
    const drawer = await waitFor(() => view.getByRole('dialog'))
    await waitFor(() =>
      expect(drawer.textContent).toContain('Request Signer is installed on storefront.')
    )
    expect(
      within(drawer).queryByText('Select the application to install Request Signer on.')
    ).toBeNull()
    expect(toastWith('Request Signer is installed on storefront.')).toBeFalsy()
    await fireEvent.click(drawer.querySelector<HTMLButtonElement>('[data-testid="drawer__close"]')!)
    const toast = await waitFor(() => {
      const node = toastWith('Request Signer is installed on storefront.')
      expect(node).toBeTruthy()
      return node as HTMLElement
    })
    expect(within(toast).getByRole('button', { name: 'Configure' })).toBeTruthy()
    expect(toast.textContent).not.toMatch(/View deployments|Try again|Retry/)
    expect(within(toast).getByRole('button', { name: 'Open application' })).toBeTruthy()
  })

  it('emits open-application from the success toast instead of only closing it', async () => {
    const view = render(ViewMarketplace, {
      props: { defaultIntegration: 'request-signer', installedApplication: 'storefront' }
    })
    const drawer = await waitFor(() => view.getByRole('dialog'))
    await fireEvent.click(drawer.querySelector<HTMLButtonElement>('[data-testid="drawer__close"]')!)
    const toast = await waitFor(() => {
      const node = toastWith('Request Signer is installed on storefront.')
      expect(node).toBeTruthy()
      return node as HTMLElement
    })
    await fireEvent.click(within(toast).getByRole('button', { name: 'Open application' }))
    const [[event, payload]] =
      view.emitted<[MouseEvent, { integration: MarketplaceIntegration; application: string }]>(
        'open-application'
      )!
    expect(event).toBeInstanceOf(MouseEvent)
    expect(payload.integration.name).toBe('Request Signer')
    expect(payload.application).toBe('storefront')
  })

  it('replaces the catalog with a danger alert whose Retry emits retry when it fails to load', async () => {
    const view = render(MarketplaceError)
    const alert = within(view.container as HTMLElement).getByRole('alert')
    expect(alert.textContent).toContain("Couldn't load the integrations.")
    expect(view.queryByRole('heading', { name: 'More integrations' })).toBeNull()
    expect(view.queryByRole('heading', { name: 'Featured' })).toBeNull()
    const page = render(ViewMarketplace, { props: { loadError: 'The API answered 503.' } })
    const retry = within(page.container as HTMLElement).getByRole('button', { name: 'Retry' })
    await fireEvent.click(retry)
    expect(page.emitted('retry')).toHaveLength(1)
  })

  it('shows an empty state, not an empty grid, for a catalog with no integrations', () => {
    const view = render(MarketplaceEmpty)
    expect(view.getByRole('heading', { name: 'No integrations yet' })).toBeTruthy()
    expect(view.queryByRole('heading', { name: 'More integrations' })).toBeNull()
    expect(view.queryByRole('combobox', { name: 'Search integrations' })).toBeNull()
    expect(view.container.querySelector('ul')).toBeNull()
  })

  it('reports a failed install inline, and in a permanent toast with Edit and Reinstall once the drawer closes', async () => {
    const view = render(ViewMarketplace, {
      props: {
        defaultIntegration: 'request-signer',
        defaultApplication: 'checkout',
        error: 'The application already runs 10 functions, the most it can hold.'
      }
    })
    const drawer = await waitFor(() => view.getByRole('dialog'))
    await waitFor(() =>
      expect(within(drawer).getByText(/wasn't installed on checkout/)).toBeTruthy()
    )
    expect(within(drawer).getAllByRole('button', { name: 'Reinstall' })).toHaveLength(1)
    expect(within(drawer).queryByRole('button', { name: 'Install' })).toBeNull()
    await fireEvent.click(
      within(drawer).getByRole('button', { name: 'Choose another application' })
    )
    const field = within(drawer).getByText('Application').closest('[data-testid="field"]')
    await waitFor(() => expect(field?.contains(document.activeElement)).toBe(true))
    const summary = 'Sign every request with a rotating key'
    expect(within(drawer).getAllByText((text) => text.startsWith(summary))).toHaveLength(1)
    expect(toastWith("Request Signer wasn't installed on checkout.")).toBeFalsy()
    await fireEvent.click(drawer.querySelector<HTMLButtonElement>('[data-testid="drawer__close"]')!)
    const toast = await waitFor(() => {
      const node = toastWith("Request Signer wasn't installed on checkout.")
      expect(node).toBeTruthy()
      return node as HTMLElement
    })
    expect(within(toast).getByRole('button', { name: 'Edit' })).toBeTruthy()
    expect(within(toast).getByRole('button', { name: 'Reinstall' })).toBeTruthy()
  })

  it('hides the featured row and offers Clear filters when nothing matches', async () => {
    const view = render(NoMatch)
    await waitFor(() => expect(view.getByText('No matching integrations')).toBeTruthy())
    expect(view.queryByRole('heading', { name: 'Featured' })).toBeNull()
    const tokens = view.getAllByTestId('property-filter__token')
    expect(tokens.some((token) => token.textContent?.includes('kubernetes'))).toBe(true)
    const clear = view.getAllByRole('button', { name: 'Clear filters' })
    await fireEvent.click(clear.at(-1)!)
    await waitFor(() => expect(view.getByRole('heading', { name: 'Featured' })).toBeTruthy())
  })

  it('renders the integrations it is given instead of the sample', () => {
    const integrations: MarketplaceIntegration[] = [
      {
        id: 'log-shipper',
        name: 'Log Shipper',
        vendor: 'Acme',
        logo: 'az az-inbox',
        category: 'Observability',
        context: 'application',
        description: 'Send request logs to a collector you run.',
        version: '2.0.0',
        updated: 'Nov 1, 2026',
        featured: false,
        installedOn: []
      }
    ]
    const view = render(ViewMarketplace, { props: { integrations, applications: ['storefront'] } })
    expect(view.getByRole('button', { name: 'Install Log Shipper' })).toBeTruthy()
    expect(view.queryByRole('button', { name: 'Install Rate Guard' })).toBeNull()
  })

  it('emits install with the integration and the chosen application, and fakes no result', async () => {
    const view = render(ViewMarketplace, {
      props: { defaultIntegration: 'rate-guard', defaultApplication: 'checkout' }
    })
    const drawer = await waitFor(() => view.getByRole('dialog'))
    await fireEvent.click(within(drawer).getByRole('button', { name: 'Install' }))
    const emitted = view.emitted('install') as [
      Event,
      { integration: { id: string }; application: string }
    ][]
    expect(emitted).toHaveLength(1)
    expect(emitted[0][0]).toBeInstanceOf(Event)
    expect(emitted[0][1].integration.id).toBe('rate-guard')
    expect(emitted[0][1].application).toBe('checkout')
    expect(drawer.textContent).not.toContain('is installed on checkout')
  })

  it('shows skeleton tiles and no sample while loading', () => {
    const view = render(ViewMarketplace, { props: { loading: true } })
    expect(view.getByLabelText('Loading integrations').getAttribute('aria-busy')).toBe('true')
    expect(view.queryByRole('button', { name: 'Install Rate Guard' })).toBeNull()
  })
})

describe('view/view-marketplace pages are props in, events out (A7-R6-3)', () => {
  it('SolutionPage emits install and announces nothing itself', async () => {
    const view = render(SolutionPage)
    // Update sits on the Applications tab; the page opens on Overview.
    await userEvent.click(view.getByRole('tab', { name: 'Applications' }))
    const update = (await view.findAllByRole('button', { name: /^Update to/ }))[0]!
    await fireEvent.click(update)
    expect(view.emitted<[string, boolean]>('install')?.[0]).toEqual(['storefront', true])
    expect(document.body.textContent).not.toContain('Updating Waiting Room')
  })

  it('ConfigurePage emits the settings and resets to the saved ones the app passes back', async () => {
    const view = render(ConfigurePage)
    const title = view.getByRole('textbox', { name: /Queue page title/ }) as HTMLInputElement
    await fireEvent.update(title, 'Hold tight')
    await fireEvent.click(view.getByRole('button', { name: /^Save/ }))
    const [values] = view.emitted<[{ title: string }]>('submit')![0]!
    expect(values.title).toBe('Hold tight')
    await view.rerender({ settings: { ...values, title: 'Hold tight' } })
    await waitFor(() => expect(view.queryByRole('button', { name: 'Discard' })).toBeNull())
    expect(document.body.textContent).not.toContain('Waiting Room settings saved.')
  })
})
