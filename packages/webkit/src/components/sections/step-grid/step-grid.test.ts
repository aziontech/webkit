import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import { expectNoA11yViolations } from '../../../test/axe'
import StepGrid from './step-grid.vue'

const TESTID = 'sections-step-grid'

const items = [
  { title: 'Apply', description: 'Fill out the partner form with your company and your software.' },
  {
    title: 'Integrate',
    description: 'Build or adapt your template or function for the Azion Platform.'
  },
  {
    title: 'Create your offer',
    description: 'Choose how you charge, from free to consumption based.'
  },
  { title: 'Launch and sell', description: 'Your listing goes live in Azion Console.' }
]

const title = 'How to publish on Azion Marketplace'

const grid = (props: Record<string, unknown> = {}) =>
  render(StepGrid, { props: { items, ...props } })

describe('StepGrid', () => {
  it('renders the band under the default testid', () => {
    const { getByTestId } = grid()

    expect(getByTestId(TESTID)).toBeInTheDocument()
  })

  it('lets a consumer data-testid win over the fallback', () => {
    const { getByTestId, queryByTestId } = render(StepGrid, {
      props: { items },
      attrs: { 'data-testid': 'marketplace-steps' }
    })

    expect(getByTestId('marketplace-steps')).toBeInTheDocument()
    expect(queryByTestId(TESTID)).toBeNull()
  })

  it('renders the root as a section named by the title with the anchor as its id', () => {
    const { getByRole } = grid({ title, anchor: 'how-to-publish' })

    const region = getByRole('region', { name: title })
    expect(region.tagName).toBe('SECTION')
    expect(region.getAttribute('id')).toBe('how-to-publish')
  })

  it('sets no id when anchor is empty', () => {
    const { getByTestId } = grid()

    expect(getByTestId(TESTID).hasAttribute('id')).toBe(false)
  })

  it('renders one article per item, in order, numbered from 01', () => {
    const { container } = grid()

    const articles = Array.from(container.querySelectorAll('article'))
    expect(articles).toHaveLength(items.length)
    articles.forEach((article, index) => {
      const number = String(index + 1).padStart(2, '0')
      expect(article.textContent).toContain(number)
      expect(article.textContent).toContain(items[index].title)
      expect(article.textContent).toContain(items[index].description)
      expect(article.textContent!.indexOf(number)).toBeLessThan(
        article.textContent!.indexOf(items[index].title)
      )
    })
  })

  it('renders each step title as an h3', () => {
    const { getAllByRole } = grid()

    const headings = getAllByRole('heading', { level: 3 })
    expect(headings.map((heading) => heading.textContent?.trim())).toEqual(
      items.map((item) => item.title)
    )
  })

  it('renders the title as the h2 with its eyebrow and description', () => {
    const { getByRole, getByText } = grid({
      title,
      eyebrow: 'Partners',
      description: 'Fill out one form.'
    })

    expect(getByRole('heading', { level: 2, name: title })).toBeInTheDocument()
    expect(getByText('Partners')).toBeInTheDocument()
    expect(getByText('Fill out one form.')).toBeInTheDocument()
  })

  it('renders no header when title is empty', () => {
    const { queryByRole } = grid()

    expect(queryByRole('heading', { level: 2 })).toBeNull()
  })

  it('renders the action as a link with its href and target', () => {
    const { getByRole } = grid({
      title,
      primaryAction: { label: 'Become a partner', href: '#apply', trailing: true, target: '_blank' }
    })

    const link = getByRole('link', { name: 'Become a partner' })
    expect(link.getAttribute('href')).toBe('#apply')
    expect(link.getAttribute('target')).toBe('_blank')
  })

  it('renders no action without primaryAction', () => {
    const { queryByRole } = grid({ title })

    expect(queryByRole('link')).toBeNull()
  })

  it('renders no action when it has no href', () => {
    const { queryByRole } = grid({ title, primaryAction: { label: 'Nowhere', href: '' } })

    expect(queryByRole('link')).toBeNull()
  })

  it('renders nothing inside the root when items is empty', () => {
    const { container, getByTestId, queryByRole } = grid({
      items: [],
      title,
      primaryAction: { label: 'Become a partner', href: '#apply' }
    })

    expect(getByTestId(TESTID).children).toHaveLength(0)
    expect(container.querySelectorAll('article')).toHaveLength(0)
    expect(queryByRole('heading')).toBeNull()
    expect(queryByRole('link')).toBeNull()
  })

  it('renders nothing inside the root when items is omitted', () => {
    const { getByTestId } = render(StepGrid)

    expect(getByTestId(TESTID).children).toHaveLength(0)
  })

  it('has no a11y violations with a header and action', async () => {
    const { container } = grid({
      title,
      description: 'Fill out one form.',
      primaryAction: { label: 'Become a partner', href: '#apply', trailing: true }
    })

    await expectNoA11yViolations(container)
  })

  it('has no a11y violations without a header', async () => {
    const { container } = grid()

    await expectNoA11yViolations(container)
  })
})
