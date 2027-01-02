import { fireEvent, render, screen, waitFor, within } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, effectScope, h, ref } from 'vue'

import { useDeployRun } from '../../../../blocks/create/create-deploy-drawer/composables/use-deploy-run'
import CreateDeployDrawer from '../../../../blocks/create/create-deploy-drawer/create-deploy-drawer.vue'
import {
  sampleDefaultValues,
  sampleDeployTargets,
  sampleResourceDeployments,
  sampleResources,
  sampleTargetsByEnvironment
} from '../../../../blocks/create/create-deploy-drawer/sample'
import Dependencies from '../../../../blocks/create/create-deploy-drawer/variants/dependencies.vue'
import Environment from '../../../../blocks/create/create-deploy-drawer/variants/environment.vue'
import LoadError from '../../../../blocks/create/create-deploy-drawer/variants/load-error.vue'
import Loading from '../../../../blocks/create/create-deploy-drawer/variants/loading.vue'
import NoEnvironment from '../../../../blocks/create/create-deploy-drawer/variants/no-environment.vue'
import ProgressHandoff from '../../../../blocks/create/create-deploy-drawer/variants/progress-handoff.vue'
import ResourceDeployments from '../../../../blocks/create/create-deploy-drawer/variants/resource-deployments.vue'
import { announced } from '../../announcer'
import { useToastRegion } from '../../toast-region'

useToastRegion()
const sampleProps = { ...sampleDeployTargets, defaultValues: sampleDefaultValues }

describe('create-deploy-drawer', () => {
  it('opens domains through Link in a new tab and names the version and overflow controls', async () => {
    render(CreateDeployDrawer, { props: sampleProps })
    await fireEvent.click(screen.getByRole('button', { name: 'Deploy' }))
    const dialog = await screen.findByRole('dialog')
    const external = within(dialog)
      .getAllByRole('link')
      .filter((link) => link.getAttribute('target') === '_blank')
    expect(external.length).toBeGreaterThan(0)
    external.forEach((link) => expect(link.getAttribute('rel')).toBe('noopener noreferrer'))
    expect(
      within(dialog).getAllByRole('button', { name: /^Change version of / }).length
    ).toBeGreaterThan(0)
    expect(within(dialog).getAllByRole('button', { name: /more domains$/ }).length).toBeGreaterThan(
      0
    )
    expect(dialog.textContent).not.toMatch(/publish/i)
    const domains = within(dialog).getAllByTestId('domain-group-item__domain')
    expect(domains.length).toBeGreaterThan(0)
    domains.forEach((domain) => expect(domain.getAttribute('dir')).toBe('ltr'))
  })
  it('renders the resources it is given and emits submit with the picked values', async () => {
    const resources = [
      {
        key: 'service',
        label: 'Service',
        name: 'acme-store',
        icon: 'az az-server',
        note: '',
        total: 1,
        owner: true,
        dependencies: [],
        versions: [{ id: 'B1', name: 'B1', author: 'Jane Doe', createdAt: '2026-11-10T11:00:00Z' }]
      }
    ]
    const view = render(CreateDeployDrawer, { props: { ...sampleProps, open: true, resources } })
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText('acme-store')).toBeTruthy()
    expect(within(dialog).queryByText('web-app')).toBeNull()
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Deploy' }))
    const [event, values] = view.emitted<unknown[]>('submit')?.[0] ?? []
    expect(event).toBeInstanceOf(Event)
    expect(values).toEqual({
      versions: { service: 'B1' },
      projectMode: 'existing',
      projectId: '1020655',
      environment: 'Production'
    })
  })

  it('shows the load error it is given, emits retry and keeps Deploy disabled', async () => {
    const view = render(CreateDeployDrawer, {
      props: { ...sampleProps, open: true, error: 'The deploy targets could not be loaded.' }
    })
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText('The deploy targets could not be loaded.')).toBeTruthy()
    expect(within(dialog).getByRole('button', { name: 'Deploy' }).hasAttribute('disabled')).toBe(
      true
    )
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Try again' }))
    expect(view.emitted<unknown[]>('retry')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
  })

  it('shows the build it is given in place of the resources', async () => {
    render(CreateDeployDrawer, {
      props: {
        ...sampleProps,
        open: true,
        build: { name: 'acme-store', version: 'C7', elapsed: 4 }
      }
    })
    const dialog = await screen.findByRole('dialog', { name: 'Build and deployment' })
    expect(within(dialog).getByText('C7')).toBeTruthy()
    expect(
      within(dialog).getByText('Building… Project and environment unlock when the build finishes.')
    ).toBeTruthy()
    const project = within(dialog).getByRole('heading', { name: 'Project' }).closest('section')
    const pending = project?.parentElement
    expect(pending?.hasAttribute('inert')).toBe(true)
    expect(pending?.hasAttribute('data-pending')).toBe(true)
    expect(pending?.classList.contains('data-[pending]:opacity-50')).toBe(true)
    expect(within(dialog).getByRole('button', { name: 'Deploy' }).hasAttribute('disabled')).toBe(
      true
    )
  })
})

