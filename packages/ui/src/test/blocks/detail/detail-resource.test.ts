import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { type Component, defineComponent, h } from 'vue'

import DetailsPage from '../../../../blocks/detail/detail-resource/detail-resource.vue'
import ApplicationBuildPage from '../../../../blocks/detail/detail-resource/parts/application-build-page.vue'
import DeployAction from '../../../../blocks/detail/detail-resource/parts/deploy-action.vue'
import ResourceBuildPage from '../../../../blocks/detail/detail-resource/parts/resource-build-page.vue'
import ResourceVersionsTable from '../../../../blocks/detail/detail-resource/parts/resource-versions-table.vue'
import Application from '../../../../blocks/detail/detail-resource/variants/application.vue'
import ApplicationBuild from '../../../../blocks/detail/detail-resource/variants/application-build.vue'
import FirstDeploy from '../../../../blocks/detail/detail-resource/variants/first-deploy.vue'
import NoDeployment from '../../../../blocks/detail/detail-resource/variants/no-deployment.vue'
import Policy from '../../../../blocks/detail/detail-resource/variants/policy.vue'
import ResourceBuild from '../../../../blocks/detail/detail-resource/variants/resource-build.vue'
import ResourceVersions from '../../../../blocks/detail/detail-resource/variants/resource-versions.vue'
import Service from '../../../../blocks/detail/detail-resource/variants/service.vue'
import ServiceOverview from '../../../../blocks/detail/detail-resource/variants/service-overview.vue'
import ConsoleLayout from '../../../components/layout/console-layout/console-layout.vue'
import { expectNoA11yViolations } from '../../axe'
import { useToastRegion } from '../../toast-region'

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
  it('gives Visit the live address and links the tabs that live on another route', async () => {
    const view = render(DetailsPage)
    const visit = view.getByRole('link', { name: /Visit/ })
    expect(visit.getAttribute('href')).toBe('https://analytics-app-z1x2c3.example.com')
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

  it('renders the NoDeployment variant as the never-deployed Overview', () => {
    const view = render(NoDeployment)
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
    ['FirstDeploy', FirstDeploy, '2026-11-12T10:00:00.000Z']
  ] as const)('%s shows Created as a relative Timestamp', (_name, page, iso) => {
    const view = render(page)
    const created = view.getAllByTestId('resource-detail__created')
    const times = created.map((fact) =>
      within(fact).getByTestId('timestamp').querySelector('time')?.getAttribute('datetime')
    )
    expect(times).toContain(iso)
  })

  it('holds Visit back with a reason on a service still deploying or inactive', () => {
    const view = render(FirstDeploy)
    const visits = view.getAllByRole('button', { name: 'Visit' })
    expect(visits).toHaveLength(2)
    for (const visit of visits) expect(visit.getAttribute('aria-disabled')).toBe('true')
    expect(visits[0]?.getAttribute('title')).toBe('Available once the first deploy finishes')
    expect(view.queryByRole('link', { name: /Visit/ })).toBeNull()
  })

  it('opens the other domains from a native button with the touch layer', () => {
    const view = render(Service)
    const more = view.getByRole('button', { name: 'Show all 8 generated hostnames' })
    expect(more.textContent).toContain('+7')
    expect(more.tagName).toBe('BUTTON')
    expect(more.querySelector('[data-slot="touch-target"]')).toBeTruthy()
  })
})

