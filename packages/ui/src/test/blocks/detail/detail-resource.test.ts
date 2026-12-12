import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/vue'
import axe from 'axe-core'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { type Component, defineComponent, effectScope, h, nextTick, ref } from 'vue'

import DetailsPage from '../../../../blocks/detail/detail-resource/detail-resource.vue'
import ApplicationBuildForm from '../../../../blocks/detail/detail-resource/parts/application-build-form.vue'
import ApplicationBuildPage from '../../../../blocks/detail/detail-resource/parts/application-build-page.vue'
import ApplicationVersionsTab from '../../../../blocks/detail/detail-resource/parts/application-versions-tab.vue'
import ResourceBuildPage from '../../../../blocks/detail/detail-resource/parts/resource-build-page.vue'
import ResourceNotFoundPart from '../../../../blocks/detail/detail-resource/parts/resource-not-found.vue'
import ResourceVersionsTable from '../../../../blocks/detail/detail-resource/parts/resource-versions-table.vue'
import ServiceSummaryCard from '../../../../blocks/detail/detail-resource/parts/service-summary-card.vue'
import { useTopologyStaging } from '../../../../blocks/detail/detail-resource/use-topology-staging'
import Application from '../../../../blocks/detail/detail-resource/variants/application.vue'
import ApplicationBuild from '../../../../blocks/detail/detail-resource/variants/application-build.vue'
import FirstDeploy from '../../../../blocks/detail/detail-resource/variants/first-deploy.vue'
import NoDeployment from '../../../../blocks/detail/detail-resource/variants/no-deployment.vue'
import ResourceNotFound from '../../../../blocks/detail/detail-resource/variants/not-found.vue'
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
  it('gives Visit the live address and links each tab the variant does not draw to its ?tab= address', async () => {
    const view = render(DetailsPage)
    const visit = view.getByRole('link', { name: /Visit/ })
    expect(visit.getAttribute('href')).toBe('https://analytics-app-z1x2c3.example.com')
    expect(view.getByRole('link', { name: '1213275262' }).getAttribute('href')).toBe(
      '/deployments/1213275262'
    )
    await fireEvent.click(view.getByRole('tab', { name: 'Versions' }))
    const open = await waitFor(() => view.getByRole('link', { name: 'Open Versions' }))
    expect(open.getAttribute('href')).toBe('/resources/analytics-app?tab=versions')
  })

  it('renders the resource it is given, follows the tab model and emits its actions', async () => {
    const view = render(DetailsPage, {
      props: {
        tab: 'overview',
        resource: {
          name: 'acme-store',
          domain: 'store.example.com',
          deploymentId: '4410022',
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
    expect(view.getByRole('link', { name: '4410022' }).getAttribute('href')).toBe(
      '/deployments/4410022'
    )
    expect(view.container.textContent).toContain('Astro')
    expect(view.container.textContent).toContain('by Jane Doe')
    expect(view.container.textContent).not.toContain('analytics-app')
    await fireEvent.click(view.getByRole('button', { name: 'Connect Git repository' }))
    const connect = view.emitted('connect-repository') as [MouseEvent][]
    expect(connect).toHaveLength(1)
    expect(connect[0][0]).toBeInstanceOf(MouseEvent)
    await fireEvent.click(view.getByRole('tab', { name: 'Build' }))
    expect(view.emitted('update:tab')).toEqual([['build']])
    await view.rerender({ tab: 'build' })
    const open = await waitFor(() => view.getByRole('link', { name: 'Open Build' }))
    expect(open.getAttribute('href')).toBe('/resources/acme-store?tab=build')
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
      previewBranch: 'develop',
      buildCommand: 'platform build',
      deployCommand: 'platform deploy --local'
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

  it('keeps the settings unsaved when the save fails', async () => {
    const view = render(ApplicationBuildPage, { props: { saveError: 'The save failed.' } })
    await editBranch(view)
    await fireEvent.click(await view.findByRole('button', { name: 'Save' }))
    expect(view.emitted('save')).toHaveLength(1)
    await nextTick()
    await nextTick()
    expect(view.getByRole('button', { name: 'Save' })).toBeTruthy()
  })

  it('counts the settings saved at once when the save handler sets no saving', async () => {
    const view = render(ApplicationBuildPage)
    await editBranch(view)
    await fireEvent.click(await view.findByRole('button', { name: 'Save' }))
    await waitFor(() => expect(view.queryByRole('button', { name: 'Save' })).toBeNull())
  })

  it('emits deploy with the source the drawer names and shows deploying from the prop', async () => {
    const view = render(ApplicationBuildPage)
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

describe('detail-resource#Loading, Error and NotFound', () => {
  it('draws a busy skeleton while the resource loads', () => {
    const view = render(DetailsPage, { props: { loading: true } })
    const status = view
      .getAllByRole('status')
      .find((region) => region.getAttribute('aria-busy') === 'true')
    expect(status).toBeTruthy()
    expect(status?.textContent).toContain('Loading the resource.')
    expect(view.queryByRole('link', { name: /Visit/ })).toBeNull()
  })

  it('shows the error with Retry and emits retry', async () => {
    const view = render(DetailsPage, { props: { error: 'Could not load.' } })
    expect(view.getByText('Could not load.')).toBeTruthy()
    await fireEvent.click(view.getByRole('button', { name: 'Retry' }))
    expect(view.emitted('retry')).toHaveLength(1)
  })

  it('renders the not-found heading', () => {
    render(inConsoleLayout(ResourceNotFound))
    expect(screen.getByRole('heading', { level: 1, name: 'Resource not found' })).toBeTruthy()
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
        dismissOnLeave: true,
        onEdit: () => undefined,
        request
      })
    )
    if (!staging) throw new Error('no staging')
    return { scope, staging }
  }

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

  it('keeps the changes staged and offers Retry when the request fails', async () => {
    const { scope, staging } = stage(() => Promise.reject(new Error('Quota reached')))
    staging.bind('firewall', 'edge-waf')
    await staging.deploy()
    expect(staging.deploying.value).toBe(false)
    expect(staging.stagedCount.value).toBe(1)
    expect(await screen.findByText("Couldn't deploy acme-store.", {}, wait)).toBeTruthy()
    expect(screen.getByText('Quota reached')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Retry' })).toBeTruthy()
    scope.stop()
  })
})

describe('detail-resource controls report to the parent', () => {
  it('reads the version states from the catalog and reports Add version', async () => {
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
    await fireEvent.click(view.getByRole('button', { name: 'Add version' }))
    expect(view.emitted<unknown[]>('add-version')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
  })

  it('reports Filter, Refresh, Columns and the row actions of the versions table', async () => {
    const view = render(ResourceVersionsTable)
    await fireEvent.click(view.getByRole('button', { name: 'Filter' }))
    await fireEvent.click(view.getByRole('button', { name: 'Refresh' }))
    await fireEvent.click(view.getByRole('button', { name: 'Columns' }))
    expect(view.emitted('filter')).toHaveLength(1)
    expect(view.emitted('refresh')).toHaveLength(1)
    expect(view.emitted('columns')).toHaveLength(1)
    await fireEvent.click(
      view.getAllByRole('button', { name: 'Version actions' })[0] as HTMLElement
    )
    await fireEvent.click(await screen.findByRole('menuitem', { name: 'Open configuration' }))
    const action = view.emitted<unknown[]>('row-action')?.[0]
    expect(action?.[1]).toMatchObject({ value: 'open', version: { id: 'ANWDC7RA' } })
  })

  it('emits Save with the settings and keeps the save bar until the parent finishes saving', async () => {
    const view = render(ResourceBuildPage)
    const command = view.getByRole('textbox', { name: 'Build command' })
    await fireEvent.update(command, 'npm run build')
    await fireEvent.click(await view.findByRole('button', { name: /^Save/ }))
    const saved = view.emitted<unknown[]>('save')?.[0]
    expect(saved?.[1]).toMatchObject({ buildCommand: 'npm run build' })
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
    expect(view.getByText(/by Jane Doe/)).toBeTruthy()
    await fireEvent.click(view.getByRole('button', { name: 'Add a custom domain' }))
    expect(view.emitted<unknown[]>('add-domain')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
  })

  it('builds the deploy hint from one translatable sentence', () => {
    const view = render(DetailsPage, {
      props: {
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
