import { fireEvent, render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'

import ConfigurePage from '../../../../blocks/view/view-marketplace/parts/configure-page.vue'
import SolutionPage from '../../../../blocks/view/view-marketplace/parts/solution-page.vue'
import AlreadyInstalled from '../../../../blocks/view/view-marketplace/variants/already-installed.vue'
import Detail from '../../../../blocks/view/view-marketplace/variants/detail.vue'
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
  it('lists integrations only, with no tabs and no template tiles', () => {
    const view = render(ViewMarketplace)
    expect(view.queryAllByRole('tab')).toEqual([])
    expect(view.queryByRole('combobox', { name: 'Search templates' })).toBeNull()
    expect(view.queryByRole('link', { name: 'Astro Blog' })).toBeNull()
    expect(view.getByRole('combobox', { name: 'Search integrations' })).toBeTruthy()
    expect(view.getByRole('button', { name: 'Install Rate Guard' })).toBeTruthy()
  })

  it('opens an integration in the drawer, with the state and the install in its header', async () => {
    const view = render(ViewMarketplace)
    await fireEvent.click(view.getByRole('button', { name: 'Install Rate Guard' }))
    const drawer = await waitFor(() => view.getByRole('dialog'))
    expect(
      within(drawer).getByText('Rate Guard', { selector: 'h2, [role="heading"], *' })
    ).toBeTruthy()
    expect(within(drawer).getByText('Available')).toBeTruthy()
    expect(within(drawer).getByRole('button', { name: 'Install Rate Guard' })).toBeTruthy()
    expect(view.emitted('update:activeKey')?.[0]).toEqual(['rate-guard'])
    expect(view.getByRole('combobox', { name: 'Search integrations' })).toBeTruthy()
  })

  it('opens on its title, with the content beside the sticky details', async () => {
    const view = render(Detail)
    const drawer = await waitFor(() => view.getByRole('dialog'))
    await waitFor(() =>
      expect(document.activeElement?.getAttribute('data-autofocus')).not.toBeNull()
    )
    expect(document.activeElement?.textContent).toContain('Request Signer')
    expect(within(drawer).getByRole('heading', { name: 'Permissions' })).toBeTruthy()
    const details = within(drawer).getByRole('complementary', { name: 'Integration details' })
    expect(details.className).toContain('@md/panel:sticky')
    expect(within(details).getByText('No application yet')).toBeTruthy()
    expect(within(drawer).queryByRole('link', { name: 'Configure' })).toBeNull()
  })

  it('marks an integration that already runs somewhere as installed, with Configure', async () => {
    const view = render(AlreadyInstalled)
    const drawer = await waitFor(() => view.getByRole('dialog'))
    expect(
      within(drawer).getByText('Installed', {
        selector: '[data-testid="tag"] *, [data-testid="tag"]'
      })
    ).toBeTruthy()
    expect(within(drawer).getByRole('link', { name: 'Configure' })).toBeTruthy()
    expect(
      within(drawer).getByRole('button', { name: 'Install Waiting Room on another application' })
    ).toBeTruthy()
  })

  it('installs from the header menu, leaving the applications that already run it disabled', async () => {
    const view = render(ViewMarketplace, { props: { activeKey: 'waiting-room' } })
    const drawer = await waitFor(() => view.getByRole('dialog'))
    await userEvent.click(
      within(drawer).getByRole('button', { name: 'Install Waiting Room on another application' })
    )
    const storefront = await waitFor(() =>
      within(document.body).getByRole('menuitem', { name: /storefront/ })
    )
    expect(storefront.getAttribute('aria-disabled')).toBe('true')
    await userEvent.click(within(document.body).getByRole('menuitem', { name: /checkout/ }))
    const emitted = view.emitted('install') as [
      Event,
      { integration: { id: string }; application: string }
    ][]
    expect(emitted).toHaveLength(1)
    expect(emitted[0][0]).toBeInstanceOf(Event)
    expect(emitted[0][1].integration.id).toBe('waiting-room')
    expect(emitted[0][1].application).toBe('checkout')
    expect(document.body.textContent).not.toContain('is installed on checkout')
  })

  it('shows the installed state in the drawer, then a toast with Configure and Open application once it closes', async () => {
    const view = render(Installed)
    const drawer = await waitFor(() => view.getByRole('dialog'))
    await waitFor(() =>
      expect(drawer.textContent).toContain('Request Signer is installed on storefront.')
    )
    expect(within(drawer).getByRole('link', { name: 'Configure' })).toBeTruthy()
    expect(toastWith('Request Signer is installed on storefront.')).toBeFalsy()
    await fireEvent.click(drawer.querySelector<HTMLButtonElement>('[data-testid="drawer__close"]')!)
    const toast = await waitFor(() => {
      const node = toastWith('Request Signer is installed on storefront.')
      expect(node).toBeTruthy()
      return node as HTMLElement
    })
    expect(within(toast).getByRole('button', { name: 'Configure' })).toBeTruthy()
    expect(within(toast).getByRole('button', { name: 'Open application' })).toBeTruthy()
    expect(toast.textContent).not.toMatch(/View deployments|Try again|Retry/)
  })

  it('reports a failed install inline with Reinstall, and in a permanent toast once the drawer closes', async () => {
    const view = render(ViewMarketplace, {
      props: {
        activeKey: 'request-signer',
        defaultApplication: 'checkout',
        error: 'The application already runs 10 functions, the most it can hold.'
      }
    })
    const drawer = await waitFor(() => view.getByRole('dialog'))
    await waitFor(() =>
      expect(within(drawer).getByText(/wasn't installed on checkout/)).toBeTruthy()
    )
    expect(within(drawer).getAllByRole('button', { name: 'Reinstall' })).toHaveLength(1)
    expect(toastWith("Request Signer wasn't installed on checkout.")).toBeFalsy()
    await fireEvent.click(within(drawer).getByRole('button', { name: 'Reinstall' }))
    const emitted = view.emitted('install') as [Event, { application: string }][]
    expect(emitted[0][1].application).toBe('checkout')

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
