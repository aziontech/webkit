import { fireEvent, render, screen, waitFor, within } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import type { ReleaseImpactResource } from '../../../../blocks/create/create-release-impact/create-release-impact.vue'
import CreateReleaseImpact from '../../../../blocks/create/create-release-impact/create-release-impact.vue'
import ChooseSettingsPage from '../../../../blocks/create/create-release-impact/parts/choose-settings-page.vue'
import {
  sampleImpact,
  sampleResources,
  sampleSelectedSettings,
  sampleSettingsGroups
} from '../../../../blocks/create/create-release-impact/sample'
import ReleaseImpactSettings from '../../../../blocks/create/create-release-impact/variants/choose-settings.vue'
import PickResource from '../../../../blocks/create/create-release-impact/variants/pick-resource.vue'
import { toast, toastStore } from '../../../components/feedback/toast'
import { expectNoA11yViolations } from '../../axe'
import { useToastRegion } from '../../toast-region'

useToastRegion()
const sampleProps = { resources: sampleResources, impact: sampleImpact }
const settingsProps = { groups: sampleSettingsGroups, defaultSelected: sampleSelectedSettings }

describe('create-release-impact', () => {
  it('shows Computing impact as progress, not as a blocker, while Deploy stays available', () => {
    const view = render(CreateReleaseImpact, { props: { ...sampleProps, loading: true } })
    const computing = view.getByTestId('create-release-impact__computing')
    expect(computing.textContent).toContain('Computing impact…')
    expect(computing.querySelector('[data-slot="spinner"]')).toBeTruthy()
    expect(computing.querySelector('.az-triangle-alert')).toBeNull()
    const deploy = screen.getByRole('button', { name: /Deploy release/ }) as HTMLButtonElement
    expect(deploy.disabled).toBe(false)
  })

  it('names each resource card and shows the fixed resource names as text, not fields', async () => {
    const view = render(CreateReleaseImpact, { props: sampleProps })
    expect(screen.getByRole('heading', { level: 1, name: 'Review and deploy' })).toBeTruthy()
    const regions = screen.getAllByRole('region')
    expect(regions.length).toBeGreaterThan(1)
    expect(screen.queryAllByRole('textbox', { name: 'Resource' })).toHaveLength(0)
    expect(view.getAllByTestId('release-resource-card__resource').length).toBeGreaterThan(0)
    const kept = view.getByTestId('release-resource-card__kept')
    expect(kept.textContent).toContain('web-app-assets')
    expect(kept.textContent).toContain('AJ2B4D6F')
    expect(kept.querySelector('button, input, [role="combobox"]')).toBeNull()
    expect(screen.getByRole('button', { name: /Deploy release/ })).toBeTruthy()
    await expectNoA11yViolations(view.container as HTMLElement)
  })

  it('renders the resources and impact it is given and emits deploy with them', async () => {
    const resources: ReleaseImpactResource[] = [
      {
        type: 'service',
        name: 'acme-store',
        required: true,
        enabled: true,
        versionId: 'BX1Y2Z3A',
        versions: [{ id: 'BX1Y2Z3A', current: true, builtAt: '2026-11-10T11:00:00Z' }],
        groups: []
      }
    ]
    const view = render(CreateReleaseImpact, {
      props: {
        ...sampleProps,
        resources,
        impact: [
          {
            id: 'store-settings',
            name: 'store-settings',
            domainsCount: 1,
            environments: [
              {
                id: 'production',
                name: 'Production',
                projects: [{ id: 'acme-store', name: 'acme-store', domainsCount: 1 }]
              }
            ]
          }
        ]
      }
    })
    expect(screen.getByRole('region', { name: 'Service acme-store' })).toBeTruthy()
    expect(screen.queryByRole('region', { name: 'Policy edge-policy' })).toBeNull()
    expect(
      screen.getByText(
        'This release reaches 1 project in 1 environment through 1 Deployment Setting.'
      )
    ).toBeTruthy()
    await fireEvent.click(screen.getByRole('button', { name: /Deploy release/ }))
    const dialog = await screen.findByRole('alertdialog')
    const confirm = Array.from(dialog.querySelectorAll('button')).find(
      (button) => button.textContent?.trim() === 'Deploy release'
    )
    await fireEvent.click(confirm as HTMLButtonElement)
    const [event, deployed] = view.emitted('deploy')?.[0] as [MouseEvent, ReleaseImpactResource[]]
    expect(event).toBeInstanceOf(MouseEvent)
    expect(deployed.map((resource) => resource.name)).toEqual(['acme-store'])
  })

  it('emits retry from the unavailable impact and shows the failed run from deployError', async () => {
    const view = render(CreateReleaseImpact, {
      props: {
        ...sampleProps,
        error: 'The impact could not be read.',
        deployError: 'edge-policy was refused.'
      }
    })
    expect(screen.getByText(/The release wasn't deployed\. edge-policy was refused\./)).toBeTruthy()
    await new Promise((resolve) => setTimeout(resolve, 100))
    const toasts = Array.from(document.querySelectorAll('[data-toast-id]'))
    expect(toasts.some((toast) => toast.textContent?.includes("wasn't deployed"))).toBe(false)
    await fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('retry')).toHaveLength(1)
  })

  it('marks the refused resource on its card and focuses its Version on Edit', async () => {
    render(CreateReleaseImpact, {
      props: {
        ...sampleProps,
        deployError: 'edge-policy was refused.',
        failedResource: 'edge-policy',
        failedReason: 'A rule points at an integration that does not exist.'
      }
    })
    const card = screen.getByRole('region', { name: /edge-policy/ })
    expect(card.textContent).toContain('A rule points at an integration that does not exist.')
    const field = card.querySelector<HTMLElement>('[aria-invalid="true"]')
    expect(field).toBeTruthy()
    const edit = screen
      .getAllByRole('button', { name: 'Edit' })
      .find((button) => button.closest('[role="alert"], [data-testid="alert"]'))
    await fireEvent.click(edit ?? screen.getAllByRole('button', { name: 'Edit' })[0])
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(document.activeElement).toBe(field)
  })

  it('selects settings with an overflow chip and a no-match ListState', async () => {
    render(ReleaseImpactSettings)
    expect(
      screen.getByRole('heading', { level: 1, name: 'Select deployment settings' })
    ).toBeTruthy()
    await fireEvent.update(
      screen.getByRole('textbox', { name: 'Search deployment settings' }),
      'nothing-like-this'
    )
    expect(await screen.findByText('No Deployment Settings match')).toBeTruthy()
    await fireEvent.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(screen.queryByText('No Deployment Settings match')).toBeNull()
  })
})

const apple = /mac/i.test(navigator.platform || navigator.userAgent)
const pressShortcut = (key: string, target: Element = document.body) => {
  const event = new KeyboardEvent('keydown', {
    key,
    metaKey: apple,
    ctrlKey: !apple,
    bubbles: true,
    cancelable: true
  })
  target.dispatchEvent(event)
  return event
}

describe('create-release-impact links and cancel', () => {
  it('links Build a version to each resource buildHref and hides it without one', () => {
    const missing = (
      resource: ReleaseImpactResource,
      buildHref?: string
    ): ReleaseImpactResource => ({
      ...resource,
      versionId: '',
      versions: [],
      buildHref
    })
    const [service, policy] = sampleResources
    const view = render(CreateReleaseImpact, {
      props: {
        ...sampleProps,
        resources: [missing(service, '/services/web-app/versions'), missing(policy, undefined)]
      }
    })
    const links = view.getAllByRole('link', { name: /Build a version/ })
    expect(links).toHaveLength(1)
    expect(links[0].getAttribute('href')).toBe('/services/web-app/versions')
  })

  it('emits cancel from the review and the settings steps instead of linking away', async () => {
    const view = render(CreateReleaseImpact, { props: sampleProps })
    const cancel = view.getByRole('button', { name: 'Cancel' })
    expect(cancel.tagName).toBe('BUTTON')
    expect(cancel.getAttribute('href')).toBeNull()
    await fireEvent.click(cancel)
    expect(view.emitted<unknown[]>('cancel')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
    view.unmount()
    const settings = render(ChooseSettingsPage, { props: settingsProps })
    await fireEvent.click(settings.getByRole('button', { name: 'Cancel' }))
    expect(settings.emitted('cancel')).toHaveLength(1)
  })

  it('links Cancel to cancelHref when one is given, on both steps', () => {
    const view = render(CreateReleaseImpact, {
      props: { ...sampleProps, cancelHref: '/services/web-app' }
    })
    expect(view.getByRole('link', { name: 'Cancel' }).getAttribute('href')).toBe(
      '/services/web-app'
    )
    view.unmount()
    const settings = render(ChooseSettingsPage, {
      props: { ...settingsProps, cancelHref: '/services/web-app' }
    })
    expect(settings.getByRole('link', { name: 'Cancel' }).getAttribute('href')).toBe(
      '/services/web-app'
    )
  })

  it('emits continue with the selected Deployment Settings', async () => {
    const view = render(ChooseSettingsPage, { props: settingsProps })
    await fireEvent.click(view.getByRole('button', { name: /Continue/ }))
    const [event, ids] = view.emitted<[MouseEvent, string[]]>('continue')?.[0] ?? []
    expect(event).toBeInstanceOf(MouseEvent)
    expect(ids).toEqual(['storefront-shared'])
  })
})

describe('create-release-impact reach', () => {
  const confirmText = async () => {
    await fireEvent.click(screen.getByRole('button', { name: /Deploy release/ }))
    return (await screen.findByRole('alertdialog')).textContent ?? ''
  }

  it.each([
    [{ loading: true }, 'The impact is still being computed'],
    [{ error: 'The impact could not be read.' }, 'The impact is unknown'],
    [{ impact: [] }, 'No projects deploy with these settings yet.'],
    [{ truncated: true }, 'on at least 3 projects in Production and Preview'],
    [{}, 'on 3 projects in Production and Preview']
  ])('confirms with what is known about the reach: %o', async (props, sentence) => {
    render(CreateReleaseImpact, { props: { ...sampleProps, ...props } })
    const text = await confirmText()
    expect(text).toContain(sentence)
    expect(text).not.toContain('0 projects')
  })

  it('gives no project count in the success alert while the impact is unknown', () => {
    render(CreateReleaseImpact, { props: { ...sampleProps, deployed: true, error: 'Not read.' } })
    expect(screen.getByText(/Release deployed\. .* serve traffic now\./)).toBeTruthy()
    expect(screen.queryByText(/0 projects/)).toBeNull()
  })

  it('changes a shared dependency under every resource that references it', async () => {
    const [service, policy] = sampleResources
    const versions = [{ id: 'AB2C9D1E', current: true, builtAt: '2026-11-07T12:00:00Z' }]
    const view = render(CreateReleaseImpact, {
      props: {
        ...sampleProps,
        resources: [
          service,
          { ...policy, groups: service.groups },
          {
            ...policy,
            type: 'storage',
            name: 'pinned-assets',
            groups: [
              { type: 'module', rows: [{ name: 'auth-gateway', versionId: 'AB2C9D1E', versions }] }
            ]
          }
        ] as ReleaseImpactResource[]
      }
    })
    const [first, second] = screen.getAllByRole('combobox', { name: 'Version of auth-gateway' })
    await fireEvent.click(first)
    await fireEvent.click(await screen.findByRole('option', { name: /AA8F3G2H/ }))
    await waitFor(() => expect(first.textContent).toContain('AA8F3G2H'))
    expect(second.textContent).toContain('AA8F3G2H')
    await confirmText()
    const dialog = screen.getByRole('alertdialog')
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Deploy release' }))
    const [, deployed] = view.emitted('deploy')?.[0] as [MouseEvent, ReleaseImpactResource[]]
    const picked = deployed.map(
      (resource) =>
        resource.groups.flatMap((group) => group.rows).find((row) => row.name === 'auth-gateway')
          ?.versionId
    )
    expect(picked).toEqual(['AA8F3G2H', 'AA8F3G2H', 'AB2C9D1E'])
  })
})

describe('create-release-impact run and resource picker', () => {
  it('raises the loading toast while the run is in flight and leaves the outcome to the page', async () => {
    const view = render(CreateReleaseImpact, { props: { ...sampleProps, deploying: true } })
    expect(await screen.findByText('Deploying release…')).toBeTruthy()
    await view.rerender({ deploying: false, deployed: true })
    expect(screen.getByText(/Release deployed\./)).toBeTruthy()
    const messages = toastStore.toasts.map((entry) => entry.message)
    expect(messages).not.toContain('Deploying release…')
    expect(messages).not.toContain('Release deployed.')
  })

  it('leaves a toast it did not raise alone while its run starts and ends', async () => {
    toast.info('Someone else', { id: 'release-impact-run', duration: 0 })
    const view = render(CreateReleaseImpact, { props: { ...sampleProps, deploying: true } })
    await view.rerender({ deploying: false, deployed: true })
    expect(await screen.findByText('Someone else')).toBeTruthy()
    toast.dismiss('release-impact-run')
  })

  it('offers the resources it is given in a Resource picker', async () => {
    const view = render(PickResource)
    const picker = screen.getByRole('combobox', { name: 'Resource' })
    expect(picker.textContent).toContain('web-app')
    await expectNoA11yViolations(view.container as HTMLElement)
  })

  it('shows no Resource picker without resourceOptions', () => {
    render(CreateReleaseImpact, { props: sampleProps })
    expect(screen.queryByRole('combobox', { name: 'Resource' })).toBeNull()
  })
})

describe('create-release-impact keyboard', () => {
  it('opens the deploy confirmation on Command Enter', async () => {
    render(CreateReleaseImpact, { props: sampleProps })
    const deploy = screen.getByRole('button', { name: /Deploy release/ })
    expect(deploy.getAttribute('aria-keyshortcuts')).toBe('Meta+Enter Control+Enter')
    expect(pressShortcut('Enter').defaultPrevented).toBe(true)
    expect(await screen.findByRole('alertdialog')).toBeTruthy()
  })

  it('renames its heading, impact and actions through labels', () => {
    render(CreateReleaseImpact, {
      props: {
        ...sampleProps,
        labels: { title: 'Revisar e implantar', impact: 'Impacto', cancel: 'Cancelar' }
      }
    })
    expect(screen.getByRole('heading', { name: 'Revisar e implantar' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Impacto' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Resources' })).toBeTruthy()
  })
})

describe('create-release-impact with no data', () => {
  it('says there is nothing to release and keeps Deploy release off', async () => {
    const view = render(CreateReleaseImpact)
    expect(screen.getByText('Nothing to release yet')).toBeTruthy()
    const deploy = screen.getByRole('button', { name: /Deploy release/ }) as HTMLButtonElement
    expect(deploy.disabled).toBe(true)
    for (const { name } of sampleResources) expect(view.container.textContent).not.toContain(name)
    await expectNoA11yViolations(view.container as HTMLElement)
  })

  it('says there is no Deployment Setting to select, with none preselected', async () => {
    render(ChooseSettingsPage)
    expect(await screen.findByText('No Deployment Settings yet')).toBeTruthy()
    expect(screen.getByText('0 selected')).toBeTruthy()
  })

  it('keeps two resources of one type apart', async () => {
    const [service] = sampleResources
    const other = { ...service, name: 'api-gateway' } as ReleaseImpactResource
    const view = render(CreateReleaseImpact, { props: { resources: [service, other] } })
    await view.rerender({ resources: [other, service] })
    const names = view
      .getAllByTestId('release-resource-card__resource')
      .map((entry) => entry.textContent)
    expect(names[0]).toContain('api-gateway')
    expect(names[1]).toContain('web-app')
  })
})