const apple = /mac/i.test(navigator.platform || navigator.userAgent)

const pressSubmitShortcut = (target: Element) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Enter',
      metaKey: apple,
      ctrlKey: !apple,
      bubbles: true,
      cancelable: true
    })
  )

describe('create-deploy-drawer keyboard', () => {
  it('moves focus into the drawer and deploys with Cmd or Ctrl Enter', async () => {
    const view = render(CreateDeployDrawer, {
      props: { ...sampleProps, open: true, 'onUpdate:open': () => undefined }
    })
    const dialog = await screen.findByRole('dialog')
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true))
    const deploy = within(dialog).getByRole('button', { name: 'Deploy' })
    expect(deploy.getAttribute('aria-keyshortcuts')).toBe('Meta+Enter Control+Enter')
    pressSubmitShortcut(document.activeElement as HTMLElement)
    await waitFor(() => expect(view.emitted('submit')).toHaveLength(1))
    expect(view.emitted<unknown[]>('submit')?.[0]?.[0]).toBeInstanceOf(Event)
  })

  it('ends the footer with Cancel then Deploy, and Cancel closes without deploying', async () => {
    const view = render(CreateDeployDrawer, { props: { ...sampleProps, open: true } })
    const dialog = await screen.findByRole('dialog')
    const footer = dialog.querySelector('[data-testid="panel-footer"]') as HTMLElement
    const buttons = within(footer).getAllByRole('button')
    expect(buttons).toHaveLength(2)
    expect(buttons[0]!.textContent?.trim()).toBe('Cancel')
    expect(buttons[1]!.textContent?.trim().startsWith('Deploy')).toBe(true)
    await fireEvent.click(within(footer).getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(view.emitted<unknown[]>('update:open')?.at(-1)).toEqual([false]))
    expect(view.emitted('submit')).toBeUndefined()
  })

  it('ignores the shortcut while a build runs', async () => {
    const view = render(CreateDeployDrawer, {
      props: {
        ...sampleProps,
        open: true,
        build: { name: 'acme-store', version: 'C7', elapsed: 4 }
      }
    })
    const dialog = await screen.findByRole('dialog')
    pressSubmitShortcut(dialog)
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(view.emitted('submit')).toBeUndefined()
  })
})

describe.each([
  ['Loading', Loading],
  ['LoadError', LoadError],
  ['NoEnvironment', NoEnvironment]
])('create-deploy-drawer#%s', (_name, Variant) => {
  it('drops the Cmd Enter keycap and shortcut from a disabled Deploy', async () => {
    render(Variant)
    await fireEvent.click(screen.getByRole('button', { name: 'Deploy' }))
    const dialog = await screen.findByRole('dialog')
    const deploy = within(dialog).getByRole('button', { name: 'Deploy' }) as HTMLButtonElement
    expect(deploy.disabled).toBe(true)
    expect(deploy.getAttribute('aria-keyshortcuts')).toBeNull()
    expect(deploy.querySelector('kbd')).toBeNull()
  })
})

