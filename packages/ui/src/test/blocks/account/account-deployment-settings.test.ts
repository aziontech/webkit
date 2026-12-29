import { toast } from '@aziontech/ui/toast'
import { cleanup, fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'

import BuildDeployment, {
  type DeploymentSettingsService,
  type DeploymentSettingsSetting
} from '../../../../blocks/account/account-deployment-settings/account-deployment-settings.vue'
import { DEPLOYMENT_SETTINGS_COPY } from '../../../../blocks/account/account-deployment-settings/deployment-settings-copy'
import {
  sampleCurrentUser,
  sampleDefaults,
  sampleServices,
  sampleSettings
} from '../../../../blocks/account/account-deployment-settings/sample'
import Empty from '../../../../blocks/account/account-deployment-settings/variants/empty.vue'
import LoadError from '../../../../blocks/account/account-deployment-settings/variants/error.vue'
import Loading from '../../../../blocks/account/account-deployment-settings/variants/loading.vue'
import Preview from '../../../../blocks/account/account-deployment-settings/variants/preview.vue'
import UnsavedChanges from '../../../../blocks/account/account-deployment-settings/variants/unsaved-changes.vue'
import { expectNoA11yViolations } from '../../axe'
import { expectDeleteWaits } from '../../delete-waits'
import { useToastRegion } from '../../toast-region'

const renderPage = (options: { props?: Record<string, unknown> } = {}) =>
  render(BuildDeployment, {
    ...options,
    props: {
      settings: sampleSettings,
      services: sampleServices,
      defaults: sampleDefaults,
      currentUser: sampleCurrentUser,
      ...options.props
    }
  })

useToastRegion()

afterEach(() => cleanup())

const dialog = () =>
  document.querySelector('[role="dialog"], [role="alertdialog"]') as HTMLElement | null

const visibleText = (element: HTMLElement) => {
  const copy = element.cloneNode(true) as HTMLElement
  copy.querySelectorAll('[aria-hidden="true"]').forEach((node) => node.remove())
  return copy.textContent?.trim()
}

const buttonByText = (text: string, root: Document | HTMLElement = document) =>
  Array.from(root.querySelectorAll('button')).find((button) => visibleText(button) === text) as
    | HTMLButtonElement
    | undefined

const openTab = async (view: ReturnType<typeof render>, name: string) => {
  await userEvent.click(view.getByRole('tab', { name }))
  await waitFor(() =>
    expect(view.getByRole('tab', { name }).getAttribute('aria-selected')).toBe('true')
  )
}

describe('account/account-deployment-settings', () => {
  it('gives the free height to the open tab only', async () => {
    const view = renderPage({ props: { services: sampleServices } })
    const panels = view.container.querySelectorAll('[role="tabpanel"]')
    expect(panels.length).toBe(3)
    panels.forEach((panel) => expect(panel.classList.contains('flex-1')).toBe(false))
    expect(
      view.container
        .querySelector('section')
        ?.classList.contains('[&_[role=tabpanel][data-state=active]]:flex-1')
    ).toBe(true)
  })

  it('links a service name only when serviceHref is set', async () => {
    const plain = renderPage({ props: { services: sampleServices } })
    await openTab(plain, 'Services')
    await waitFor(() => expect(plain.getByText('storefront')).toBeTruthy())
    expect(plain.queryByRole('link', { name: /storefront/ })).toBeNull()
    plain.unmount()

    const linked = renderPage({
      props: {
        services: sampleServices,
        serviceHref: (service: DeploymentSettingsService) => `/applications/${service.id}`
      }
    })
    await openTab(linked, 'Services')
    const link = await waitFor(() => linked.getByRole('link', { name: /storefront/ }))
    expect(link.getAttribute('href')).toBe('/applications/svc-storefront')
  })

  it('rewords the page through labels', () => {
    const view = renderPage({
      props: {
        labels: {
          title: 'Build e implantação',
          tabServices: 'Todos os serviços',
          bindingStrict: 'Estrita'
        }
      }
    })
    const text = view.container.textContent
    expect(text).toContain('Build e implantação')
    expect(text).toContain('Todos os serviços')
    expect(text).toContain('Estrita')
    expect(text).toContain('Create deployment setting')
  })

  it('splits the page into Deployment Settings, Services and Service defaults tabs', async () => {
    const view = renderPage()
    expect(view.getAllByRole('tab').map((tab) => visibleText(tab))).toEqual([
      'Deployment Settings',
      'Services',
      'Service defaults'
    ])
    expect(view.getByRole('button', { name: 'Refresh' })).toBeTruthy()
    expect(view.getByRole('list', { name: 'Services' }).closest('[hidden]')).not.toBeNull()
    await openTab(view, 'Services')
    expect(view.getByRole('list', { name: 'Services' }).closest('[hidden]')).toBeNull()
    await openTab(view, 'Service defaults')
    expect(view.getByRole('combobox', { name: 'Binding policy' })).toBeTruthy()
    expect(view.emitted<unknown[]>('update:tab')?.map(([value]) => value)).toEqual([
      'services',
      'defaults'
    ])
  })

  it('isolates every service count, so right-to-left keeps the number before the word', () => {
    const view = renderPage({ props: { tab: 'services' } })
    const counts = [...view.container.querySelectorAll<HTMLElement>('span')].filter(
      (span) => span.children.length === 0 && /^\d+ services?$/.test(span.textContent?.trim() ?? '')
    )
    expect(counts.length).toBeGreaterThan(0)
    for (const count of counts) expect(count.getAttribute('dir')).toBe('auto')
  })

  it('keeps the info alert to what the page description does not say', () => {
    const view = renderPage()
    const text = view.container.textContent ?? ''
    expect(text).toContain('A Deployment Setting holds a binding policy')
    expect(text.match(/Point two environments/g)).toHaveLength(1)
  })

  it('shows the SaveBar after a default changes, and Discard restores it', async () => {
    const view = render(UnsavedChanges)
    expect(view.container.textContent).toContain('You have unsaved changes.')
    await fireEvent.click(buttonByText('Discard', view.container as HTMLElement)!)
    await waitFor(() =>
      expect(view.container.textContent).not.toContain('You have unsaved changes.')
    )
  })

  it('emits save with the values and hides the SaveBar once the save ends', async () => {
    const view = renderPage({ props: { defaultDraft: { bindingPolicy: 'FLEXIBLE' } } })
    await fireEvent.click(buttonByText('Save', view.container as HTMLElement)!)
    expect(view.emitted<unknown[]>('save')?.[0]?.[1]).toEqual({
      bindingPolicy: 'FLEXIBLE',
      deploymentPolicy: 'single_version',
      applyToExisting: false
    })
    expect(view.container.textContent).toContain('You have unsaved changes.')
    await view.rerender({ defaultDraft: { bindingPolicy: 'FLEXIBLE' }, saving: true })
    await view.rerender({ defaultDraft: { bindingPolicy: 'FLEXIBLE' }, saving: false })
    await waitFor(() =>
      expect(view.container.textContent).not.toContain('You have unsaved changes.')
    )
    await waitFor(() => expect(document.body.textContent).toContain('Deployment defaults saved.'))
  })

  it('names and confirms the settings that Apply to existing rewrites before it saves', async () => {
    const view = renderPage({
      props: { defaultDraft: { bindingPolicy: 'FLEXIBLE', applyToExisting: true } }
    })
    expect(view.container.textContent).toMatch(
      /Saving moves \d+ settings? to the .+ binding policy\./
    )
    await fireEvent.click(buttonByText('Save', view.container as HTMLElement)!)
    expect(view.emitted('save')).toBeUndefined()
    await waitFor(() => expect(dialog()).not.toBeNull())
    expect(dialog()!.textContent).toMatch(/Change \d+ Deployment Settings?/)
    await fireEvent.click(buttonByText('Save', dialog()!)!)
    await waitFor(() => expect(view.emitted('save')).toHaveLength(1))
  })

  it('keeps the edits and toasts the error when the save fails', async () => {
    const view = renderPage({
      props: { defaultDraft: { bindingPolicy: 'FLEXIBLE' }, saving: true }
    })
    await view.rerender({
      defaultDraft: { bindingPolicy: 'FLEXIBLE' },
      saving: false,
      error: 'The API answered 503.'
    })
    await waitFor(() => expect(document.body.textContent).toContain('The API answered 503.'))
    expect(view.container.textContent).toContain('You have unsaved changes.')
  })

  it('renders the settings and services it is given and leaves the toasts to the page', async () => {
    const success = vi.spyOn(toast, 'success')
    const warning = vi.spyOn(toast, 'warning')
    const settings: DeploymentSettingsSetting[] = [
      {
        id: 'base',
        name: 'Default',
        description: '',
        system: true,
        bindingPolicy: 'STRICT',
        deploymentPolicy: 'single_version',
        status: 'Active',
        updatedAt: new Date(Date.UTC(2026, 10, 1)),
        updatedBy: 'system'
      },
      {
        id: 'store',
        name: 'acme-store',
        description: '',
        system: false,
        bindingPolicy: 'FLEXIBLE',
        deploymentPolicy: 'single_version',
        status: 'Active',
        updatedAt: new Date(Date.UTC(2026, 10, 2)),
        updatedBy: 'jane.doe@example.com'
      }
    ]
    const services: DeploymentSettingsService[] = [
      {
        id: 'svc',
        name: 'acme-shop',
        environments: [
          { name: 'Production', deploymentPolicy: 'single_version', settingId: 'store', auto: true }
        ]
      }
    ]
    const view = render(BuildDeployment, { props: { settings, services } })
    await waitFor(() =>
      expect(view.container.querySelector('table')?.textContent).toContain('acme-store')
    )
    expect(view.queryByText('legacy-rollout')).toBeNull()
    await openTab(view, 'Services')
    await waitFor(() => expect(view.getByText('acme-shop')).toBeTruthy())
    await openTab(view, 'Deployment Settings')
    await fireEvent.click(view.getByRole('button', { name: 'Actions for acme-store' }))
    await fireEvent.click(await waitFor(() => view.getByRole('menuitem', { name: 'Delete' })))
    await waitFor(() => expect(dialog()).not.toBeNull())
    await fireEvent.click(buttonByText('Delete', dialog()!)!)
    expect(view.emitted<unknown[]>('delete')?.[0]?.[1]).toMatchObject({ id: 'store' })
    expect(view.container.querySelector('table')?.textContent).toContain('acme-store')
    expect(view.emitted<unknown[]>('delete')?.[0]?.[0]).toBeInstanceOf(Event)
    expect(document.body.textContent).not.toContain('acme-store deleted.')
    expect(success).not.toHaveBeenCalled()
    expect(warning).not.toHaveBeenCalled()
    await view.rerender({ settings, services, deleting: true })
    expect(dialog()).not.toBeNull()
    await view.rerender({ settings: settings.slice(0, 1), services, deleting: false })
    await waitFor(() => expect(document.body.textContent).toContain('acme-store deleted.'))
    expect(view.container.querySelector('table')?.textContent).not.toContain('acme-store')
    success.mockRestore()
    warning.mockRestore()
  })

  it('keeps a setting until the server confirms the delete, and shows why it was refused', async () => {
    const view = render(BuildDeployment, {
      props: { settings: sampleSettings, services: sampleServices }
    })
    await expectDeleteWaits({
      view,
      ask: async () => {
        await fireEvent.click(view.getByRole('button', { name: 'Actions for legacy-rollout' }))
        await fireEvent.click(await view.findByRole('menuitem', { name: 'Delete' }))
      },
      confirm: 'Delete',
      listed: () => view.container.querySelector('table')!.textContent!.includes('legacy-rollout'),
      removed: { settings: sampleSettings.filter((setting) => setting.name !== 'legacy-rollout') }
    })
  })

  it('toasts a failed row action with Try again, which sends the same action again', async () => {
    const view = render(BuildDeployment, {
      props: { settings: sampleSettings, services: sampleServices }
    })
    await fireEvent.click(view.getByRole('button', { name: 'Actions for legacy-rollout' }))
    await fireEvent.click(await waitFor(() => view.getByRole('menuitem', { name: 'Clone' })))
    const [, first] =
      view.emitted<[Event, { source: { id: string }; copy: { id: string; name: string } }]>(
        'clone'
      )[0]
    expect(first.source.id).toBeTruthy()
    expect(first.copy).toMatchObject({ id: '', name: 'legacy-rollout-copy', system: false })
    expect(view.queryByText('legacy-rollout-copy')).toBeNull()
    await view.rerender({ settings: sampleSettings, services: sampleServices, pending: true })
    await view.rerender({
      settings: sampleSettings,
      services: sampleServices,
      pending: false,
      actionError: 'The API answered 409.'
    })
    await waitFor(() => expect(document.body.textContent).toContain('The API answered 409.'))
    expect(document.body.textContent).not.toContain('created from')
    await fireEvent.click(buttonByText('Try again')!)
    expect(view.emitted('clone')).toHaveLength(2)
  })

  it('replaces the groups with a danger alert and Try again when the page fails to load', async () => {
    const view = render(LoadError)
    expect(view.getByText("The deployment settings didn't load.")).toBeTruthy()
    expect(view.container.textContent).not.toContain('legacy-rollout')
    expect(view.queryByRole('table')).toBeNull()
    await expectNoA11yViolations(view.container)
    view.unmount()
    const page = render(BuildDeployment, { props: { loadError: 'Timed out.' } })
    await fireEvent.click(page.getByRole('button', { name: 'Try again' }))
    expect(page.emitted<unknown[]>('retry')).toHaveLength(1)
  })

  it('lists the rewritten settings with the locale list format', async () => {
    const setting = (id: string): DeploymentSettingsSetting => ({
      id,
      name: id,
      description: '',
      system: false,
      bindingPolicy: 'STRICT',
      deploymentPolicy: 'single_version',
      status: 'Active',
      updatedAt: new Date(Date.UTC(2026, 10, 1)),
      updatedBy: 'system'
    })
    const view = render(BuildDeployment, {
      props: {
        settings: [setting('alpha'), setting('beta'), setting('gamma')],
        services: [],
        defaults: { bindingPolicy: 'STRICT', deploymentPolicy: 'single_version' },
        defaultDraft: { bindingPolicy: 'FLEXIBLE', applyToExisting: true }
      }
    })
    await fireEvent.click(buttonByText('Save', view.container as HTMLElement)!)
    await waitFor(() => expect(dialog()).not.toBeNull())
    expect(dialog()!.textContent).toContain('alpha, beta, and gamma take the')
  })

  it('words the applied-defaults toast for one setting and lists rewritten names in the locale', () => {
    expect(DEPLOYMENT_SETTINGS_COPY.defaultsAppliedDescription(1, 'Strict')).toBe(
      '1 setting now uses the Strict binding policy. Default is never changed.'
    )
    expect(DEPLOYMENT_SETTINGS_COPY.defaultsAppliedDescription(3, 'Strict')).toContain(
      '3 settings now use'
    )
  })

  it('shows no sample while loading, and Refresh emits refresh', async () => {
    const loading = render(Loading)
    expect(loading.container.textContent).not.toContain('legacy-rollout')
    loading.unmount()
    const view = renderPage()
    await fireEvent.click(view.getByRole('button', { name: 'Refresh' }))
    expect(view.emitted<unknown[]>('refresh')).toHaveLength(1)
  })

  it('rebinds an environment, and the preview page toasts it as shared', async () => {
    const view = render(Preview)
    await openTab(view, 'Services')
    const trigger = await waitFor(() =>
      view.getByRole('combobox', { name: 'Deployment Setting for status-page Production' })
    )
    await userEvent.click(trigger)
    expect(view.queryByRole('option', { name: 'preview-versioned' })).toBeNull()
    await userEvent.click(await view.findByRole('option', { name: 'storefront-production' }))
    await waitFor(() =>
      expect(document.body.textContent).toContain(
        'status-page in Production now publishes with storefront-production.'
      )
    )
    expect(view.getAllByText('Shared by 3 Services').length).toBeGreaterThan(0)
  })

  it('shows a rebind at once, emits bind and leaves the toast to the page', async () => {
    const view = renderPage({ props: { tab: 'services' } })
    await userEvent.click(
      await waitFor(() =>
        view.getByRole('combobox', { name: 'Deployment Setting for status-page Production' })
      )
    )
    await userEvent.click(await view.findByRole('option', { name: 'storefront-production' }))
    await waitFor(() => expect(view.emitted('bind')).toHaveLength(1))
    expect(view.emitted<unknown[]>('bind')?.[0]?.[0]).toEqual({
      serviceId: 'svc-status',
      environment: 'Production',
      settingId: 'ds-storefront'
    })
    expect(view.getAllByText('Shared by 3 Services').length).toBeGreaterThan(0)
    expect(document.body.textContent).not.toContain('now publishes with')
  })

  it('shows the empty states and no sample data when the page passes nothing', async () => {
    const view = render(BuildDeployment)
    expect(await view.findByText('No Deployment Settings yet')).toBeTruthy()
    await openTab(view, 'Services')
    expect(await view.findByText('No services yet')).toBeTruthy()
    for (const { name } of [...sampleSettings, ...sampleServices])
      if (name !== 'Default') expect(view.container.textContent).not.toContain(name)
  })

  it('shows the ListState no-match state with Clear filters when no service matches', async () => {
    const view = renderPage({ props: { tab: 'services' } })
    const search = await waitFor(() => view.getByRole('combobox', { name: 'Filter services' }))
    await fireEvent.update(search, 'no-such-service')
    await fireEvent.keyDown(search, { key: 'Enter' })
    await waitFor(() => expect(view.getByText('No matching services')).toBeTruthy())
    expect(view.queryByRole('list', { name: 'Services' })).toBeNull()
    await fireEvent.click(buttonByText('Clear filters', view.container as HTMLElement)!)
    await waitFor(() => expect(view.getByRole('list', { name: 'Services' })).toBeTruthy())
    expect(view.queryByRole('navigation', { name: 'Services pages' })).toBeNull()
  })

  it('creates a Deployment Setting from the drawer after the name is filled', async () => {
    const data = { settings: sampleSettings, services: sampleServices }
    const view = renderPage({ props: data })
    await fireEvent.click(buttonByText('Create deployment setting', view.container as HTMLElement)!)
    await waitFor(() => expect(dialog()).not.toBeNull())
    expect(dialog()!.textContent).toContain('Create deployment setting')
    const submit = Array.from(dialog()!.querySelectorAll('button[type="submit"]'))[0] as HTMLElement
    expect(submit.getAttribute('aria-keyshortcuts')).toBe('Meta+Enter Control+Enter')
    await fireEvent.click(submit)
    await waitFor(() => expect(dialog()!.textContent).toContain('This field is required.'))
    await userEvent.type(
      dialog()!.querySelector<HTMLElement>('#deployment-settings-name')!,
      'edge-canary'
    )
    await fireEvent.click(submit)
    await waitFor(() => expect(dialog()).toBeNull())
    expect(view.emitted<unknown[]>('create')?.[0]?.[1]).toMatchObject({
      id: '',
      name: 'edge-canary',
      system: false
    })
    expect(view.queryByText('edge-canary')).toBeNull()
    expect(document.body.textContent).not.toContain('edge-canary created.')
    await view.rerender({ ...data, pending: true })
    await view.rerender({ ...data, pending: false })
    await waitFor(() => expect(document.body.textContent).toContain('edge-canary created.'))
  })

  it('offers no row actions on Default and asks before deleting a setting', async () => {
    const view = renderPage()
    expect(view.queryByRole('button', { name: 'Actions for Default' })).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'Actions for legacy-rollout' }))
    await fireEvent.click(await waitFor(() => view.getByRole('menuitem', { name: 'Delete' })))
    await waitFor(() =>
      expect(dialog()?.textContent).toContain('No environment publishes with it.')
    )
    await fireEvent.click(buttonByText('Delete', dialog()!)!)
    expect(view.emitted<unknown[]>('delete')).toHaveLength(1)
  })

  it('renders the empty state with no services and no a11y violations', async () => {
    const view = render(Empty)
    await openTab(view, 'Services')
    expect(await view.findByText('No services yet')).toBeTruthy()
    await expectNoA11yViolations(view.container)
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

describe('account/account-deployment-settings save shortcut', () => {
  it('saves on Command S while the defaults have changes', async () => {
    const view = renderPage({ props: { defaultDraft: { bindingPolicy: 'FLEXIBLE' } } })
    const save = buttonByText('Save', view.container as HTMLElement)!
    expect(save.getAttribute('aria-keyshortcuts')).toBe('Meta+S Control+S')
    expect(save.querySelector('[data-testid="kbd"]')?.classList).toContain(
      'pointer-coarse:in-[button]:hidden'
    )
    const event = pressShortcut('s')
    expect(event.defaultPrevented).toBe(true)
    const [payload, values] = view.emitted<unknown[]>('save')?.[0] ?? []
    expect(payload).toBe(event)
    expect(values).toMatchObject({ bindingPolicy: 'FLEXIBLE' })
  })

  it('does nothing on Command S while the defaults are unchanged', async () => {
    const view = renderPage()
    const event = pressShortcut('s')
    expect(event.defaultPrevented).toBe(false)
    expect(view.emitted('save')).toBeUndefined()
  })
})
