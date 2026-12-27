import { fireEvent, render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { h } from 'vue'

import { sampleTemplates } from '../../../../blocks/view/view-template-browser/sample'
import Default from '../../../../blocks/view/view-template-browser/variants/default.vue'
import NoMatch from '../../../../blocks/view/view-template-browser/variants/no-match.vue'
import ViewTemplateBrowser, {
  type TemplateBrowserTemplate
} from '../../../../blocks/view/view-template-browser/view-template-browser.vue'
import { useToastRegion } from '../../toast-region'

const viewTemplateBrowserProps = { templates: sampleTemplates }

useToastRegion()

afterEach(() => {
  window.history.replaceState(null, '', window.location.pathname)
})
describe('view/view-template-browser block', () => {
  it('renames its heading, search and sections through labels', () => {
    const view = render(ViewTemplateBrowser, {
      props: {
        ...viewTemplateBrowserProps,
        labels: {
          title: 'Modelos',
          searchAriaLabel: 'Buscar modelos',
          categoryStarters: 'Iniciais'
        }
      }
    })
    expect(view.container.textContent).toContain('Modelos')
    expect(view.getByRole('combobox', { name: 'Buscar modelos' })).toBeTruthy()
    expect(view.getByRole('heading', { name: 'Iniciais' })).toBeTruthy()
    expect(view.getByRole('heading', { name: 'Frameworks' })).toBeTruthy()
  })

  it('opens the preview from a tile and leads Deploy into the deploy template flow', async () => {
    const view = render(Default)
    await fireEvent.click(view.getByRole('button', { name: 'Astro Blog' }))
    const drawer = await waitFor(() => view.getByRole('dialog'))
    expect(within(drawer).getByText('README')).toBeTruthy()
    expect(within(drawer).getByTestId('code-block').textContent).toContain('npm run dev')
    expect(
      within(drawer)
        .getByRole('link', { name: /Deploy/ })
        .getAttribute('href')
    ).toBe('/create/deploy?template=astro-blog')
  })

  it('shows the search that matches nothing as a token it can remove (NoMatch)', async () => {
    const view = render(NoMatch)
    const token = await waitFor(() => view.getByTestId('property-filter__token'))
    expect(token.textContent).toContain('kubernetes')
  })

  it('takes its heading from the header slot and Import from Git where the app says', () => {
    const view = render(ViewTemplateBrowser, {
      props: { error: 'The templates could not load.', importHref: '/app/new' },
      slots: { header: '<h1>Marketplace</h1>' }
    })
    expect(view.getAllByRole('heading', { level: 1 }).map((h) => h.textContent)).toEqual([
      'Marketplace'
    ])
    expect(view.getByRole('link', { name: 'Import from Git' }).getAttribute('href')).toBe(
      '/app/new'
    )
  })

  it('groups the templates by category', () => {
    const view = render(ViewTemplateBrowser, { props: viewTemplateBrowserProps })
    const headings = view.getAllByRole('heading', { level: 2 }).map((h) => h.textContent?.trim())
    expect(headings).toEqual(['Frameworks', 'Starters', 'Functions'])
  })

  it('renders the templates it is given and emits select from a tile', async () => {
    const templates: TemplateBrowserTemplate[] = [
      {
        id: 'acme-shop',
        title: 'Acme Shop',
        category: 'starters',
        framework: 'vite',
        icon: 'az az-object-storage',
        description: 'A small storefront for Acme products.',
        updated: 'Nov 3, 2026',
        repository: 'example-org/templates/acme-shop'
      }
    ]
    const view = render(ViewTemplateBrowser, { props: { templates } })
    expect(view.queryByRole('button', { name: 'Astro Blog' })).toBeNull()
    expect(view.getAllByRole('heading', { level: 2 }).map((h) => h.textContent?.trim())).toEqual([
      'Starters'
    ])
    await fireEvent.click(view.getByRole('button', { name: 'Acme Shop' }))
    const emitted = view.emitted('select') as [MouseEvent, TemplateBrowserTemplate][]
    expect(emitted[0][0]).toBeInstanceOf(MouseEvent)
    expect(emitted[0][1].id).toBe('acme-shop')
  })

  it('shows the error alert with Try again and emits retry', async () => {
    const view = render(ViewTemplateBrowser, { props: { error: 'Could not load templates.' } })
    expect(view.getByText('Could not load templates.')).toBeTruthy()
    expect(view.queryByRole('button', { name: 'Astro Blog' })).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('retry')).toHaveLength(1)
  })

  it('opens the preview it is told to open', async () => {
    const view = render(ViewTemplateBrowser, {
      props: { ...viewTemplateBrowserProps, defaultPreview: 'hugo-docs' }
    })
    const drawer = await waitFor(() => view.getByRole('dialog'))
    expect(within(drawer).getByText('example-org/templates/hugo-docs')).toBeTruthy()
  })
})