describe('create-deploy-drawer#Environment', () => {
  it('locks Strict Staging, warns about the second environment and reloads the projects on a switch', async () => {
    render(Environment)
    await fireEvent.click(screen.getByRole('button', { name: 'Deploy' }))
    const dialog = await screen.findByRole('dialog')
    const panel = within(dialog)
    expect((panel.getByRole('radio', { name: /^Staging/ }) as HTMLInputElement).disabled).toBe(true)
    expect(panel.getByText(/replaces legacy-web with web-app there/)).toBeTruthy()
    expect(panel.getByText(/goes live in 2 environments at once/)).toBeTruthy()
    expect(panel.getByRole('list', { name: 'Projects impacted in Preview (1)' })).toBeTruthy()
    await fireEvent.click(panel.getByRole('radio', { name: /^Preview/ }))
    const deploy = panel.getByRole('button', { name: 'Deploy' }) as HTMLButtonElement
    expect(deploy.disabled).toBe(true)
    expect(announced()).toBe('Loading the projects this deployment reaches')
    await waitFor(() => expect(deploy.disabled).toBe(false))
    expect(panel.queryByText('Projects impacted')).toBeNull()
  })
})

describe('create-deploy-drawer#Dependencies', () => {
  it('names the dependency with no ready version and keeps Deploy disabled until it is fixed', async () => {
    render(Dependencies)
    await fireEvent.click(screen.getByRole('button', { name: 'Deploy' }))
    const dialog = await screen.findByRole('dialog')
    const panel = within(dialog)
    const deploy = panel.getByRole('button', { name: 'Deploy' }) as HTMLButtonElement
    expect(deploy.disabled).toBe(true)
    const reason = document.getElementById(deploy.getAttribute('aria-describedby') ?? '')
    expect(reason?.textContent).toContain('geo-redirect has no ready version')
    expect(panel.getByText(/auth-gateway is shared, so it deploys at one version/)).toBeTruthy()
    expect(
      panel.getByLabelText(/^Shared, also referenced by checkout-api and account-api/)
    ).toBeTruthy()
    expect(panel.getByText('web-app-config references no other resources.')).toBeTruthy()
  })

  it('opens with focus on Build version of the dependency that blocks Deploy', async () => {
    render(Dependencies)
    await fireEvent.click(screen.getByRole('button', { name: 'Deploy' }))
    const dialog = await screen.findByRole('dialog')
    const build = within(dialog).getByRole('link', { name: 'Build a version of geo-redirect' })
    await waitFor(() => expect(document.activeElement).toBe(build))
  })

  it('renames its sections and footer through labels', async () => {
    render(CreateDeployDrawer, {
      props: { ...sampleProps, open: true, labels: { cancel: 'Cancelar', project: 'Projeto' } }
    })
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('button', { name: 'Cancelar' })).toBeTruthy()
    expect(dialog.textContent).toContain('Projeto')
    expect(dialog.textContent).toContain('Resources')
  })
})

describe('create-deploy-drawer useDeployRun', () => {
  it('ends a request that throws with the failure title, not the loading one', async () => {
    const scope = effectScope()
    const run = scope.run(() =>
      useDeployRun({
        toastId: 'deploy-run-failure',
        open: ref(false),
        defaults: ref({}),
        initialValues: {},
        start: () => ({ title: 'Deploying web-app…', description: '' }),
        request: () => Promise.reject(new Error('The API timed out.'))
      })
    )
    run?.onSubmit(new Event('submit'), {
      versions: {},
      projectMode: 'existing',
      projectId: '',
      environment: 'Production'
    })
    await waitFor(() => {
      const toast = document.querySelector('[data-toast-id="deploy-run-failure"]')
      expect(toast?.textContent).toContain("The deployment didn't finish. Nothing changed.")
      expect(toast?.textContent).toContain('The API timed out.')
      expect(toast?.textContent).not.toContain('Deploying web-app')
    })
    scope.stop()
  })
})

