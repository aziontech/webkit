import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import { expectNoA11yViolations } from '../../../test/axe'
import ComplianceLogosSection from './compliance-logos-section.vue'

const TESTID = 'compliance-logos-section'
const TITLE = 'Meet your compliance requirements'
const EYEBROW = 'Compliance'
const ARIA_LABEL = 'Compliance certifications'
const primaryAction = { label: 'See more', href: '/compliance' }

const certifications = [
  { label: 'SOC 2 & 3', badge: '/badges/soc.svg', alt: 'AICPA SOC 2 Type 2 and SOC 3 badge' },
  { label: 'PCI DSS', badge: '/badges/pci.svg', alt: 'PCI DSS badge' },
  { label: 'LGPD', badge: '/badges/lgpd.svg', alt: 'LGPD badge' }
]

const band = (props: Record<string, unknown> = {}) =>
  render(ComplianceLogosSection, {
    props: {
      eyebrow: EYEBROW,
      title: TITLE,
      ariaLabel: ARIA_LABEL,
      certifications,
      primaryAction,
      ...props
    }
  })

describe('ComplianceLogosSection', () => {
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
    const { getByTestId, queryByTestId } = render(ComplianceLogosSection, {
      props: { title: TITLE, certifications },
      attrs: { 'data-testid': 'custom-compliance' }
    })

    expect(getByTestId('custom-compliance')).toBeInTheDocument()
    expect(queryByTestId(TESTID)).toBeNull()
  })

  it('names the section with the title', () => {
    const { getByRole } = band()

    expect(getByRole('region', { name: TITLE })).toBeInTheDocument()
  })

  it('renders only the section when the title is empty', () => {
    const { getByTestId, queryByRole, queryAllByRole } = render(ComplianceLogosSection, {
      props: { certifications, primaryAction }
    })

    expect(getByTestId(TESTID)).toBeInTheDocument()
    expect(getByTestId(TESTID).hasAttribute('aria-label')).toBe(false)
    expect(queryByRole('heading', { level: 2 })).toBeNull()
    expect(queryAllByRole('img')).toHaveLength(0)
  })

  it('renders the title as the h2', () => {
    const { getByRole } = band()

    expect(getByRole('heading', { level: 2, name: TITLE })).toBeInTheDocument()
  })

  it('renders one image per certification, in order, with its alt', () => {
    const { getAllByRole } = band()

    const images = getAllByRole('img')
    expect(images.map((image) => image.getAttribute('alt'))).toEqual(
      certifications.map((certification) => certification.alt)
    )
  })

  it('renders each pill label', () => {
    const { getByText } = band()

    certifications.forEach((certification) => {
      expect(getByText(certification.label)).toBeInTheDocument()
    })
  })

  it('renders the see-more link with its href and label when the action is set', () => {
    const { getByRole } = band()

    expect(getByRole('link', { name: primaryAction.label })).toHaveAttribute(
      'href',
      primaryAction.href
    )
  })

  it('renders no link when the primary action is omitted', () => {
    const { queryByRole } = render(ComplianceLogosSection, {
      props: { title: TITLE, certifications }
    })

    expect(queryByRole('link')).toBeNull()
  })

  it('has no a11y violations with a full band', async () => {
    const { container } = band()

    await expectNoA11yViolations(container)
  })

  it('has no a11y violations without the see-more link', async () => {
    const { container } = render(ComplianceLogosSection, {
      props: { title: TITLE, certifications }
    })

    await expectNoA11yViolations(container)
  })

  it('makes the see-more cell a shared linked cell that can open a new tab', () => {
    const { getByRole } = band({ primaryAction: { ...primaryAction, target: '_blank' } })

    const link = getByRole('link', { name: 'See more (opens in a new tab)' })
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(link.className).toContain('focus-visible:before:opacity-100')
    expect(link.className).toContain('before:bg-(--bg-hover)')
  })

  it('keeps a same-tab see-more cell in the tab', () => {
    const { getByRole } = band()

    const link = getByRole('link', { name: 'See more' })
    expect(link).not.toHaveAttribute('target')
    expect(link).not.toHaveAttribute('rel')
  })
})
