import { fireEvent, render, screen, within } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'

import CreateHub from '../../../../blocks/create/create-hub/create-hub.vue'
import { sampleAccounts } from '../../../../blocks/create/create-hub/sample'
import CreateHubConnected from '../../../../blocks/create/create-hub/variants/connected.vue'
import CreateHubLoading from '../../../../blocks/create/create-hub/variants/repositories-loading.vue'
import { announced } from '../../announcer'
import { expectNoA11yViolations } from '../../axe'

describe('create-hub', () => {
  it('links every template tile and keeps the heading outline, with no button roles', async () => {
    const view = render(CreateHub)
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
    render(CreateHub)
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
    const search = screen.getByRole('textbox', {
      name: 'Search repositories or paste a repository URL'
    })
    expect(search.getAttribute('placeholder')).toBe('Search or paste a URL')
    await fireEvent.update(search, 'nothing-like-this')
    const state = document.querySelector('[data-slot="list-state"]') as HTMLElement
    expect(state).toHaveAttribute('data-type', 'no-match')
    expect(state.textContent).toContain('No repositories match')
    expect(screen.queryByRole('button', { name: 'Load more' })).toBeNull()
    await fireEvent.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(screen.getByRole('button', { name: 'Import docs-site' })).toBeTruthy()
  })

  it('announces loading through the page announcer and hides the skeletons', () => {
    const view = render(CreateHubLoading)
    expect(announced()).toContain('Loading repositories')
    expect(view.container.querySelector('[role="status"]')).toBeNull()
    expect(view.container.textContent).toContain('Loading repositories')
  })

  it('replaces the list with a Try again alert when the repositories fail to load', async () => {
    const view = render(CreateHub, {
      props: { accounts: sampleAccounts, error: "The repositories didn't load." }
    })
    expect(screen.getByText("The repositories didn't load.")).toBeTruthy()
    expect(screen.queryByRole('list', { name: 'Repositories in jane-doe' })).toBeNull()
    await fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(view.emitted<unknown[]>('retry')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
  })

  it('holds the skeleton until the sample loads, then lists the sample repositories', async () => {
    render(CreateHub, { props: { accounts: sampleAccounts } })
    expect(announced()).toContain('Loading repositories')
    expect(await screen.findByRole('button', { name: 'Import docs-site' })).toBeTruthy()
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
