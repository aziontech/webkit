import { fireEvent, render, screen, waitFor, within } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { type Component, createApp } from 'vue'

import CreateDeployTemplate from '../../../../blocks/create/create-deploy-template/create-deploy-template.vue'
import DeployForm from '../../../../blocks/create/create-deploy-template/parts/deploy-form.vue'
import InstallIntegrationPage from '../../../../blocks/create/create-deploy-template/parts/install-integration-page.vue'
import UploadPage from '../../../../blocks/create/create-deploy-template/parts/upload-page.vue'
import {
  sampleAccount,
  sampleIntegration,
  sampleScopes,
  sampleSettings,
  sampleTemplate,
  sampleVariables
} from '../../../../blocks/create/create-deploy-template/sample'
import BuildSettings from '../../../../blocks/create/create-deploy-template/variants/build-settings.vue'
import DeployTemplateForm from '../../../../blocks/create/create-deploy-template/variants/form.vue'
import ImportFromGit from '../../../../blocks/create/create-deploy-template/variants/import-from-git.vue'
import InstallIntegration from '../../../../blocks/create/create-deploy-template/variants/install-integration.vue'
import DeployTemplateUpload from '../../../../blocks/create/create-deploy-template/variants/upload.vue'
import WhereItRuns from '../../../../blocks/create/create-deploy-template/variants/where-it-runs.vue'
import { expectNoA11yViolations } from '../../axe'
import { useToastRegion } from '../../toast-region'

useToastRegion()
const sampleProps = { template: sampleTemplate, account: sampleAccount }
const formProps = {
  ...sampleProps,
  scopes: sampleScopes,
  defaultRepoName: 'nuxt-ecommerce',
  settings: sampleSettings,
  variables: sampleVariables
}

describe('create-deploy-template#Upload', () => {
  it('derives the folder summary from the files and scrolls the list from the keyboard', async () => {
    const view = render(DeployTemplateUpload)
    expect(screen.getByText('acme-landing: 7 files, 241.1 kB')).toBeTruthy()
    const region = screen.getByRole('region', { name: 'Files in acme-landing' })
    expect(region.getAttribute('tabindex')).toBe('0')
    const list = within(region).getByRole('list', { name: 'Files in acme-landing' })
    expect(within(list).getAllByRole('listitem')).toHaveLength(7)
    expect(screen.getByText('4.2 kB')).toBeTruthy()
    expect(screen.getByText('68 B').getAttribute('data-slot')).toBe('file-size')
    await expectNoA11yViolations(view.container as HTMLElement)
  })

  it('commits through the shared footer: Deploy waits for a root, with no shortcut while off', async () => {
    render(DeployTemplateUpload)
    const deploy = screen.getByRole('button', { name: 'Deploy' }) as HTMLButtonElement
    expect(deploy.disabled).toBe(true)
    expect(deploy.querySelector('kbd')).toBeNull()
    expect(deploy.getAttribute('aria-keyshortcuts')).toBeNull()
    expect(deploy.classList.contains('w-full')).toBe(true)
  })
})

