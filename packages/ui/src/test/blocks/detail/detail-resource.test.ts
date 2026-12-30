import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/vue'
import axe from 'axe-core'
import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { type Component, defineComponent, effectScope, h, nextTick, ref } from 'vue'

import DetailsPage from '../../../../blocks/detail/detail-resource/detail-resource.vue'
import ApplicationBuildForm from '../../../../blocks/detail/detail-resource/parts/application-build-form.vue'
import ApplicationBuildOverview from '../../../../blocks/detail/detail-resource/parts/application-build-overview.vue'
import ApplicationBuildPage from '../../../../blocks/detail/detail-resource/parts/application-build-page.vue'
import ApplicationDeploymentsTab from '../../../../blocks/detail/detail-resource/parts/application-deployments-tab.vue'
import ApplicationOverview from '../../../../blocks/detail/detail-resource/parts/application-overview.vue'
import ApplicationVersionsTab from '../../../../blocks/detail/detail-resource/parts/application-versions-tab.vue'
import DeployAction from '../../../../blocks/detail/detail-resource/parts/deploy-action.vue'
import ProductionChecklistCard from '../../../../blocks/detail/detail-resource/parts/production-checklist-card.vue'
import ResourceBuildPage from '../../../../blocks/detail/detail-resource/parts/resource-build-page.vue'
import ResourceBuildTab from '../../../../blocks/detail/detail-resource/parts/resource-build-tab.vue'
import ResourceNotFoundPart from '../../../../blocks/detail/detail-resource/parts/resource-not-found.vue'
import ResourceVersionsTab from '../../../../blocks/detail/detail-resource/parts/resource-versions-tab.vue'
import ResourceVersionsTable from '../../../../blocks/detail/detail-resource/parts/resource-versions-table.vue'
import ServiceEnvironmentSwitch from '../../../../blocks/detail/detail-resource/parts/service-environment-switch.vue'
import ServiceOverviewTab from '../../../../blocks/detail/detail-resource/parts/service-overview-tab.vue'
import ServiceSummaryCard from '../../../../blocks/detail/detail-resource/parts/service-summary-card.vue'
import TabRouteEmpty from '../../../../blocks/detail/detail-resource/parts/tab-route-empty.vue'
import TopologyPanel from '../../../../blocks/detail/detail-resource/parts/topology-panel.vue'
import {
  application,
  buildApplication,
  buildRepository,
  buildToken,
  firstDeployServices,
  neverDeployedResource,
  productionSteps,
  sampleResource,
  sampleService,
  serviceEnvironments,
  serviceTargets,
  serviceTopology
} from '../../../../blocks/detail/detail-resource/sample'
import { useTopologyStaging } from '../../../../blocks/detail/detail-resource/use-topology-staging'
import Application from '../../../../blocks/detail/detail-resource/variants/application.vue'
import ApplicationBuild from '../../../../blocks/detail/detail-resource/variants/application-build.vue'
import FirstDeploy from '../../../../blocks/detail/detail-resource/variants/first-deploy.vue'
import ResourceNotFound from '../../../../blocks/detail/detail-resource/variants/not-found.vue'
import Policy from '../../../../blocks/detail/detail-resource/variants/policy.vue'
import ResourceBuild from '../../../../blocks/detail/detail-resource/variants/resource-build.vue'
import ResourceVersions from '../../../../blocks/detail/detail-resource/variants/resource-versions.vue'
import Service from '../../../../blocks/detail/detail-resource/variants/service.vue'
import ServiceOverview from '../../../../blocks/detail/detail-resource/variants/service-overview.vue'
import ConsoleLayout from '../../../components/layout/console-layout/console-layout.vue'
import { expectNoA11yViolations } from '../../axe'
import { expectDeleteWaits } from '../../delete-waits'
import { useToastRegion } from '../../toast-region'

const sampleResourceLike = {
  name: 'analytics-app',
  domain: 'analytics.example.com',
  deploymentId: '1',
  environment: 'Production',
  status: 'Ready',
  statusSeverity: 'success' as const,
  createdAt: new Date(Date.UTC(2026, 10, 1)),
  createdBy: 'Jane Doe',
  framework: 'Astro',
  frameworkIcon: 'az-color az-astro'
}

const buildPage = {
  name: 'analytics-app',
  repository: buildRepository,
  token: buildToken,
  framework: 'Next.js'
}

useToastRegion()

afterEach(() => cleanup())

const wait = { timeout: 4000 }

const inConsoleLayout = (page: Component) =>
  defineComponent({
    render: () =>
      h(
        ConsoleLayout,
        { breadcrumbs: [{ label: 'Resources', href: '/resources' }] },
        { default: () => h(page) }
      )
  })

afterEach(() => {
  document.documentElement.style.overflow = ''
  document.body.style.overflow = ''
})
describe('detail-resource#ApplicationBuild', () => {
  it('raises the drop target while files hover and opens the deploy drawer on drop', async () => {
    const { container } = render(ApplicationBuild)
    const root = container.firstElementChild as HTMLElement
    const dataTransfer = new DataTransfer()
    dataTransfer.items.add(new File(['x'], 'site.zip'))
    root.dispatchEvent(
      new DragEvent('dragenter', { dataTransfer, bubbles: true, cancelable: true })
    )
    expect(await screen.findByText('Drop your project to deploy it')).toBeTruthy()
    root.dispatchEvent(new DragEvent('drop', { dataTransfer, bubbles: true, cancelable: true }))
    const drawer = await screen.findByRole('dialog', { name: 'Deploy storefront-app' })
    expect(drawer.textContent).toContain('site.zip')
  })

  it('opens the same deploy drawer from the Choose folder button, with no drag', async () => {
    const click = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(function (
      this: HTMLInputElement
    ) {
      expect(this.webkitdirectory).toBe(true)
      const file = new File(['x'], 'index.html')
      Object.defineProperty(file, 'webkitRelativePath', { value: 'storefront/index.html' })
      Object.defineProperty(this, 'files', { value: [file] })
      this.dispatchEvent(new Event('change'))
    })
    onTestFinished(() => click.mockRestore())
    render(ApplicationBuild)
    await fireEvent.click(await screen.findByRole('button', { name: 'Choose folder' }))
    const drawer = await screen.findByRole('dialog', { name: 'Deploy storefront-app' })
    expect(drawer.textContent).toContain('storefront')
  })
})

describe('detail-resource#ResourceBuild', () => {
  it('masks the API token and copies the token, not its name', async () => {
    const view = render(ResourceBuild)
    const token = (await view.findByLabelText('API token')) as HTMLInputElement
    expect(token.type).toBe('password')
    expect(token.value).toMatch(/^azn_/)
    expect(view.getByRole('button', { name: 'Copy API token' })).toBeTruthy()
  })
})

