import userEvent from '@testing-library/user-event'
import { render, screen, waitFor, within } from '@testing-library/vue'
import axe from 'axe-core'
import { describe, expect, it, vi } from 'vitest'

import { expectNoA11yViolations } from '../../../test/axe'
import StoryIndexSection from './story-index-section.vue'

const TESTID = 'story-index-section'
const TITLE = 'Companies building with Azion'
const LIST = 'Success stories'

const items = [
  {
    id: 'case-gpa',
    href: '/success-cases/gpa',
    client: { name: 'GPA', logo: '/logos/gpa.svg' },
    category: 'Retail',
    description: 'GPA solved a targeted DNS attack.',
    facets: { industry: ['Retail'], solution: ['Secure'] }
  },
  {
    id: 'case-axur',
    href: '/success-cases/axur',
    client: { name: 'Axur', logo: '/logos/axur.svg' },
    category: 'Tech',
    description: 'Moving AI inference unlocked the fastest takedown.',
    facets: { industry: ['Tech'], solution: ['Build', 'Secure'] }
  },
  {
    id: 'case-exame',
    href: '/success-cases/exame',
    client: { name: 'Exame', logo: '/logos/exame.svg' },
    category: 'Media',
    description: 'Faster content delivery during news events.',
    facets: { industry: ['Media'], solution: ['Deploy'] }
  }
]

const facets = [
  {
    id: 'industry',
    label: 'Industry',
    allLabel: 'All industries',
    options: [
      { value: 'Media', label: 'Media' },
      { value: 'Retail', label: 'Retail' },
      { value: 'Tech', label: 'Tech' }
    ]
  },
  {
    id: 'solution',
    label: 'Solution',
    allLabel: 'All solutions',
    options: [
      { value: 'Build', label: 'Build' },
      { value: 'Deploy', label: 'Deploy' },
      { value: 'Secure', label: 'Secure' }
    ]
  }
]

const SEARCH = {
  searchPlaceholder: 'Search by company or story',
  searchAriaLabel: 'Search success stories'
}
const EMPTY = {
  emptyTitle: 'No stories match these filters.',
  emptyActionLabel: 'View all success stories'
}

const band = (props: Record<string, unknown> = {}) =>
  render(StoryIndexSection, {
    props: {
      anchor: 'cases',
      title: TITLE,
      items,
      facets,
      ...SEARCH,
      ...EMPTY,
      linkLabel: 'Read story',
      moreLabel: 'Load more',
      ariaLabel: LIST,
      ...props
    }
  })

const cardName = (client: string): string => {
  const item = items.find((entry) => entry.client.name === client)
  return item ? `${client}, ${item.category}, ${item.description}, Read story` : client
}

const cardNames = (getByRole: ReturnType<typeof band>['getByRole']) =>
  Array.from(getByRole('list', { name: LIST }).querySelectorAll('a')).map((a) =>
    a.getAttribute('aria-label')
  )

const pick = async (facet: string, option: string) => {
  await userEvent.click(screen.getByRole('combobox', { name: facet }))
  await userEvent.click(await screen.findByRole('option', { name: option }))
}

