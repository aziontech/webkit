import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import Default from '../../../../examples/logo-wall-section/default.vue'
import QuoteBand from '../../../../examples/logo-wall-section/quote-band.vue'
import QuoteHighlight from '../../../../examples/logo-wall-section/quote-highlight.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import LogoWallSection from './logo-wall-section.vue'

const TESTID = 'logo-wall-section'
const TITLE = "Trusted by the world's largest banks"
const quote = {
  text: 'Azion delivered the protection we needed.',
  name: 'Priya Patel',
  jobTitle: 'Information security manager at Zoop',
  logo: '/logos/zoop.svg',
  logoAlt: 'Zoop'
}
const primaryAction = {
  label: 'Read the case study',
  href: '/success-case/zoop',
  trailing: true,
  target: '_blank' as const
}
// A `_blank` action announces the new tab in its name (A7-R5-4).
const PRIMARY_NAME = `${primaryAction.label} (opens in a new tab)`

const logos = [
  { name: 'Magalu', logo: '/logos/magalu.svg', href: '/success-case/magalu' },
  {
    name: 'Banco',
    logo: '/logos/banco.svg',
    logoTreatment: 'monochrome' as const,
    href: '/success-case/banco'
  },
  {
    name: 'Agibank',
    logo: '/logos/agibank-reversed.svg',
    logoLight: '/logos/agibank-color.svg',
    href: '/success-case/agibank'
  }
]

const band = (props: Record<string, unknown> = {}) =>
  render(LogoWallSection, {
    props: {
      eyebrow: 'Customers',
      title: TITLE,
      ariaLabel: 'Companies on Azion',
      logos,
      quote,
      primaryAction,
      ...props
    }
  })

