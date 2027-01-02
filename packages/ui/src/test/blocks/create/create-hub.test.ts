import userEvent from '@testing-library/user-event'
import { fireEvent, render, screen, within } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'

import CreateHub from '../../../../blocks/create/create-hub/create-hub.vue'
import {
  sampleAccounts,
  sampleRepositories,
  sampleTemplates
} from '../../../../blocks/create/create-hub/sample'
import CreateHubConnected from '../../../../blocks/create/create-hub/variants/connected.vue'
import CreateHubConnecting from '../../../../blocks/create/create-hub/variants/connecting.vue'
import CreateHubNoMatch from '../../../../blocks/create/create-hub/variants/no-match.vue'
import CreateHubPreview from '../../../../blocks/create/create-hub/variants/preview.vue'
import CreateHubRepositoriesEmpty from '../../../../blocks/create/create-hub/variants/repositories-empty.vue'
import CreateHubRepositoriesError from '../../../../blocks/create/create-hub/variants/repositories-error.vue'
import CreateHubLoading from '../../../../blocks/create/create-hub/variants/repositories-loading.vue'
import { announced } from '../../announcer'
import { expectNoA11yViolations } from '../../axe'

const SEARCH = 'Search repositories or paste a repository URL'

const listStates = (container: Element) =>
  [...container.querySelectorAll('[data-slot="list-state"]')].map((state) =>
    state.getAttribute('data-type')
  )

const importNames = () =>
  screen
    .queryAllByRole('button', { name: /^Import / })
    .map((button) => button.getAttribute('aria-label'))

