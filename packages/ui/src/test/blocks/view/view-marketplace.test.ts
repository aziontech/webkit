import { fireEvent, render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'

import ConfigurePage from '../../../../blocks/view/view-marketplace/parts/configure-page.vue'
import SolutionPage from '../../../../blocks/view/view-marketplace/parts/solution-page.vue'
import {
  sampleApplications,
  sampleIntegrations,
  sampleSolution,
  sampleSolutionInstalls,
  sampleWaitingRoomSettings
} from '../../../../blocks/view/view-marketplace/sample'
import Detail from '../../../../blocks/view/view-marketplace/variants/detail.vue'
import MarketplaceEmpty from '../../../../blocks/view/view-marketplace/variants/empty.vue'
import MarketplaceError from '../../../../blocks/view/view-marketplace/variants/error.vue'
import Installed from '../../../../blocks/view/view-marketplace/variants/installed.vue'
import NoMatch from '../../../../blocks/view/view-marketplace/variants/no-match.vue'
import SolutionPageVariant from '../../../../blocks/view/view-marketplace/variants/solution-page.vue'
import ViewMarketplace from '../../../../blocks/view/view-marketplace/view-marketplace.vue'
import { type MarketplaceIntegration } from '../../../../blocks/view/view-marketplace/view-marketplace.vue'
import { useToastRegion } from '../../toast-region'

const viewMarketplaceProps = { integrations: sampleIntegrations, applications: sampleApplications }
const configurePageProps = { settings: sampleWaitingRoomSettings }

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
        applications: sampleApplications,
        activeKey: 'signed-urls'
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
        activeKey: 'signed-urls'
      }
    })
    const without = await waitFor(() => closed.getByRole('dialog'))
    expect(within(without).queryByRole('link', { name: 'Configure' })).toBeNull()
  })

  it('links the details page from the drawer when it is given one', async () => {
    const view = render(ViewMarketplace, {
      props: {
        ...viewMarketplaceProps,
        activeKey: 'rate-guard',
        detailsHref: (item: MarketplaceIntegration) => `/app/integrations/${item.id}`
      }
    })
    const drawer = await waitFor(() => view.getByRole('dialog'))
    const link = within(drawer).getByRole('link', { name: 'View details of Rate Guard' })
    expect(link.getAttribute('href')).toBe('/app/integrations/rate-guard')
    await view.rerender({ detailsHref: undefined })
    expect(within(drawer).queryByRole('link', { name: /^View details/ })).toBeNull()
  })

  it('renames its heading, search and sections through labels', () => {
    const view = render(ViewMarketplace, {
      props: {
        ...viewMarketplaceProps,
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
    const view = render(ViewMarketplace, { props: viewMarketplaceProps })
    expect(view.queryAllByRole('tab')).toEqual([])
    expect(view.queryByRole('combobox', { name: 'Search templates' })).toBeNull()
    expect(view.queryByRole('link', { name: 'Astro Blog' })).toBeNull()
    expect(view.getByRole('combobox', { name: 'Search integrations' })).toBeTruthy()
    expect(view.getByRole('button', { name: 'Install Rate Guard' })).toBeTruthy()
  })

  it('opens an integration in the drawer, with the state and the install in its header', async () => {
    const view = render(ViewMarketplace, { props: viewMarketplaceProps })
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
    const view = render(ViewMarketplace, {
      props: { ...viewMarketplaceProps, activeKey: 'waiting-room' }
    })
    const drawer = await waitFor(() => view.getByRole('dialog'))
    expect(
      within(drawer).getAllByText('Installed', {
        selector: '[data-testid="status-indicator"] *, [data-testid="status-indicator"]'
      }).length
    ).toBeGreaterThan(0)
    expect(within(drawer).getByRole('link', { name: 'Configure' })).toBeTruthy()
    expect(
      within(drawer).getByRole('button', { name: 'Install on another application: Waiting Room' })
    ).toBeTruthy()
  })

  it('installs from the header menu, leaving the applications that already run it disabled', async () => {
    const view = render(ViewMarketplace, {
      props: { ...viewMarketplaceProps, activeKey: 'waiting-room' }
    })
    const drawer = await waitFor(() => view.getByRole('dialog'))
    await userEvent.click(
      within(drawer).getByRole('button', { name: 'Install on another application: Waiting Room' })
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
    expect(toast.textContent).not.toMatch(/View deployments|Try again|Retry/)
    expect(within(toast).getByRole('button', { name: 'Open application' })).toBeTruthy()
  })

  it('emits open-application from the success toast instead of only closing it', async () => {
    const view = render(ViewMarketplace, {
      props: {
        ...viewMarketplaceProps,
        activeKey: 'request-signer',
        installedApplication: 'storefront'
      }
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

  it('replaces the catalog with a danger alert whose Try again emits retry when it fails to load', async () => {
    const view = render(MarketplaceError)
    const alert = within(view.container as HTMLElement).getByRole('alert')
    expect(alert.textContent).toContain('Could not load the integrations.')
    expect(view.queryByRole('heading', { name: 'More integrations' })).toBeNull()
    expect(view.queryByRole('heading', { name: 'Featured' })).toBeNull()
    const page = render(ViewMarketplace, { props: { loadError: 'The API answered 503.' } })
    const retry = within(page.container as HTMLElement).getByRole('button', { name: 'Try again' })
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

  it('reports a failed install inline with Reinstall, and in a permanent toast once the drawer closes', async () => {
    const view = render(ViewMarketplace, {
      props: {
        ...viewMarketplaceProps,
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

  it('heads the whole catalog All integrations when nothing is featured', () => {
    const integrations = sampleIntegrations.map((item) => ({ ...item, featured: false }))
    const view = render(ViewMarketplace, { props: { integrations } })
    expect(view.queryByRole('heading', { name: 'Featured' })).toBeNull()
    expect(view.getByRole('heading', { name: 'All integrations' })).toBeTruthy()
    expect(view.getByRole('button', { name: 'Install Rate Guard' })).toBeTruthy()
  })

  it('draws no empty grid when every integration is featured', () => {
    const integrations = sampleIntegrations.map((item) => ({ ...item, featured: true }))
    const view = render(ViewMarketplace, { props: { integrations } })
    expect(view.getByRole('heading', { name: 'Featured' })).toBeTruthy()
    expect(view.queryByRole('heading', { name: 'More integrations' })).toBeNull()
    expect(view.getByRole('combobox', { name: 'Search integrations' })).toBeTruthy()
    const lists = Array.from(view.container.querySelectorAll('ul'))
    expect(lists.filter((list) => !list.children.length)).toEqual([])
  })

  it('disables Install with a reason while another integration installs', async () => {
    const view = render(ViewMarketplace, {
      props: {
        ...viewMarketplaceProps,
        activeKey: 'request-signer',
        defaultApplication: 'storefront',
        installing: true
      }
    })
    const drawer = await waitFor(() => view.getByRole('dialog'))
    await view.rerender({ activeKey: 'rate-guard' })
    const install = await waitFor(() =>
      within(drawer).getByRole('button', { name: 'Install Rate Guard' })
    )
    expect(install.getAttribute('aria-disabled')).toBe('true')
    expect(install.getAttribute('title')).toBe('Another install is running. Wait for it to finish.')
    expect(install.getAttribute('aria-busy')).not.toBe('true')
    await fireEvent.click(install)
    expect(view.queryByRole('menu')).toBeNull()
    await view.rerender({ installing: false })
    await waitFor(() => expect(install.getAttribute('aria-disabled')).not.toBe('true'))
    await fireEvent.click(install)
    expect(await view.findByRole('menuitem', { name: /checkout/ })).toBeTruthy()
  })

  it('shows skeleton tiles and no sample while loading', () => {
    const view = render(ViewMarketplace, { props: { loading: true } })
    expect(view.getByLabelText('Loading integrations').getAttribute('aria-busy')).toBe('true')
    expect(view.queryByRole('button', { name: 'Install Rate Guard' })).toBeNull()
  })
})

describe('view/view-marketplace pages are props in, events out (A7-R6-3)', () => {
  it('SolutionPage emits install and announces nothing itself', async () => {
    const view = render(SolutionPage, {
      props: { integration: sampleSolution, installs: sampleSolutionInstalls }
    })
    // Update sits on the Applications tab; the page opens on Overview.
    await userEvent.click(view.getByRole('tab', { name: 'Applications' }))
    const update = (await view.findAllByRole('button', { name: /^Update to/ }))[0]!
    await fireEvent.click(update)
    expect(view.emitted<[string, boolean]>('install')?.[0]).toEqual(['storefront', true])
    expect(document.body.textContent).not.toContain('Updating Waiting Room')
  })

  it('SolutionPage describes the integration it is given, with no text of the sample', async () => {
    const view = render(SolutionPage, {
      props: {
        integration: {
          id: 'rate-guard',
          name: 'Rate Guard',
          vendor: 'Acme',
          category: 'Access Control',
          context: 'Firewall',
          version: '1.4.0',
          updated: 'Oct 30, 2026',
          description: 'Limit how many requests one client can make.',
          overview: 'Installing adds a function instance.',
          needs: ['Read the application rules']
        }
      }
    })
    expect(view.getByRole('heading', { level: 1, name: 'Rate Guard' })).toBeTruthy()
    expect(view.getByText('Installing adds a function instance.')).toBeTruthy()
    expect(view.getAllByRole('tab').map((tab) => tab.textContent?.trim())).toEqual([
      'Overview',
      'Applications'
    ])
    await userEvent.click(view.getByRole('tab', { name: 'Applications' }))
    expect(await view.findByText('No application yet')).toBeTruthy()
    expect(view.container.textContent).not.toContain('queue')
  })

  it('SolutionPage offers the applications it is given, never the sample ones', async () => {
    const integration = {
      id: 'rate-guard',
      name: 'Rate Guard',
      vendor: 'Acme',
      category: 'Access Control',
      context: 'Firewall',
      version: '1.4.0',
      updated: 'Oct 30, 2026',
      description: 'Limit how many requests one client can make.',
      overview: 'Installing adds a function instance.',
      needs: []
    }
    const installs = [{ application: 'my-app', version: '1.0.0' }]
    const view = render(SolutionPage, { props: { integration, installs } })
    const names = () =>
      view.getAllByRole('option').map((option) => option.textContent?.trim().split(/\s/)[0])
    await userEvent.click(view.getByRole('combobox', { name: /Application/ }))
    await waitFor(() => expect(names()).toEqual(['my-app']))
    await view.rerender({ applications: ['my-app', 'my-api'] })
    await waitFor(() => expect(names()).toEqual(['my-app', 'my-api']))
    await userEvent.click(view.getByRole('option', { name: /my-api/ }))
    await userEvent.click(view.getByRole('button', { name: 'Install' }))
    expect(view.emitted('install')).toEqual([['my-api', false]])
  })

  it('ConfigurePage saves with the queue off, keeping the saved value of a field left empty', async () => {
    const view = render(ConfigurePage, { props: configurePageProps })
    const capacity = view.getByRole('textbox', { name: /Capacity/ })
    await fireEvent.update(capacity, '')
    await fireEvent.click(view.getByRole('button', { name: /^Save/ }))
    expect(view.emitted('submit')).toBeUndefined()
    expect(view.getByText('Enter the requests per second to let in.')).toBeTruthy()
    await fireEvent.click(view.getByRole('switch', { name: 'Queue visitors' }))
    expect(view.queryByText('Enter the requests per second to let in.')).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: /^Save/ }))
    expect(view.emitted('submit')).toEqual([
      [{ enabled: false, capacity: '400', title: 'You are in line', session: '15' }]
    ])
  })

  it('ConfigurePage emits the settings and resets to the saved ones the app passes back', async () => {
    const view = render(ConfigurePage, { props: configurePageProps })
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

describe('view/view-marketplace with no data passed', () => {
  it('shows the empty state, never the sample', async () => {
    const view = render(ViewMarketplace)
    await waitFor(() => expect(view.container.textContent).toContain('No integrations yet'))
    expect(view.container.textContent).not.toContain('Rate Guard')
  })

  it('says a left-out integration was not found', () => {
    const view = render(SolutionPage)
    expect(view.container.textContent).toContain('not found')
    expect(view.container.textContent).not.toContain('Waiting Room')
  })

  it('shows the usage and the changelog only when the app gives them', () => {
    const view = render(SolutionPageVariant)
    expect(view.getByRole('tab', { name: 'Usage' })).toBeTruthy()
    expect(view.getByRole('tab', { name: 'Changelog' })).toBeTruthy()
  })
})
