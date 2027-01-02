import { fireEvent, render, waitFor } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, ref } from 'vue'

import DetailEnvironment from '../../../../blocks/detail/detail-environment/detail-environment.vue'
import { isAllowlistEntry } from '../../../../blocks/detail/detail-environment/lib/environment-vocabulary'
import {
  sampleDomains,
  sampleEnvironment,
  sampleEnvironmentPage
} from '../../../../blocks/detail/detail-environment/sample'
import Loading from '../../../../blocks/detail/detail-environment/variants/loading.vue'
import NoDeployments from '../../../../blocks/detail/detail-environment/variants/no-deployments.vue'
import NotFound from '../../../../blocks/detail/detail-environment/variants/not-found.vue'
import { toastStore } from '../../../components/feedback/toast'
import { hasUnsavedChanges } from '../../../composables/use-leave-guard'
import { expectNoA11yViolations } from '../../axe'

const byLabel = (root: Element, label: string) =>
  root.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[aria-label="${label}"]`)!
const buttonNamed = (root: Element, name: string) =>
  Array.from(root.querySelectorAll<HTMLButtonElement>('button')).find(
    (el) => el.textContent?.trim().startsWith(name) || el.getAttribute('aria-label') === name
  )
const saveButton = () =>
  waitFor(() => {
    const el = buttonNamed(document.body, 'Save')
    expect(el).toBeTruthy()
    return el!
  })

describe('detail/detail-environment block', () => {
  it('says the environment was not found and shows no sample when it is given nothing', () => {
    const view = render(DetailEnvironment)
    expect(view.getByRole('heading', { level: 1 }).textContent).toContain('Environment not found')
    expect(view.container.textContent).not.toContain('staging')
    expect(view.container.textContent).not.toContain('acme-store')
  })

  it('sums up what serves, who can reach it and how it deploys', async () => {
    const view = render(DetailEnvironment, { props: sampleEnvironmentPage })
    const text = () => view.container.textContent ?? ''
    expect(view.container.querySelector('h1')!.textContent).toBe('staging')
    expect(text()).toContain('Deploying AZ4K9QPL')
    expect(text()).toContain('IP allowlist, 2 entries')
    expect(text()).toContain('Branch is')
    expect(text()).toContain('acme-store-build')
    expect(text()).toContain('Serving AZ4K2MNB')
    expect(text()).toContain('qa.example.com')
  })

  it('links the service and the Deployment Setting to their real pages', () => {
    const view = render(DetailEnvironment, { props: sampleEnvironmentPage })
    const link = (name: string) => view.getByRole('link', { name: new RegExp(name) })
    expect(link('acme-store$').getAttribute('href')).toBe('/services/1020655')
    expect(link('acme-store-build').getAttribute('href')).toBe('/settings/build-deployment')
  })

  it('reads the deployment and domain status words from the catalog', async () => {
    const view = render(DetailEnvironment, {
      props: {
        ...sampleEnvironmentPage,
        labels: { deploymentReady: 'Pronto', domainPendingValidation: 'Validação pendente' }
      }
    })
    await waitFor(() => expect(view.container.textContent).toContain('Pronto'))
    expect(view.container.textContent).toContain('Validação pendente')
    expect(view.container.textContent).not.toContain('Pending validation')
  })

  it('shows the empty deployments and domains and emits their actions', async () => {
    const view = render(DetailEnvironment, {
      props: {
        environment: { ...sampleEnvironment, ipAllowlist: [] },
        deployments: [],
        domains: []
      }
    })
    expect(view.container.textContent).toContain('Nothing deployed to staging yet')
    expect(view.container.textContent).toContain('Public')
    await fireEvent.click(view.getByRole('button', { name: 'Deploy' }))
    await fireEvent.click(view.getAllByRole('button', { name: 'Add domain' })[0]!)
    expect(view.emitted('deploy')).toHaveLength(1)
    expect(view.emitted('add-domain')).toHaveLength(1)
    view.unmount()
    const fresh = render(NoDeployments)
    expect(fresh.container.textContent).toContain('No deployment')
    expect(fresh.container.textContent).toContain('No domains route to preview')
  })

  it('validates the settings on save and emits the values once they pass', async () => {
    const view = render(DetailEnvironment, { props: { ...sampleEnvironmentPage, tab: 'settings' } })
    const root = view.container
    await fireEvent.update(byLabel(root, 'Allowed addresses'), '203.0.113.0/24\n192.0.2.300')
    await fireEvent.click(await saveButton())
    await waitFor(() =>
      expect(root.textContent).toContain('192.0.2.300 is not an IPv4 address or CIDR range')
    )
    expect(view.emitted('save')).toBeUndefined()
    await fireEvent.update(byLabel(root, 'Allowed addresses'), '203.0.113.0/24\n192.0.2.0/24')
    await fireEvent.update(byLabel(root, 'Name'), 'production')
    await fireEvent.click(await saveButton())
    await waitFor(() =>
      expect(root.textContent).toContain('already has an environment named production')
    )
    await fireEvent.update(byLabel(root, 'Name'), 'qa')
    await fireEvent.click(await saveButton())
    const [[, values]] = view.emitted<[Event, Record<string, unknown>]>('save')
    expect(values).toMatchObject({ name: 'qa', ipAllowlist: ['203.0.113.0/24', '192.0.2.0/24'] })
  })

  it('keeps the edits and shows the error when the save fails', async () => {
    const view = render(DetailEnvironment, {
      props: {
        ...sampleEnvironmentPage,
        tab: 'settings',
        draft: { deploymentPolicy: 'single_version' },
        saveError: 'The API answered 503.'
      }
    })
    expect(view.container.textContent).toContain('The API answered 503.')
    expect(view.container.textContent).toContain(
      'The next deployment uses a Deployment Setting set to Single; acme-store-build no longer serves it.'
    )
    await expectNoA11yViolations(view.container as HTMLElement)
    await saveButton()
  })

  it('keeps edits across tabs, moves the baseline after a save and discards back to it', async () => {
    const view = render(DetailEnvironment, { props: { ...sampleEnvironmentPage, tab: 'settings' } })
    const root = view.container
    await fireEvent.update(byLabel(root, 'Name'), 'qa')
    await view.rerender({ tab: 'overview' })
    await view.rerender({ tab: 'settings' })
    expect(byLabel(root, 'Name').value).toBe('qa')
    await fireEvent.click(await saveButton())
    expect(view.emitted('save')).toHaveLength(1)
    await view.rerender({ saving: true })
    await view.rerender({ saving: false })
    await waitFor(() => expect(buttonNamed(document.body, 'Discard')).toBeUndefined())
    await fireEvent.update(byLabel(root, 'Name'), 'qa-2')
    await fireEvent.click(buttonNamed(document.body, 'Discard')!)
    await waitFor(() => expect(byLabel(root, 'Name').value).toBe('qa'))
  })

  it('keeps edits in progress when the environment is refetched', async () => {
    const view = render(DetailEnvironment, {
      props: { tab: 'settings', environment: sampleEnvironment }
    })
    await fireEvent.update(byLabel(view.container, 'Name'), 'qa')
    await view.rerender({ environment: { ...sampleEnvironment, description: 'Refetched.' } })
    expect(byLabel(view.container, 'Name').value).toBe('qa')
  })

  it('opens Settings when saving from Overview', async () => {
    const view = render(DetailEnvironment, { props: { ...sampleEnvironmentPage, tab: 'settings' } })
    await fireEvent.update(byLabel(view.container, 'Name'), '')
    await view.rerender({ tab: 'overview' })
    const form = view.container.querySelector('form')!
    form.dispatchEvent(new Event('submit', { cancelable: true }))
    await waitFor(() => expect(view.emitted('update:tab')?.at(-1)).toEqual(['settings']))
  })

  it('asks before leaving with edits through confirmLeave', async () => {
    const pageEl = ref<{ confirmLeave: () => Promise<boolean> } | null>(null)
    const Host = defineComponent({
      setup: () => () =>
        h(DetailEnvironment, { ...sampleEnvironmentPage, tab: 'settings', ref: pageEl })
    })
    const view = render(Host)
    const page = () => pageEl.value!
    expect(await page().confirmLeave()).toBe(true)
    await fireEvent.update(byLabel(view.container, 'Name'), 'qa')
    const leaving = page().confirmLeave()
    const dialog = await waitFor(() => {
      const el = document.body.querySelector<HTMLElement>('[role=alertdialog]')
      expect(el).not.toBeNull()
      return el!
    })
    await fireEvent.click(buttonNamed(dialog, 'Keep editing')!)
    expect(await leaving).toBe(false)
  })

  it('registers the settings draft with the shared leave guard', async () => {
    const view = render(DetailEnvironment, { props: { ...sampleEnvironmentPage, tab: 'settings' } })
    expect(hasUnsavedChanges()).toBe(false)
    await fireEvent.update(byLabel(view.container, 'Name'), 'qa')
    await waitFor(() => expect(hasUnsavedChanges()).toBe(true))
    view.unmount()
    expect(hasUnsavedChanges()).toBe(false)
  })

  it('emits deployment-click when a run is clicked', async () => {
    const view = render(DetailEnvironment, { props: sampleEnvironmentPage })
    const row = await waitFor(() => {
      const el = Array.from(view.container.querySelectorAll<HTMLElement>('[data-focus-row]')).find(
        (node) => node.textContent?.includes('AZ4K2MNB')
      )
      expect(el).toBeTruthy()
      return el!
    })
    await fireEvent.click(row)
    expect(view.emitted<[Event, { version: string }]>('deployment-click')[0]![1].version).toBe(
      'AZ4K2MNB'
    )
  })

  const confirmDelete = async () => {
    const dialog = await waitFor(() => {
      const el = document.body.querySelector<HTMLElement>('[role=alertdialog]')
      expect(el).not.toBeNull()
      return el!
    })
    await fireEvent.update(dialog.querySelector('input')!, 'staging')
    const confirm = buttonNamed(dialog, 'Delete environment')!
    await waitFor(() => expect(confirm.hasAttribute('disabled')).toBe(false))
    await fireEvent.click(confirm)
    return dialog
  }

  it('names the domains in the delete dialog and emits delete after the phrase', async () => {
    const view = render(DetailEnvironment, {
      props: { ...sampleEnvironmentPage, tab: 'settings', deleteOpen: true }
    })
    const dialog = await confirmDelete()
    expect(dialog.textContent).toContain('staging.example.com')
    expect(view.emitted<[Event, { id: string }]>('delete')[0]![1].id).toBe('4417203')
  })

  it('closes the dialog and toasts once the delete lands, unless notify is off', async () => {
    const deleted = () =>
      toastStore.toasts.find((entry) => entry.id === 'delete-environment-result')
    toastStore.dismiss()
    const view = render(DetailEnvironment, {
      props: { ...sampleEnvironmentPage, tab: 'settings', deleteOpen: true }
    })
    await confirmDelete()
    await view.rerender({ deleting: true })
    await view.rerender({ deleting: false })
    expect(view.emitted('update:deleteOpen')?.at(-1)).toEqual([false])
    expect(deleted()?.message).toBe('staging deleted.')
    toastStore.dismiss()
    view.unmount()
    const quiet = render(DetailEnvironment, {
      props: { ...sampleEnvironmentPage, tab: 'settings', deleteOpen: true, notify: false }
    })
    await confirmDelete()
    await quiet.rerender({ deleting: true })
    await quiet.rerender({ deleting: false })
    expect(quiet.emitted('update:deleteOpen')?.at(-1)).toEqual([false])
    expect(deleted()).toBeUndefined()
    quiet.unmount()
    const refused = render(DetailEnvironment, {
      props: { ...sampleEnvironmentPage, tab: 'settings', deleteOpen: true }
    })
    await confirmDelete()
    await refused.rerender({ deleting: true })
    await refused.rerender({ deleting: false, deleteError: 'Domains still route here.' })
    expect(refused.emitted('update:deleteOpen')).toBeUndefined()
    expect(deleted()).toBeUndefined()
  })

  it('keeps Delete focusable with its reason when the app forbids it', () => {
    const view = render(DetailEnvironment, {
      props: {
        ...sampleEnvironmentPage,
        tab: 'settings',
        deleteDisabledReason: "A service's only environment can't be deleted."
      }
    })
    const button = buttonNamed(view.container, 'Delete environment')!
    expect(button.getAttribute('aria-disabled')).toBe('true')
    expect(button.getAttribute('title')).toContain("can't be deleted")
  })

  it('renders loading, error and not found', async () => {
    const loading = render(Loading)
    expect(loading.container.querySelector('[aria-busy="true"]')).not.toBeNull()
    const skeletonRows = (name: string) =>
      loading
        .getByRole('table', { name })
        .querySelectorAll('[data-testid="data-table-skeleton"] [data-testid="table-row"]').length
    await waitFor(() => expect(skeletonRows('Deployments')).toBe(5))
    expect(skeletonRows('Domains')).toBe(3)
    loading.unmount()
    const reloading = render(DetailEnvironment, {
      props: { loading: true, domains: sampleDomains.slice(0, 1) }
    })
    await waitFor(() =>
      expect(
        reloading
          .getByRole('table', { name: 'Domains' })
          .querySelectorAll('[data-testid="data-table-skeleton"] [data-testid="table-row"]').length
      ).toBe(1)
    )
    reloading.unmount()
    const failed = render(DetailEnvironment, { props: { error: 'The API answered 503.' } })
    await fireEvent.click(failed.getByRole('button', { name: 'Try again' }))
    expect(failed.emitted('retry')).toHaveLength(1)
    failed.unmount()
    const missing = render(NotFound)
    expect(missing.container.querySelector('h1')!.textContent).toContain('Environment not found')
    expect(missing.container.textContent).toContain('4417299')
    expect(missing.getByRole('link', { name: 'Back to services' }).getAttribute('href')).toBe(
      '/services'
    )
  })

  it('holds a skeleton of the settings when it loads on the Settings tab', async () => {
    const view = render(DetailEnvironment, { props: { tab: 'settings', loading: true } })
    const skeleton = view.getByTestId('environment-settings-skeleton')
    expect(skeleton.getAttribute('aria-busy')).toBe('true')
    expect(skeleton.checkVisibility()).toBe(true)
    expect(skeleton.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(4)
    expect(skeleton.textContent).toContain('Loading the environment settings.')
    await view.rerender({ tab: 'settings', loading: false, environment: sampleEnvironment })
    expect(view.queryByTestId('environment-settings-skeleton')).toBeNull()
    expect(byLabel(view.container, 'Name').value).toBe(sampleEnvironment.name)
  })

  it('replaces its copy through labels', () => {
    const view = render(DetailEnvironment, {
      props: {
        ...sampleEnvironmentPage,
        labels: { tabOverview: 'Summary', deployments: 'Recent runs' }
      }
    })
    expect(view.getByRole('tab', { name: /Summary/ })).toBeTruthy()
    expect(view.container.textContent).toContain('Recent runs')
    expect(view.queryByRole('tab', { name: /Overview/ })).toBeNull()
  })

  it('accepts IPv4 addresses and CIDR ranges only', () => {
    expect(isAllowlistEntry('203.0.113.0/24')).toBe(true)
    expect(isAllowlistEntry('198.51.100.24')).toBe(true)
    expect(isAllowlistEntry('192.0.2.300')).toBe(false)
    expect(isAllowlistEntry('192.0.2.0/33')).toBe(false)
    expect(isAllowlistEntry('2001:db8::/32')).toBe(false)
    expect(isAllowlistEntry('01.2.3.4')).toBe(false)
  })
})