describe('create-deploy-drawer leave guard', () => {
  it('asks before Cancel drops a changed choice, and Discard closes with the choices reset', async () => {
    const view = render(CreateDeployDrawer, {
      props: { ...sampleProps, open: true, 'onUpdate:open': () => undefined }
    })
    const dialog = await screen.findByRole('dialog', { name: 'Deploy' })
    await fireEvent.click(within(dialog).getByRole('radio', { name: /^Preview/ }))
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    expect(await screen.findByRole('alertdialog', { name: 'Unsaved changes' })).toBeTruthy()
    expect(view.emitted('update:open')).toBeUndefined()
    await fireEvent.click(screen.getByRole('button', { name: 'Discard changes' }))
    await waitFor(() => expect(view.emitted<unknown[]>('update:open')?.at(-1)).toEqual([false]))
    expect(view.emitted<unknown[]>('update:environment')?.at(-1)).toEqual(['Production'])
    expect(view.emitted('submit')).toBeUndefined()
  })

  it('keeps the drawer open on Keep editing', async () => {
    const view = render(CreateDeployDrawer, {
      props: { ...sampleProps, open: true, 'onUpdate:open': () => undefined }
    })
    const dialog = await screen.findByRole('dialog', { name: 'Deploy' })
    await fireEvent.click(within(dialog).getByRole('radio', { name: /^Preview/ }))
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    await fireEvent.click(await screen.findByRole('button', { name: 'Keep editing' }))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
    expect(view.emitted('update:open')).toBeUndefined()
    expect(
      (within(dialog).getByRole('radio', { name: /^Preview/ }) as HTMLInputElement).checked
    ).toBe(true)
  })
})

describe('create-deploy-drawer targets', () => {
  it('renders no trigger when trigger is false and opens through v-model:open', async () => {
    const view = render(CreateDeployDrawer, { props: { ...sampleProps, trigger: false } })
    expect(screen.queryByRole('button', { name: 'Deploy' })).toBeNull()
    await view.rerender({ open: true })
    expect(await screen.findByRole('dialog', { name: 'Deploy' })).toBeTruthy()
  })

  it('hides Project and Projects impacted when passed empty, and names the targets', async () => {
    render(ResourceDeployments)
    await fireEvent.click(screen.getByRole('button', { name: 'Deploy' }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).queryByRole('heading', { name: 'Project' })).toBeNull()
    expect(within(dialog).queryByRole('heading', { name: 'Projects impacted' })).toBeNull()
    expect(within(dialog).getByRole('heading', { name: 'Deployment' })).toBeTruthy()
    expect(within(dialog).getByRole('radiogroup', { name: 'Deployment' })).toBeTruthy()
  })

  it('emits no project when the drawer has none', async () => {
    const view = render(CreateDeployDrawer, {
      props: {
        ...sampleProps,
        open: true,
        resources: sampleResources,
        environments: sampleResourceDeployments,
        projectGroups: [],
        impacted: [],
        defaultValues: {},
        targetLabel: 'Deployment'
      }
    })
    const dialog = await screen.findByRole('dialog')
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Deploy' }))
    const [, values] = view.emitted<unknown[]>('submit')?.[0] ?? []
    expect(values).toMatchObject({
      projectMode: 'existing',
      projectId: '',
      environment: sampleResourceDeployments[0]!.name
    })
  })
})

