import { fireEvent, render, within } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import { expectNoA11yViolations } from '../../../test/axe'
import RecognitionMarqueeSection from './recognition-marquee-section.vue'

const TESTID = 'recognition-marquee-section'
const TITLE = 'Recognized as a market leader'
const ARIA_LABEL = 'Analyst recognitions'

const items = [
  {
    text: 'Named a Leader and Fast Mover.',
    reportName: 'GigaOm Radar for Full-Stack Edge Deployments',
    date: 'May 2026',
    firmName: 'GigaOm',
    logo: '/logos/gigaom-reversed.svg',
    logoLight: '/logos/gigaom-color.svg'
  },
  {
    text: 'Recognized as a Leader in CDN.',
    reportName: 'G2 Reports',
    date: 'March 2026',
    firmName: 'G2',
    logo: '/logos/g2.svg'
  }
]

const band = (props: Record<string, unknown> = {}) =>
  render(RecognitionMarqueeSection, {
    props: { eyebrow: 'Analysts', title: TITLE, ariaLabel: ARIA_LABEL, items, ...props }
  })

const outsideCopy = (container: HTMLElement, text: string) =>
  Array.from(container.querySelectorAll('*'))
    .filter((el) => el.textContent?.trim() === text && el.children.length === 0)
    .filter((el) => el.closest('[inert]') === null)

describe('RecognitionMarqueeSection', () => {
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
    const { getByTestId, queryByTestId } = render(RecognitionMarqueeSection, {
      props: { title: TITLE, items },
      attrs: { 'data-testid': 'home-recognitions' }
    })

    expect(getByTestId('home-recognitions')).toBeInTheDocument()
    expect(queryByTestId(TESTID)).toBeNull()
  })

  it('names the section by its title', () => {
    const { getByTestId } = band()

    expect(getByTestId(TESTID).getAttribute('aria-label')).toBe(TITLE)
  })

  it('renders the title as the h2', () => {
    const { getByRole } = band()

    expect(getByRole('heading', { level: 2, name: TITLE })).toBeInTheDocument()
  })

  it('renders the strip as a region named by ariaLabel', () => {
    const { getByRole } = band()

    expect(getByRole('region', { name: ARIA_LABEL })).toHaveAttribute('tabindex', '0')
  })

  it('renders each recognition text twice, once in the duplicate copy hidden from assistive tech', () => {
    const { getAllByText, container } = band()

    for (const item of items) {
      expect(getAllByText(item.text)).toHaveLength(2)
      expect(outsideCopy(container as HTMLElement, item.text)).toHaveLength(1)
    }
  })

  it('makes the second list the inert duplicate', () => {
    const { container } = band()

    const lists = container.querySelectorAll('ul')
    expect(lists).toHaveLength(2)
    expect(lists[0]).not.toHaveAttribute('inert')
    expect(lists[1]).toHaveAttribute('inert')
  })

  it('renders each firm mark with the firm name as alt text in both copies', () => {
    const { getAllByAltText } = band()

    expect(getAllByAltText('G2')).toHaveLength(2)
    expect(getAllByAltText('GigaOm')).toHaveLength(4)
  })

  it('renders only the section when items is empty', () => {
    const { getByTestId, queryByRole, queryAllByRole } = render(RecognitionMarqueeSection, {
      props: { title: TITLE, ariaLabel: ARIA_LABEL, items: [] }
    })

    expect(getByTestId(TESTID)).toBeInTheDocument()
    expect(queryByRole('region', { name: ARIA_LABEL })).toBeNull()
    expect(queryAllByRole('heading')).toHaveLength(0)
  })

  it('renders only the section when items is omitted', () => {
    const { getByTestId, queryAllByRole } = render(RecognitionMarqueeSection)

    expect(getByTestId(TESTID)).toBeInTheDocument()
    expect(queryAllByRole('heading')).toHaveLength(0)
  })

  it('offers a pause control that holds the loop and resumes it', async () => {
    const { container, getByRole } = band()
    const track = container.querySelector('ul')?.parentElement as HTMLElement

    const control = getByRole('button', { name: 'Pause scrolling' })
    expect(track).not.toHaveAttribute('data-paused')
    await fireEvent.click(control)
    expect(track).toHaveAttribute('data-paused')
    expect(getByRole('button', { name: 'Resume scrolling' })).toBe(control)
    await fireEvent.click(control)
    expect(track).not.toHaveAttribute('data-paused')
  })

  it('draws an item tag over its quote and no tag when it has none', () => {
    const { getAllByText } = band({
      items: [{ ...items[0], tag: 'Recognition' }, items[1]]
    })

    expect(getAllByText('Recognition')).toHaveLength(2)
    expect(outsideCopy(document.body, 'Recognition')).toHaveLength(1)
  })

  it('links an item action in the visible copy and keeps the duplicate out of the tab order', () => {
    const { container } = band({
      items: [
        { ...items[0], action: { label: 'Read the report', href: 'https://example.com/report' } },
        items[1]
      ]
    })

    const links = Array.from(container.querySelectorAll('a[href="https://example.com/report"]'))
    expect(links).toHaveLength(2)
    expect(links[0].closest('[inert]')).toBeNull()
    expect(links[1].closest('[inert]')).not.toBeNull()
    ;(links[1] as HTMLElement).focus()
    expect(document.activeElement).not.toBe(links[1])
    ;(links[0] as HTMLElement).focus()
    expect(document.activeElement).toBe(links[0])
  })

  it('renders no button for an item action without a label or a link', () => {
    const buttons = (props: Record<string, unknown>) => {
      const { container, unmount } = band(props)
      const count = container.querySelectorAll('[data-testid="button"]').length
      unmount()
      return count
    }

    expect(
      buttons({
        items: [
          { ...items[0], action: { label: '', href: '' } },
          { ...items[1], action: { label: 'Talk to sales', href: '' } }
        ]
      })
    ).toBe(buttons({ items }))
  })

  it('names a new-tab action as opening a new tab', () => {
    const { container } = band({
      items: [
        {
          ...items[0],
          action: {
            label: 'Read the report',
            href: 'https://example.com/report',
            target: '_blank',
            trailing: true
          }
        }
      ]
    })

    const visibleCopy = container.querySelector('ul:not([inert])') as HTMLElement
    const link = within(visibleCopy).getByRole('link', { name: /Read the report/ })
    expect(link).toHaveAttribute('target', '_blank')
    expect(link.getAttribute('aria-label')).not.toBe('Read the report')
  })

  it('has no a11y violations with a tag and an action', async () => {
    const { container } = band({
      items: [
        {
          ...items[0],
          tag: 'Recognition',
          action: { label: 'Read the report', href: 'https://example.com/report', trailing: true }
        },
        items[1]
      ]
    })

    await expectNoA11yViolations(container)
  })

  it('has no a11y violations with a full band', async () => {
    const { container } = band()

    await expectNoA11yViolations(container)
  })
})