describe('LogoWallSection', () => {
  it('renders the band under the default testid', () => {
    const { getByTestId } = band()

    expect(getByTestId(TESTID)).toBeInTheDocument()
  })

  it('lets a consumer data-testid win over the fallback', () => {
    const { getByTestId, queryByTestId } = render(LogoWallSection, {
      props: { title: TITLE, logos },
      attrs: { 'data-testid': 'customers-band' }
    })

    expect(getByTestId('customers-band')).toBeInTheDocument()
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

  it('renders one mark image per logo, named by its client', () => {
    const { getByRole } = band()

    expect(getByRole('img', { name: 'Magalu' }).querySelector('img')).toHaveAttribute(
      'src',
      '/logos/magalu.svg'
    )
    expect(getByRole('img', { name: 'Banco' }).querySelector('img')).toHaveAttribute(
      'src',
      '/logos/banco.svg'
    )
  })

  it('reflects logoTreatment on the mark, defaulting to color', () => {
    const { getByRole } = band()

    expect(getByRole('img', { name: 'Magalu' })).toHaveAttribute('data-treatment', 'color')
    expect(getByRole('img', { name: 'Banco' })).toHaveAttribute('data-treatment', 'monochrome')
  })

  it('renders two theme images for a logo with logoLight, announced once', () => {
    const { getAllByRole } = band()

    const marks = getAllByRole('img', { name: 'Agibank' })
    expect(marks).toHaveLength(1)
    expect(marks[0]).toHaveAttribute('data-route', 'pair')
    expect(
      Array.from(marks[0].querySelectorAll('img')).map((file) => file.getAttribute('src'))
    ).toEqual(['/logos/agibank-reversed.svg', '/logos/agibank-color.svg'])
  })

  it('draws a monochrome treatment in the theme ink and pins a knockout mark black', () => {
    const { getByRole } = band({
      logos: [
        ...logos,
        { name: 'Itau', logo: '/logos/itau.svg', logoTreatment: 'knockout', href: '/itau' }
      ]
    })

    expect(getByRole('img', { name: 'Banco' })).toHaveAttribute('data-variant', 'monochrome')
    expect(getByRole('img', { name: 'Itau' })).toHaveAttribute('data-variant', 'knockout')
  })

  it('takes the registry artwork of a single-file mark', () => {
    const { getByRole } = band({
      logos: [{ name: 'Gpa', logo: '/logos/gpa.svg', artwork: 'dark', href: '/gpa' }]
    })

    const mark = getByRole('img', { name: 'Gpa' })
    expect(mark).toHaveAttribute('data-route', 'single')
    expect(mark).toHaveAttribute('data-artwork', 'dark')
  })

  it('draws the quote mark as a light/dark pair when logoLight is set', () => {
    const { getByRole } = band({
      quote: { ...quote, logo: '/logos/zoop-dark.svg', logoLight: '/logos/zoop-light.svg' }
    })

    const mark = getByRole('img', { name: 'Zoop' })
    expect(mark).toHaveAttribute('data-route', 'pair')
  })

  it.each([
    ['Default', Default, 'Netshoes'],
    ['QuoteBand', QuoteBand, 'Agibank'],
    ['QuoteHighlight', QuoteHighlight, 'Netshoes']
  ] as const)('gives the dark mark of the %s example a reversed file', (_name, Example, client) => {
    const mark = render(Example).getByRole('img', { name: client })
    expect(mark).toHaveAttribute('data-route', 'pair')
    expect(mark.querySelector('img')?.getAttribute('src')).not.toBe(
      mark.querySelectorAll('img')[1]?.getAttribute('src')
    )
  })

  it('renders the secondary action beside the primary one', () => {
    const { getByRole } = band({
      secondaryAction: { label: 'See all customers', href: '/customers' }
    })

    expect(getByRole('link', { name: PRIMARY_NAME })).toBeInTheDocument()
    expect(getByRole('link', { name: 'See all customers' })).toHaveAttribute('href', '/customers')
  })

  it('renders the quote text and its action link', () => {
    const { getByText, getByRole } = band()

    expect(getByText(quote.text)).toBeInTheDocument()
    expect(getByRole('link', { name: PRIMARY_NAME })).toHaveAttribute('href', primaryAction.href)
  })

  it('renders no button for an action without a label or a link', () => {
    const buttons = (props: Record<string, unknown>) => {
      const { container, unmount } = band(props)
      const count = container.querySelectorAll('[data-testid="button"]').length
      unmount()
      return count
    }

    const none = buttons({ primaryAction: undefined, secondaryAction: undefined })
    expect(
      buttons({
        primaryAction: { label: '', href: '' },
        secondaryAction: { label: 'Talk to sales', href: '' }
      })
    ).toBe(none)
    expect(
      buttons({
        variant: 'quote',
        primaryAction: { label: '', href: '' },
        secondaryAction: { label: 'Talk to sales', href: '' }
      })
    ).toBe(buttons({ variant: 'quote', primaryAction: undefined, secondaryAction: undefined }))
  })

  it('renders no quote and no link when they are omitted', () => {
    const { queryByText, queryByRole } = render(LogoWallSection, {
      props: { title: TITLE, logos }
    })

    expect(queryByText(quote.text)).toBeNull()
    expect(queryByRole('link', { name: PRIMARY_NAME })).toBeNull()
  })

  it('renders only the section when logos is empty', () => {
    const { getByTestId, queryByRole, queryAllByRole } = render(LogoWallSection, {
      props: { eyebrow: 'Customers', title: TITLE, logos: [] }
    })

    expect(getByTestId(TESTID)).toBeInTheDocument()
    expect(queryByRole('heading', { level: 2 })).toBeNull()
    expect(queryAllByRole('img')).toHaveLength(0)
  })

  it('has no a11y violations with a full band', async () => {
    const { container } = band()

    await expectNoA11yViolations(container)
  })

  it('has no a11y violations with an empty band', async () => {
    const { container } = render(LogoWallSection, { props: { title: TITLE, logos: [] } })

    await expectNoA11yViolations(container)
  })

  describe('quote band', () => {
    it('renders the quote alone with no logos', () => {
      const { getByTestId, getByText } = render(LogoWallSection, {
        props: { variant: 'quote', quote, anchor: 'quote' }
      })
      const root = getByTestId(TESTID)
      expect(root).toHaveAttribute('data-variant', 'quote')
      expect(root).toHaveAttribute('id', 'quote')
      expect(getByText(quote.text)).toBeInTheDocument()
    })

    it('signs the quote band with the theme-aware company mark and both actions', () => {
      const { getByRole } = render(LogoWallSection, {
        props: {
          variant: 'quote',
          quote: { ...quote, artwork: 'light' },
          primaryAction,
          secondaryAction: { label: 'Talk to sales', href: '/contact' }
        }
      })

      expect(getByRole('img', { name: 'Zoop' })).toHaveAttribute('data-artwork', 'light')
      expect(getByRole('link', { name: 'Talk to sales' })).toHaveAttribute('href', '/contact')
    })

    it('renders nothing in the quote layout without a quote', () => {
      const { queryByTestId } = render(LogoWallSection, { props: { variant: 'quote' } })
      expect(queryByTestId(TESTID)).toBeNull()
    })

    it.each([
      ['QuoteBand', QuoteBand],
      ['QuoteHighlight', QuoteHighlight]
    ])('has no axe violations in the %s example', async (_, example) => {
      const { container } = render(example)
      await expectNoA11yViolations(container)
    })

    it.each([
      ['Default', Default, 'wall', ''],
      ['QuoteBand', QuoteBand, 'quote', 'signed'],
      ['QuoteHighlight', QuoteHighlight, 'quote', 'highlight']
    ])(
      'renders exactly the layout and register its name says in the %s example',
      (_, example, variant, register) => {
        const bands = render(example).getAllByTestId(TESTID)
        expect(bands).toHaveLength(1)
        expect(bands[0]).toHaveAttribute('data-variant', variant)
        if (register) expect(bands[0]?.querySelector(`[data-variant="${register}"]`)).not.toBeNull()
      }
    )
  })
})
