import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { nextTick, ref } from 'vue'

import Default from '../../../../examples/quote/default.vue'
import Highlight from '../../../../examples/quote/highlight.vue'
import Highlights from '../../../../examples/quote/highlights.vue'
import Markdown from '../../../../examples/quote/markdown.vue'
import Signed from '../../../../examples/quote/signed.vue'
import WithoutLogo from '../../../../examples/quote/without-logo.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import Quote from './quote.vue'

const TESTID = 'quote'

const props = {
  text: 'Magalu guarantees high availability for hundreds of global-scale applications.',
  name: 'Allan Monteiro',
  jobTitle: 'CISO & Head of Technology'
}

const logo = '/logos/magalu.svg'

describe('Quote', () => {
  it('renders the testimonial under the default testid', () => {
    const { getByTestId } = render(Quote, { props })

    expect(getByTestId(TESTID)).toBeInTheDocument()
  })

  it.each(['inline', 'signed', 'highlight'] as const)(
    'caps the %s quotation at a readable measure',
    (variant) => {
      const { container } = render(Quote, { props: { ...props, variant } })

      expect(
        container.querySelector('blockquote')?.classList.contains('max-w-(--container-2xl)')
      ).toBe(true)
    }
  )

  it('lets a consumer data-testid win over the fallback', () => {
    const { getByTestId, queryByTestId } = render(Quote, {
      props,
      attrs: { 'data-testid': 'testimonial' }
    })

    expect(getByTestId('testimonial')).toBeInTheDocument()
    expect(queryByTestId(TESTID)).toBeNull()
  })

  it('renders the quotation inside a blockquote', () => {
    const { container } = render(Quote, { props })

    expect(container.querySelector('blockquote')).toMatchTextContent(props.text)
  })

  it('lets the default slot replace the text prop', () => {
    const { container, queryByText } = render(Quote, {
      props,
      slots: { default: 'A quotation composed by the consumer.' }
    })

    expect(container.querySelector('blockquote')).toMatchTextContent(
      'A quotation composed by the consumer.'
    )
    expect(queryByText(props.text)).toBeNull()
  })

  it('attributes the quotation with the speaker and role in the figcaption', () => {
    const { container } = render(Quote, { props })
    const caption = container.querySelector('figcaption')

    expect(caption).toMatchTextContent(props.name)
    expect(caption).toMatchTextContent(props.jobTitle)
  })

  it('stacks the name and the role one step apart, as one attribution', () => {
    const { getByTestId } = render(Quote, { props })
    const lines = getByTestId('quote__name').parentElement?.classList

    expect(lines?.contains('group-data-[variant=signed]:gap-(--spacing-2xs)')).toBe(true)
    expect(lines?.contains('group-data-[variant=inline]:gap-(--spacing-2xs)')).toBe(true)
  })

  it('renders no figcaption when there is no one to attribute', () => {
    const { container } = render(Quote, { props: { text: props.text } })

    expect(container.querySelector('figcaption')).toBeNull()
  })

  it('renders no mark when logo is empty', () => {
    const { container } = render(Quote, { props })

    expect(container.querySelector('img')).toBeNull()
  })

  it('renders the mark with logoAlt as its alternative text', () => {
    const { container } = render(Quote, {
      props: { ...props, logo, logoAlt: 'Magalu' }
    })
    const mark = container.querySelector('img')

    expect(mark).toHaveAttribute('src', logo)
    expect(mark).toHaveAttribute('alt', 'Magalu')
  })

  it('falls back to the role for the alternative text when logoAlt is empty', () => {
    const { container } = render(Quote, { props: { ...props, logo } })

    expect(container.querySelector('img')).toHaveAttribute('alt', props.jobTitle)
  })

  it('has no a11y violations with a mark and an attribution', async () => {
    const { container } = render(Quote, {
      props: { ...props, logo, logoAlt: 'Magalu' }
    })

    await expectNoA11yViolations(container)
  })

  it('carries its register on the root', () => {
    const { getByTestId } = render(Quote, { props })

    expect(getByTestId(TESTID)).toHaveAttribute('data-variant', 'inline')
  })

  it('sets the speaker apart from the role in the signed register', () => {
    const { container } = render(Quote, { props: { ...props, variant: 'signed' } })
    const caption = container.querySelector('figcaption')

    expect(caption).toMatchTextContent(props.name)
    expect(caption).toMatchTextContent(props.jobTitle)
  })

  it.each(['signed', 'highlight'] as const)(
    'leads the %s register with the quotation mark and no typed quote character',
    (variant) => {
      const { getByTestId, container } = render(Quote, { props: { ...props, variant: variant } })
      const mark = getByTestId(TESTID).querySelector('svg')

      expect(mark).toBeInTheDocument()
      expect(mark).toHaveAttribute('aria-hidden', 'true')
      expect(container.querySelector('blockquote')?.textContent).not.toMatch(/["\u201c\u201d]/)
    }
  )

  it('draws no quotation mark in the inline register', () => {
    const { getByTestId } = render(Quote, { props })

    expect(getByTestId(TESTID).querySelector('svg')).toBeNull()
  })

  it('draws the likeness in the highlight register only when a photo is given', () => {
    const photo = '/people/allan.jpg'
    const without = render(Quote, { props: { ...props, variant: 'highlight' } })

    expect(without.container.querySelector('figcaption img')).toBeNull()
    without.unmount()

    const { container } = render(Quote, { props: { ...props, variant: 'highlight', photo } })

    expect(container.querySelector('figcaption img')).toHaveAttribute('src', photo)
  })

  it('lets the mark slot replace the logo image', () => {
    const { container, getByTestId } = render(Quote, {
      props: { ...props, logo },
      slots: { mark: '<span data-testid="client-mark">Magalu</span>' }
    })

    expect(getByTestId('client-mark')).toBeInTheDocument()
    expect(container.querySelector('img')).toBeNull()
  })

  it('renders a trailing control from the actions slot', () => {
    const { getByRole } = render(Quote, {
      props,
      slots: { actions: '<a href="/clients">Clients</a>' }
    })

    expect(getByRole('link', { name: 'Clients' })).toBeInTheDocument()
  })

  it('renders no trailing control when the actions slot is not passed', () => {
    const { container } = render(Quote, { props })

    expect(container.querySelector('a')).toBeNull()
  })

  it('keeps the highlighted phrases in their own spans and mutes the rest', () => {
    const highlights = ['high availability', 'global-scale applications']
    const { container } = render(Quote, { props: { ...props, highlights } })
    const quotation = container.querySelector('blockquote')
    const phrases = [...container.querySelectorAll('blockquote [data-slot="highlight"]')].map(
      (span) => span.textContent
    )

    expect(quotation).toHaveAttribute('data-highlighted')
    expect(quotation).toMatchTextContent(props.text)
    expect(phrases).toEqual(highlights)
  })

  it('renders the quotation unhighlighted when no phrase is found in the text', () => {
    const { container } = render(Quote, { props: { ...props, highlights: ['not in the quote'] } })

    expect(container.querySelector('blockquote')).not.toHaveAttribute('data-highlighted')
    expect(container.querySelector('[data-slot="highlight"]')).toBeNull()
  })

  it('ignores highlights when the default slot replaces the text', () => {
    const { container } = render(Quote, {
      props: { ...props, highlights: ['high availability'] },
      slots: { default: 'A quotation composed by the consumer.' }
    })

    expect(container.querySelector('blockquote')).not.toHaveAttribute('data-highlighted')
    expect(container.querySelector('[data-slot="highlight"]')).toBeNull()
  })

  it('has no a11y violations with highlighted phrases', async () => {
    const { container } = render(Quote, {
      props: { ...props, highlights: ['high availability'] }
    })

    await expectNoA11yViolations(container)
  })

  it('has no a11y violations in the signed register', async () => {
    const { container } = render(Quote, {
      props: { ...props, variant: 'signed', logo },
      slots: { actions: '<a href="/clients">Clients</a>' }
    })

    await expectNoA11yViolations(container)
  })

  it('has no a11y violations in the highlight register', async () => {
    const { container } = render(Quote, { props: { ...props, variant: 'highlight', logo } })

    await expectNoA11yViolations(container)
  })

  describe('slot presence', () => {
    it('follows a v-if slot that appears and disappears after mount', async () => {
      const shown = ref(false)
      const { queryByTestId } = render({
        components: { Quote },
        setup: () => ({ shown }),
        template: `<Quote text="Fast."><template v-if="shown" #mark><span data-testid="probe">Slotted</span></template></Quote>`
      })
      expect(queryByTestId('probe')).toBeNull()

      shown.value = true
      await nextTick()
      expect(queryByTestId('probe')).not.toBeNull()
      expect(queryByTestId('probe')).not.toBeNull()

      shown.value = false
      await nextTick()
      expect(queryByTestId('probe')).toBeNull()
      expect(queryByTestId('probe')).toBeNull()
    })
  })

  describe('examples', () => {
    it.each([
      ['Default', Default, 'inline'],
      ['Signed', Signed, 'signed'],
      ['Highlight', Highlight, 'highlight']
    ])('sets the register its name says in the %s example', (_, example, variant) => {
      expect(render(example).getByTestId(TESTID)).toHaveAttribute('data-variant', variant)
    })

    it('draws the likeness beside the attribution in the Highlight example', () => {
      const { container } = render(Highlight)

      expect(container.querySelector('figcaption img')).not.toBeNull()
    })

    it('renders no mark in the WithoutLogo example', () => {
      const { container } = render(WithoutLogo)

      expect(container.querySelector('img')).toBeNull()
      expect(container.querySelector('[data-testid="third-party-logo"]')).toBeNull()
    })

    it('keeps the two phrases in the default ink in the Highlights example', () => {
      const { container } = render(Highlights)
      const phrases = [...container.querySelectorAll('[data-slot="highlight"]')].map(
        (span) => span.textContent
      )

      expect(phrases).toEqual(['hundreds of storefront applications', 'no capacity planning'])
    })

    it('turns the Quote tag into a real Quote in the Markdown example', async () => {
      const { findByTestId } = render(Markdown)

      expect(await findByTestId(TESTID)).toHaveAttribute('data-variant', 'inline')
    })
  })
})