describe('create-deploy-drawer multi-target handoff', () => {
  it('emits handoff with the targets after submit and closes on a multi-target deploy', async () => {
    const targets = sampleTargetsByEnvironment.Production!
    const view = render(CreateDeployDrawer, {
      props: { ...sampleProps, targets, open: true, 'onUpdate:open': () => undefined }
    })
    const dialog = await screen.findByRole('dialog')
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Deploy' }))
    await waitFor(() => expect(view.emitted('handoff')).toHaveLength(1))
    const [event, handed] = view.emitted<[Event, unknown]>('handoff')![0]!
    expect(event).toBeInstanceOf(Event)
    expect(handed).toEqual(targets)
    expect(view.emitted('submit')).toHaveLength(1)
    expect(view.emitted<unknown[]>('update:open')?.at(-1)).toEqual([false])
  })

  it('emits no handoff for a single target', async () => {
    const view = render(CreateDeployDrawer, {
      props: {
        ...sampleProps,
        targets: sampleTargetsByEnvironment.Preview,
        open: true,
        'onUpdate:open': () => undefined
      }
    })
    const dialog = await screen.findByRole('dialog')
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Deploy' }))
    await waitFor(() => expect(view.emitted('submit')).toHaveLength(1))
    expect(view.emitted('handoff')).toBeUndefined()
  })

  it('reports a single-target deploy through the run toast in ProgressHandoff', async () => {
    render(ProgressHandoff)
    await fireEvent.click(screen.getByRole('button', { name: 'Deploy' }))
    const drawer = await screen.findByRole('dialog')
    await fireEvent.click(within(drawer).getByRole('radio', { name: /^Preview/ }))
    await fireEvent.click(within(drawer).getByRole('button', { name: 'Deploy' }))
    await waitFor(() => {
      const toast = document.querySelector('[data-toast-id="deploy-drawer-handoff-run"]')
      expect(toast?.textContent).toContain('Deploying web-app')
    })
  })

  it('starts no run toast for the multi-target Production deploy in ProgressHandoff', async () => {
    render(ProgressHandoff)
    await fireEvent.click(screen.getByRole('button', { name: 'Deploy' }))
    const drawer = await screen.findByRole('dialog')
    await fireEvent.click(within(drawer).getByRole('button', { name: 'Deploy' }))
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Deploy' })).toBeNull())
    expect(document.querySelector('[data-toast-id="deploy-drawer-handoff-run"]')).toBeNull()
  })
})

describe('create-deploy-drawer long lists', () => {
  it('narrows the loaded domains and emits load-domains with the project and its group', async () => {
    const view = render(CreateDeployDrawer, { props: { ...sampleProps, open: true } })
    const dialog = await screen.findByRole('dialog')
    await fireEvent.click(within(dialog).getByRole('button', { name: '35 more domains' }))
    const search = await screen.findByRole('textbox', { name: 'Search domains' })
    await fireEvent.update(search, 'alias-7')
    expect(screen.getByRole('link', { name: /project-5-alias-7/ })).toBeTruthy()
    expect(screen.queryByRole('link', { name: /project-5-alias-6/ })).toBeNull()
    await fireEvent.update(search, 'nothing-here')
    expect(screen.getAllByText('No loaded domain matches “nothing-here”.').length).toBeGreaterThan(
      0
    )
    await fireEvent.click(screen.getByRole('button', { name: 'Load 10 more' }))
    const [event, projectId, group] = view.emitted<unknown[]>('load-domains')?.[0] ?? []
    expect(event).toBeInstanceOf(MouseEvent)
    expect(projectId).toBe('1021347')
    expect(group).toMatchObject({ environment: 'Production', total: 36 })
  })

  it('narrows the loaded versions and emits load-versions with the resource key', async () => {
    const view = render(CreateDeployDrawer, { props: { ...sampleProps, open: true } })
    const dialog = await screen.findByRole('dialog')
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Change version of web-app' }))
    const search = await screen.findByRole('textbox', { name: 'Search versions' })
    await fireEvent.update(search, 'priya')
    await waitFor(() =>
      expect(document.querySelectorAll('[data-slot="dropdown-menu-item"]')).toHaveLength(1)
    )
    await fireEvent.click(await screen.findByRole('button', { name: 'Load 1 more' }))
    const [event, key] = view.emitted<unknown[]>('load-versions')?.[0] ?? []
    expect(event).toBeInstanceOf(MouseEvent)
    expect(key).toBe('service')
    await fireEvent.update(search, 'nothing-here')
    expect(
      (await screen.findAllByText('No loaded version matches “nothing-here”.')).length
    ).toBeGreaterThan(0)
  })
})

