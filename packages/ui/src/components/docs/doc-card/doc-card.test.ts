import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import Default from '../../../../examples/doc-card/default.vue'
import External from '../../../../examples/doc-card/external.vue'
import WithActions from '../../../../examples/doc-card/with-actions.vue'
import WithEyebrow from '../../../../examples/doc-card/with-eyebrow.vue'
import WithoutLink from '../../../../examples/doc-card/without-link.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import DocCard from './doc-card.vue'

// contributing/rules/testing.md: Vitest browser mode (real Chromium) loads NO Tailwind, so the
// cell ring, the hover fill and the glyph travel emit nothing here. Those belong to the
// visual gate. What is real without CSS is the part that decides the card's semantics: which
// ROOT ELEMENT it renders (anchor vs block, driven by `href`), the link attributes, the
// external-destination affordance, and the testid contract.

describe('DocCard', () => {
  describe('rendering & testid', () => {
    it('says a target="_blank" card opens in a new tab', () => {
      const { getByRole } = render(DocCard, {
        props: { title: 'Functions', href: 'https://example.com/functions', target: '_blank' }
      })
      expect(getByRole('link', { name: /Functions ?\(opens in a new tab\)/ })).toBeInTheDocument()
    })

    it('renders the title and copy with the derived testid', () => {
      const { getByTestId, getByText } = render(DocCard, {
        props: { title: 'Applications' },
        slots: { default: 'Serve at the edge.' }
      })
      expect(getByTestId('doc-card')).toBeInTheDocument()
      expect(getByText('Applications')).toBeInTheDocument()
      expect(getByText('Serve at the edge.')).toBeInTheDocument()
    })

    it('lets a consumer-supplied data-testid win', () => {
      const { getByTestId, queryByTestId } = render(DocCard, {
        attrs: { 'data-testid': 'products-edge-app' },
        props: { title: 'T' }
      })
      expect(getByTestId('products-edge-app')).toBeInTheDocument()
      expect(queryByTestId('doc-card')).not.toBeInTheDocument()
    })

    it('falls back to the label prop when the slot is empty', () => {
      const { getByText } = render(DocCard, { props: { title: 'T', label: 'Fallback copy.' } })
      expect(getByText('Fallback copy.')).toBeInTheDocument()
    })

    it('renders the eyebrow only when one is given', () => {
      const without = render(DocCard, { props: { title: 'T' } })
      expect(without.queryByText('Azion CLI')).not.toBeInTheDocument()
      const withEyebrow = render(DocCard, { props: { title: 'T', eyebrow: 'Azion CLI' } })
      expect(withEyebrow.getByText('Azion CLI')).toBeInTheDocument()
    })
  })

  describe('the root element switches on href', () => {
    it('is an anchor carrying the destination when href is set', () => {
      const { getByTestId } = render(DocCard, {
        props: { title: 'T', href: '/docs/applications' }
      })
      const root = getByTestId('doc-card')
      expect(root.tagName).toBe('A')
      expect(root.getAttribute('href')).toBe('/docs/applications')
    })

    it('is a non-interactive block when href is empty', () => {
      const { getByTestId } = render(DocCard, { props: { title: 'T' } })
      const root = getByTestId('doc-card')
      expect(root.tagName).not.toBe('A')
      expect(root.hasAttribute('href')).toBe(false)
    })
  })

  describe('actions', () => {
    it('keeps the controls out of the link: the title is the link and the root a block', async () => {
      const { getByTestId, getByRole, container } = render(WithActions)
      expect(getByTestId('doc-card').tagName).toBe('DIV')
      const link = getByRole('link', { name: 'Applications' })
      expect(link).toHaveAttribute('href', '/docs/applications')
      const button = getByRole('button', { name: 'Copy prompt' })
      expect(getByTestId('doc-card__actions')).toContainElement(button)
      expect(link.contains(button)).toBe(false)
      await expectNoA11yViolations(container)
    })

    it('stretches the title link over the card only while the card holds actions', () => {
      const withActions = render(WithActions)
      expect(withActions.getByRole('link', { name: 'Applications' })).toHaveAttribute(
        'data-stretched'
      )
      withActions.unmount()

      const linked = render(DocCard, { props: { title: 'T', href: '/x' } })
      expect(linked.getByTestId('doc-card__title')).not.toHaveAttribute('data-stretched')
      linked.unmount()

      const plain = render(DocCard, { props: { title: 'T' }, slots: { actions: 'Copy' } })
      expect(plain.getByTestId('doc-card__title')).not.toHaveAttribute('data-stretched')
    })

    it('has no link when href is empty', () => {
      const { queryByRole, getByText } = render(DocCard, {
        props: { title: 'T' },
        slots: { actions: 'Copy' }
      })
      expect(queryByRole('link')).toBeNull()
      expect(getByText('Copy')).toBeInTheDocument()
    })
  })

  describe('leaving the documentation', () => {
    it('adds rel=noopener noreferrer for an explicit new tab', () => {
      const { getByTestId } = render(DocCard, {
        props: { title: 'T', href: 'https://github.com/aziontech', target: '_blank' }
      })
      const root = getByTestId('doc-card')
      expect(root.getAttribute('target')).toBe('_blank')
      expect(root.getAttribute('rel')).toBe('noopener noreferrer')
    })

    it('does not add rel for an in-site destination', () => {
      const { getByTestId } = render(DocCard, { props: { title: 'T', href: '/docs/x' } })
      expect(getByTestId('doc-card').hasAttribute('rel')).toBe(false)
    })
  })

  describe('call to action', () => {
    it('renders the link row only when linkLabel is set', () => {
      const without = render(DocCard, { props: { title: 'T', href: '/x' } })
      expect(without.queryByText('Read the guide')).not.toBeInTheDocument()
      const withLink = render(DocCard, {
        props: { title: 'T', href: '/x', linkLabel: 'Read the guide' }
      })
      expect(withLink.getByText('Read the guide')).toBeInTheDocument()
    })

    it('marks a link card without linkLabel with the link glyph, so it differs from a plain card at rest', () => {
      const linked = render(DocCard, { props: { title: 'T', href: '/x' } })
      const glyph = linked.getByTestId('doc-card__link-glyph')
      expect(glyph.classList.contains('az-chevron-right')).toBe(true)
      expect(glyph.getAttribute('aria-hidden')).toBe('true')
      linked.unmount()

      const external = render(DocCard, { props: { title: 'T', href: 'https://example.com' } })
      const arrow = external.getByTestId('doc-card__link-glyph')
      expect(arrow.classList.contains('az-arrow-up-right')).toBe(true)
      expect(arrow.classList.contains('rtl:-scale-x-100')).toBe(true)
      external.unmount()

      const plain = render(DocCard, { props: { title: 'T' } })
      expect(plain.queryByTestId('doc-card__link-glyph')).toBeNull()
      plain.unmount()

      const labelled = render(DocCard, { props: { title: 'T', href: '/x', linkLabel: 'Open' } })
      expect(labelled.queryByTestId('doc-card__link-glyph')).toBeNull()
    })
  })

  describe('examples', () => {
    it('renders the Default example as a link closing on its call to action', () => {
      const { getByTestId, getByText } = render(Default)
      expect(getByTestId('doc-card').tagName).toBe('A')
      expect(getByText('Read the guide')).toBeInTheDocument()
    })

    it('renders the overline of the WithEyebrow example', () => {
      const { getByText } = render(WithEyebrow)
      expect(getByText('Azion CLI')).toBeInTheDocument()
    })

    it('opens the External example in a new tab behind the diagonal arrow', () => {
      const { getByTestId } = render(External)
      const root = getByTestId('doc-card')
      expect(root.getAttribute('target')).toBe('_blank')
      expect(root.getAttribute('rel')).toBe('noopener noreferrer')
    })

    it('renders the WithoutLink example as a block, not a link', () => {
      const { getByTestId } = render(WithoutLink)
      const root = getByTestId('doc-card')
      expect(root.tagName).not.toBe('A')
      expect(root.hasAttribute('href')).toBe(false)
    })
  })

  describe('accessibility', () => {
    it('has no violations on the default render', async () => {
      const { container } = render(Default)
      await expectNoA11yViolations(container)
    })

    it.each([
      ['WithEyebrow', WithEyebrow],
      ['External', External],
      ['WithoutLink', WithoutLink]
    ])('has no violations on the %s example', async (_name, Example) => {
      const { container } = render(Example)
      await expectNoA11yViolations(container)
    })
  })
})