describe('detail/detail-resource', () => {
  it('gives Visit the live address and links each tab the variant does not draw to its child route', async () => {
    const view = render(DetailsPage, { props: { resource: sampleResource } })
    const visit = view.getByRole('link', { name: /Visit/ })
    expect(visit.getAttribute('href')).toBe('https://analytics-app-z1x2c3.example.com')
    expect(visit.closest('[data-duplicate]')).not.toBeNull()
    expect(view.getByRole('link', { name: '1213275262' }).getAttribute('href')).toBe(
      '/deployments/1213275262'
    )
    await fireEvent.click(view.getByRole('tab', { name: 'Versions' }))
    const open = await waitFor(() => view.getByRole('link', { name: 'Open Versions' }))
    expect(open.getAttribute('href')).toBe('/resources/analytics-app/versions')
  })

  it('renders the resource it is given, follows the tab model and emits its actions', async () => {
    const view = render(DetailsPage, {
      props: {
        tab: 'overview',
        resource: {
          name: 'acme-store',
          domain: 'store.example.com',
          deploymentId: '4410022',
          deploymentHref: '/deployments/4410022',
          environment: 'Staging',
          status: 'Building',
          statusSeverity: 'info',
          createdAt: new Date(Date.UTC(2026, 10, 1)),
          createdBy: 'Jane Doe',
          framework: 'Astro',
          frameworkIcon: 'az-color az-astro'
        }
      }
    })
    expect(view.getByRole('link', { name: /Visit/ }).getAttribute('href')).toBe(
      'https://store.example.com'
    )
    expect(view.getByRole('link', { name: /4410022/ }).getAttribute('href')).toBe(
      '/deployments/4410022'
    )
    expect(view.container.textContent).toContain('Astro')
    const created = within(view.getByTestId('resource-detail__created'))
    expect(created.getByText('Jane Doe')).toBeTruthy()
    expect(created.getByTestId('timestamp').querySelector('time')?.getAttribute('datetime')).toBe(
      '2026-11-01T00:00:00.000Z'
    )
    expect(view.container.textContent).not.toContain('analytics-app')
    await fireEvent.click(view.getByRole('button', { name: 'Connect Git repository' }))
    const connect = view.emitted('connect-repository') as [MouseEvent][]
    expect(connect).toHaveLength(1)
    expect(connect[0][0]).toBeInstanceOf(MouseEvent)
    await fireEvent.click(view.getByRole('tab', { name: 'Build' }))
    expect(view.emitted('update:tab')).toEqual([['build']])
    await view.rerender({ tab: 'build' })
    const open = await waitFor(() => view.getByRole('link', { name: 'Open Build' }))
    expect(open.getAttribute('href')).toBe('/resources/acme-store/build')
  })

  it('links a tab with no content through tabHref and renders the content a tab slot gives', async () => {
    const view = render(DetailsPage, {
      props: {
        resource: sampleResource,
        tab: 'build',
        tabHref: (tab: string) => `/console/apps/analytics-app/${tab}`
      },
      slots: {
        versions: ({ resource }: { resource: { name: string } }) =>
          h('p', { 'data-testid': 'app-versions' }, `Versions of ${resource.name}`)
      }
    })
    const open = await waitFor(() => view.getByRole('link', { name: 'Open Build' }))
    expect(open.getAttribute('href')).toBe('/console/apps/analytics-app/build')
    await view.rerender({ tab: 'versions' })
    const own = await waitFor(() => view.getByTestId('app-versions'))
    expect(own.textContent).toBe('Versions of analytics-app')
    expect(view.queryByRole('link', { name: 'Open Versions' })).toBeNull()
  })

  it('names the page with an h1 and shows a resource that was never deployed', () => {
    const view = render(DetailsPage, {
      props: {
        resource: {
          name: 'fresh-app',
          domain: 'fresh-app.example.com',
          deploymentId: '',
          environment: 'Production',
          status: 'Ready',
          statusSeverity: 'success',
          createdAt: new Date(0),
          createdBy: 'Jane Doe',
          framework: 'Nuxt',
          frameworkIcon: 'az-color az-nuxt'
        }
      }
    })
    expect(view.getByRole('heading', { level: 1, name: 'fresh-app' })).toBeTruthy()
    expect(view.getByText('Not deployed yet')).toBeTruthy()
    expect(view.getByText('Not deployed')).toBeTruthy()
    expect(view.getAllByText('None').length).toBe(2)
    expect(view.queryByRole('link', { name: /Visit/ })).toBeNull()
    expect(view.queryByText('Ready')).toBeNull()
  })

  it('shows a resource that was never deployed as the Overview', () => {
    const view = render(DetailsPage, { props: { resource: neverDeployedResource } })
    expect(view.getByRole('heading', { level: 1, name: 'docs-site' })).toBeTruthy()
    expect(view.getByText('Not deployed yet')).toBeTruthy()
    expect(view.queryByRole('link', { name: /Visit/ })).toBeNull()
  })

  it('adds a custom domain from an IconButton', () => {
    const view = render(Service)
    expect(view.getByRole('button', { name: 'Add a custom domain' })).toBeTruthy()
  })

  it('shows who created the service and when, as a relative Timestamp', () => {
    const view = render(Service)
    const created = within(view.getByTestId('resource-detail__created'))
    expect(created.getByText('Ethan Brooks')).toBeTruthy()
    expect(created.getByTestId('timestamp').querySelector('time')?.getAttribute('datetime')).toBe(
      '2026-09-22T14:30:00.000Z'
    )
  })

  it.each([
    ['Application', Application, '2026-10-27T12:00:00.000Z'],
    ['ApplicationBuild', ApplicationBuild, '2026-11-10T09:00:00.000Z'],
    ['FirstDeploy', FirstDeploy, '2026-11-10T11:58:00.000Z']
  ] as const)('%s shows Created as a relative Timestamp', (_name, page, iso) => {
    const view = render(page)
    const created = view.getAllByTestId('resource-detail__created')
    const times = created.map((fact) =>
      within(fact).getByTestId('timestamp').querySelector('time')?.getAttribute('datetime')
    )
    expect(times).toContain(iso)
  })

  it('dates a service that is still deploying a moment ago, never in the future', () => {
    const view = render(FirstDeploy)
    const created = view.getAllByTestId('resource-detail__created')
    expect(created[0]?.textContent).toContain('2 minutes ago')
    expect(view.container.textContent).not.toMatch(/\bin \d+ /)
  })

  it('holds Visit back with a reason on a service still deploying or inactive', () => {
    const view = render(FirstDeploy)
    const visits = view.getAllByRole('button', { name: 'Visit' })
    expect(visits).toHaveLength(2)
    for (const visit of visits) {
      expect(visit.getAttribute('aria-disabled')).toBe('true')
      expect(visit.closest('[data-duplicate]')).toBeNull()
    }
    expect(visits[0]?.getAttribute('title')).toBe('Available once the first deploy finishes')
    expect(view.queryByRole('link', { name: /Visit/ })).toBeNull()
  })

  it('opens the other domains from a native button with the touch layer', () => {
    const view = render(Service)
    const more = view.getByRole('button', { name: '+7, show all 8 generated hostnames' })
    expect(more.textContent).toContain('+7')
    expect(more.tagName).toBe('BUTTON')
    expect(more.querySelector('[data-slot="touch-target"]')).toBeTruthy()
  })

  it('names the other domains button starting with the count it shows', async () => {
    const view = render(Service)
    const more = view.getByRole('button', { name: /generated hostnames$/ })
    const results = await axe.run(more, {
      runOnly: { type: 'rule', values: ['label-content-name-mismatch'] }
    })
    expect(results.violations).toEqual([])
    expect(results.passes.map((rule) => rule.id)).toContain('label-content-name-mismatch')
  })
})

