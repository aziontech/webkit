import { render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import Code from '../../../../examples/feature-scroll-section/code.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import FeatureScrollSection, { type FeatureScrollSectionItem } from './feature-scroll-section.vue'

const TESTID = 'feature-scroll-section'
const EYEBROW = 'Workloads'
const TITLE = 'Everything a workload does, one screen at a time'
const DESCRIPTION = 'Scroll through the console a workload is run from.'

const items: FeatureScrollSectionItem[] = [
  {
    title: 'Every workload on one list',
    description: 'See each workload with its domain, status and last deployment.',
    illustration: 'traffic-and-cost-bar-chart',
    action: { label: 'List docs', href: '/docs/list', trailing: true }
  },
  {
    title: 'Read the deployment topology',
    description: 'The domains, the application and the firewall a workload serves.',
    illustration: 'global-network',
    action: { label: 'Topology docs', href: '/docs/topology', trailing: true }
  },
  {
    title: 'Domains and TLS, handled',
    description: 'Add a domain and get its certificate issued and renewed.',
    illustration: 'dns-protection'
  }
]

const band = (props: Record<string, unknown> = {}) =>
  render(FeatureScrollSection, {
    props: {
      eyebrow: EYEBROW,
      title: TITLE,
      description: DESCRIPTION,
      items,
      ...props
    }
  })

describe('FeatureScrollSection', () => {
  afterEach(async () => {
    await page.viewport(414, 896)
  })

  it('drops code-running keys from the props of a nested scene', async () => {
    const scene = {
      component: 'Card' as const,
      props: {
        title: 'Plans',
        innerHTML: '<b data-injected>x</b>',
        '.innerHTML': '<b data-injected>x</b>',
        onclick: 'window.injected = true',
        '^onclick': 'window.injected = true'
      }
    }
    const { container, findAllByTestId } = band({
      items: items.map(({ title, description }) => ({ title, description, scene }))
    })

    for (const card of await findAllByTestId('card')) {
      expect(card.textContent).toContain('Plans')
      expect(card.hasAttribute('onclick')).toBe(false)
    }
    expect(container.querySelector('[data-injected]')).toBeNull()
  })

  it('keeps only the small layout in the document below lg once mounted', async () => {
    await page.viewport(390, 844)
    const { getByTestId } = band()
    const root = getByTestId(TESTID)

    await waitFor(() => expect(root.querySelector('[data-testid="media-scroll"]')).toBeNull())
    expect(root.querySelectorAll('[data-testid="media-tile"]')).toHaveLength(items.length)
  })

  it.each([
    ['Every workload on one list', 'Every workload on one list.'],
    ['What is live?', 'What is live?'],
    ['Domains and TLS.', 'Domains and TLS.'],
    ['ما الجديد؟', 'ما الجديد؟']
  ])('closes the run-in title of a tile: %s', async (title, lead) => {
    await page.viewport(390, 844)
    const { getByTestId } = band({ items: [{ ...items[0], title }] })

    expect(getByTestId('media-tile').querySelector('strong')?.textContent).toBe(lead)
  })

  it('keeps every step action under its tile in the small layout', async () => {
    await page.viewport(390, 844)
    const { getByTestId } = band()
    const root = getByTestId(TESTID)

    await waitFor(() => expect(root.querySelector('[data-testid="media-scroll"]')).toBeNull())
    for (const item of items.filter((entry) => entry.action)) {
      const link = within(root).getByRole('link', { name: item.action?.label })
      expect(link).toHaveAttribute('href', item.action?.href)
      expect(link).toHaveAttribute('data-size', 'large')
    }
  })

  it('keeps only the large layout in the document from lg once mounted', async () => {
    await page.viewport(1280, 800)
    const { getByTestId } = band()
    const root = getByTestId(TESTID)

    await waitFor(() => expect(root.querySelector('[data-testid="media-tile"]')).toBeNull())
    expect(root.querySelector('[data-testid="media-scroll"]')).not.toBeNull()
  })

  it('renders the band under the default testid', () => {
    const { getByTestId } = band()

    expect(getByTestId(TESTID)).toBeInTheDocument()
  })

  it('lets a consumer data-testid win over the fallback', () => {
    const { getByTestId, queryByTestId } = render(FeatureScrollSection, {
      props: { title: TITLE, items },
      attrs: { 'data-testid': 'workloads-feature-scroll' }
    })

    expect(getByTestId('workloads-feature-scroll')).toBeInTheDocument()
    expect(queryByTestId(TESTID)).toBeNull()
  })

  it('names the section after its title', () => {
    const { getByTestId } = band()

    expect(getByTestId(TESTID).getAttribute('aria-label')).toBe(TITLE)
  })

  it('renders the title as the h2 of the band', () => {
    const { getByRole } = band()

    expect(getByRole('heading', { level: 2, name: TITLE })).toBeInTheDocument()
  })

  it('leaves the section unnamed and headerless when no title is set', () => {
    const { getByTestId, queryByRole } = render(FeatureScrollSection, { props: { items } })

    expect(queryByRole('heading', { level: 2 })).toBeNull()
    expect(getByTestId(TESTID).hasAttribute('aria-label')).toBe(false)
  })

  it('renders one media tile per item, in order, on the small layout', () => {
    const { getAllByTestId } = band()

    const tiles = getAllByTestId('media-tile')
    expect(tiles).toHaveLength(items.length)
    tiles.forEach((tile, index) => {
      expect(within(tile).getByText(`${items[index].title}.`)).toBeInTheDocument()
    })
  })

  it('spans the last tile across both tablet columns when the count is odd', () => {
    const { getAllByTestId, unmount } = band()

    const cells = getAllByTestId('media-tile').map((tile) =>
      tile.closest('[data-testid="card-grid-cell"]')
    )
    expect(cells.map((cell) => cell?.hasAttribute('data-wide'))).toEqual([false, false, true])
    expect(cells.at(-1)?.className).toContain('sm:data-[wide]:col-span-2')
    unmount()

    const even = band({ items: items.slice(0, 2) })
    expect(even.container.querySelectorAll('[data-wide]')).toHaveLength(0)
  })

  it('renders one step heading per item, in order, on the large layout', () => {
    const { getAllByRole } = band()

    expect(
      getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent?.trim())
    ).toEqual(items.map((item) => item.title))
  })

  it('renders each item action as a link to its href', () => {
    const { getAllByRole } = band()

    items
      .filter((item) => item.action)
      .forEach((item) => {
        const links = getAllByRole('link', { name: item.action?.label })
        expect(links.length).toBeGreaterThanOrEqual(1)
        links.forEach((link) => expect(link).toHaveAttribute('href', item.action?.href))
      })
  })

  it('renders no link for an item without an action', () => {
    const { queryByRole } = render(FeatureScrollSection, {
      props: { title: TITLE, items: [items[2]] }
    })

    expect(queryByRole('link')).toBeNull()
  })

  it('renders only the section when items is empty', () => {
    const { getByTestId, queryAllByRole, queryByRole, queryByTestId } = render(
      FeatureScrollSection,
      {
        props: { eyebrow: EYEBROW, title: TITLE, description: DESCRIPTION, items: [] }
      }
    )

    expect(getByTestId(TESTID)).toBeInTheDocument()
    expect(queryByRole('heading', { level: 2 })).toBeNull()
    expect(queryAllByRole('heading', { level: 3 })).toHaveLength(0)
    expect(queryByTestId('registration-frame')).toBeNull()
    expect(queryByTestId('media-scroll')).toBeNull()
  })

  it('renders only the section when items is omitted', () => {
    const { getByTestId, queryAllByRole } = render(FeatureScrollSection)

    expect(getByTestId(TESTID)).toBeInTheDocument()
    expect(queryAllByRole('heading')).toHaveLength(0)
  })

  it('sets the anchor as the band id', () => {
    const { getByTestId } = band({ anchor: 'features' })

    expect(getByTestId(TESTID)).toHaveAttribute('id', 'features')
  })

  it('sets no id when no anchor is given', () => {
    const { getByTestId } = band()

    expect(getByTestId(TESTID).hasAttribute('id')).toBe(false)
  })

  it('draws an item scene in place of its illustration', async () => {
    const sceneItems: FeatureScrollSectionItem[] = [
      {
        title: 'Keys at the edge',
        description: 'Read and write keys from a function.',
        scene: { component: 'ConsoleMockup', props: { name: 'kv-store-key' } },
        illustration: 'global-network'
      },
      items[1]
    ]
    const { findAllByTestId, getByTestId } = render(FeatureScrollSection, {
      props: { title: TITLE, items: sceneItems }
    })

    const widgets = await findAllByTestId('console-mockup')
    expect(widgets.length).toBeGreaterThanOrEqual(1)
    widgets.forEach((widget) => expect(widget).toHaveAttribute('data-name', 'kv-store-key'))
    expect(getByTestId(TESTID).querySelectorAll('[data-name="kv-store-key"]').length).toBe(
      widgets.length
    )
  })

  it('draws nothing for a scene name that is not registered', () => {
    const { queryByTestId } = render(FeatureScrollSection, {
      props: {
        title: TITLE,
        items: JSON.parse(
          '[{ "title": "Unknown", "description": "No scene.", "scene": { "component": "Nope" } }]'
        ) as FeatureScrollSectionItem[]
      }
    })

    expect(queryByTestId('console-mockup')).toBeNull()
  })

  it('has no a11y violations with a full band', async () => {
    const { container } = band()

    await expectNoA11yViolations(container)
  })

  it('has no a11y violations with an empty band', async () => {
    const { container } = render(FeatureScrollSection, { props: { title: TITLE, items: [] } })

    await expectNoA11yViolations(container)
  })

  it('pins an item code sample under its file name', async () => {
    const codeItems = [
      {
        title: 'Automated deployment via Git or CLI',
        description: 'Run one command from the project you already have.',
        code: {
          fileName: 'deploy.sh',
          language: 'bash',
          code: 'azion deploy',
          copyAriaLabel: 'Copy the deploy.sh sample'
        }
      },
      {
        title: 'Infrastructure as code with Terraform',
        description: 'Declare workloads in the provider.',
        code: { fileName: 'main.tf', language: 'hcl', code: 'resource "azion_workload" "app" {}' },
        illustration: 'global-network'
      }
    ]
    const { findAllByRole, findAllByText, queryByTestId } = render(FeatureScrollSection, {
      props: { title: TITLE, items: codeItems }
    })

    const copies = await findAllByRole(
      'button',
      { name: 'Copy the deploy.sh sample' },
      { timeout: 5000 }
    )
    expect(copies.length).toBeGreaterThanOrEqual(1)
    expect((await findAllByText('main.tf', {}, { timeout: 5000 })).length).toBeGreaterThanOrEqual(1)
    expect(queryByTestId('illustration')).toBeNull()
  })

  it('keeps the tile copy button in the label strip, off the first code line', async () => {
    const { findAllByTestId, queryAllByTestId } = render(FeatureScrollSection, {
      props: {
        title: TITLE,
        items: [
          {
            title: 'Automated deployment via Git or CLI',
            description: 'Run one command from the project you already have.',
            code: { fileName: 'deploy.sh', language: 'bash', code: 'azion deploy --auto' }
          }
        ]
      }
    })

    const copies = await findAllByTestId('code-block__copy', {}, { timeout: 5000 })
    expect(copies.length).toBeGreaterThanOrEqual(1)
    expect(queryAllByTestId('code-block__copy-anchor')).toHaveLength(0)
    expect((await findAllByTestId('code-block__label-text'))[0]!.textContent?.trim()).toBe(
      'deploy.sh'
    )
  })

  it('draws an item action secondary unless it sets its variant, and carries its target', () => {
    const { getAllByRole } = band({
      items: [
        items[0],
        {
          ...items[1],
          action: {
            label: 'Terraform registry',
            href: 'https://registry.terraform.io/',
            variant: 'outline',
            target: '_blank'
          }
        }
      ]
    })

    expect(getAllByRole('link', { name: 'List docs' })[0]).toHaveAttribute(
      'data-variant',
      'secondary'
    )
    const external = getAllByRole('link', {
      name: 'Terraform registry (opens in a new tab)'
    })[0]
    expect(external).toHaveAttribute('data-variant', 'outline')
    expect(external).toHaveAttribute('target', '_blank')
  })

  it('has no a11y violations with code samples', async () => {
    const { container, findAllByRole } = render(Code)

    await findAllByRole('button', { name: /Copy/ }, { timeout: 5000 })
    await expectNoA11yViolations(container)
  })
})
