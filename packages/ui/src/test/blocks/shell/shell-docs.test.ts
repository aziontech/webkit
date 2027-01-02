import { cleanup, render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { type Component, defineComponent, h } from 'vue'

import TopicPage from '../../../../blocks/shell/shell-docs/parts/topic-page.vue'
import {
  sampleNavigation,
  sampleSections,
  sampleTopics
} from '../../../../blocks/shell/shell-docs/sample'
import DocsShell from '../../../../blocks/shell/shell-docs/shell-docs.vue'
import AgentGuide from '../../../../blocks/shell/shell-docs/variants/agent-guide.vue'
import AgentSetup from '../../../../blocks/shell/shell-docs/variants/agent-setup.vue'
import Article from '../../../../blocks/shell/shell-docs/variants/article.vue'
import Landing from '../../../../blocks/shell/shell-docs/variants/landing.vue'
import Preview from '../../../../blocks/shell/shell-docs/variants/preview.vue'
import Reference from '../../../../blocks/shell/shell-docs/variants/reference.vue'
import Topic from '../../../../blocks/shell/shell-docs/variants/topic.vue'

afterEach(() => cleanup())

const pages: [string, Component][] = [
  ['Article', Article],
  ['Reference', Reference],
  ['Landing', Landing],
  ['AgentSetup', AgentSetup],
  ['AgentGuide', AgentGuide],
  ['Topic', Topic]
]

const inShell = (page: Component) =>
  render(defineComponent({ render: () => h(Preview, null, { default: () => h(page) }) }))

const outlineLinks = (rail: HTMLElement) =>
  within(rail)
    .getAllByRole('link')
    .filter((link) => link.getAttribute('href')?.startsWith('#'))
    .map((link) => link.textContent?.trim())

describe('shell/shell-docs with no data', () => {
  it('shows no sample tree, footer links or status', () => {
    const view = render(DocsShell)
    expect(view.getByRole('main')).toBeTruthy()
    expect(view.container.textContent).not.toContain('All systems operational')
    expect(view.container.textContent).not.toContain('Rules Engine')
    expect(within(view.getByRole('contentinfo')).queryAllByRole('listitem')).toHaveLength(0)
  })

  it('renders no page for a path missing from the tree', () => {
    const view = render(TopicPage, { props: { href: '/docs/unknown', topics: sampleTopics } })
    expect(view.container.querySelector('article')).toBeNull()
  })
})

describe('shell/shell-docs footer', () => {
  it('links each footer entry to the href it is given and reports only the status it is given', () => {
    const view = render(DocsShell, {
      props: {
        footerColumns: [
          { title: 'Learn', links: [{ label: 'Guías', href: 'https://example.org/guides' }] }
        ],
        status: { severity: 'warning', label: 'Degraded performance' }
      }
    })
    const footer = view.getByRole('contentinfo')
    expect(within(footer).getByRole('link', { name: 'Guías' })).toHaveAttribute(
      'href',
      'https://example.org/guides'
    )
    expect(footer.textContent).toContain('Degraded performance')
    expect(footer.textContent).not.toContain('All systems operational')
    view.unmount()
    const silent = render(DocsShell, { props: { status: null } })
    expect(silent.getByRole('contentinfo').textContent).not.toContain('All systems operational')
  })
})

describe('shell/shell-docs page bodies', () => {
  it.each(pages)('%s renders only its article, with no chrome of its own', (_, page) => {
    const view = render(page)
    const article = view.container.querySelector('article')
    expect(article).toBeTruthy()
    expect(view.queryByTestId('doc-layout')).toBeNull()
    for (const header of view.container.querySelectorAll('header')) {
      expect(article?.contains(header)).toBe(true)
    }
    expect(view.queryByRole('main')).toBeNull()
    expect(view.queryByRole('contentinfo')).toBeNull()
    expect(view.queryByRole('navigation', { name: 'Documentation' })).toBeNull()
  })

  it('fills the shell outline from the Article headings', async () => {
    const view = inShell(Article)
    expect(view.getAllByRole('main')).toHaveLength(1)
    const rail = await view.findByTestId('doc-layout__aside')
    await waitFor(() =>
      expect(outlineLinks(rail)).toEqual([
        'Before you start',
        'Deploy a template via Console',
        'Test it',
        'Deploy with Azion CLI',
        'Next steps',
        'Related resources'
      ])
    )
    expect(within(rail).getByText('Ready to build?')).toBeTruthy()
  })

  it('fills the shell outline from the Reference headings, replacing the stand-in guide', async () => {
    const view = inShell(Reference)
    const rail = await view.findByTestId('doc-layout__aside')
    await waitFor(() =>
      expect(outlineLinks(rail)).toEqual([
        'Request path',
        'Rule structure',
        'Scope and limits',
        'Next steps'
      ])
    )
    expect(view.queryByText('Prerequisites')).toBeNull()
  })

  it('shows no outline rail and no call to action for the Landing page', async () => {
    const view = inShell(Landing)
    await waitFor(() => expect(view.getByText('Start by interface')).toBeTruthy())
    expect(view.queryByTestId('doc-layout__aside')).toBeNull()
    expect(view.queryByText('Ready to build?')).toBeNull()
  })

  it('names every Landing section by its heading without joining the outline (A7-R6-9)', () => {
    const view = render(Landing)
    const sections = view.container.querySelectorAll('section[aria-labelledby]')
    expect(sections.length).toBeGreaterThanOrEqual(6)
    for (const section of sections) {
      const label = document.getElementById(section.getAttribute('aria-labelledby') ?? '')
      expect(label).toBeTruthy()
      expect(section.querySelector('h2')?.contains(label)).toBe(true)
      expect(section.querySelector('h2')?.hasAttribute('id')).toBe(false)
    }
  })

  it('outlines its stand-in guide when rendered alone', async () => {
    const view = render(DocsShell)
    const rail = await view.findByTestId('doc-layout__aside')
    await waitFor(() => expect(outlineLinks(rail)).toContain('Verify the response'))
  })

  it('rewords its chrome and stand-in guide through labels', async () => {
    const view = render(DocsShell, {
      props: {
        labels: { ctaTitle: 'Pronto para construir?', verifyHeading: 'Verifique a resposta' }
      }
    })
    const rail = await view.findByTestId('doc-layout__aside')
    await waitFor(() => expect(outlineLinks(rail)).toContain('Verifique a resposta'))
    expect(view.container.textContent).toContain('Pronto para construir?')
    expect(view.container.textContent).toContain('Create the function')
  })
})

describe('shell/shell-docs marks the page you are on in the rail', () => {
  const current = () =>
    [...document.querySelectorAll('[data-testid="doc-layout"] [aria-current="page"]')]
      .filter((el) => !el.closest('nav[aria-label="Breadcrumb"], [data-testid^="breadcrumb"]'))
      .map((el) => el.textContent?.trim())

  it.each([
    ['Article', Article, 'First deploy'],
    ['Reference', Reference, 'Overview'],
    ['Landing', Landing, 'Overview'],
    ['AgentSetup', AgentSetup, 'Overview'],
    ['AgentGuide', AgentGuide, 'Claude Code']
  ] as [string, Component, string][])('%s marks %s', async (_name, page, label) => {
    inShell(page)
    await waitFor(() => expect(current()).toContain(label))
  })

  it('the stand-in page marks Getting started', async () => {
    render(Preview)
    await waitFor(() => expect(current()).toContain('Getting started'))
  })
})

describe('shell/shell-docs topics', () => {
  const sources = import.meta.glob('../../../../blocks/shell/shell-docs/**/*.{vue,ts}', {
    query: '?raw',
    import: 'default',
    eager: true
  }) as Record<string, string>

  it('gives every docs path the block links to a page of the tree', () => {
    const known = new Set(['/docs', ...sampleTopics.map((topic) => topic.href)])
    const linked = new Set<string>()
    for (const source of Object.values(sources)) {
      for (const match of source.matchAll(/['"`](\/docs(?:\/[a-z0-9-]+)*)(?=['"`#?])/g)) {
        linked.add(match[1])
      }
    }
    for (const group of sampleNavigation) {
      for (const item of group.items) {
        for (const row of [item, ...(item.children ?? [])]) if (row.href) linked.add(row.href)
      }
    }
    for (const section of sampleSections) if (section.href) linked.add(section.href)
    expect([...linked].filter((href) => !known.has(href))).toEqual([])
  })

  it('names every parent after a page of the tree', () => {
    const known = new Set(sampleTopics.map((topic) => topic.href))
    expect(sampleTopics.filter((topic) => topic.parent && !known.has(topic.parent))).toEqual([])
  })

  it('renders one topic with its parent chain, its child pages and its neighbours', () => {
    const view = render(TopicPage, { props: { href: '/docs/applications', topics: sampleTopics } })
    const crumbs = view.getByRole('navigation', { name: 'Breadcrumb' })
    expect(within(crumbs).getByRole('link', { name: 'Reference' }).getAttribute('href')).toBe(
      '/docs/reference'
    )
    expect(view.getByRole('heading', { level: 1, name: 'Applications' })).toBeTruthy()
    expect(view.getByRole('link', { name: /Rules Engine/ }).getAttribute('href')).toBe(
      '/docs/applications/rules-engine'
    )
    const pager = view.getByTestId('doc-previous-next')
    expect(
      within(pager)
        .getByRole('link', { name: /Workloads/ })
        .getAttribute('href')
    ).toBe('/docs/workloads')
    expect(view.getByText('In this section')).toBeTruthy()
  })

  it('leaves out the section list on a page with no children, and rewords through labels', () => {
    const view = render(TopicPage, {
      props: {
        href: '/docs/templates/hono',
        topics: sampleTopics,
        labels: { topicRelatedHeading: 'Veja também' }
      }
    })
    expect(view.queryByText('In this section')).toBeNull()
    expect(view.getByText('Veja também')).toBeTruthy()
    expect(view.getByRole('link', { name: /Gatsby Blog/ })).toBeTruthy()
  })

  it('marks its page in the navigation rail', async () => {
    const view = inShell(Topic)
    await waitFor(() => {
      const current = view.container.querySelectorAll('nav [aria-current="page"][href]')
      expect([...current].map((link) => link.getAttribute('href'))).toEqual(['/docs/functions'])
    })
  })

  it('fills the shell outline from its headings', async () => {
    const view = inShell(Topic)
    const rail = await view.findByTestId('doc-layout__aside')
    await waitFor(() => expect(outlineLinks(rail)).toEqual(['In this section', 'Related pages']))
  })
})

describe('shell/shell-docs article actions', () => {
  it.each(pages.filter(([name]) => !['Landing', 'Topic'].includes(name)))(
    'emits the header action of %s with its event',
    async (_name, page) => {
      const onActionClick = vi.fn()
      const view = render(page, { attrs: { onActionClick } })
      await userEvent.click(view.getByRole('button', { name: 'Copy as Markdown' }))
      await userEvent.click(view.getByRole('button', { name: 'View as Markdown' }))
      expect(onActionClick.mock.calls.map(([, item]) => item.value)).toEqual(['copy', 'markdown'])
      expect(onActionClick.mock.calls[0]?.[0]).toBeInstanceOf(MouseEvent)
    }
  )
})