describe('detail-resource#Application', () => {
  it('shows the five resource tabs and draws the topology on the Overview without axe findings', async () => {
    render(inConsoleLayout(Application))
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent?.trim())).toEqual([
      'Overview',
      'Versions',
      'Build',
      'Deployments',
      'Settings'
    ])
    expect(await screen.findByRole('heading', { name: 'Deployment topology' })).toBeTruthy()
    expect(await screen.findByText('shop.example.com')).toBeTruthy()
    expect(screen.getByText('edge-guard')).toBeTruthy()
    await expectNoA11yViolations(document.body)
  })

  it('deploys from the drawer and reports with Edit and Redeploy', async () => {
    render(Application)
    await fireEvent.click(screen.getByRole('button', { name: 'Deploy' }))
    const drawer = await screen.findByRole('dialog', { name: 'Deploy storefront-app' })
    expect(within(drawer).getByText(/No topology change is staged/)).toBeTruthy()
    await fireEvent.click(within(drawer).getByRole('button', { name: 'Deploy' }))
    await waitFor(() => expect(screen.getByText('storefront-app is live.')).toBeTruthy(), wait)
    expect(screen.getByRole('button', { name: 'Edit' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Redeploy' })).toBeTruthy()
    await fireEvent.click(screen.getByRole('tab', { name: 'Versions' }))
    await fireEvent.click(screen.getByRole('button', { name: 'Edit' }))
    expect(screen.getByRole('tab', { name: 'Overview' }).getAttribute('aria-selected')).toBe('true')
  })

  it('sends the Build and Settings tabs to their own routes', async () => {
    render(Application)
    await fireEvent.click(screen.getByRole('tab', { name: 'Settings' }))
    expect((await screen.findByRole('link', { name: /Settings/ })).getAttribute('href')).toBe(
      '/applications/storefront-app/settings'
    )
  })
})

describe('detail-resource#Application data', () => {
  it('shows the application it is given in the heading, overview, topology and deploy drawer', async () => {
    render(Application, {
      props: {
        application: {
          name: 'checkout-app',
          host: 'checkout.example.com',
          deployment: '5100200300',
          version: 'QW3E4RTY'
        }
      }
    })
    expect(screen.getByRole('heading', { name: 'checkout-app' })).toBeTruthy()
    expect(screen.getAllByText('checkout.example.com').length).toBeGreaterThan(0)
    expect(screen.getByText('5100200300')).toBeTruthy()
    expect(screen.getByText('QW3E4RTY')).toBeTruthy()
    expect(screen.queryByText('storefront-app')).toBeNull()
    await fireEvent.click(screen.getByRole('button', { name: 'Deploy' }))
    expect(await screen.findByRole('dialog', { name: 'Deploy checkout-app' })).toBeTruthy()
  })
})

describe('detail-resource#ServiceOverview', () => {
  it('keeps the summary card environment in step with the breadcrumb switch', async () => {
    render(inConsoleLayout(ServiceOverview))
    const trigger = await screen.findByRole('combobox', { name: 'Switch environment' })
    const cardSwitch = () => document.querySelector('.az-layers')?.nextElementSibling?.textContent
    expect(cardSwitch()).toBe('Production')
    await fireEvent.click(trigger)
    await fireEvent.click(await screen.findByRole('option', { name: /^Preview/ }))
    await waitFor(() => expect(cardSwitch()).toBe('Preview'))
    expect(trigger.textContent).toContain('Preview')
  })

  it('links its crumbs where the app says and emits add-environment from the switch', async () => {
    await page.viewport(1280, 900)
    const added = vi.fn()
    render(
      inConsoleLayout(
        defineComponent({
          render: () =>
            h(ServiceEnvironmentSwitch, {
              environment: 'Production',
              service: 'acme-api',
              environments: serviceEnvironments,
              listHref: '/console/services',
              serviceHref: '/console/services/42',
              onAddEnvironment: added
            })
        })
      )
    )
    const environments = await screen.findByRole('combobox', { name: 'Switch environment' })
    expect(document.querySelector('a[href="/console/services/42"]')?.textContent).toContain(
      'acme-api'
    )
    await fireEvent.click(environments)
    await fireEvent.click(await screen.findByRole('button', { name: 'Add environment' }))
    expect(added).toHaveBeenCalledTimes(1)
    expect(added.mock.calls[0]?.[0]).toBeInstanceOf(Event)
  })

  it('draws the service it is given and emits add-domain from the card, the node and the checklist', async () => {
    const scope = effectScope()
    const staging = scope.run(() =>
      useTopologyStaging({
        targets: serviceTargets,
        bound: { origin: 'uploads' },
        name: 'acme-api',
        toastId: 'service-test',
        onEdit: () => undefined,
        request: () => Promise.resolve()
      })
    )!
    const view = render(ServiceOverviewTab, {
      props: {
        environment: 'Production',
        staging,
        service: { ...sampleService, id: '42', active: false },
        nodes: {
          ...serviceTopology,
          service: { ...serviceTopology.service, title: 'acme-api', fields: [] }
        },
        steps: productionSteps.map((step) => ({ ...step, done: step.id === 'policy' }))
      }
    })
    expect((await view.findAllByText('acme-api')).length).toBeGreaterThan(0)
    expect(view.container.textContent).toContain('Inactive')
    expect(view.container.textContent).not.toContain('1020655')
    await fireEvent.click(view.getByRole('button', { name: 'Add a custom domain' }))
    await fireEvent.click(view.getByRole('button', { name: 'Add domain' }))
    expect(view.emitted('add-domain')).toHaveLength(2)
    await fireEvent.click(view.getByRole('button', { name: 'Expand the production checklist' }))
    const drawer = await screen.findByRole('dialog')
    await fireEvent.click(within(drawer).getByRole('button', { name: 'Add domain' }))
    expect(view.emitted('add-domain')).toHaveLength(3)
    scope.stop()
  })
})

describe('detail-resource#ResourceVersions', () => {
  it('reads its relative times from the sample clock, so a prerendered page hydrates the same text', () => {
    const createdTexts = () =>
      screen
        .getAllByRole('row')
        .slice(1)
        .map((row) => row.textContent ?? '')
    render(ResourceVersions)
    const now = createdTexts()
    cleanup()
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2031-01-01T00:00:00Z'))
    try {
      render(ResourceVersions)
      expect(createdTexts()).toEqual(now)
    } finally {
      vi.useRealTimers()
    }
  })
})

describe('detail-resource ResourceVersionsTable', () => {
  const rows = [
    {
      id: 'V2',
      name: 'V2',
      state: 'ready',
      description: 'Tune cache',
      author: 'Jane Doe',
      createdAt: '2026-11-02T10:00:00Z'
    },
    {
      id: 'V1',
      name: 'V1',
      state: 'archived',
      description: 'First',
      author: 'Sam Lee',
      createdAt: '2026-11-01T10:00:00Z'
    }
  ]
  const menuRow = (name: string) =>
    waitFor(() => {
      const row = Array.from(
        document.body.querySelectorAll<HTMLElement>('[role^="menuitem"]')
      ).find((item) => item.textContent?.includes(name))
      if (!row) throw new Error(`No ${name} menu row`)
      return row
    })

  it('renders the versions it is given, filters them and hides a column', async () => {
    const view = render(ResourceVersionsTable, { props: { versions: rows } })
    expect(view.getAllByRole('row')).toHaveLength(3)
    expect(view.container.textContent).not.toContain('ANWDC7RA')
    await userEvent.type(view.getByRole('combobox', { name: 'Filter versions' }), 'First{Enter}')
    await waitFor(() => expect(view.getAllByRole('row')).toHaveLength(2))
    expect(view.container.querySelector('table')?.textContent).toContain('First')
    await fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' })
    await fireEvent.click(view.getByRole('button', { name: 'Columns' }))
    await fireEvent.click(await menuRow('Description'))
    await waitFor(() =>
      expect(view.container.querySelector('table')?.textContent).not.toContain('First')
    )
  })

  it('offers Clear filters when nothing matches and the empty state when nothing exists', async () => {
    const view = render(ResourceVersionsTable, { props: { versions: rows } })
    await userEvent.type(view.getByRole('combobox', { name: 'Filter versions' }), 'zzz{Enter}')
    const table = view.container
    await waitFor(() => expect(table.textContent).toContain('No matching versions'))
    expect(table.textContent).not.toContain('No versions yet')
    await fireEvent.click(view.getByRole('button', { name: 'Clear filters' }))
    await waitFor(() => expect(view.getAllByRole('row')).toHaveLength(3))
    await view.rerender({ versions: [] })
    await waitFor(() => expect(table.textContent).toContain('No versions yet'))
    expect(table.textContent).toContain('Every deploy creates a version of this resource.')
    expect(view.queryByRole('button', { name: 'Clear filters' })).toBeNull()
  })

  it('links each name with versionHref, a button when openable, text otherwise', async () => {
    const linked = render(ResourceVersionsTable, {
      props: { versions: rows, versionHref: (version: { id: string }) => `/v/${version.id}` }
    })
    expect(linked.getByRole('link', { name: /V2/ }).getAttribute('href')).toBe('/v/V2')
    linked.unmount()
    const plain = render(ResourceVersionsTable, { props: { versions: rows } })
    expect(plain.queryByRole('link', { name: /V2/ })).toBeNull()
    expect(plain.queryByRole('button', { name: 'V2' })).toBeNull()
    expect(plain.getByText('V2')).toBeTruthy()
    plain.unmount()
    const opened: [Event, { id: string }][] = []
    const button = render(ResourceVersionsTable, {
      props: {
        versions: rows,
        openable: true,
        onOpen: (event: Event, version: { id: string }) => opened.push([event, version])
      }
    })
    const name = button.getByRole('button', { name: 'V2' })
    expect(name.tagName).toBe('BUTTON')
    await fireEvent.click(name)
    expect(opened[0]?.[0]).toBeInstanceOf(MouseEvent)
    expect(opened[0]?.[1].id).toBe('V2')
  })

  it('offers Open configuration only when it leads somewhere', async () => {
    const openMenu = async (view: { getAllByRole: typeof screen.getAllByRole }) => {
      await fireEvent.click(view.getAllByRole('button', { name: 'Version actions' })[0]!)
      await menuRow('Deploy')
    }
    const plain = render(ResourceVersionsTable, { props: { versions: rows } })
    await openMenu(plain)
    expect(screen.queryByRole('menuitem', { name: 'Open configuration' })).toBeNull()
    plain.unmount()
    const linked = render(ResourceVersionsTable, {
      props: { versions: rows, versionHref: (version: { id: string }) => `#/v/${version.id}` }
    })
    await openMenu(linked)
    const link = await menuRow('Open configuration')
    expect(link.getAttribute('href')).toBe('#/v/V2')
    await fireEvent.click(link)
    expect(linked.emitted('open')).toBeUndefined()
    linked.unmount()
    const openable = render(ResourceVersionsTable, { props: { versions: rows, openable: true } })
    await openMenu(openable)
    await fireEvent.click(await menuRow('Open configuration'))
    expect(openable.emitted('open')).toHaveLength(1)
  })

  it('emits deploy from the row menu and refresh from the toolbar', async () => {
    const view = render(ResourceVersionsTable, { props: { versions: rows } })
    await fireEvent.click(view.getByRole('button', { name: 'Refresh' }))
    expect(view.emitted('refresh')).toHaveLength(1)
    await fireEvent.click(view.getAllByRole('button', { name: 'Version actions' })[0]!)
    await fireEvent.click(await menuRow('Deploy'))
    const [[, version]] = view.emitted('deploy') as [[Event, { id: string }]]
    expect(version.id).toBe('V2')
  })
})

describe('detail-resource#Policy', () => {
  it('reads Last modified from the sample clock, so a prerendered page hydrates the same text', () => {
    const modified = () => screen.getByText(/by Ethan Brooks/).textContent?.trim()
    render(Policy)
    const now = modified()
    cleanup()
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2031-01-01T00:00:00Z'))
    try {
      render(Policy)
      expect(modified()).toEqual(now)
    } finally {
      vi.useRealTimers()
    }
  })
})

describe('detail-resource ApplicationBuildPage requests', () => {
  const editBranch = async (view: ReturnType<typeof render>) => {
    await fireEvent.click(view.getByRole('tab', { name: 'Build' }))
    const branch = (await view.findByRole('textbox', {
      name: 'Production branch'
    })) as HTMLInputElement
    await fireEvent.update(branch, 'release')
  }

  it('emits save with the settings and counts them saved only when saving ends', async () => {
    const saving = ref(false)
    const saves: unknown[][] = []
    const Host = defineComponent(
      () => () =>
        h(ApplicationBuildPage, {
          application: buildApplication,
          saving: saving.value,
          onSave: (...args: unknown[]) => {
            saves.push(args)
            saving.value = true
          }
        })
    )
    const view = render(Host)
    await editBranch(view)
    await fireEvent.click(await view.findByRole('button', { name: 'Save' }))
    expect(saves).toHaveLength(1)
    expect(saves[0]?.[0]).toBeInstanceOf(MouseEvent)
    expect(saves[0]?.[1]).toMatchObject({ productionBranch: 'release' })
    await nextTick()
    await nextTick()
    expect(view.getByRole('button', { name: 'Save' })).toBeTruthy()
    saving.value = false
    await waitFor(() => expect(view.queryByRole('button', { name: 'Save' })).toBeNull())
  })

  it('has the build form emit save with the DOM event first and the settings second', async () => {
    const form = {
      productionBranch: 'main',
      productionBranchMatch: 'is' as const,
      previewBranch: 'develop',
      previewBranchMatch: 'is' as const,
      buildCommand: '',
      buildCommandOverride: false,
      deployCommand: '',
      deployCommandOverride: false
    }
    const view = render(ApplicationBuildForm, {
      props: { form, repository: 'acme/storefront', dirty: true, saving: false }
    })
    await fireEvent.click(view.getByRole('button', { name: /^Save/ }))
    await fireEvent.submit(view.getByRole('form', { name: 'Build settings' }))
    const saves = view.emitted<[Event, typeof form]>('save') ?? []
    expect(saves).toHaveLength(2)
    expect(saves[0]?.[0]).toBeInstanceOf(MouseEvent)
    expect(saves[1]?.[0]).toBeInstanceOf(Event)
    for (const save of saves) expect(save[1]).toEqual(form)
  })

  it('draws its own bordered connect card while no repository is connected', async () => {
    const form = {
      productionBranch: 'main',
      productionBranchMatch: 'is' as const,
      previewBranch: '',
      previewBranchMatch: 'is' as const,
      buildCommand: '',
      buildCommandOverride: false,
      deployCommand: '',
      deployCommandOverride: false
    }
    const view = render(ApplicationBuildForm, { props: { form, dirty: false, saving: false } })
    const title = view.getByRole('heading', { name: 'Connect your repository' })
    expect(
      view.getByText(
        'Select a Git provider to connect your repository and start the deployment process.'
      )
    ).toBeTruthy()
    expect(title.closest('[data-bordered]')).not.toBeNull()
    expect(view.queryByRole('link', { name: 'Manage connected providers' })).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'Continue with GitHub' }))
    expect(view.emitted<[MouseEvent]>('connect')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
  })

  it('keeps the settings unsaved when the save fails', async () => {
    const view = render(ApplicationBuildPage, {
      props: { application: buildApplication, saveError: 'The save failed.' }
    })
    await editBranch(view)
    await fireEvent.click(await view.findByRole('button', { name: 'Save' }))
    expect(view.emitted('save')).toHaveLength(1)
    await nextTick()
    await nextTick()
    expect(view.getByRole('button', { name: 'Save' })).toBeTruthy()
  })

  it('shows why the save failed at the top of the form and scrolls it into view', async () => {
    const view = render(ApplicationBuildPage, { props: { application: buildApplication } })
    await editBranch(view)
    await view.rerender({ saving: true })
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView')
    try {
      await view.rerender({ saving: false, saveError: 'Quota reached' })
      const reason = await view.findByText('Quota reached')
      expect(reason.closest('[role="alert"]')).not.toBeNull()
      expect(scroll).toHaveBeenCalled()
    } finally {
      scroll.mockRestore()
    }
    await view.rerender({ saving: true })
    expect(view.queryByText('Quota reached')).toBeNull()
  })

  it('counts the settings saved at once when the save handler sets no saving', async () => {
    const view = render(ApplicationBuildPage, { props: { application: buildApplication } })
    await editBranch(view)
    await fireEvent.click(await view.findByRole('button', { name: 'Save' }))
    await waitFor(() => expect(view.queryByRole('button', { name: 'Save' })).toBeNull())
  })

  it('emits deploy with the source the drawer names and shows deploying from the prop', async () => {
    const view = render(ApplicationBuildPage, { props: { application: buildApplication } })
    await fireEvent.click(view.getByRole('button', { name: 'Deploy' }))
    const drawer = await screen.findByRole('dialog', { name: 'Deploy storefront-app' })
    await fireEvent.click(within(drawer).getByRole('button', { name: 'Deploy' }))
    const deploys = view.emitted<unknown[]>('deploy')
    expect(deploys).toHaveLength(1)
    expect(deploys?.[0]?.[0]).toBeInstanceOf(MouseEvent)
    expect(deploys?.[0]?.[1]).toBe('the main branch')
    await view.rerender({ deploying: true })
    expect(view.getAllByRole('button', { name: 'Deploy' })[0]?.hasAttribute('data-loading')).toBe(
      true
    )
  })
})