describe('detail-resource#Application', () => {
  it('switches to the Topology tab and draws the diagram without axe findings', async () => {
    render(inConsoleLayout(Application))
    await fireEvent.click(screen.getByRole('tab', { name: 'Topology' }))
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
    await fireEvent.click(screen.getByRole('button', { name: 'Edit' }))
    expect(screen.getByRole('tab', { name: 'Topology' }).getAttribute('aria-selected')).toBe('true')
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
    expect(name.closest('[data-slot="table-cell-link"]')).not.toBeNull()
    await fireEvent.click(name)
    expect(opened[0]?.[0]).toBeInstanceOf(MouseEvent)
    expect(opened[0]?.[1].id).toBe('V2')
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

describe('detail-resource Disconnect', () => {
  it('reports Disconnect on the connected resource build page', async () => {
    const view = render(ResourceBuildPage, { props: { connected: true } })
    await fireEvent.click(view.getByRole('button', { name: 'Disconnect' }))
    const emitted = view.emitted<unknown[]>('disconnect')
    expect(emitted).toHaveLength(1)
    expect(emitted?.[0]?.[0]).toBeInstanceOf(MouseEvent)
  })

  it('reports Disconnect on the application build tab', async () => {
    const view = render(ApplicationBuildPage)
    await fireEvent.click(view.getByRole('tab', { name: 'Build' }))
    await fireEvent.click(await view.findByRole('button', { name: 'Disconnect' }))
    const emitted = view.emitted<unknown[]>('disconnect')
    expect(emitted).toHaveLength(1)
    expect(emitted?.[0]?.[0]).toBeInstanceOf(MouseEvent)
  })
})

describe('detail-resource build settings', () => {
  it('keeps a command on its default until Override enables the field', async () => {
    const view = render(ResourceBuildPage, { props: { connected: true } })
    const field = view.getByRole('textbox', { name: 'Build command' }) as HTMLInputElement
    expect(field.disabled).toBe(true)
    expect(field.value).toBe('')
    expect(field.placeholder).toBe('platform build')
    const override = view.getByRole('switch', { name: 'Override build command' })
    expect(override).toHaveAttribute('aria-checked', 'false')
    await fireEvent.click(override)
    expect(override).toHaveAttribute('aria-checked', 'true')
    await waitFor(() => expect(field.disabled).toBe(false))
    await fireEvent.update(field, 'npm run build')
    expect(field.value).toBe('npm run build')
    expect(view.getByText('Build settings changed.', { exact: false })).toBeTruthy()
  })

  it('pairs each branch with its match rule in one group', () => {
    const view = render(ResourceBuildPage, { props: { connected: true } })
    for (const name of ['Production branch', 'Preview branch']) {
      const field = view.getByRole('textbox', { name }) as HTMLInputElement
      const group = field.closest('[role="group"]') as HTMLElement
      expect(group).toBeTruthy()
      expect(within(group).getByRole('combobox', { name: `${name} match` })).toHaveTextContent(
        'Branch is'
      )
    }
    expect(
      (view.getByRole('textbox', { name: 'Production branch' }) as HTMLInputElement).value
    ).toBe('main')
  })
})

describe('detail-resource drop hint', () => {
  it('offers drag and drop only on a fine pointer, never on a phone', () => {
    const { container } = render(DetailsPage)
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
  it('shows the resource page wire while loading, never the sample', () => {
    const view = render(DetailsPage, { props: { loading: true, error: 'ignored' } })
    const status = view.getByTestId('resource-page-skeleton')
    expect(status).toHaveAttribute('role', 'status')
    expect(status).toHaveAttribute('aria-busy', 'true')
    expect(status.textContent).toContain('Loading resource.')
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
    expect(view.queryByRole('button', { name: 'Retry' })).toBeNull()
  })

  it('renders not found for a 404', () => {
    const view = render(DetailsPage, { props: { error: { status: 404 } } })
    expect(view.getByTestId('resource-error-state').dataset['type']).toBe('not-found')
    expect(view.container.textContent).toContain("Couldn't find this resource")
  })

  it('renders any other failure with Retry, emitted as retry', async () => {
    const view = render(DetailsPage, { props: { error: 'The service is unavailable.' } })
    const state = view.getByTestId('resource-error-state')
    expect(state.dataset['type']).toBe('generic')
    expect(state.textContent).toContain('The service is unavailable.')
    expect(view.queryByText(/ID/)).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'Retry' }))
    const [[event]] = view.emitted('retry') as [[MouseEvent]]
    expect(event).toBeInstanceOf(MouseEvent)
  })
})