describe('create-deploy-drawer records that arrive late', () => {
  const environments = ['Staging', 'Production'].map((name) => ({
    name,
    description: name,
    tag: ''
  }))
  const service = {
    key: 'service',
    label: 'Service',
    name: 'acme-store',
    icon: 'az az-server',
    note: '',
    total: 1,
    owner: true,
    dependencies: [],
    versions: [{ id: 'B1', name: 'B1', author: 'Jane Doe', createdAt: '2026-11-10T11:00:00Z' }]
  }
  const pending = {
    resources: [],
    projectGroups: [],
    environments: [],
    impacted: [],
    defaultValues: {},
    loading: true
  }
  const loaded = {
    resources: [service],
    environments,
    defaultValues: { environment: 'Production' },
    loading: false
  }

  it('applies the defaults when loading ends on an open drawer, and leaves it clean', async () => {
    const view = render(CreateDeployDrawer, { props: { ...sampleProps, open: true, ...pending } })
    const dialog = await screen.findByRole('dialog')
    await view.rerender(loaded)
    const production = await within(dialog).findByRole<HTMLInputElement>('radio', {
      name: /Production/
    })
    await waitFor(() => expect(production.checked).toBe(true))
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Deploy' }))
    expect(view.emitted<unknown[]>('submit')?.[0]?.[1]).toMatchObject({
      environment: 'Production',
      versions: { service: 'B1' }
    })
    expect(screen.queryByRole('alertdialog')).toBeNull()
  })

  it('applies the defaults to a bound environment on a drawer that starts open', async () => {
    const environment = ref('Staging')
    const Host = defineComponent({
      props: { drawer: { type: Object, required: true } },
      setup: (props) => () =>
        h(CreateDeployDrawer, {
          open: true,
          ...props.drawer,
          environment: environment.value,
          'onUpdate:environment': (value: string) => {
            environment.value = value
          }
        })
    })
    const view = render(Host, { props: { drawer: pending } })
    await screen.findByRole('dialog')
    await view.rerender({ drawer: loaded })
    await waitFor(() => expect(environment.value).toBe('Production'))
  })

  it('keeps a choice the user already made through a refetch', async () => {
    const view = render(CreateDeployDrawer, {
      props: { ...sampleProps, open: true, ...pending, ...loaded }
    })
    const dialog = await screen.findByRole('dialog')
    await fireEvent.click(within(dialog).getByRole('radio', { name: /Staging/ }))
    await view.rerender({ loading: true })
    await view.rerender({ loading: false })
    const staging = await within(dialog).findByRole<HTMLInputElement>('radio', { name: /Staging/ })
    expect(staging.checked).toBe(true)
  })

  it('never deploys without a target, and says why', async () => {
    const view = render(CreateDeployDrawer, {
      props: { ...sampleProps, open: true, ...pending, resources: [service], loading: false }
    })
    const dialog = await screen.findByRole('dialog')
    const deploy = within(dialog).getByRole('button', { name: 'Deploy' })
    expect(deploy.hasAttribute('disabled')).toBe(true)
    const reason = document.getElementById(deploy.getAttribute('aria-describedby') ?? '')
    expect(reason?.textContent).toContain('There is nowhere to deploy yet.')
    expect(view.emitted('submit')).toBeUndefined()
  })

  it('keeps the version search on screen after the last Load more', async () => {
    const versions = ['Jane Doe', 'Alex Morgan', 'Sam Lee'].map((author, index) => ({
      id: `B${index}`,
      name: `B${index}`,
      author,
      createdAt: '2026-11-10T11:00:00Z'
    }))
    const props = (count: number) => ({
      ...loaded,
      resources: [{ ...service, total: 3, versions: versions.slice(0, count) }]
    })
    const view = render(CreateDeployDrawer, {
      props: { ...sampleProps, open: true, ...pending, ...props(2) }
    })
    const dialog = await screen.findByRole('dialog')
    await fireEvent.click(within(dialog).getByRole('button', { name: /^Change version of / }))
    const search = await screen.findByRole<HTMLInputElement>('textbox', {
      name: 'Search versions'
    })
    await fireEvent.update(search, 'jane')
    await view.rerender(props(3))
    expect(search.isConnected).toBe(true)
    expect(search.value).toBe('jane')
  })
})

describe('create-deploy-drawer with no data', () => {
  it('says there is nowhere to deploy and nothing bound, with no sample record', async () => {
    render(CreateDeployDrawer, { props: { open: true } })
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText('Nowhere to deploy yet')).toBeTruthy()
    expect(within(dialog).getByText('Nothing is bound here yet.')).toBeTruthy()
    for (const { name } of sampleResources) expect(dialog.textContent).not.toContain(name)
  })
})