describe('detail-resource Disconnect', () => {
  it('keeps the repository until the server confirms, and shows why it was refused', async () => {
    const view = render(ResourceBuildPage, { props: { ...buildPage, connected: true } })
    const listed = () => view.container.textContent!.includes(buildRepository)
    await expectDeleteWaits({
      view,
      event: 'disconnect',
      request: { busy: 'disconnecting', error: 'disconnectError' },
      ask: () => fireEvent.click(view.getByRole('button', { name: 'Disconnect' })),
      confirm: 'Disconnect',
      listed,
      removed: { connected: false }
    })
    expect(view.emitted<unknown[]>('disconnect')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
  })

  it('asks before it reports Disconnect on the application build tab', async () => {
    const view = render(ApplicationBuildPage, { props: { application: buildApplication } })
    await fireEvent.click(view.getByRole('tab', { name: 'Build' }))
    await fireEvent.click(await view.findByRole('button', { name: 'Disconnect' }))
    const dialog = await screen.findByRole('alertdialog', { name: 'Disconnect repository' })
    expect(view.emitted('disconnect')).toBeUndefined()
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Disconnect' }))
    const emitted = view.emitted<unknown[]>('disconnect')
    expect(emitted).toHaveLength(1)
    expect(emitted?.[0]?.[0]).toBeInstanceOf(MouseEvent)
    await view.rerender({ application: { ...buildApplication, repository: '' } })
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
  })
})

describe('detail-resource topology removals', () => {
  const firewall = {
    id: 'firewall',
    eyebrow: 'Firewall',
    title: 'edge-guard',
    boundValue: 'edge-guard',
    bindable: true,
    removable: true,
    bindOptions: [{ value: 'edge-guard', label: 'edge-guard' }]
  }
  const panel = {
    description: 'How a request reaches this application.',
    nodes: [firewall],
    edges: [],
    stagedCount: 0,
    stagedNote: '',
    openKeys: []
  }
  const removeButton = () => screen.findByRole('button', { name: 'Remove Firewall' })

  it('keeps a binding until the server confirms, and shows why it was refused', async () => {
    const view = render(TopologyPanel, { props: panel })
    await expectDeleteWaits({
      view,
      event: 'remove',
      request: { busy: 'removing', error: 'removeError' },
      ask: async () => fireEvent.click(await removeButton()),
      confirm: 'Remove',
      listed: () => view.container.textContent!.includes('edge-guard'),
      removed: { nodes: [{ ...firewall, title: '', boundValue: '' }] }
    })
    expect(view.emitted('remove')?.[0]).toEqual(['firewall'])
  })

  it('moves focus into the dialog and back to the slot, and stages a confirmed removal', async () => {
    render(Application)
    await userEvent.click(await removeButton())
    const dialog = await screen.findByRole('alertdialog', { name: 'Remove Firewall' })
    expect(dialog.textContent).toContain('edge-guard')
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true))
    within(dialog).getByRole('button', { name: 'Remove' }).focus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
    const slot = screen
      .getByText('Deploy to remove this firewall.')
      .closest('[data-slot="flow-diagram-card-end"]') as HTMLElement
    await waitFor(() => expect(slot.contains(document.activeElement)).toBe(true))
  })

  it('drops a pick that is only staged without asking', async () => {
    const view = render(TopologyPanel, {
      props: { ...panel, nodes: [{ ...firewall, dashed: true }] }
    })
    await fireEvent.click(await removeButton())
    expect(view.emitted('remove')).toEqual([['firewall']])
    expect(screen.queryByRole('alertdialog')).toBeNull()
  })
})