describe('create-deploy-template#ConnectGit', () => {
  it('shows the connect step as one bordered EmptyState under the preview Card', () => {
    render(CreateDeployTemplate, { props: sampleProps })
    expect(screen.getByText('Connect a Git provider')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Continue with GitHub' })).toBeTruthy()
  })

  it('renders the template it is given and emits the connect actions', async () => {
    const view = render(CreateDeployTemplate, {
      props: {
        ...sampleProps,
        template: {
          name: 'Acme Docs',
          description: 'Launch a docs site.',
          icon: 'az az-book',
          provider: 'GitHub',
          providerIcon: 'az az-github',
          scope: 'acme',
          path: 'templates/docs-site'
        }
      }
    })
    expect(screen.getAllByText('Acme Docs').length).toBeGreaterThan(0)
    expect(screen.getByText('templates/docs-site')).toBeTruthy()
    expect(screen.queryByText('Nuxt E-commerce')).toBeNull()
    await fireEvent.click(screen.getByRole('button', { name: 'Continue with GitHub' }))
    await fireEvent.click(screen.getByRole('button', { name: 'Continue without Git' }))
    await fireEvent.click(screen.getByRole('button', { name: 'Browse templates' }))
    await fireEvent.click(screen.getByRole('button', { name: 'Back to Creation Center' }))
    const emitted = view.emitted()
    expect(emitted.connect).toHaveLength(1)
    expect(emitted['skip-git']).toHaveLength(1)
    expect(emitted.browse).toHaveLength(1)
    expect(emitted.back).toHaveLength(1)
  })
})

describe('create-deploy-template#WhereItRuns', () => {
  it('lists six services, narrows them with the search and answers the step with a pick', async () => {
    const view = render(WhereItRuns)
    await expectNoA11yViolations(view.container)
    expect(screen.getByRole('heading', { level: 1, name: 'Where it runs' })).toBeTruthy()
    expect(screen.getByText('6 more. Type to narrow the list.')).toBeTruthy()
    await fireEvent.update(screen.getByRole('textbox', { name: 'Search services' }), 'zzz')
    expect(screen.getByText('No service matches “zzz”.')).toBeTruthy()
    await fireEvent.update(screen.getByRole('textbox', { name: 'Search services' }), 'web-prod')
    await fireEvent.click(screen.getByRole('radio', { name: /web-prod/ }))
    expect(await screen.findByText('Connect a Git provider')).toBeTruthy()
    expect(screen.getByText(/deployed to web-prod on every push/)).toBeTruthy()
  })

  it('moves along the services with the arrow keys, picks with Enter and takes focus to Git', async () => {
    render(WhereItRuns)
    const radios = screen.getAllByRole('radio')
    radios[0]!.focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(radios[1])
    expect(screen.queryByText('Connect a Git provider')).toBeNull()
    await userEvent.keyboard('{Enter}')
    const git = await screen.findByText('Connect a Git provider')
    await waitFor(() => expect(document.activeElement?.contains(git)).toBe(true))
    expect(document.activeElement).not.toBe(document.body)
  })

  it('focuses the new service name field when Create service opens it', async () => {
    render(WhereItRuns)
    await fireEvent.click(screen.getByRole('button', { name: 'Create service' }))
    const name = await screen.findByRole('textbox', { name: 'New service' })
    await waitFor(() => expect(document.activeElement).toBe(name))
  })

  it('focuses the name field, prefilled with the query, when Enter finds no service', async () => {
    render(WhereItRuns)
    const search = screen.getByRole('textbox', { name: 'Search services' })
    await fireEvent.update(search, 'billing-api')
    await fireEvent.keyDown(search, { key: 'Enter' })
    const name = await screen.findByRole<HTMLInputElement>('textbox', { name: 'New service' })
    await waitFor(() => expect(document.activeElement).toBe(name))
    expect(name.value).toBe('billing-api')
  })

  it('continues without a service to the Git step', async () => {
    render(WhereItRuns)
    await fireEvent.click(screen.getByRole('button', { name: 'Continue without a service' }))
    expect(await screen.findByRole('button', { name: 'Continue with GitHub' })).toBeTruthy()
  })
})

describe('create-deploy-template#InstallIntegration', () => {
  it('requires the origin and previews what gets added', async () => {
    const view = render(InstallIntegration)
    await expectNoA11yViolations(view.container)
    await fireEvent.click(screen.getByRole('button', { name: 'Add to service-01' }))
    expect(await screen.findByText('This field is required.')).toBeTruthy()
    await fireEvent.update(
      screen.getByRole('textbox', { name: /Origin address/ }),
      'origin.example.com'
    )
    const added = screen.getByText('Records').parentElement as HTMLElement
    expect(within(added).getByText(/origin\.example\.com/)).toBeTruthy()
    expect(screen.queryByText('This field is required.')).toBeNull()
    const hostHeader = screen.getByRole('textbox', { name: /Host header/ }) as HTMLInputElement
    expect(hostHeader.value).toBe('')
    expect(hostHeader.placeholder).not.toContain('${')
    expect(screen.getByText(/Leave it empty to pass the request host through/)).toBeTruthy()
  })

  it('points the origin at its address with a mirrored arrow and commits through the shared footer', () => {
    render(InstallIntegration)
    const origin = screen.getByTestId('install-integration-page__origin')
    expect(origin.textContent).not.toContain('→')
    expect(origin.querySelector('i.az-arrow-right')?.getAttribute('aria-hidden')).toBe('true')
    expect(origin.textContent).toContain('points to')
    const add = screen.getByRole('button', { name: /Add to service-01/ })
    expect(add.classList.contains('w-full')).toBe(true)
  })
  it('goes back to the Creation Center on Escape', async () => {
    const view = render(CreateDeployTemplate, { props: sampleProps })
    await userEvent.keyboard('{Escape}')
    const [event] = view.emitted<unknown[]>('back')?.[0] ?? []
    expect(event).toBeInstanceOf(KeyboardEvent)
  })
})

describe('create-deploy-template#Form', () => {
  it('puts the visibility switch inside the repository name group and names the state in the label', async () => {
    render(DeployTemplateForm)
    const name = screen.getByRole('textbox', { name: 'Public repository name' })
    const visibility = screen.getByRole('switch', { name: 'Public repository' })
    expect(name.closest('[role="group"]')?.contains(visibility)).toBe(true)
    expect(visibility.getAttribute('aria-checked')).toBe('true')
    await fireEvent.click(visibility)
    expect(await screen.findByRole('textbox', { name: 'Private repository name' })).toBeTruthy()
  })

  it('asks before Back discards an edited form, and not while it is untouched', async () => {
    render(DeployTemplateForm)
    const back = screen.getByRole('button', { name: 'Back to Creation Center' })
    await fireEvent.click(back)
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(screen.queryByRole('alertdialog')).toBeNull()
    await fireEvent.update(screen.getByRole('textbox', { name: /repository name/i }), 'acme-store')
    await fireEvent.click(back)
    const confirm = await screen.findByRole('alertdialog')
    await fireEvent.click(within(confirm).getByRole('button', { name: 'Keep editing' }))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
    expect(
      (screen.getByRole('textbox', { name: /repository name/i }) as HTMLInputElement).value
    ).toBe('acme-store')
  })

  it('runs the Back path on Escape: asks while edited, keeps the input on Keep editing', async () => {
    render(DeployTemplateForm)
    const name = screen.getByRole('textbox', { name: /repository name/i }) as HTMLInputElement
    await fireEvent.update(name, 'acme-store')
    name.focus()
    await userEvent.keyboard('{Escape}')
    const confirm = await screen.findByRole('alertdialog')
    await fireEvent.click(within(confirm).getByRole('button', { name: 'Keep editing' }))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
    expect(name.value).toBe('acme-store')
  })
})

const apple = /mac/i.test(navigator.platform || navigator.userAgent)

const mountAttached = (component: Component, props: Record<string, unknown> = {}) => {
  const host = document.body.appendChild(document.createElement('div'))
  const app = createApp(component, props)
  app.mount(host)
  return () => {
    app.unmount()
    host.remove()
  }
}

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

describe('create-deploy-template#Form keyboard', () => {
  it('opens with the cursor in Scope and deploys with Cmd or Ctrl Enter', async () => {
    const unmount = mountAttached(DeployTemplateForm)
    await waitFor(() => {
      const active = document.activeElement as HTMLElement | null
      expect(active?.getAttribute('role')).toBe('combobox')
      expect(active?.textContent).toContain('jane-doe')
    })
    unmount()
    render(DeployTemplateForm)
    const deploy = screen.getByRole('button', { name: 'Deploy' })
    expect(deploy.getAttribute('aria-keyshortcuts')).toBe('Meta+Enter Control+Enter')
    expect(screen.queryByText('NUXT_STORE_ACCESS_TOKEN is required.')).toBeNull()
    pressSubmitShortcut(screen.getByRole('textbox', { name: /repository name/i }))
    expect(await screen.findByText('NUXT_STORE_ACCESS_TOKEN is required.')).toBeTruthy()
  })
})

describe('create-deploy-template#Form hand-off', () => {
  it('swaps the form for the slot under the same preview card', () => {
    render(DeployForm, { props: formProps, slots: { default: '<p>Build logs</p>' } })
    expect(screen.getByText('Build logs')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Deploy' })).toBeNull()
    expect(screen.getAllByText('Nuxt E-commerce').length).toBeGreaterThan(0)
  })

  it('shows the account photo it is given in the header', () => {
    const photo = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
    const view = render(DeployForm, {
      props: { ...formProps, account: 'Jane Doe', accountSrc: photo }
    })
    expect(view.container.querySelector('header img')?.getAttribute('src')).toBe(photo)
  })
})

describe('create-deploy-template#Form validation and phone layout', () => {
  it('moves focus to the first missing value when Deploy finds one', async () => {
    render(DeployTemplateForm)
    await userEvent.click(screen.getByRole('button', { name: 'Deploy' }))
    await waitFor(() => {
      const focused = document.activeElement as HTMLElement
      expect(focused.getAttribute('aria-invalid')).toBe('true')
    })
  })

  it('stacks each variable as a key line over a labelled value on a phone', () => {
    const { container } = render(DeployTemplateForm)
    const line = container.querySelector<HTMLElement>('[data-testid$="-key-line"]')
    expect(line?.classList.contains('sm:hidden')).toBe(true)
    expect(line?.textContent).toContain('NUXT_STORE_ACCESS_TOKEN')
    const keyInput = container.querySelector<HTMLInputElement>('input[id$="-key"]')
    expect(keyInput?.closest('.max-sm\\:hidden')).not.toBeNull()
  })
})

describe('create-deploy-template#Form events', () => {
  it('emits deploy with the values only once every required value is filled', async () => {
    const view = render(DeployForm, { props: formProps })
    const deploy = screen.getByRole('button', { name: 'Deploy' })
    await fireEvent.click(deploy)
    expect(await screen.findByText('NUXT_STORE_ACCESS_TOKEN is required.')).toBeTruthy()
    expect(view.emitted().deploy).toBeUndefined()
    const token = document.activeElement as HTMLInputElement
    expect(token.getAttribute('aria-invalid')).toBe('true')
    await fireEvent.update(token, 'token-0000')
    await fireEvent.click(deploy)
    const emitted = view.emitted().deploy as [MouseEvent, Record<string, unknown>][]
    expect(emitted).toHaveLength(1)
    expect(emitted[0][0]).toBeInstanceOf(MouseEvent)
    expect(emitted[0][1]).toMatchObject({
      scope: 'jane-doe',
      repoName: 'nuxt-ecommerce',
      isPublic: true,
      values: { storeAccessToken: 'token-0000' }
    })
  })

  it('emits back at once while untouched, and only after Discard once edited', async () => {
    const view = render(DeployForm, { props: formProps })
    const back = screen.getByRole('button', { name: 'Back to Creation Center' })
    await fireEvent.click(back)
    await waitFor(() => expect(view.emitted().back).toHaveLength(1))
    await fireEvent.update(screen.getByRole('textbox', { name: /repository name/i }), 'acme-store')
    await fireEvent.click(back)
    const confirm = await screen.findByRole('alertdialog')
    expect(view.emitted().back).toHaveLength(1)
    await fireEvent.click(within(confirm).getByRole('button', { name: /^Discard/ }))
    await waitFor(() => expect(view.emitted().back).toHaveLength(2))
  })

  it('links the brand where the app says and emits account from the header', async () => {
    const view = render(DeployForm, {
      props: { ...formProps, homeHref: '/app', account: 'Jane Doe' }
    })
    expect(view.container.querySelector('header a[href="/app"]')).toBeTruthy()
    await fireEvent.click(view.container.querySelector('[data-slot="app-header-account"]')!)
    expect(view.emitted().account).toHaveLength(1)
  })

  it('links the first crumb where the app says', () => {
    render(DeployForm, { props: { ...formProps, crumb: 'Import from Git', crumbHref: '/create' } })
    const crumb = screen.getByRole('link', { name: 'Import from Git' })
    expect(crumb.getAttribute('href')).toBe('/create')
  })

  it('emits browse from Browse templates', async () => {
    const view = render(DeployForm, { props: formProps })
    await fireEvent.click(screen.getByRole('button', { name: 'Browse templates' }))
    expect(view.emitted().browse).toHaveLength(1)
  })
})

describe('create-deploy-template form states', () => {
  it('ImportFromGit: names the repository it imports and asks before Escape discards an edit', async () => {
    render(ImportFromGit)
    expect(screen.getByText('Importing from GitHub')).toBeTruthy()
    expect(screen.getAllByText('Import from Git').length).toBeGreaterThan(0)
    const name = screen.getByRole('textbox', { name: /repository name/i }) as HTMLInputElement
    await fireEvent.update(name, 'acme-store')
    name.focus()
    await userEvent.keyboard('{Escape}')
    const confirm = await screen.findByRole('alertdialog')
    await fireEvent.click(within(confirm).getByRole('button', { name: 'Keep editing' }))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
    expect(name.value).toBe('acme-store')
  })

  it('Upload: shows no Git source line and asks before Back discards an edit', async () => {
    render(DeployTemplateUpload)
    expect(screen.queryByText(/Cloning from/)).toBeNull()
    await fireEvent.update(screen.getByRole('textbox', { name: /Project name/ }), 'acme-docs')
    await fireEvent.click(screen.getByRole('button', { name: 'Back to Creation Center' }))
    expect(await screen.findByRole('alertdialog')).toBeTruthy()
  })

  it('BuildSettings and InstallIntegration run their action with Cmd or Ctrl Enter', async () => {
    const settings = render(BuildSettings)
    const deploy = screen.getByRole('button', { name: 'Deploy' })
    expect(deploy.getAttribute('aria-keyshortcuts')).toBe('Meta+Enter Control+Enter')
    settings.unmount()
    render(InstallIntegration)
    expect(screen.getByText('Adds to')).toBeTruthy()
    const add = screen.getByRole('button', { name: 'Add to service-01' })
    expect(add.getAttribute('aria-keyshortcuts')).toBe('Meta+Enter Control+Enter')
    expect(screen.queryByText('This field is required.')).toBeNull()
    pressSubmitShortcut(screen.getByRole('textbox', { name: /Host header/ }))
    expect(await screen.findByText('This field is required.')).toBeTruthy()
  })
})

describe('create-deploy-template labels', () => {
  it('translates the connect step through labels', () => {
    render(CreateDeployTemplate, {
      props: {
        ...sampleProps,
        labels: {
          connectTitle: 'Conecte um provedor Git',
          connectGithub: 'Continuar com GitHub',
          crumb: 'Começar de um template'
        }
      }
    })
    expect(screen.getByText('Conecte um provedor Git')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Continuar com GitHub' })).toBeTruthy()
    expect(screen.getByText('Começar de um template')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Continue without Git' })).toBeTruthy()
  })
})

const setting = (name: string, defaultValue: string) => ({
  name,
  label: name,
  placeholder: '',
  description: '',
  required: true,
  defaultValue
})

describe('create-deploy-template records that arrive late', () => {
  it('fills the settings that load after the form is set up, and leaves it clean', async () => {
    const view = render(DeployForm, { props: { ...formProps, loading: true, variables: [] } })
    await view.rerender({
      loading: false,
      settings: [setting('Region', 'us-east'), setting('Plan', 'pro')]
    })
    const region = await screen.findByRole<HTMLInputElement>('textbox', { name: 'Region' })
    expect(region.value).toBe('us-east')
    await fireEvent.click(screen.getByRole('button', { name: 'Back to Creation Center' }))
    await waitFor(() => expect(view.emitted().back).toHaveLength(1))
    await fireEvent.click(screen.getByRole('button', { name: 'Deploy' }))
    const [, submission] = view.emitted().deploy?.[0] as [Event, { values: object }]
    expect(submission.values).toEqual({
      Region: 'us-east',
      Plan: 'pro',
      rootDirectory: '/',
      installCommand: 'npm install'
    })
  })

  it('keeps what was typed when the settings change, and still asks before leaving', async () => {
    const view = render(DeployForm, {
      props: { ...formProps, settings: [setting('Region', 'us-east')], variables: [] }
    })
    await fireEvent.update(screen.getByRole('textbox', { name: 'Region' }), 'eu-west')
    await view.rerender({ settings: [setting('Region', 'us-west'), setting('Plan', 'pro')] })
    expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Region' }).value).toBe('eu-west')
    expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Plan' }).value).toBe('pro')
    await fireEvent.click(screen.getByRole('button', { name: 'Back to Creation Center' }))
    expect(await screen.findByRole('alertdialog')).toBeTruthy()
  })
})

describe('create-deploy-template parts are props in, events out', () => {
  it('InstallIntegrationPage emits install with the values, back, account and browse', async () => {
    const view = render(InstallIntegrationPage, {
      props: {
        template: sampleIntegration,
        service: 'web-prod',
        account: 'Jane Doe',
        settings: [setting('Origin', '')]
      }
    })
    const add = screen.getByRole('button', { name: 'Add to web-prod' })
    await fireEvent.click(add)
    expect(view.emitted().install).toBeUndefined()
    const origin = screen.getByRole('textbox', { name: 'Origin' })
    await waitFor(() => expect(document.activeElement).toBe(origin))
    await fireEvent.update(origin, 'origin.example.com')
    await fireEvent.click(add)
    const [event, values] = view.emitted().install?.[0] as [Event, object]
    expect(event).toBeInstanceOf(MouseEvent)
    expect(values).toEqual({ Origin: 'origin.example.com' })
    await fireEvent.click(screen.getByRole('button', { name: 'Back to Creation Center' }))
    await waitFor(() => expect(view.emitted().back).toHaveLength(1))
    await fireEvent.click(screen.getByRole('button', { name: 'Browse templates' }))
    expect(view.emitted().browse).toHaveLength(1)
    await fireEvent.click(view.container.querySelector('[data-slot="app-header-account"]')!)
    expect(view.emitted().account).toHaveLength(1)
  })

  it('UploadPage deploys the files it is given, and emits back and browse', async () => {
    const view = render(UploadPage, {
      props: {
        template: { name: 'acme-docs', description: 'Docs.', icon: 'az az-folder' },
        files: [{ path: 'index.html', bytes: 1000 }],
        detectedPreset: 'vite'
      }
    })
    expect(screen.getByText(/^acme-docs: 1 file/)).toBeTruthy()
    await fireEvent.click(screen.getByRole('button', { name: 'Deploy' }))
    const [event, submission] = view.emitted().deploy?.[0] as [Event, object]
    expect(event).toBeInstanceOf(MouseEvent)
    expect(submission).toEqual({ projectName: 'acme-docs', preset: 'vite', root: '' })
    await fireEvent.click(screen.getByRole('button', { name: 'Back to Creation Center' }))
    await waitFor(() => expect(view.emitted().back).toHaveLength(1))
    await fireEvent.click(screen.getByRole('button', { name: 'Browse templates' }))
    expect(view.emitted().browse).toHaveLength(1)
  })
})

describe('create-deploy-template with no data', () => {
  it('asks for a template instead of showing the sample one, and links to the gallery', async () => {
    const view = render(CreateDeployTemplate)
    expect(screen.getByText('Nothing to deploy yet')).toBeTruthy()
    expect(view.container.textContent).not.toContain('Nuxt')
    await fireEvent.click(screen.getByRole('button', { name: 'Browse templates' }))
    expect(view.emitted('browse')).toHaveLength(1)
    await expectNoA11yViolations(view.container as HTMLElement)
  })

  it.each([
    ['form', DeployForm],
    ['install', InstallIntegrationPage],
    ['upload', UploadPage]
  ])('renders the %s part with no sample record', (_, part) => {
    const view = render(part as Component)
    for (const text of ['Nuxt', 'acme-landing', 'service-01', 'jane-doe'])
      expect(view.container.textContent).not.toContain(text)
  })
})
