import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import { expectNoA11yViolations } from '../../../test/axe'
import StatsBand from './stats-band.vue'

const TESTID = 'sections-stats-band'

const items = [
  { value: '100', suffix: 'ms', label: 'Median response, worldwide' },
  { prefix: '+', value: '3k', label: 'ASNs directly connected to Azion' },
  { value: '99.99', suffix: '%', label: 'Availability, contractual' }
]

const band = (props: Record<string, unknown> = {}) =>
  render(StatsBand, { props: { items, ...props } })

describe('StatsBand', () => {
  it('renders the band under the default testid', () => {
    const { getByTestId } = band()

    expect(getByTestId(TESTID)).toBeInTheDocument()
  })

  it('lets a consumer data-testid win over the fallback', () => {
    const { getByTestId, queryByTestId } = render(StatsBand, {
      props: { items },
      attrs: { 'data-testid': 'network-stats' }
    })

    expect(getByTestId('network-stats')).toBeInTheDocument()
    expect(queryByTestId(TESTID)).toBeNull()
  })

  it('renders one figure per item, in order, with its value and caption', () => {
    const { container } = band()

    const figures = Array.from(container.querySelectorAll('figure'))
    expect(figures).toHaveLength(items.length)
    figures.forEach((figure, index) => {
      const item = items[index]
      expect(figure.textContent).toContain(item.value)
      expect(figure.querySelector('figcaption')?.textContent?.trim()).toBe(item.label)
    })
  })

  it('renders the prefix and suffix beside the figure when set', () => {
    const { container } = band()

    const figures = Array.from(container.querySelectorAll('figure'))
    expect(figures[0].textContent).toContain('ms')
    expect(figures[1].textContent).toContain('+')
    expect(figures[2].textContent).toContain('%')
  })

  it('renders only the root when items is empty', () => {
    const { container, getByTestId, queryByTestId, queryByText } = band({ items: [] })

    expect(getByTestId(TESTID)).toBeInTheDocument()
    expect(queryByTestId('layout-frame-box')).toBeNull()
    expect(container.querySelectorAll('figure')).toHaveLength(0)
    expect(queryByText(items[0].label)).toBeNull()
  })

  it('renders only the root when items is omitted', () => {
    const { container, getByTestId } = render(StatsBand)

    expect(getByTestId(TESTID)).toBeInTheDocument()
    expect(container.querySelectorAll('figure')).toHaveLength(0)
  })

  it('frames the figures with a mark on all four corners', () => {
    const { container } = band()

    const frame = container.querySelector('figure')?.closest('[data-testid="layout-frame-box"]')
    expect(frame?.getAttribute('data-marks')).toBe('top-left top-right bottom-left bottom-right')
  })

  it('renders no header when title is empty', () => {
    const { queryByRole, queryByTestId } = band()

    expect(queryByRole('heading')).toBeNull()
    expect(queryByTestId('marketing-section-title')).toBeNull()
  })

  it('renders the title as the h2 with its eyebrow and description', () => {
    const { getByRole, getByText } = band({
      eyebrow: 'Partners',
      title: 'Win more deals with Azion',
      description: 'One platform for every customer project.'
    })

    expect(
      getByRole('heading', { level: 2, name: 'Win more deals with Azion' })
    ).toBeInTheDocument()
    expect(getByText('Partners')).toBeInTheDocument()
    expect(getByText('One platform for every customer project.')).toBeInTheDocument()
  })

  it('maps kind and size onto the section title', () => {
    const { getByTestId } = band({ title: 'Reach', kind: 'horizontal', size: 'large' })

    const header = getByTestId('marketing-section-title')
    expect(header.getAttribute('data-kind')).toBe('horizontal')
    expect(header.getAttribute('data-size')).toBe('large')
  })

  it('renders the primary and secondary actions as links', () => {
    const { getByRole } = band({
      title: 'Reach',
      primaryAction: {
        label: 'Explore the Marketplace',
        href: 'https://console.azion.com/marketplace',
        trailing: true,
        target: '_blank'
      },
      secondaryAction: { label: 'Read the docs', href: '/docs' }
    })

    const primary = getByRole('link', { name: 'Explore the Marketplace' })
    expect(primary.getAttribute('href')).toBe('https://console.azion.com/marketplace')
    expect(primary.getAttribute('target')).toBe('_blank')
    expect(getByRole('link', { name: 'Read the docs' }).getAttribute('href')).toBe('/docs')
  })

  it('skips an action that has no href', () => {
    const { queryByRole } = band({
      title: 'Reach',
      primaryAction: { label: 'Nowhere', href: '' }
    })

    expect(queryByRole('link')).toBeNull()
  })

  it('renders no header when items is empty, even with a title', () => {
    const { queryByRole } = band({ items: [], title: 'Reach' })

    expect(queryByRole('heading')).toBeNull()
  })

  it('has no a11y violations with a header and actions', async () => {
    const { container } = band({
      title: 'Reach',
      description: 'Figures that back the claim.',
      kind: 'horizontal',
      primaryAction: { label: 'Explore', href: '/explore', trailing: true }
    })

    await expectNoA11yViolations(container)
  })

  it('has no a11y violations with a full band', async () => {
    const { container } = band()

    await expectNoA11yViolations(container)
  })

  it('has no a11y violations with an empty band', async () => {
    const { container } = band({ items: [] })

    await expectNoA11yViolations(container)
  })
})