describe('view/view-template-browser with your own templates (A9-B07-12, A9-B07-13)', () => {
  const own: TemplateBrowserTemplate = {
    id: 'hugo-docs',
    title: 'Hugo Docs',
    category: 'starters',
    framework: 'hugo',
    icon: 'az az-book',
    description: 'A documentation site.',
    updated: 'Oct 1, 2026',
    repository: 'acme/hugo-docs'
  }
  const drawer = () => waitFor(() => within(document.body).getByRole('dialog'))

  it('shows no README and no View repository when the template gives neither', async () => {
    render(ViewTemplateBrowser, { props: { templates: [own], defaultPreview: 'hugo-docs' } })
    const preview = await drawer()
    expect(preview.textContent).toContain('acme/hugo-docs')
    expect(within(preview).queryByText('README')).toBeNull()
    expect(preview.textContent).not.toContain('npm install')
    expect(within(preview).queryByRole('link', { name: /repository/i })).toBeNull()
  })

  it('shows the README of the readme slot and opens the repository the template gives', async () => {
    render(ViewTemplateBrowser, {
      props: {
        templates: [{ ...own, repositoryUrl: 'https://example.com/acme/hugo-docs' }],
        defaultPreview: 'hugo-docs'
      },
      slots: {
        readme: ({ template }: { template: TemplateBrowserTemplate }) =>
          h('p', `Run hugo server for ${template.title}`)
      }
    })
    const preview = await drawer()
    expect(within(preview).getByText('README')).toBeTruthy()
    expect(preview.textContent).toContain('Run hugo server for Hugo Docs')
    expect(preview.textContent).not.toContain('npm install')
    expect(
      within(preview)
        .getByRole('link', { name: /repository/i })
        .getAttribute('href')
    ).toBe('https://example.com/acme/hugo-docs')
  })

  it('opens defaultPreview once the catalog loads, and only then', async () => {
    const view = render(ViewTemplateBrowser, {
      props: { templates: [], loading: true, defaultPreview: 'hugo-docs' }
    })
    expect(within(document.body).queryByRole('dialog')).toBeNull()
    await view.rerender({ templates: [own], loading: false })
    const preview = await drawer()
    expect(preview.textContent).toContain('Hugo Docs')
    await fireEvent.click(preview.querySelector('[data-testid="drawer__close"]')!)
    await waitFor(() => expect(within(document.body).queryByRole('dialog')).toBeNull(), {
      timeout: 3000
    })
    await view.rerender({ templates: [{ ...own }] })
    expect(within(document.body).queryByRole('dialog')).toBeNull()
  })
})

describe('view/view-template-browser with no data passed', () => {
  it('shows the empty state, never the sample', async () => {
    const view = render(ViewTemplateBrowser)
    await waitFor(() => expect(view.container.textContent).toContain('No templates yet'))
    expect(view.container.textContent).not.toContain('Astro Blog')
  })
})