describe('create-hub', () => {
  it('links every template tile and keeps the heading outline, with no button roles', async () => {
    const view = render(CreateHubPreview)
    expect(await screen.findByRole('link', { name: 'Static Site' })).toBeTruthy()
    expect(screen.getByRole('heading', { level: 2, name: 'Start from template' })).toBeTruthy()
    expect(screen.getByRole('heading', { level: 3, name: 'Recommended' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Static Site' }).getAttribute('href')).toBe(
      '/create/templates/static-site'
    )
    expect(screen.getByRole('link', { name: /^Nuxt E-commerce/ }).getAttribute('href')).toBe(
      '/create/templates/nuxt-ecommerce'
    )
    expect(view.container.querySelector('[role="button"][tabindex="0"]')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Filter' })).toBeNull()
    await expectNoA11yViolations(view.container as HTMLElement)
  })

  it('filters the templates and offers Clear search when nothing matches', async () => {
    render(CreateHubPreview)
    await screen.findByRole('link', { name: 'Static Site' })
    const search = screen.getByRole('textbox', { name: 'Search templates' })
    await fireEvent.update(search, 'zzz')
    expect(await screen.findByText('No templates match')).toBeTruthy()
    await fireEvent.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(screen.getByRole('link', { name: 'Static Site' })).toBeTruthy()
  })

  it('shows ten repositories with named Import buttons and loads more', async () => {
    render(CreateHubConnected)
    const list = screen.getByRole('list', { name: 'Repositories in jane-doe' })
    expect(within(list).getAllByRole('listitem')).toHaveLength(10)
    expect(screen.getByRole('button', { name: 'Import docs-site' })).toBeTruthy()
    await fireEvent.click(screen.getByRole('button', { name: 'Load more' }))
    expect(within(list).getAllByRole('listitem')).toHaveLength(12)
  })

  it('dates the sample repositories against the fixed sample clock, not the real one', () => {
    render(CreateHubConnected)
    const list = screen.getByRole('list', { name: 'Repositories in jane-doe' })
    const first = within(list).getAllByRole('listitem')[0]!
    expect(first.textContent).toContain('next-js-boilerplate')
    expect(first.textContent).toContain('2 hours ago')
  })

  it('renders the no-match ListState with Clear search for the repository search', async () => {
    render(CreateHubConnected)
    const search = screen.getByRole('textbox', { name: SEARCH })
    expect(search.getAttribute('placeholder')).toBe('Search or paste a URL')
    await fireEvent.update(search, 'nothing-like-this')
    const state = document.querySelector('[data-slot="list-state"]') as HTMLElement
    expect(state).toHaveAttribute('data-type', 'no-match')
    expect(await within(state).findByText('No repositories match')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Load more' })).toBeNull()
    await fireEvent.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(screen.getByRole('button', { name: 'Import docs-site' })).toBeTruthy()
  })

  it.each([
    'https://github.com/jane-doe/docs-site',
    'https://github.com/jane-doe/docs-site.git',
    'https://github.com/jane-doe/docs-site/tree/main/apps?tab=readme',
    'HTTPS://GitHub.com/Jane-Doe/Docs-Site/',
    'github.com/jane-doe/docs-site',
    'git@github.com:jane-doe/docs-site.git',
    'ssh://git@github.com/jane-doe/docs-site.git',
    'ssh://git@ssh.github.com:443/jane-doe/docs-site.git',
    'git+https://github.com/jane-doe/docs-site.git',
    'git+ssh://git@github.com/jane-doe/docs-site.git',
    'jane-doe/docs-site',
    'git clone https://github.com/jane-doe/docs-site.git',
    'git clone git@github.com:jane-doe/docs-site.git my-folder',
    'gh repo clone jane-doe/docs-site',
    '<https://github.com/jane-doe/docs-site>',
    '"https://github.com/jane-doe/docs-site",',
    'https://github.com/jane-doe/docs-site.'
  ])('finds the repository of a pasted address: %s', async (address) => {
    render(CreateHubConnected)
    await userEvent.click(screen.getByRole('textbox', { name: SEARCH }))
    await userEvent.paste(`  ${address} `)
    expect(importNames()).toEqual(['Import docs-site'])
  })

  it.each(['https://github.com/somebody-else/docs-site', 'somebody-else/docs-site'])(
    'does not offer a repository of the same name from another owner: %s',
    async (address) => {
      render(CreateHubConnected)
      await fireEvent.update(screen.getByRole('textbox', { name: SEARCH }), address)
      expect(importNames()).toEqual([])
      expect(screen.getByText('No repositories match')).toBeTruthy()
    }
  )

  it('matches the whole name and the owner of a pasted address', async () => {
    const pushedAt = '2026-11-10T11:00:00Z'
    render(CreateHub, {
      props: {
        accounts: sampleAccounts,
        templates: [],
        repositories: [
          { name: 'docs', owner: 'acme', pushedAt, icon: 'az az-code' },
          { name: 'docs-site', owner: 'jane-doe', pushedAt, icon: 'az az-code' }
        ]
      }
    })
    const search = screen.getByRole('textbox', { name: SEARCH })
    await fireEvent.update(search, 'https://github.com/acme/docs')
    expect(importNames()).toEqual(['Import docs'])
    await fireEvent.update(search, 'https://github.com/acme/docs-site')
    expect(importNames()).toEqual([])
    expect(screen.getByText('No repositories match')).toBeTruthy()
    await fireEvent.update(search, 'docs')
    expect(importNames()).toEqual(['Import docs', 'Import docs-site'])
  })

  it.each(['click', 'keyboard'])(
    'emits add-account from Add GitHub account by %s and keeps the selected account',
    async (how) => {
      const view = render(CreateHub, {
        props: { accounts: sampleAccounts, repositories: sampleRepositories, templates: [] }
      })
      const trigger = screen.getByRole('combobox', { name: 'Git account scope' })
      await userEvent.click(trigger)
      const action = await screen.findByRole('button', { name: 'Add GitHub account' })
      expect(screen.getAllByRole('option')).toHaveLength(sampleAccounts.length)
      if (how === 'click') await userEvent.click(action)
      else {
        action.focus()
        await userEvent.keyboard('{Enter}')
      }
      await vi.waitFor(() => expect(view.emitted<unknown[]>('add-account')).toHaveLength(1))
      expect(view.emitted<unknown[]>('add-account')?.[0]?.[0]).toBeInstanceOf(Event)
      expect(view.emitted('update:scope')).toBeUndefined()
      expect(trigger.textContent).toContain('jane-doe')
    }
  )

  it('shows the empty states and no sample when it is given no data', async () => {
    const view = render(CreateHub)
    expect(await screen.findByText('No templates yet')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Continue with GitHub' })).toBeTruthy()
    expect(listStates(view.container)).toEqual(['empty'])
    await view.rerender({ accounts: [{ label: 'acme', value: 'acme' }] })
    expect(await screen.findByText('No repositories yet')).toBeTruthy()
    expect(listStates(view.container)).toEqual(['empty', 'empty'])
    for (const { name } of sampleRepositories)
      expect(view.container.textContent).not.toContain(name)
    for (const { title } of sampleTemplates.flatMap((section) => section.items))
      expect(screen.queryByRole('link', { name: title })).toBeNull()
  })

  it('announces loading through the page announcer and hides the skeletons', () => {
    const view = render(CreateHubLoading)
    expect(announced()).toContain('Loading repositories')
    expect(view.container.querySelector('[role="status"]')).toBeNull()
    expect(listStates(view.container)).toEqual(['loading'])
    expect(view.container.querySelectorAll('[aria-hidden="true"] [data-slot="item"]')).toHaveLength(
      6
    )
    expect(screen.queryByRole('list', { name: 'Repositories in jane-doe' })).toBeNull()
  })

  it('shows the reason and Try again in the list when the repositories fail to load', async () => {
    const view = render(CreateHub, {
      props: { accounts: sampleAccounts, templates: [], error: "The repositories didn't load." }
    })
    const state = view.container.querySelector('[data-type="error"]') as HTMLElement
    expect(await within(state).findByText("The repositories didn't load.")).toBeTruthy()
    expect(within(state).getByText('Could not load the repositories')).toBeTruthy()
    expect(screen.queryByRole('list', { name: 'Repositories in jane-doe' })).toBeNull()
    expect(screen.getByRole('textbox', { name: SEARCH })).not.toBeDisabled()
    await fireEvent.click(within(state).getByRole('button', { name: 'Try again' }))
    expect(view.emitted<unknown[]>('retry')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
  })

  it('names the empty account and the other ways to start', async () => {
    const view = render(CreateHubRepositoriesEmpty)
    expect(listStates(view.container)).toEqual(['empty'])
    expect(await screen.findByText('No repositories yet')).toBeTruthy()
    expect(view.container.textContent).toContain('acme-labs has no repositories to import.')
    await expectNoA11yViolations(view.container as HTMLElement)
  })

  it('opens with the search it is given and brings the list back with Clear search', async () => {
    const view = render(CreateHubNoMatch)
    expect(screen.getByRole('textbox', { name: SEARCH })).toHaveValue('mobile-app')
    expect(listStates(view.container)).toEqual(['no-match'])
    await fireEvent.click(await screen.findByRole('button', { name: 'Clear search' }))
    expect(screen.getByRole('textbox', { name: SEARCH })).toHaveValue('')
    expect(screen.getByRole('button', { name: 'Import docs-site' })).toBeTruthy()
  })

  it('marks Continue with GitHub busy while connecting', () => {
    render(CreateHubConnecting)
    expect(
      screen.getByRole('button', { name: /Continue with GitHub/ }).getAttribute('aria-busy')
    ).toBe('true')
  })

  it('has no accessibility violations in the failed list', async () => {
    const view = render(CreateHubRepositoriesError)
    expect(await screen.findByRole('button', { name: 'Try again' })).toBeTruthy()
    await expectNoA11yViolations(view.container as HTMLElement)
  })

  it('renders the repositories it is given and emits import with the repository', async () => {
    const repository = { name: 'acme-store', pushedAt: '2026-11-10T11:00:00Z', icon: 'az az-code' }
    const view = render(CreateHub, {
      props: { accounts: [{ label: 'acme', value: 'acme' }], repositories: [repository] }
    })
    const list = screen.getByRole('list', { name: 'Repositories in acme' })
    expect(within(list).getAllByRole('listitem')).toHaveLength(1)
    expect(screen.queryByRole('button', { name: 'Import docs-site' })).toBeNull()
    await fireEvent.click(screen.getByRole('button', { name: 'Import acme-store' }))
    const [event, payload] = view.emitted<unknown[]>('import')?.[0] ?? []
    expect(event).toBeInstanceOf(MouseEvent)
    expect(payload).toEqual(repository)
  })

  it('takes its home, providers link and clock as props, and dates against the real time by default', async () => {
    const view = render(CreateHub, {
      props: {
        accounts: sampleAccounts,
        repositories: [
          {
            name: 'fresh',
            pushedAt: new Date(Date.now() - 3 * 3600_000).toISOString(),
            icon: 'az az-code'
          }
        ],
        templates: [],
        homeHref: '/console'
      }
    })
    expect(screen.getByRole('link', { name: 'Azion home' }).getAttribute('href')).toBe('/console')
    expect(screen.queryByRole('link', { name: 'Manage connected providers' })).toBeNull()
    const row = () =>
      within(screen.getByRole('list', { name: 'Repositories in jane-doe' })).getByRole('listitem')
    expect(row().textContent).toContain('3 hours ago')
    await view.rerender({ now: Date.now() + 2 * 3600_000 })
    expect(row().textContent).toContain('5 hours ago')
    view.unmount()
    render(CreateHub, { props: { providersHref: '/settings/integrations', templates: [] } })
    expect(
      screen.getByRole('link', { name: 'Manage connected providers' }).getAttribute('href')
    ).toBe('/settings/integrations')
  })

  it('emits connect from Continue with GitHub and shows the connect error it is given', async () => {
    const view = render(CreateHub, { props: { connectError: 'GitHub did not answer.' } })
    expect(screen.getByText('GitHub did not answer.')).toBeTruthy()
    await fireEvent.click(screen.getByRole('button', { name: 'Continue with GitHub' }))
    expect(view.emitted<unknown[]>('connect')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
  })

  it('links Back to where Create was opened from and emits back with the href', async () => {
    const view = render(CreateHub, {
      props: { backHref: '/domains', templates: [] },
      attrs: { onBack: (event: MouseEvent) => event.preventDefault() }
    })
    const back = screen.getByRole('link', { name: 'Back' })
    expect(back.getAttribute('href')).toBe('/domains')
    await fireEvent.click(back)
    const [event, href] = view.emitted<unknown[]>('back')?.[0] ?? []
    expect(event).toBeInstanceOf(MouseEvent)
    expect(href).toBe('/domains')
  })

  it('shows the account photo it is given', () => {
    const photo = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
    const view = render(CreateHub, {
      props: { accountName: 'Jane Doe', accountSrc: photo, templates: [] }
    })
    expect(view.container.querySelector('header img')?.getAttribute('src')).toBe(photo)
  })

  it.each([
    ['file', false],
    ['folder', true]
  ])('emits upload with the files picked through the %s button', async (name, directory) => {
    const inputs: HTMLInputElement[] = []
    const createElement = document.createElement.bind(document)
    const spy = vi.spyOn(document, 'createElement').mockImplementation(((tag: string) => {
      const element = createElement(tag)
      if (tag === 'input') {
        vi.spyOn(element as HTMLInputElement, 'click').mockImplementation(() => {})
        inputs.push(element as HTMLInputElement)
      }
      return element
    }) as typeof document.createElement)
    const view = render(CreateHub)
    await fireEvent.click(screen.getByRole('button', { name }))
    spy.mockRestore()
    const input = inputs.find((element) => element.type === 'file')
    if (!input) throw new Error('no file input')
    expect(input.webkitdirectory).toBe(directory)
    const file = new File(['<h1>Acme</h1>'], 'index.html', { type: 'text/html' })
    const transfer = new DataTransfer()
    transfer.items.add(file)
    input.files = transfer.files
    input.dispatchEvent(new Event('change'))
    await vi.waitFor(() => expect(view.emitted<unknown[]>('upload')).toHaveLength(1))
    const [event, files] = view.emitted<unknown[]>('upload')?.[0] ?? []
    expect(event).toBeInstanceOf(MouseEvent)
    expect(files).toEqual([file])
  })

  it('renames its headings and import buttons through labels', async () => {
    render(CreateHub, {
      props: {
        accounts: sampleAccounts,
        repositories: sampleRepositories,
        labels: {
          title: 'Comece um novo projeto',
          import: 'Importar',
          importRepository: (name: string) => `Importar ${name}`
        }
      }
    })
    expect(screen.getByRole('heading', { name: 'Comece um novo projeto' })).toBeTruthy()
    expect((await screen.findAllByRole('button', { name: /^Importar / })).length).toBeGreaterThan(0)
    expect(screen.getByRole('heading', { name: 'Start from template' })).toBeTruthy()
  })
})

describe('create-hub links', () => {
  it('links Back, Home and each template where the app says', () => {
    const view = render(CreateHub, {
      props: {
        backHref: '/app/projects',
        homeHref: '/app',
        templates: [
          {
            id: 'recommended',
            label: 'Recommended',
            kind: 'cards',
            items: [
              {
                slug: 'next-boilerplate',
                title: 'Next.js Boilerplate',
                description: 'Deploy a full-stack Next.js application in a few steps.',
                icon: 'az-color az-nextjs',
                markClass: '',
                href: '/app/templates/next'
              }
            ]
          }
        ]
      }
    })
    expect(view.container.querySelector('a[href="/app"]')).toBeTruthy()
    expect(view.container.querySelector('a[href="/app/projects"]')).toBeTruthy()
    expect(view.container.querySelector('a[href="/app/templates/next"]')).toBeTruthy()
    expect(view.container.querySelector('a[href="/home"]')).toBeNull()
  })

  it('links the existing projects only when it is given their page, and emits account', async () => {
    const view = render(CreateHub)
    expect(screen.queryByRole('link', { name: 'Import an existing project' })).toBeNull()
    await view.rerender({ projectsHref: '/app/projects/import' })
    expect(
      screen.getByRole('link', { name: 'Import an existing project' }).getAttribute('href')
    ).toBe('/app/projects/import')
    await fireEvent.click(view.container.querySelector('[data-slot="app-header-account"]')!)
    expect(view.emitted().account).toHaveLength(1)
  })

  it('builds the link of a template with no href from templateHref', () => {
    render(CreateHub, {
      props: {
        templateHref: (template: { slug: string }) => `/app/deploy/${template.slug}`,
        templates: [
          {
            id: 'starters',
            label: 'Starters',
            kind: 'list',
            items: [
              {
                slug: 'static-site',
                title: 'Static Site',
                description: 'Serve a static site from Object Storage.',
                icon: 'az az-globe',
                markClass: ''
              }
            ]
          }
        ]
      }
    })
    expect(screen.getByRole('link', { name: /^Static Site/ }).getAttribute('href')).toBe(
      '/app/deploy/static-site'
    )
  })
})