describe('StoryIndexSection', () => {
  it('renders the band under the default testid', () => {
    const { getByTestId } = band()

    expect(getByTestId(TESTID)).toBeInTheDocument()
  })

  it('lets a consumer data-testid win over the fallback', () => {
    const { getByTestId, queryByTestId } = render(StoryIndexSection, {
      props: { items },
      attrs: { 'data-testid': 'library' }
    })

    expect(getByTestId('library')).toBeInTheDocument()
    expect(queryByTestId(TESTID)).toBeNull()
  })

  it('sets the anchor and names the section by its h2 title', () => {
    const { getByTestId, getByRole } = band()

    const root = getByTestId(TESTID)
    expect(root.id).toBe('cases')
    expect(root.getAttribute('aria-label')).toBe(TITLE)
    expect(getByRole('heading', { level: 2, name: TITLE })).toBeInTheDocument()
  })

  it('renders the toolbar as a search landmark with a named field and selects', () => {
    const { getByRole } = band()

    expect(getByRole('search')).toBeInTheDocument()
    expect(getByRole('textbox', { name: SEARCH.searchAriaLabel }).getAttribute('placeholder')).toBe(
      SEARCH.searchPlaceholder
    )
    expect(getByRole('combobox', { name: 'Industry' })).toBeInTheDocument()
    expect(getByRole('combobox', { name: 'Solution' })).toBeInTheDocument()
  })

  it('renders one card per story, in order, named by its client', () => {
    const { getByRole } = band()

    expect(cardNames(getByRole)).toEqual(items.map((item) => cardName(item.client.name)))
    const first = getByRole('link', { name: cardName('GPA') })
    expect(first.getAttribute('href')).toBe('/success-cases/gpa')
    expect(first.querySelector('img')?.getAttribute('src')).toBe('/logos/gpa.svg')
  })

  it('narrows the stories by the search term', async () => {
    const { getByRole } = band()

    await userEvent.type(getByRole('textbox', { name: SEARCH.searchAriaLabel }), 'news')

    expect(cardNames(getByRole)).toEqual([cardName('Exame')])
  })

  it('announces the number of matching stories after a search, and none when nothing matches', async () => {
    const { getByRole, getByTestId } = band()
    const region = () => document.querySelector('[data-azion-announcer]')

    expect(getByTestId('story-index-section').querySelector('[role="status"]')).toBeNull()
    expect(region()).not.toBeNull()
    await userEvent.type(getByRole('textbox', { name: SEARCH.searchAriaLabel }), 'news')
    await vi.waitFor(() => expect(region()?.textContent?.trim()).toBe('1 result'))
    await userEvent.type(getByRole('textbox', { name: SEARCH.searchAriaLabel }), 'zzzz')
    await vi.waitFor(() => expect(region()?.textContent?.trim()).toBe('No results'))
  })

  it('opens on the defaultQuery search, which the visitor can edit or clear', async () => {
    const { getByRole, queryByRole, getByText } = band({ defaultQuery: 'Acme' })

    const field = getByRole('textbox', { name: SEARCH.searchAriaLabel }) as HTMLInputElement
    expect(field.value).toBe('Acme')
    expect(queryByRole('list', { name: LIST })).toBeNull()
    expect(getByText(EMPTY.emptyTitle)).toBeInTheDocument()

    await userEvent.clear(field)

    expect(cardNames(getByRole)).toHaveLength(items.length)
  })

  it('narrows the stories by a facet, combined with another', async () => {
    const { getByRole } = band()

    await pick('Solution', 'Secure')
    expect(cardNames(getByRole)).toEqual([cardName('GPA'), cardName('Axur')])

    await pick('Industry', 'Tech')
    expect(cardNames(getByRole)).toEqual([cardName('Axur')])
  })

  it('shows the empty state when nothing matches, and its action clears every filter', async () => {
    const { getByRole, queryByRole, getByText } = band()

    await pick('Industry', 'Media')
    await userEvent.type(getByRole('textbox', { name: SEARCH.searchAriaLabel }), 'gpa')

    expect(queryByRole('list', { name: LIST })).toBeNull()
    expect(getByText(EMPTY.emptyTitle)).toBeInTheDocument()
    expect(queryByRole('button', { name: 'Load more' })).toBeNull()

    await userEvent.click(getByRole('button', { name: EMPTY.emptyActionLabel }))

    expect(cardNames(getByRole)).toHaveLength(items.length)
    expect((getByRole('textbox', { name: SEARCH.searchAriaLabel }) as HTMLInputElement).value).toBe(
      ''
    )
    await expect
      .poll(() => document.activeElement)
      .toBe(getByRole('textbox', { name: SEARCH.searchAriaLabel }))
  })

  it('renders the load-more button when moreLabel is set', () => {
    const first = band({ pageSize: 2 })

    expect(first.getByRole('button', { name: 'Load more' })).toBeInTheDocument()
    first.unmount()

    const { queryByRole } = band({ moreLabel: '' })
    expect(queryByRole('button', { name: 'Load more' })).toBeNull()
  })

  it('lists one page and reveals the next with the load-more button', async () => {
    const { getByRole, queryByRole } = band({ pageSize: 2 })

    expect(cardNames(getByRole)).toEqual([cardName('GPA'), cardName('Axur')])

    await userEvent.click(getByRole('button', { name: 'Load more' }))
    expect(cardNames(getByRole)).toHaveLength(items.length)
    expect(queryByRole('button', { name: 'Load more' })).toBeNull()
  })

  it('moves focus to the first revealed card instead of dropping it to the page', async () => {
    const { getByRole } = band({ pageSize: 2 })

    getByRole('button', { name: 'Load more' }).focus()
    await userEvent.keyboard('{Enter}')
    await vi.waitFor(() => {
      expect(document.activeElement?.getAttribute('aria-label')).toBe(cardNames(getByRole)[2])
    })
  })

  it('returns to the first page when the filters change', async () => {
    const { getByRole } = band({ pageSize: 1 })

    await userEvent.click(getByRole('button', { name: 'Load more' }))
    expect(cardNames(getByRole)).toHaveLength(2)

    await userEvent.type(getByRole('textbox', { name: SEARCH.searchAriaLabel }), 'a')
    expect(cardNames(getByRole)).toHaveLength(1)
  })

  it('lists every match and no button without a more label', () => {
    const { getByRole, queryByRole } = band({ moreLabel: '', pageSize: 1 })

    expect(cardNames(getByRole)).toHaveLength(items.length)
    expect(queryByRole('button', { name: 'Load more' })).toBeNull()
  })

  it('clears one facet from its all option', async () => {
    const { getByRole } = band()

    await pick('Industry', 'Tech')
    expect(cardNames(getByRole)).toEqual([cardName('Axur')])

    await pick('Industry', 'All industries')
    expect(cardNames(getByRole)).toHaveLength(items.length)
  })

  it('toggles the folded filters from the filter button', async () => {
    const { getByTestId } = band()

    const button = getByTestId(`${TESTID}__filter`)
    const panel = getByTestId(`${TESTID}__filters`)
    expect(button.getAttribute('aria-controls')).toBe(panel.id)
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(panel.getAttribute('data-state')).toBe('closed')

    await userEvent.click(button)
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(panel.getAttribute('data-state')).toBe('open')
  })

  it('lists each applied facet as a removable chip and counts it on the filter button', async () => {
    const { getByRole, getByTestId, queryByTestId } = band({ filterLabel: 'Refine' })

    expect(getByTestId(`${TESTID}__filter`).textContent).toContain('Refine')

    await pick('Industry', 'Tech')
    const applied = getByTestId(`${TESTID}__applied`)
    await waitFor(() => expect(applied.textContent).toContain('Industry: Tech'))
    expect(getByTestId(`${TESTID}__filter`).textContent).toContain('Refine (1)')

    await userEvent.click(within(applied).getByRole('button'))
    expect(queryByTestId(`${TESTID}__applied`)).toBeNull()
    expect(cardNames(getByRole)).toHaveLength(items.length)
  })

  it('moves focus to the neighbouring chip when one is removed, then to the filter button', async () => {
    const { getByTestId } = band()

    await pick('Industry', 'Tech')
    await pick('Solution', 'Build')
    const chipButtons = () => within(getByTestId(`${TESTID}__applied`)).getAllByRole('button')
    await waitFor(() => expect(chipButtons()).toHaveLength(2))

    await userEvent.click(chipButtons()[0]!)
    await waitFor(() => expect(chipButtons()).toHaveLength(1))
    await waitFor(() => expect(document.activeElement).toBe(chipButtons()[0]))
    expect(getByTestId(`${TESTID}__applied`).textContent).toContain('Solution: Build')

    await userEvent.click(chipButtons()[0]!)
    await waitFor(() => expect(document.activeElement).toBe(getByTestId(`${TESTID}__filter`)))
  })

  it('sets the no-match title one level under the band title', () => {
    const { getByRole } = band({ items: [] })

    expect(getByRole('heading', { level: 3, name: EMPTY.emptyTitle })).toBeInTheDocument()
  })

  it('searches the options only of a select with more than seven', async () => {
    const long = {
      id: 'product',
      label: 'Product',
      allLabel: 'All products',
      options: [
        'Cache',
        'DNS',
        'Firewall',
        'Functions',
        'Observe',
        'Routing',
        'SQL',
        'Storage'
      ].map((value) => ({ value, label: value }))
    }
    band({ facets: [facets[0], long] })

    await userEvent.click(screen.getByRole('combobox', { name: 'Industry' }))
    expect(screen.queryByRole('textbox', { name: 'Search industry' })).toBeNull()
    await userEvent.keyboard('{Escape}')

    await userEvent.click(screen.getByRole('combobox', { name: 'Product' }))
    expect(await screen.findByRole('textbox', { name: 'Search product' })).toBeInTheDocument()
  })

  it('seeds a facet from the URL query only when seedFromQuery is set', async () => {
    const before = window.location.href
    window.history.replaceState(null, '', '?industry=Media')
    try {
      const off = band()
      await Promise.resolve()
      expect(cardNames(off.getByRole)).toHaveLength(items.length)
      off.unmount()

      const { getByRole } = band({ seedFromQuery: true })
      await waitFor(() => expect(cardNames(getByRole)).toEqual([cardName('Exame')]))
    } finally {
      window.history.replaceState(null, '', before)
    }
  })

  it('names every card with the words it shows, so speech input reaches it', async () => {
    const { getByRole } = band()
    const results = await axe.run(getByRole('list', { name: LIST }), {
      runOnly: { type: 'rule', values: ['label-content-name-mismatch'] }
    })
    expect(results.violations).toEqual([])
    expect(results.passes.map((rule) => rule.id)).toContain('label-content-name-mismatch')
  })

  it('opens a _blank story in a new tab and says so in its name', () => {
    const { getByRole } = band({ items: [{ ...items[0], target: '_blank' }, items[1]] })

    const link = getByRole('link', { name: `${cardName('GPA')} (opens in a new tab)` })
    expect(link.getAttribute('target')).toBe('_blank')
    expect(link.getAttribute('rel')).toBe('noopener noreferrer')
    expect(getByRole('link', { name: cardName('Axur') }).hasAttribute('target')).toBe(false)
  })

  it('omits the toolbar when there is no search and no facet', () => {
    const { queryByRole } = band({ searchPlaceholder: '', searchAriaLabel: '', facets: [] })

    expect(queryByRole('search')).toBeNull()
  })

  it('renders the empty state when there are no stories', () => {
    const { getByText } = band({ items: [] })

    expect(getByText(EMPTY.emptyTitle)).toBeInTheDocument()
  })

  it('hides the search and the filters when no story is published', () => {
    const { queryByRole } = band({ items: [] })

    expect(queryByRole('search')).toBeNull()
  })

  it('has no a11y violations', async () => {
    const { container } = band()

    await expectNoA11yViolations(container)
  })

  it('has no a11y violations in the empty state', async () => {
    const { container } = band({ items: [] })

    await expectNoA11yViolations(container)
  })
})
