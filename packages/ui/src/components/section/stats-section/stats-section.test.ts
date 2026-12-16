import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import { expectNoA11yViolations } from '../../../test/axe'
import StatsSection from './stats-section.vue'

const TESTID = 'stats-section'

const items = [
  { value: '100', suffix: 'ms', label: 'Median response, worldwide' },
  { prefix: '+', value: '3k', label: 'ASNs directly connected to Azion' },
  { value: '99.99', suffix: '%', label: 'Availability, contractual' }
]

const band = (props: Record<string, unknown> = {}) =>
  render(StatsSection, { props: { items, ...props } })

describe('StatsSection', () => {
  it('sets the anchor as the band id, and no id without one', () => {
    const { getByTestId, unmount } = band({ anchor: 'band-anchor' })

    expect(getByTestId(TESTID)).toHaveAttribute('id', 'band-anchor')
    unmount()
    expect(band().getByTestId(TESTID)).not.toHaveAttribute('id')
  })

  it('renders the band under the default testid', () => {
    const { getByTestId } = band()

    expect(getByTestId(TESTID)).toBeInTheDocument()
  })

  it('lets a consumer data-testid win over the fallback', () => {
    const { getByTestId, queryByTestId } = render(StatsSection, {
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
    expect(queryByTestId('registration-frame')).toBeNull()
    expect(container.querySelectorAll('figure')).toHaveLength(0)
    expect(queryByText(items[0].label)).toBeNull()
  })

  it('renders only the root when items is omitted', () => {
    const { container, getByTestId } = render(StatsSection)

    expect(getByTestId(TESTID)).toBeInTheDocument()
    expect(container.querySelectorAll('figure')).toHaveLength(0)
  })

  it('opens on a header with the eyebrow, the title and the actions when a title is set', () => {
    const { getByRole, getByText } = band({
      eyebrow: 'Network',
      title: 'Measured on every request',
      primaryAction: {
        label: 'See the network',
        href: 'https://www.azion.com/en/products/our-network/'
      },
      secondaryAction: { label: 'Talk to sales', href: 'https://www.azion.com/en/contact-sales/' }
    })

    expect(
      getByRole('heading', { level: 2, name: 'Measured on every request' })
    ).toBeInTheDocument()
    expect(getByText('Network')).toBeInTheDocument()
    const links = [
      getByRole('link', { name: 'See the network' }),
      getByRole('link', { name: 'Talk to sales' })
    ]
    expect(links[0]).toHaveAttribute('href', 'https://www.azion.com/en/products/our-network/')
    expect(links[1]).toHaveAttribute('href', 'https://www.azion.com/en/contact-sales/')
  })

  it('draws no header and no actions without a title', () => {
    const { queryByRole } = band({
      eyebrow: 'Network',
      primaryAction: {
        label: 'See the network',
        href: 'https://www.azion.com/en/products/our-network/'
      }
    })

    expect(queryByRole('heading')).toBeNull()
    expect(queryByRole('link')).toBeNull()
  })

  it('has no a11y violations with a header', async () => {
    const { container } = band({
      eyebrow: 'Network',
      title: 'Measured on every request',
      primaryAction: {
        label: 'See the network',
        href: 'https://www.azion.com/en/products/our-network/'
      }
    })

    await expectNoA11yViolations(container)
  })

  it('frames the figures with a mark on all four corners', () => {
    const { container } = band()

    const frame = container.querySelector('figure')?.closest('[data-testid="registration-frame"]')
    expect(frame?.getAttribute('data-marks')?.split(' ')).toHaveLength(4)
  })

  it('renders the description under the title', () => {
    const { getByText } = band({
      title: 'A catalog that grows with every publisher',
      description: 'Every listing runs on the same network as the applications it serves.'
    })

    expect(
      getByText('Every listing runs on the same network as the applications it serves.')
    ).toBeInTheDocument()
  })

  it('maps titleAlign and size onto the header', () => {
    const { getByTestId } = band({ title: 'Reach', titleAlign: 'split', size: 'large' })

    const header = getByTestId('module-header')
    expect(header).toHaveAttribute('data-align', 'split')
    expect(header).toHaveAttribute('data-size', 'large')
  })

  it('centers a medium header by default', () => {
    const { getByTestId } = band({ title: 'Reach' })

    const header = getByTestId('module-header')
    expect(header).toHaveAttribute('data-align', 'center')
    expect(header).toHaveAttribute('data-size', 'medium')
  })

  it('has no a11y violations with a split header and a description', async () => {
    const { container } = band({
      title: 'Reach',
      description: 'Figures that back the claim.',
      titleAlign: 'split',
      size: 'large',
      primaryAction: { label: 'Explore', href: 'https://example.com/explore', trailing: true }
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
