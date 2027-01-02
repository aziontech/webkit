import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import Default from '../../../../examples/doc-item/default.vue'
import External from '../../../../examples/doc-item/external.vue'
import Inert from '../../../../examples/doc-item/inert.vue'
import WithoutIcon from '../../../../examples/doc-item/without-icon.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import DocItem from './doc-item.vue'

// Browser mode loads no Tailwind — hover fill/ring/hit-area belong to the visual gate;
// asserted here: roles, anchor scope, link attributes, glyph swap, testids. The axe
// checks run on the composed stories: listitem is only valid under a list-role parent.

describe('DocItem', () => {
  describe('rendering & testid', () => {
    it('says a target="_blank" row opens in a new tab', () => {
      const { getByRole } = render(DocItem, {
        props: { title: 'Functions', href: 'https://example.com/functions', target: '_blank' }
      })
      expect(getByRole('link', { name: /^Functions ?\(opens in a new tab\)$/ })).toBeInTheDocument()
    })

    it('renders the title and copy with the derived testid', () => {
      const { getByTestId, getByText } = render(DocItem, {
        props: { title: 'Functions' },
        slots: { default: 'Build serverless applications.' }
      })
      expect(getByTestId('doc-item')).toBeInTheDocument()
      expect(getByText('Functions')).toBeInTheDocument()
      expect(getByText('Build serverless applications.')).toBeInTheDocument()
    })

    it('lets a consumer-supplied data-testid win', () => {
      const { getByTestId, queryByTestId } = render(DocItem, {
        attrs: { 'data-testid': 'related-edge-functions' },
        props: { title: 'T' }
      })
      expect(getByTestId('related-edge-functions')).toBeInTheDocument()
      expect(queryByTestId('doc-item')).not.toBeInTheDocument()
    })

    it('falls back to the label prop when the slot is empty', () => {
      const { getByText } = render(DocItem, { props: { title: 'T', label: 'Fallback copy.' } })
      expect(getByText('Fallback copy.')).toBeInTheDocument()
    })

    it('renders the leading glyph only when icon is set', () => {
      const { container } = render(DocItem, { props: { title: 'T', icon: 'az az-code' } })
      const glyph = container.querySelector('.az-code')
      expect(glyph).not.toBeNull()
      expect(glyph?.getAttribute('aria-hidden')).toBe('true')
      const without = render(DocItem, { props: { title: 'T' } })
      expect(without.container.querySelector('.az-code')).toBeNull()
    })
  })

  describe('list semantics', () => {
    it('keeps the listitem role on the shell, never on the anchor', () => {
      const { getByRole, getByTestId } = render(DocItem, {
        props: { title: 'T', href: '/docs/x' }
      })
      const shell = getByRole('listitem')
      expect(shell).toBe(getByTestId('doc-item'))
      const anchor = shell.querySelector('a')
      expect(anchor).not.toBeNull()
      expect(anchor?.getAttribute('role')).toBeNull()
    })
  })

  describe('the whole row is the link, named by its title', () => {
    it('wraps only the title in the anchor, carrying the destination', () => {
      const { container } = render(DocItem, {
        props: { title: 'SQL Database', href: '/docs/sql-database' },
        slots: { default: 'Store relational data across the network.' }
      })
      const anchor = container.querySelector('a')
      expect(anchor).not.toBeNull()
      expect(anchor?.getAttribute('href')).toBe('/docs/sql-database')
      expect(anchor?.textContent?.trim()).toBe('SQL Database')
      expect(anchor?.textContent).not.toContain('Store relational data')
    })

    it('renders no anchor and no trailing glyph when href is empty', () => {
      const { container, getByText } = render(DocItem, { props: { title: 'Rule' } })
      expect(getByText('Rule')).toBeInTheDocument()
      expect(container.querySelector('a')).toBeNull()
      expect(container.querySelector('.az-chevron-right')).toBeNull()
      expect(container.querySelector('.az-arrow-up-right')).toBeNull()
    })
  })

  describe('leaving the documentation', () => {
    it('draws the chevron for an in-documentation destination', () => {
      const { container } = render(DocItem, { props: { title: 'T', href: '/docs/x' } })
      const glyph = container.querySelector('.az-chevron-right')
      expect(glyph).not.toBeNull()
      expect(glyph?.getAttribute('aria-hidden')).toBe('true')
      expect(container.querySelector('.az-arrow-up-right')).toBeNull()
    })

    it('swaps to the diagonal arrow and adds rel=noopener noreferrer for an explicit new tab', () => {
      const { container } = render(DocItem, {
        props: { title: 'T', href: 'https://github.com/aziontech', target: '_blank' }
      })
      const arrow = container.querySelector('.az-arrow-up-right')
      expect(arrow).not.toBeNull()
      expect(arrow?.classList.contains('rtl:-scale-x-100')).toBe(true)
      expect(container.querySelector('.az-chevron-right')).toBeNull()
      const anchor = container.querySelector('a')
      expect(anchor?.getAttribute('target')).toBe('_blank')
      expect(anchor?.getAttribute('rel')).toBe('noopener noreferrer')
    })

    it('treats an absolute URL as external even in the same tab, without rel', () => {
      const { container } = render(DocItem, {
        props: { title: 'T', href: 'https://azion.com/docs' }
      })
      expect(container.querySelector('.az-arrow-up-right')).not.toBeNull()
      const anchor = container.querySelector('a')
      expect(anchor?.hasAttribute('rel')).toBe(false)
    })

    it('does not add rel for an in-site destination', () => {
      const { container } = render(DocItem, { props: { title: 'T', href: '/docs/x' } })
      expect(container.querySelector('a')?.hasAttribute('rel')).toBe(false)
    })
  })

  describe('documented examples', () => {
    it('opens a new tab behind the diagonal arrow in the External example', () => {
      const { container, getAllByTestId } = render(External)
      expect(getAllByTestId('doc-item')).toHaveLength(1)
      expect(container.querySelector('a')?.getAttribute('target')).toBe('_blank')
      expect(container.querySelector('.az-arrow-up-right')).not.toBeNull()
    })

    it('renders a row with no anchor and no trailing glyph in the Inert example', () => {
      const { container, getAllByTestId } = render(Inert)
      expect(getAllByTestId('doc-item')).toHaveLength(1)
      expect(container.querySelector('a')).toBeNull()
      expect(container.querySelector('.az-chevron-right')).toBeNull()
    })

    it('renders a linked row with no leading glyph in the WithoutIcon example', () => {
      const { container, getAllByTestId } = render(WithoutIcon)
      expect(getAllByTestId('doc-item')).toHaveLength(1)
      expect(container.querySelector('a')).not.toBeNull()
      expect(
        container.querySelector('[data-testid="doc-item"] i[class*="az-"]:not(.az-chevron-right)')
      ).toBeNull()
    })
  })

  describe('accessibility', () => {
    it('has no violations on the composed default list', async () => {
      const { container } = render(Default)
      await expectNoA11yViolations(container)
    })

    it.each([
      ['External', External],
      ['Inert', Inert],
      ['WithoutIcon', WithoutIcon]
    ])('has no violations in the %s example', async (_, example) => {
      const { container } = render(example)
      await expectNoA11yViolations(container)
    })
  })
})