describe('detail-resource build settings', () => {
  it('keeps a command on its default until Override enables the field', async () => {
    const view = render(ResourceBuildPage, { props: { ...buildPage, connected: true } })
    const field = view.getByRole('textbox', { name: 'Build command' }) as HTMLInputElement
    expect(field.disabled).toBe(true)
    expect(field.value).toBe('')
    expect(field.placeholder).toBe('platform build')
    const override = view.getByRole('switch', { name: 'Override the build command' })
    expect(override).toHaveAttribute('aria-checked', 'false')
    await fireEvent.click(override)
    expect(override).toHaveAttribute('aria-checked', 'true')
    await waitFor(() => expect(field.disabled).toBe(false))
    await fireEvent.update(field, 'npm run build')
    expect(field.value).toBe('npm run build')
    expect(view.getByText('You have unsaved changes.')).toBeTruthy()
  })

  it('pairs each branch with its match rule in one group', () => {
    const view = render(ResourceBuildPage, { props: { ...buildPage, connected: true } })
    for (const name of ['Production branch', 'Preview branch']) {
      const field = view.getByRole('textbox', { name }) as HTMLInputElement
      const group = field.closest('[role="group"]') as HTMLElement
      expect(group).toBeTruthy()
      expect(
        within(group).getByRole('combobox', { name: `${name}: how a branch matches` })
      ).toHaveTextContent('Branch is')
    }
    expect(
      (view.getByRole('textbox', { name: 'Production branch' }) as HTMLInputElement).value
    ).toBe('main')
  })
})

