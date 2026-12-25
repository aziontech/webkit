import { fireEvent, render, waitFor } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import Default from '../../../../examples/doc-table-of-contents/default.vue'
import Nesting from '../../../../examples/doc-table-of-contents/nesting.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import DocTableOfContents from './doc-table-of-contents.vue'

// Browser mode loads no Tailwind. Rail geometry (path lengths, dash offsets) is also
// deliberately unasserted: pinning live-SVG probe numbers would trap any curve refit
// while proving nothing — both belong to the visual gate. Asserted here: entries,
// list structure, aria-current, landmark-per-group, and event payload order.

const ITEMS = [
  { id: 'deploy', text: 'Deploy an application', depth: 2 },
  { id: 'what-you-get', text: 'What you get', depth: 3 },
  { id: 'bind-a-domain', text: 'Bind a domain', depth: 2 }
]

const GROUPS = [
  {
    label: 'Repository',
    links: [{ label: 'View source', href: 'https://github.com/aziontech', icon: 'az az-github' }]
  },
  { label: 'Community', links: [{ label: 'Discord', href: 'https://discord.gg' }] }
]

describe('DocTableOfContents', () => {
  describe('rendering & testid', () => {
    it('renders every heading with the derived testid', () => {
      const { getByTestId, getByText } = render(DocTableOfContents, { props: { items: ITEMS } })
      expect(getByTestId('doc-table-of-contents')).toBeInTheDocument()
      for (const item of ITEMS) expect(getByText(item.text)).toBeInTheDocument()
    })

    it('lets a consumer-supplied data-testid win, and sub-testids derive from it', () => {
      const { getByTestId, queryByTestId } = render(DocTableOfContents, {
        attrs: { 'data-testid': 'guide-rail' },
        props: { items: ITEMS, activeKey: 'deploy', groups: GROUPS }
      })
      expect(getByTestId('guide-rail')).toBeInTheDocument()
      expect(getByTestId('guide-rail__marker')).toBeInTheDocument()
      expect(queryByTestId('doc-table-of-contents')).not.toBeInTheDocument()
    })

    it('renders its own title, and takes an override', () => {
      const dflt = render(DocTableOfContents, { props: { items: ITEMS } })
      expect(dflt.getByText('On this page')).toBeInTheDocument()

      const custom = render(DocTableOfContents, { props: { items: ITEMS, title: 'Contents' } })
      expect(custom.getByText('Contents')).toBeInTheDocument()
    })

    it('sets the rail title and the group labels as sentence-case labels, not overlines', () => {
      const { getByTestId, getByText } = render(DocTableOfContents, {
        props: { items: ITEMS, groups: GROUPS }
      })
      const root = getByTestId('doc-table-of-contents')
      for (const label of [getByText('On this page'), getByText('Repository')])
        expect(label.classList.contains('text-label-sm')).toBe(true)
      expect(root.querySelector('[class*="text-overline"]')).toBeNull()
    })

    it('renders nothing to navigate when there are no headings', () => {
      const { container } = render(DocTableOfContents)
      expect(container.querySelectorAll('li')).toHaveLength(0)
    })
  })

  describe('the active heading', () => {
    it('marks only the active entry with aria-current=location', () => {
      const { getByText } = render(DocTableOfContents, {
        props: { items: ITEMS, activeKey: 'what-you-get' }
      })
      const active = getByText('What you get').closest('a')
      const other = getByText('Deploy an application').closest('a')
      // The marker is a visual affordance; the state must not depend on seeing it.
      expect(active?.getAttribute('aria-current')).toBe('location')
      expect(other?.hasAttribute('aria-current')).toBe(false)
    })

    it('moves aria-current when the active heading changes', async () => {
      const view = render(DocTableOfContents, { props: { items: ITEMS, activeKey: 'deploy' } })
      expect(
        view.getByText('Deploy an application').closest('a')?.getAttribute('aria-current')
      ).toBe('location')

      await view.rerender({ items: ITEMS, activeKey: 'bind-a-domain' })

      expect(
        view.getByText('Deploy an application').closest('a')?.hasAttribute('aria-current')
      ).toBe(false)
      expect(view.getByText('Bind a domain').closest('a')?.getAttribute('aria-current')).toBe(
        'location'
      )
    })
  })

  describe('structure and landmarks', () => {
    it('puts the entries in a real list, as the axe list rule requires', () => {
      const { getByTestId } = render(DocTableOfContents, { props: { items: ITEMS } })
      const list = getByTestId('doc-table-of-contents').querySelector('ul')
      expect(list).not.toBeNull()
      expect(list?.querySelectorAll(':scope > li')).toHaveLength(ITEMS.length)
    })

    it('gives the outline and each complementary group its own named landmark', () => {
      const { getByTestId } = render(DocTableOfContents, {
        props: { items: ITEMS, groups: GROUPS, title: 'On this page' }
      })
      const navs = [...getByTestId('doc-table-of-contents').querySelectorAll('nav')]
      // Three landmarks, not one long list: a reader must never read "Discord" as a
      // section of the page they are on.
      expect(navs).toHaveLength(3)
      expect(navs.map((n) => n.getAttribute('aria-label'))).toEqual([
        'On this page',
        'Repository',
        'Community'
      ])
    })

    it('renders each group link as a real anchor', () => {
      const { getByText } = render(DocTableOfContents, { props: { items: ITEMS, groups: GROUPS } })
      const link = getByText('View source').closest('a')
      expect(link?.getAttribute('href')).toBe('https://github.com/aziontech')
    })

    it('says an external group link opens in a new tab', () => {
      const { getByRole } = render(DocTableOfContents, { props: { items: ITEMS, groups: GROUPS } })
      const link = getByRole('link', { name: /^View source ?\(opens in a new tab\)$/ })
      expect(link.getAttribute('target')).toBe('_blank')
      expect(link.getAttribute('rel')).toBe('noopener noreferrer')
      expect(link.querySelector('i.az-arrow-up-right')).toHaveAttribute('aria-hidden', 'true')
      expect(link.querySelector('i.az-arrow-up-right')).toHaveClass('rtl:-scale-x-100')
    })

    it('opens a mail or phone link in place, with no new-tab cue', () => {
      const { getByRole } = render(DocTableOfContents, {
        props: {
          items: ITEMS,
          groups: [
            {
              label: 'Contact',
              links: [
                { label: 'Email support', href: 'mailto:support@example.com' },
                { label: 'Call sales', href: 'tel:+15550100' }
              ]
            }
          ]
        }
      })
      for (const name of ['Email support', 'Call sales']) {
        const link = getByRole('link', { name })
        expect(link.getAttribute('target')).toBeNull()
        expect(link.getAttribute('rel')).toBeNull()
        expect(link.querySelector('i.az-arrow-up-right')).toBeNull()
      }
    })
  })

  describe('the select event', () => {
    it('emits (event, item) for the entry that was activated', async () => {
      const { getByText, emitted } = render(DocTableOfContents, {
        props: { items: ITEMS, activeKey: 'deploy' }
      })

      await fireEvent.click(getByText('What you get'))

      const calls = emitted().select as unknown[][]
      expect(calls).toHaveLength(1)
      // event-payloads.md: the DOM event is always first, the subject second.
      expect(calls[0][0]).toBeInstanceOf(MouseEvent)
      expect(calls[0][1]).toEqual(ITEMS[1])
    })

    it('does not emit for a complementary group link', async () => {
      const { getByText, emitted } = render(DocTableOfContents, {
        props: { items: ITEMS, groups: GROUPS }
      })
      await fireEvent.click(getByText('View source'))
      // The groups are peers of the outline, not entries in it.
      expect(emitted().select).toBeUndefined()
    })
  })

  describe('accessibility', () => {
    it('has no violations on the default rail', async () => {
      const { container } = render(Default)
      await expectNoA11yViolations(container)
    })

    it('has no violations with a nested outline and two groups', async () => {
      const { container } = render(Nesting)
      await expectNoA11yViolations(container)
    })
  })

  describe('hover highlight', () => {
    it('moves with translate, so the pointer never animates its top or left', async () => {
      const { getByTestId, getByText } = render(DocTableOfContents, { props: { items: ITEMS } })
      await fireEvent.pointerEnter(getByText('Bind a domain').closest('li')!)
      const highlight = getByTestId('doc-table-of-contents__highlight')
      expect(highlight.style.translate).toMatch(/px/)
      expect(highlight.style.top).toBe('')
      expect(highlight.style.left).toBe('')
    })

    it('clears the wash when keyboard focus leaves the outline', async () => {
      const { getByTestId, getByText } = render(DocTableOfContents, {
        props: { items: ITEMS, groups: GROUPS }
      })
      const highlight = getByTestId('doc-table-of-contents__highlight')
      const entry = getByText('Bind a domain').closest('a') as HTMLElement
      await fireEvent.focusIn(entry)
      expect(highlight.style.opacity).toBe('1')

      await fireEvent.focusOut(entry, { relatedTarget: getByText('Discord').closest('a') })
      expect(highlight.style.opacity).toBe('0')
    })

    it('keeps the wash while focus moves between outline entries', async () => {
      const { getByTestId, getByText } = render(DocTableOfContents, { props: { items: ITEMS } })
      const highlight = getByTestId('doc-table-of-contents__highlight')
      const first = getByText('Deploy an application').closest('a') as HTMLElement
      const next = getByText('Bind a domain').closest('a') as HTMLElement
      await fireEvent.focusIn(first)
      await fireEvent.focusOut(first, { relatedTarget: next })
      await fireEvent.focusIn(next)
      expect(highlight.style.opacity).toBe('1')
    })
  })

  describe('active marker', () => {
    it('paints no marker while no entry is active, so the round cap leaves no dot', async () => {
      const { getByTestId, rerender } = render(DocTableOfContents, { props: { items: ITEMS } })
      const marker = getByTestId('doc-table-of-contents__marker')
      expect(marker.style.opacity).toBe('0')

      await rerender({ items: ITEMS, activeKey: 'deploy' })
      await waitFor(() => expect(marker.style.opacity).toBe('1'))
    })
  })

  it('draws a level 4 entry at the level 3 step, in the text and in the rail', async () => {
    const { container, getByTestId, rerender } = render(DocTableOfContents, {
      props: { items: ITEMS }
    })
    const railWidth = () =>
      getByTestId('doc-table-of-contents__marker').closest('svg')?.getAttribute('width')
    const twoLevels = railWidth()

    await rerender({ items: [...ITEMS, { id: 'deep', text: 'Deep', depth: 4 }] })
    const depths = [...container.querySelectorAll('li')].map((entry) => entry.dataset['depth'])
    expect(depths).toEqual(['2', '3', '2', '3'])
    expect(railWidth()).toBe(twoLevels)
  })

  describe('right-to-left', () => {
    it('mirrors the rail so its depth bends follow the inline direction', () => {
      const { getByTestId } = render(DocTableOfContents, {
        props: { items: ITEMS, activeKey: 'deploy' }
      })
      const rail = getByTestId('doc-table-of-contents__marker').closest('svg')
      expect(rail?.getAttribute('class')).toContain('rtl:-scale-x-100')
    })
  })
})
