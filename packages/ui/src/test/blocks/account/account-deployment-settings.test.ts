import { toast } from '@aziontech/ui/toast'
import { cleanup, fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'

import BuildDeployment, {
  type DeploymentSettingsService,
  type DeploymentSettingsSetting
} from '../../../../blocks/account/account-deployment-settings/account-deployment-settings.vue'
import Empty from '../../../../blocks/account/account-deployment-settings/variants/empty.vue'
import Loading from '../../../../blocks/account/account-deployment-settings/variants/loading.vue'
import UnsavedChanges from '../../../../blocks/account/account-deployment-settings/variants/unsaved-changes.vue'
import { expectNoA11yViolations } from '../../axe'
import { useToastRegion } from '../../toast-region'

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
    HTMLButtonElement | undefined
const openTab = async (view: ReturnType<typeof render>, name: string) => {
  await userEvent.click(view.getByRole('tab', { name }))
  await waitFor(() =>
    expect(view.getByRole('tab', { name }).getAttribute('aria-selected')).toBe('true')
  )
}

describe('account/account-deployment-settings', () => {
  it('splits the page into Deployment Settings, Services and Service defaults tabs', async () => {
    const view = render(BuildDeployment)
    expect(view.getAllByRole('tab').map((tab) => visibleText(tab))).toEqual([
      'Deployment Settings',
      'Services',
      'Service defaults'
    ])
    expect(view.getByRole('button', { name: 'Refresh' })).toBeTruthy()
    expect(view.queryByRole('list', { name: 'Services' })).toBeNull()
    await openTab(view, 'Services')
    expect(view.getByRole('list', { name: 'Services' })).toBeTruthy()
    await openTab(view, 'Service defaults')
    expect(view.getByRole('combobox', { name: 'Binding policy' })).toBeTruthy()
    expect(view.emitted<unknown[]>('update:tab')?.map(([value]) => value)).toEqual([
      'services',
      'defaults'
    ])
  })

  it('isolates every service count, so right-to-left keeps the number before the word', () => {
    const view = render(BuildDeployment, { props: { tab: 'services' } })
    const counts = [...view.container.querySelectorAll<HTMLElement>('span')].filter(
      (span) => span.children.length === 0 && /^\d+ services?$/.test(span.textContent?.trim() ?? '')
    )
    expect(counts.length).toBeGreaterThan(0)
    for (const count of counts) expect(count.getAttribute('dir')).toBe('auto')
  })

  it('keeps the info alert to what the page description does not say', () => {
    const view = render(BuildDeployment)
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
    const view = render(BuildDeployment, { props: { defaultDraft: { bindingPolicy: 'FLEXIBLE' } } })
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
    const view = render(BuildDeployment, {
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
    const view = render(BuildDeployment, {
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
    await waitFor(() => expect(view.getByText('acme-store')).toBeTruthy())
    expect(view.queryByText('legacy-rollout')).toBeNull()
    await openTab(view, 'Services')
    await waitFor(() => expect(view.getByText('acme-shop')).toBeTruthy())
    await openTab(view, 'Deployment Settings')
    await fireEvent.click(view.getByRole('button', { name: 'Actions for acme-store' }))
    await fireEvent.click(await waitFor(() => view.getByRole('menuitem', { name: 'Delete' })))
    await waitFor(() => expect(dialog()).not.toBeNull())
    await fireEvent.click(buttonByText('Delete', dialog()!)!)
    await waitFor(() => expect(view.queryByText('acme-store')).toBeNull())
    expect(view.emitted<unknown[]>('delete')?.[0]?.[1]).toMatchObject({ id: 'store' })
    expect(view.emitted<unknown[]>('delete')?.[0]?.[0]).toBeInstanceOf(Event)
    expect(success).not.toHaveBeenCalled()
    expect(warning).not.toHaveBeenCalled()
    success.mockRestore()
    warning.mockRestore()
  })

  it('shows no sample while loading, and Refresh emits refresh', async () => {
    const loading = render(Loading)
    expect(loading.container.textContent).not.toContain('legacy-rollout')
    loading.unmount()
    const view = render(BuildDeployment)
    await fireEvent.click(view.getByRole('button', { name: 'Refresh' }))
    expect(view.emitted<unknown[]>('refresh')).toHaveLength(1)
  })

  it('rebinds an environment to a matching setting and marks it shared', async () => {
    const view = render(BuildDeployment, { props: { tab: 'services' } })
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
    expect(view.getAllByText('Shared by 3 services').length).toBeGreaterThan(0)
    expect(view.emitted<unknown[]>('bind')?.[0]?.[0]).toEqual({
      serviceId: 'svc-status',
      environment: 'Production',
      settingId: 'ds-storefront'
    })
  })

  it('shows an EmptyState with Clear filters when no service matches', async () => {
    const view = render(BuildDeployment, { props: { tab: 'services' } })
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
    const view = render(BuildDeployment)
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
    expect(view.getByText('edge-canary')).toBeTruthy()
    expect(view.emitted<unknown[]>('create')?.[0]?.[1]).toMatchObject({
      name: 'edge-canary',
      system: false
    })
  })

  it('offers no row actions on Default and asks before deleting a setting', async () => {
    const view = render(BuildDeployment)
    expect(view.queryByRole('button', { name: 'Actions for Default' })).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'Actions for legacy-rollout' }))
    await fireEvent.click(await waitFor(() => view.getByRole('menuitem', { name: 'Delete' })))
    await waitFor(() =>
      expect(dialog()?.textContent).toContain('No environment publishes with it.')
    )
    await fireEvent.click(buttonByText('Delete', dialog()!)!)
    await waitFor(() => expect(view.queryByText('legacy-rollout')).toBeNull())
  })

  it('renders the empty state with no services and no a11y violations', async () => {
    const view = render(Empty)
    await openTab(view, 'Services')
    expect(view.getByText('No services yet')).toBeTruthy()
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
    const view = render(BuildDeployment, { props: { defaultDraft: { bindingPolicy: 'FLEXIBLE' } } })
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
    const view = render(BuildDeployment)
    const event = pressShortcut('s')
    expect(event.defaultPrevented).toBe(false)
    expect(view.emitted('save')).toBeUndefined()
  })
})