describe('detail-resource tab parts', () => {
  const version = {
    id: 'V2',
    name: 'V2',
    state: 'ready',
    description: 'Tune cache',
    author: 'Jane Doe',
    createdAt: '2026-11-02T10:00:00Z'
  }
  const deployment = {
    id: '4182093317',
    version: 'V2',
    environment: 'Production',
    status: 'Live',
    createdAt: '2026-11-10T09:00:00Z'
  }

  it('fills the versions, build and deployments slots without a second tab bar', async () => {
    const view = render(DetailsPage, {
      props: { resource: sampleResourceLike, tab: 'versions' },
      slots: {
        versions: () => h(ResourceVersionsTab, { versions: [version] }),
        build: () => h(ResourceBuildTab),
        deployments: () => h(ApplicationDeploymentsTab, { deployments: [deployment], severity: {} })
      }
    })
    expect(view.getByRole('heading', { level: 2, name: 'Versions' })).toBeTruthy()
    expect(view.getByText('V2')).toBeTruthy()
    await view.rerender({ tab: 'build' })
    expect(await view.findByRole('heading', { level: 2, name: 'Build' })).toBeTruthy()
    expect(view.getAllByRole('tablist')).toHaveLength(1)
    await view.rerender({ tab: 'deployments' })
    expect(await view.findByText('4182093317')).toBeTruthy()
    await expectNoA11yViolations(view.container)
  })

  it('emits add-version, refresh and open from the Versions tab', async () => {
    const view = render(ResourceVersionsTab, { props: { versions: [version], openable: true } })
    await fireEvent.click(view.getByRole('button', { name: 'New version' }))
    expect(view.emitted<unknown[]>('add-version')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
    await fireEvent.click(view.getByRole('button', { name: 'Refresh' }))
    expect(view.emitted('refresh')).toHaveLength(1)
    await fireEvent.click(view.getByRole('button', { name: 'V2' }))
    expect(view.emitted<[Event, typeof version]>('open')?.[0]?.[1].id).toBe('V2')
  })

  it('starts the Build form from the stored settings', () => {
    const view = render(ResourceBuildTab, {
      props: {
        connected: true,
        settings: {
          productionBranch: 'release',
          productionBranchMatch: 'is',
          previewBranch: 'develop',
          previewBranchMatch: 'is',
          buildCommand: 'npm run build',
          buildCommandOverride: true,
          deployCommand: '',
          deployCommandOverride: false
        }
      }
    })
    const value = (name: string) => (view.getByRole('textbox', { name }) as HTMLInputElement).value
    expect(value('Production branch')).toBe('release')
    expect(value('Build command')).toBe('npm run build')
    expect(view.queryByText('You have unsaved changes.')).toBeNull()
  })

  const storedSettings = {
    productionBranch: 'release',
    productionBranchMatch: 'is' as const,
    previewBranch: 'develop',
    previewBranchMatch: 'is' as const,
    buildCommand: 'npm run build',
    buildCommandOverride: true,
    deployCommand: '',
    deployCommandOverride: false
  }

  it('fills the Build form with settings that arrive after it mounts', async () => {
    const view = render(ResourceBuildTab, { props: { connected: true } })
    const branch = () =>
      (view.getByRole('textbox', { name: 'Production branch' }) as HTMLInputElement).value
    await view.rerender({ settings: storedSettings })
    expect(branch()).toBe('release')
    expect(view.queryByText('You have unsaved changes.')).toBeNull()
  })

  it('keeps an unsaved edit when the stored settings change', async () => {
    const view = render(ResourceBuildTab, { props: { connected: true, settings: storedSettings } })
    const branch = () =>
      view.getByRole('textbox', { name: 'Production branch' }) as HTMLInputElement
    await fireEvent.update(branch(), 'hotfix')
    await view.rerender({ settings: { ...storedSettings, previewBranch: 'next' } })
    expect(branch().value).toBe('hotfix')
    await fireEvent.click(view.getByRole('button', { name: 'Discard' }))
    expect(branch().value).toBe('release')
  })

  it('asks before the Build tab loses an unsaved edit', async () => {
    const view = render(ResourceBuildPage, { props: { ...buildPage, connected: true } })
    const branch = () =>
      view.getByRole('textbox', { name: 'Production branch' }) as HTMLInputElement
    const dialog = () => within(document.body).findByRole('alertdialog')
    await fireEvent.update(branch(), 'hotfix')
    await fireEvent.mouseDown(view.getByRole('tab', { name: 'Versions' }))
    await fireEvent.click(view.getByRole('tab', { name: 'Versions' }))
    await fireEvent.click(within(await dialog()).getByRole('button', { name: 'Keep editing' }))
    await waitFor(() => expect(within(document.body).queryByRole('alertdialog')).toBeNull())
    expect(branch().value).toBe('hotfix')
    await fireEvent.click(view.getByRole('tab', { name: 'Versions' }))
    const discard = within(await dialog()).getByRole('button', { name: /^Discard/ })
    await fireEvent.click(discard)
    await waitFor(() =>
      expect(view.getByRole('tab', { name: 'Versions' }).getAttribute('aria-selected')).toBe('true')
    )
  })

  it('leaves the Build tab at once when nothing changed', async () => {
    const view = render(ResourceBuildPage, { props: { ...buildPage, connected: true } })
    await fireEvent.click(view.getByRole('tab', { name: 'Versions' }))
    await waitFor(() =>
      expect(view.getByRole('tab', { name: 'Versions' }).getAttribute('aria-selected')).toBe('true')
    )
    expect(within(document.body).queryByRole('alertdialog')).toBeNull()
  })

  it('shows Manage connected providers only with providersHref', async () => {
    const view = render(ResourceBuildTab)
    expect(view.queryByRole('link', { name: /Manage/ })).toBeNull()
    await view.rerender({ providersHref: '/settings/integrations' })
    expect(view.getByRole('link', { name: /Manage/ }).getAttribute('href')).toBe(
      '/settings/integrations'
    )
  })

  it('links a deployment only when deploymentHref is given', async () => {
    const view = render(ApplicationDeploymentsTab, {
      props: { deployments: [deployment], severity: { Live: 'success' } }
    })
    expect(view.queryByRole('link', { name: /4182093317/ })).toBeNull()
    await view.rerender({
      deploymentHref: (row: { id: string }) => `/deployments/${row.id}`
    })
    expect(view.getByRole('link', { name: /4182093317/ }).getAttribute('href')).toBe(
      '/deployments/4182093317'
    )
  })

  it('draws the empty lists with the table state of the Data Table', () => {
    const deployments = render(ApplicationDeploymentsTab, {
      props: { deployments: [], severity: {} }
    })
    expect(deployments.getByTestId('data-table-empty').textContent?.trim()).toMatch(
      /^No deployments yet/
    )
    deployments.unmount()
    const versions = render(ApplicationVersionsTab, { props: { versions: [], latest: '' } })
    expect(versions.getByTestId('data-table-empty').textContent?.trim()).toMatch(/^No versions yet/)
  })

  it('opens a tab of the same app without the external mark', () => {
    const view = render(TabRouteEmpty, { props: { label: 'Settings', href: '/r/1/settings' } })
    expect(view.getByRole('link', { name: 'Open Settings' })).toBeTruthy()
    expect(view.container.querySelector('.az-external-link')).toBeNull()
  })
})

describe('detail-resource parts with no data', () => {
  it('keeps the Versions table and the application lists on their empty states', () => {
    const table = render(ResourceVersionsTable)
    expect(table.container.textContent).toContain('No versions yet')
    expect(table.container.textContent).not.toContain('ANWDC7RA')
  })

  it('hides the preset and the token of a Build tab that has none', () => {
    const view = render(ResourceBuildTab, { props: { connected: true } })
    expect(view.queryByLabelText('API token')).toBeNull()
    expect(view.queryByRole('textbox', { name: 'Framework preset' })).toBeNull()
    expect(view.container.textContent).not.toContain('analytics-app')
  })

  it('connects and disconnects the repository of the ResourceBuild variant', async () => {
    const view = render(ResourceBuild)
    await fireEvent.click(view.getByRole('button', { name: 'Continue with GitHub' }))
    expect(await view.findByRole('button', { name: 'Disconnect' })).toBeTruthy()
    expect(view.getByRole('textbox', { name: 'Production branch' })).toBeTruthy()
  })
})

describe('detail-resource drop hint', () => {
  it('offers drag and drop only on a fine pointer, never on a phone', () => {
    const { container } = render(DetailsPage, { props: { resource: sampleResource } })
    const hints = Array.from(container.querySelectorAll('span')).filter((el) =>
      el.textContent?.includes('drop your project')
    )
    expect(hints.length).toBeGreaterThan(0)
    for (const hint of hints) {
      expect(hint.classList.contains('hidden')).toBe(true)
      expect(hint.classList.contains('pointer-fine:inline')).toBe(true)
    }
  })
})

describe('detail-resource#NotFound', () => {
  it('names the missing resource in the h1 and the 404 state', () => {
    render(inConsoleLayout(ResourceNotFound))
    expect(screen.getByRole('heading', { level: 1, name: 'checkout-api' })).toBeTruthy()
    const state = screen.getByTestId('resource-error-state')
    expect(state.dataset['type']).toBe('not-found')
    expect(state.textContent).toContain('Could not find checkout-api')
  })

  it('points the trail and View resources at resourcesHref', async () => {
    render(
      defineComponent({
        render: () =>
          h(ConsoleLayout, null, {
            default: () =>
              h(ResourceNotFoundPart, { name: 'checkout-api', resourcesHref: '/app/resources' })
          })
      })
    )
    await waitFor(() => {
      const trailLink = screen.getByRole('link', { name: 'Resources' })
      expect(trailLink.getAttribute('href')).toBe('/app/resources')
    }, wait)
    const viewResources = screen.getByRole('link', { name: 'View resources' })
    expect(viewResources.getAttribute('href')).toBe('/app/resources')
  })

  it('sets no trail of its own when showBreadcrumb is false', async () => {
    render(
      defineComponent({
        render: () =>
          h(
            ConsoleLayout,
            { breadcrumbs: [{ label: 'Deploys', href: '/deploys' }, { label: 'Run' }] },
            {
              default: () =>
                h(ResourceNotFoundPart, { name: 'checkout-api', showBreadcrumb: false })
            }
          )
      })
    )
    await waitFor(() => expect(screen.getByRole('link', { name: 'Deploys' })).toBeTruthy(), wait)
    expect(screen.queryByRole('link', { name: 'Resources' })).toBeNull()
    expect(screen.queryByText('checkout-api', { selector: 'nav *' })).toBeNull()
    expect(screen.getByRole('link', { name: 'View resources' }).getAttribute('href')).toBe(
      '/resources'
    )
  })
})

describe('detail-resource labels', () => {
  it('rewords its tabs, facts and state band through labels', () => {
    const view = render(DetailsPage, {
      props: {
        resource: sampleResource,
        labels: {
          tabOverview: 'Visão geral',
          deployment: 'Implantação',
          connectRepository: 'Conectar repositório Git'
        }
      }
    })
    expect(view.container.textContent).toContain('Visão geral')
    expect(view.container.textContent).toContain('Implantação')
    expect(view.getByRole('button', { name: 'Conectar repositório Git' })).toBeTruthy()
    expect(view.container.textContent).toContain('Versions')
  })
})

describe('useTopologyStaging deploy', () => {
  const stage = (request: () => Promise<void>) => {
    const scope = effectScope()
    const staging = scope.run(() =>
      useTopologyStaging({
        targets: {
          firewall: {
            kind: 'Firewall',
            noun: 'web application firewall',
            icon: 'az az-shield',
            options: []
          }
        },
        bound: {},
        name: 'acme-store',
        toastId: 'staging-test',
        onEdit: () => undefined,
        request
      })
    )
    if (!staging) throw new Error('no staging')
    return { scope, staging }
  }

  type Staging = ReturnType<typeof stageTwo>['staging']

  const stageTwo = () => {
    let resolve: () => void = () => undefined
    const request = vi.fn((_changes: { key: string; to: string }[]) => {
      return new Promise<void>((done) => (resolve = done))
    })
    const scope = effectScope()
    const target = (kind: string) => ({ kind, noun: kind.toLowerCase(), icon: '', options: [] })
    const staging = scope.run(() =>
      useTopologyStaging({
        targets: { firewall: target('Firewall'), function: target('Function') },
        bound: { firewall: 'edge-old' },
        name: 'acme-store',
        toastId: 'staging-two-test',
        onEdit: () => undefined,
        request
      })
    )!
    return { scope, staging, request, resolve: () => resolve() }
  }

  it('keeps a slot bound while the deploy runs staged until it is sent', async () => {
    const { scope, staging, request, resolve } = stageTwo()
    staging.bind('firewall', 'edge-waf')
    const pending = staging.deploy()
    staging.bind('function', 'resize')
    resolve()
    await pending
    expect(staging.stagedChanges.value).toEqual([
      { key: 'function', kind: 'Function', from: 'Not bound', to: 'resize' }
    ])
    expect(staging.slotNode('firewall')).toMatchObject({ title: 'edge-waf', status: 'Active' })
    expect(staging.slotNode('function').status).toBe('Staged')
    expect(staging.stagedNote.value).not.toBe('')
    void staging.deploy()
    expect(request.mock.calls[1]?.[0].map((change) => change.key)).toEqual(['function'])
    resolve()
    scope.stop()
  })

  it.each([
    ['edited', (staging: Staging) => staging.bind('firewall', 'edge-new'), 'edge-new'],
    ['put back', (staging: Staging) => staging.bind('firewall', 'edge-old'), 'edge-old'],
    ['un-staged', (staging: Staging) => staging.unbind('firewall'), 'edge-old']
  ])('keeps a sent slot %s while the deploy runs as a new change', async (_name, edit, to) => {
    const { scope, staging, resolve } = stageTwo()
    staging.bind('firewall', 'edge-waf')
    const pending = staging.deploy()
    edit(staging)
    resolve()
    await pending
    expect(staging.stagedChanges.value).toEqual([
      { key: 'firewall', kind: 'Firewall', from: 'edge-waf', to }
    ])
    scope.stop()
  })

  it('writes the noun of the slot into its sentences as the catalog spells it', () => {
    const { scope, staging } = stage(() => Promise.resolve())
    staging.createTarget('firewall')
    expect(staging.stagedNote.value).toBe(
      'Opens the create flow for a new web application firewall.'
    )
    staging.bind('firewall', 'edge-waf')
    expect(staging.stagedNote.value).toBe('edge-waf staged on web application firewall.')
    expect(staging.slotNode('firewall').message).toBe(
      'Deploy to apply this web application firewall.'
    )
    expect(staging.slotNode('firewall').eyebrow).toBe('Firewall')
    scope.stop()
  })

  it('applies the staged bindings only once the request resolves', async () => {
    let resolve: () => void = () => undefined
    const request = vi.fn(() => new Promise<void>((done) => (resolve = done)))
    const { scope, staging } = stage(request)
    staging.bind('firewall', 'edge-waf')
    const pending = staging.deploy()
    expect(request).toHaveBeenCalledWith([
      { key: 'firewall', kind: 'Firewall', from: 'Not bound', to: 'edge-waf' }
    ])
    expect(staging.deploying.value).toBe(true)
    expect(staging.stagedCount.value).toBe(1)
    resolve()
    await pending
    expect(staging.deploying.value).toBe(false)
    expect(staging.stagedCount.value).toBe(0)
    scope.stop()
  })

  it('keeps the changes staged and offers Try again when the request fails', async () => {
    const { scope, staging } = stage(() => Promise.reject(new Error('Quota reached')))
    staging.bind('firewall', 'edge-waf')
    await staging.deploy()
    expect(staging.deploying.value).toBe(false)
    expect(staging.stagedCount.value).toBe(1)
    expect(await screen.findByText('Could not deploy acme-store.', {}, wait)).toBeTruthy()
    expect(screen.getByText('Quota reached')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Redeploy' })).toBeTruthy()
    scope.stop()
  })
})

describe('detail-resource controls report to the parent', () => {
  it.each([
    ['Copy URL', 'copy-url'],
    ['Settings', 'settings']
  ])('reports %s from the application actions menu', async (label, value) => {
    const view = render(ApplicationOverview, { props: { application } })
    await userEvent.click(view.getByRole('button', { name: 'Application actions' }))
    await userEvent.click(await screen.findByRole('menuitem', { name: label }))
    const [event, picked] = view.emitted<unknown[]>('application-action')?.[0] ?? []
    expect(event).toBeInstanceOf(Event)
    expect(picked).toBe(value)
  })

  it('opens the production checklist from each of its steps', async () => {
    const view = render(ProductionChecklistCard, { props: { steps: productionSteps } })
    await userEvent.click(view.getByRole('button', { name: new RegExp(productionSteps[0]!.title) }))
    expect(view.emitted<unknown[]>('expand')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
  })

  it.each([
    [
      'ApplicationBuildOverview',
      ApplicationBuildOverview,
      { application: buildApplication, branch: 'main' },
      'select'
    ],
    ['Application', Application, {}, 'application-action'],
    ['ApplicationBuild', ApplicationBuild, {}, 'application-action']
  ] as const)('reports the actions menu of %s', async (_name, part, props, event) => {
    const view = render(part as Component, { props })
    await userEvent.click(view.getByRole('button', { name: 'Application actions' }))
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Copy URL' }))
    expect(view.emitted<unknown[]>(event)?.[0]?.[0]).toBeInstanceOf(Event)
    expect(view.emitted<unknown[]>(event)?.[0]?.[1]).toBe('copy-url')
  })

  it.each([
    ['Application', Application],
    ['ApplicationBuild', ApplicationBuild]
  ] as const)('reports New version from the Versions tab of %s', async (_name, page) => {
    const view = render(page as Component)
    await fireEvent.click(view.getByRole('tab', { name: 'Versions' }))
    await fireEvent.click(await view.findByRole('button', { name: 'New version' }))
    expect(view.emitted<unknown[]>('add-version')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
  })

  it('reports the menus of the first deploy cards and the policy controls', async () => {
    const first = render(FirstDeploy)
    await userEvent.click(first.getByRole('button', { name: 'Resource actions' }))
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Settings' }))
    expect(first.emitted<unknown[]>('resource-action')?.[0]?.[1]).toBe('settings')
    await userEvent.click(first.getAllByRole('button', { name: 'Service actions' })[1]!)
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Copy URL' }))
    expect(first.emitted<unknown[]>('service-action')?.[0]?.slice(1)).toEqual([
      'copy-url',
      firstDeployServices[1]
    ])
    first.unmount()
    const policy = render(Policy)
    await userEvent.click(policy.getByRole('button', { name: 'Rules' }))
    expect(policy.emitted('open-rules')).toHaveLength(1)
    await userEvent.click(policy.getByRole('button', { name: 'Policy actions' }))
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Copy ID' }))
    expect(policy.emitted<unknown[]>('policy-action')?.[0]?.[1]).toBe('copy-id')
  })

  it('draws the deployment setting of the service it is given, or no band', async () => {
    const service = { ...sampleService, deploymentSetting: undefined }
    const view = render(ServiceSummaryCard, { props: { environment: 'Production', service } })
    expect(view.queryByText('Deployment Settings')).toBeNull()
    await view.rerender({
      service: {
        ...service,
        deploymentSetting: { name: 'shop-staging', canary: false }
      }
    })
    expect(view.getByText('shop-staging')).toBeTruthy()
    expect(view.queryByRole('link', { name: /shop-staging/ })).toBeNull()
    await view.rerender({
      service: {
        ...service,
        deploymentSetting: { name: 'shop-staging', href: '/settings/1', canary: false }
      }
    })
    expect(view.getByRole('link', { name: /shop-staging/ }).getAttribute('href')).toBe(
      '/settings/1'
    )
    expect(view.queryByText(/Shared by/)).toBeNull()
    await userEvent.click(view.getByRole('button', { name: 'Deployment Settings' }))
    expect(await view.findByText('Disabled')).toBeTruthy()
    expect(view.queryByText('Skew protection')).toBeNull()
    expect(view.queryByText(/also publishes to/)).toBeNull()
    await view.rerender({ service: sampleService })
    expect(view.getByText('Shared by 3 Services')).toBeTruthy()
    expect(view.getByText(/service-05, service-09/)).toBeTruthy()
    expect(view.getByText('Strict')).toBeTruthy()
  })

  it('reads the version states from the catalog and reports New version', async () => {
    const view = render(ApplicationVersionsTab, {
      props: {
        versions: [
          {
            id: 'a',
            name: 'A1',
            description: 'One',
            state: 'active',
            createdAt: '2026-11-10T09:00:00Z'
          },
          {
            id: 'b',
            name: 'B2',
            description: 'Two',
            state: 'draft',
            createdAt: '2026-11-09T09:00:00Z'
          }
        ],
        latest: 'A1',
        labels: { active: 'Live now', draft: 'Unsaved' }
      }
    })
    expect(view.getByText('Live now')).toBeTruthy()
    expect(view.getByText('Unsaved')).toBeTruthy()
    await fireEvent.click(view.getByRole('button', { name: 'New version' }))
    expect(view.emitted<unknown[]>('add-version')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
  })

  it('emits Save with the settings and keeps the save bar until the parent finishes saving', async () => {
    const view = render(ResourceBuildPage, { props: buildPage })
    await fireEvent.click(view.getByRole('switch', { name: 'Override the build command' }))
    const command = view.getByRole('textbox', { name: 'Build command' })
    await waitFor(() => expect(command).not.toBeDisabled())
    await fireEvent.update(command, 'npm run build')
    await fireEvent.click(await view.findByRole('button', { name: /^Save/ }))
    const saved = view.emitted<unknown[]>('save')?.[0]
    expect(saved?.[1]).toMatchObject({ buildCommand: 'npm run build', buildCommandOverride: true })
    await view.rerender({ saving: true })
    await view.rerender({ saving: false })
    await waitFor(() => expect(view.queryByRole('button', { name: /^Save/ })).toBeNull())
    await fireEvent.click(view.getByRole('button', { name: 'Deploy' }))
    expect(view.emitted('deploy')).toHaveLength(1)
    await fireEvent.click(view.getByRole('button', { name: 'Continue with GitHub' }))
    expect(view.emitted('connect')).toHaveLength(1)
  })

  it('shows the service it is given and reports Add custom domain and Add environment', async () => {
    const view = render(ServiceSummaryCard, {
      props: {
        environment: 'Production',
        service: {
          id: '777',
          domains: ['shop.example.com', 'shop-alias.example.com'],
          customDomains: ['www.example.com'],
          environments: ['Production', 'Staging'],
          author: 'Jane Doe',
          createdAt: '2026-09-22T14:00:00Z'
        }
      }
    })
    expect(view.getByText('777')).toBeTruthy()
    expect(view.getByText('www.example.com')).toBeTruthy()
    expect(within(view.getByTestId('resource-detail__created')).getByText('Jane Doe')).toBeTruthy()
    await fireEvent.click(view.getByRole('button', { name: 'Add a custom domain' }))
    expect(view.emitted<unknown[]>('add-domain')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
  })

  it('builds the deploy hint from one translatable sentence', () => {
    const view = render(DetailsPage, {
      props: {
        resource: sampleResource,
        labels: {
          deployHint: 'Run {command} from the CLI, {drop}or connect Git.',
          deployHintDrop: 'drop a folder here, '
        }
      }
    })
    const hint = view.getByText(
      (_, element) =>
        element?.tagName === 'P' &&
        /^Run platform deploy from the CLI/.test(element.textContent ?? '')
    )
    expect(hint.querySelector('code')?.textContent).toBe('platform deploy')
    expect(hint.textContent).toContain('drop a folder here, or connect Git.')
  })
})

describe('detail-resource DeployAction', () => {
  it('reads Deploy by default and takes the label the version policy needs', async () => {
    const view = render(DeployAction)
    expect(view.getByRole('button', { name: 'Deploy' })).toBeTruthy()
    await view.rerender({ label: 'Build and deploy' })
    await fireEvent.click(view.getByRole('button', { name: 'Build and deploy' }))
    expect(view.emitted<unknown[]>('deploy')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
  })
})

describe('detail-resource loading and errors', () => {
  it('shows not found, never the sample, with no resource', () => {
    const view = render(DetailsPage)
    expect(view.getByTestId('resource-error-state').getAttribute('data-type')).toBe('not-found')
    expect(view.container.textContent).not.toContain('analytics-app')
  })

  it('shows the resource page wire while loading, never the sample', () => {
    const view = render(DetailsPage, { props: { loading: true, error: 'ignored' } })
    const status = view.getByTestId('resource-page-skeleton')
    expect(status).not.toHaveAttribute('aria-live')
    expect(status).toHaveAttribute('aria-busy', 'true')
    expect(status).toHaveAttribute('data-block', 'detail/detail-resource')
    expect(status.textContent).toContain('Loading the resource.')
    expect(view.queryByTestId('resource-error-state')).toBeNull()
    expect(view.queryByRole('tab')).toBeNull()
  })

  it('renders the permission state with the request ID for a 403', () => {
    const view = render(DetailsPage, {
      props: { error: { status: 403, requestId: 'req_42' } }
    })
    const state = view.getByTestId('resource-error-state')
    expect(state.dataset['type']).toBe('permission')
    expect(state.textContent).toContain("You don't have access to this resource")
    expect(state.textContent).toContain('req_42')
    expect(view.queryByRole('button', { name: 'Try again' })).toBeNull()
  })

  it('renders not found for a 404', () => {
    const view = render(DetailsPage, { props: { error: { status: 404 } } })
    expect(view.getByTestId('resource-error-state').dataset['type']).toBe('not-found')
    expect(view.container.textContent).toContain('Could not find this resource')
  })

  it('renders any other failure with Try again, emitted as retry', async () => {
    const view = render(DetailsPage, { props: { error: 'The service is unavailable.' } })
    const state = view.getByTestId('resource-error-state')
    expect(state.dataset['type']).toBe('generic')
    expect(state.textContent).toContain('The service is unavailable.')
    expect(view.queryByText(/ID/)).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    const [[event]] = view.emitted('retry') as [[MouseEvent]]
    expect(event).toBeInstanceOf(MouseEvent)
  })
})

describe('detail-resource fail by status', () => {
  it('links View resources on a 404 to resourcesHref', () => {
    const view = render(DetailsPage, {
      props: { error: { status: 404 }, resourcesHref: '/app/resources' }
    })
    expect(view.getByRole('link', { name: 'View resources' }).getAttribute('href')).toBe(
      '/app/resources'
    )
    expect(view.queryByRole('button', { name: 'Try again' })).toBeNull()
  })

  it('names the resource it asked for in the error title', () => {
    const view = render(DetailsPage, {
      props: { error: { status: 500 }, resource: { ...sampleResourceLike, name: 'acme-store' } }
    })
    expect(view.getByTestId('resource-error-state').textContent).toContain(
      'Could not load acme-store'
    )
  })
})

describe('detail-resource labels on the new parts', () => {
  it('rewords the error state through labels', () => {
    const view = render(DetailsPage, {
      props: {
        error: { status: 403 },
        labels: {
          errorPermissionTitle: (name: string) => `Sem acesso a ${name}`,
          thisResource: 'este recurso'
        }
      }
    })
    expect(view.getByTestId('resource-error-state').textContent).toContain(
      'Sem acesso a este recurso'
    )
  })

  it('rewords the versions controls through labels', () => {
    const view = render(ResourceVersionsTable, {
      props: {
        labels: {
          refresh: 'Atualizar',
          downloadCsv: 'Baixar CSV',
          filterVersions: 'Filtrar versões'
        }
      }
    })
    expect(view.getByRole('button', { name: 'Atualizar' })).toBeTruthy()
    expect(view.getByRole('button', { name: 'Baixar CSV' })).toBeTruthy()
    expect(view.getByRole('combobox', { name: 'Filtrar versões' })).toBeTruthy()
  })

  it('rewords the build rows through labels', () => {
    const view = render(ResourceBuildPage, {
      props: {
        ...buildPage,
        connected: true,
        labels: {
          override: 'Substituir',
          overrideBuildCommand: 'Substituir o comando de build',
          connectedWith: (account: string) => `Conectado com ${account}`,
          branchIs: 'Branch é'
        }
      }
    })
    expect(view.getByRole('switch', { name: 'Substituir o comando de build' })).toBeTruthy()
    expect(view.getAllByText('Substituir').length).toBeGreaterThan(0)
    expect(view.getByText('Conectado com acme')).toBeTruthy()
    expect(view.getAllByText('Branch é').length).toBeGreaterThan(0)
  })
})
