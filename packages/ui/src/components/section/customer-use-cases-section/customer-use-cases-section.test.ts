import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import Default from '../../../../examples/customer-use-cases-section/default.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import CustomerUseCasesSection from './customer-use-cases-section.vue'

const TESTID = 'customer-use-cases-section'
const EYEBROW = 'SQL Database'
const TITLE = 'What teams use SQL Database for'
const DESCRIPTION = 'Four ways teams put vector search and SQL to work.'
const primaryAction = { label: 'Docs', href: '/docs', trailing: true }

const items = [
  {
    icon: 'az az-comments',
    title: 'RAG Applications',
    description: 'Build topic-specific chatbots with the data stored in SQL Database.'
  },
  {
    icon: 'az az-search',
    title: 'Search Applications',
    description: 'Power search with vector similarity queries on stored embeddings.'
  },
  {
    icon: 'az az-chart-line',
    title: 'Analytics',
    description: 'Run aggregations close to the user without leaving the edge.'
  }
]

const band = (props: Record<string, unknown> = {}) =>
  render(CustomerUseCasesSection, {
    props: {
      eyebrow: EYEBROW,
      title: TITLE,
      description: DESCRIPTION,
      primaryAction,
      items,
      ...props
    }
  })

describe('CustomerUseCasesSection', () => {
  it('renders the band under the default testid', () => {
    const { getByTestId } = band()

    expect(getByTestId(TESTID)).toBeInTheDocument()
  })

  it('sets the anchor as the band id', () => {
    const { getByTestId } = render(CustomerUseCasesSection, {
      props: { title: TITLE, items, anchor: 'band' }
    })
    expect(getByTestId(TESTID)).toHaveAttribute('id', 'band')
  })

  it('lets a consumer data-testid win over the fallback', () => {
    const { getByTestId, queryByTestId } = render(CustomerUseCasesSection, {
      props: { title: TITLE, items },
      attrs: { 'data-testid': 'sql-customer-use-cases' }
    })

    expect(getByTestId('sql-customer-use-cases')).toBeInTheDocument()
    expect(queryByTestId(TESTID)).toBeNull()
  })

  it('renders the title as the h2 that names the section', () => {
    const { getByRole, getByTestId } = band()

    const heading = getByRole('heading', { level: 2, name: TITLE })
    expect(heading.id).not.toBe('')
    expect(getByTestId(TESTID).getAttribute('aria-labelledby')).toBe(heading.id)
  })

  it('leaves the section unnamed when no title is set', () => {
    const { getByTestId, queryByRole } = render(CustomerUseCasesSection, { props: { items } })

    expect(queryByRole('heading', { level: 2 })).toBeNull()
    expect(getByTestId(TESTID).hasAttribute('aria-labelledby')).toBe(false)
  })

  it('renders one h3 per item, in order', () => {
    const { getAllByRole } = band()

    expect(
      getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent?.trim())
    ).toEqual(items.map((item) => item.title))
  })

  it('renders the primary action as a link to its href', () => {
    const { getByRole } = band()

    expect(getByRole('link', { name: primaryAction.label })).toHaveAttribute(
      'href',
      primaryAction.href
    )
  })

  it('renders no link when the primary action is omitted', () => {
    const { queryByRole } = render(CustomerUseCasesSection, { props: { title: TITLE, items } })

    expect(queryByRole('link')).toBeNull()
  })

  it('renders an item with an href as a link to it, and the rest as plain cells', () => {
    const linked = { ...items[0], href: '/marketplace' }
    const { getAllByRole } = band({ primaryAction: undefined, items: [linked, ...items.slice(1)] })

    const links = getAllByRole('link')
    expect(links).toHaveLength(1)
    expect(links[0]).toHaveAttribute('href', linked.href)
    expect(links[0]!.textContent).toContain(linked.title)
  })

  it('has no a11y violations with a linked item', async () => {
    const { container } = band({
      items: [{ ...items[0], href: '/marketplace' }, ...items.slice(1)]
    })

    await expectNoA11yViolations(container)
  })

  it('renders only the section when items is empty', () => {
    const { getByTestId, queryAllByRole, queryByRole, queryByTestId } = render(
      CustomerUseCasesSection,
      {
        props: {
          eyebrow: EYEBROW,
          title: TITLE,
          description: DESCRIPTION,
          primaryAction,
          items: []
        }
      }
    )

    expect(getByTestId(TESTID)).toBeInTheDocument()
    expect(queryByRole('heading', { level: 2 })).toBeNull()
    expect(queryAllByRole('heading', { level: 3 })).toHaveLength(0)
    expect(queryByTestId('registration-frame')).toBeNull()
  })

  it('renders only the section when items is omitted', () => {
    const { getByTestId, queryAllByRole } = render(CustomerUseCasesSection)

    expect(getByTestId(TESTID)).toBeInTheDocument()
    expect(queryAllByRole('heading')).toHaveLength(0)
  })

  it('has no a11y violations with a full band', async () => {
    const { container } = band()

    await expectNoA11yViolations(container)
  })

  it('has no a11y violations with an empty band', async () => {
    const { container } = render(CustomerUseCasesSection, { props: { title: TITLE, items: [] } })

    await expectNoA11yViolations(container)
  })

  it('marks the eyebrow with the // prefix of every section header (EB-1)', () => {
    const { getByTestId } = band()
    const eyebrow = getByTestId(TESTID).querySelector('[data-testid$="eyebrow"]') as HTMLElement

    expect(eyebrow.textContent).toContain('SQL Database')
    expect(eyebrow.textContent?.trim().startsWith('//')).toBe(true)
  })

  it('opens the example with a whole sentence, not a lead-in to nothing', () => {
    const { getByText } = render(Default)

    const description = getByText(/vector search and SQL/)
    expect(description.textContent?.trim()).toMatch(/\.$/)
  })

  it('opens a new-tab action in a new tab and says so', () => {
    const { getByRole } = band({ primaryAction: { ...primaryAction, target: '_blank' } })

    const link = getByRole('link', { name: 'Docs (opens in a new tab)' })
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })
})
