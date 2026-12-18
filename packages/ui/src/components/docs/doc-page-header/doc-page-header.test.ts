import '../../../test/reflow.css'

import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { defineComponent, h } from 'vue'

import Actions from '../../../../examples/doc-page-header/actions.vue'
import Default from '../../../../examples/doc-page-header/default.vue'
import Slots from '../../../../examples/doc-page-header/slots.vue'
import WithPager from '../../../../examples/doc-page-header/with-pager.vue'
import WithTitleTrailing from '../../../../examples/doc-page-header/with-title-trailing.vue'
import WithoutDate from '../../../../examples/doc-page-header/without-date.vue'
import WithoutMeta from '../../../../examples/doc-page-header/without-meta.vue'
import WrittenDate from '../../../../examples/doc-page-header/written-date.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import DocPageHeader, { type DocPageHeaderAction } from './doc-page-header.vue'

// contributing/rules/testing.md: a styled suite (reflow.css), so the title line's geometry and
// its overflow are real. What it checks without pixels: which regions render, the heading level,
// the date formatting (pure JS), the time element's machine-readable value, which element each
// meta entry becomes (anchor vs button), and the event payload.

const CRUMBS = [{ label: 'Docs', href: '/docs' }, { label: 'Deploy an application' }]

const META_ACTIONS: DocPageHeaderAction[] = [
  { value: 'copy', label: 'Copy as Markdown', icon: 'az az-copy', tip: 'Copy the page.' },
  { value: 'agent', label: 'Agent setup', icon: 'az az-microchip-ai', href: '/docs/agent-setup' },
  { value: 'source', label: 'Edit this page', href: 'https://example.test/edit', target: '_blank' }
]

describe('DocPageHeader', () => {
  describe('rendering & testid', () => {
    it('renders the title as the page h1 with the derived testid', () => {
      const { getByTestId } = render(DocPageHeader, { props: { title: 'Deploy an application' } })
      const root = getByTestId('doc-page-header')
      expect(root).toBeInTheDocument()
      expect(root.tagName).toBe('HEADER')
      const heading = root.querySelector('h1')
      expect(heading?.textContent?.trim()).toBe('Deploy an application')
    })

    it('lets a consumer-supplied data-testid win', () => {
      const { getByTestId, queryByTestId } = render(DocPageHeader, {
        attrs: { 'data-testid': 'deploy-masthead' },
        props: { title: 'T' }
      })
      expect(getByTestId('deploy-masthead')).toBeInTheDocument()
      expect(queryByTestId('doc-page-header')).not.toBeInTheDocument()
    })

    it('renders the deck and the breadcrumb trail', () => {
      const { getByText } = render(DocPageHeader, {
        props: { title: 'T', description: 'The deck.', breadcrumbs: CRUMBS }
      })
      expect(getByText('The deck.')).toBeInTheDocument()
      expect(getByText('Docs')).toBeInTheDocument()
    })
  })

  describe('description slot', () => {
    it('renders rich deck content over the description prop', () => {
      const { getByTestId } = render(DocPageHeader, {
        props: { title: 'T', description: 'Plain deck.' },
        slots: { description: 'Copy one with <code>npx @aziontech/ui add view/view-table</code>.' }
      })
      const deck = getByTestId('doc-page-header__description')
      expect(deck.tagName).toBe('P')
      expect(deck.querySelector('code')?.textContent).toBe('npx @aziontech/ui add view/view-table')
      expect(deck.textContent).not.toContain('Plain deck.')
    })

    it('falls back to the description prop when the slot is empty', () => {
      const { getByTestId } = render(DocPageHeader, {
        props: { title: 'T', description: 'Plain deck.' }
      })
      expect(getByTestId('doc-page-header__description').textContent?.trim()).toBe('Plain deck.')
    })

    it('renders the command of the Slots example in code', () => {
      const { getByTestId } = render(Slots)
      expect(getByTestId('doc-page-header__description').querySelector('code')).not.toBeNull()
    })
  })

  describe('optional regions close up rather than render empty', () => {
    it('omits the breadcrumb when the trail is empty', () => {
      const { queryByText } = render(DocPageHeader, { props: { title: 'T' } })
      expect(queryByText('Docs')).not.toBeInTheDocument()
    })

    it('omits the deck when there is none', () => {
      const { getByTestId } = render(DocPageHeader, { props: { title: 'T' } })
      expect(getByTestId('doc-page-header').querySelector('p')).toBeNull()
    })

    it('renders no meta line without a date or an entry', () => {
      const { getByTestId } = render(DocPageHeader, { props: { title: 'T' } })
      const root = getByTestId('doc-page-header')
      expect(root.querySelector('time')).toBeNull()
      expect(root.querySelector('[data-testid="button"]')).toBeNull()
    })

    it('marks the meta line undated when the entries stand alone', () => {
      const { getByTestId } = render(DocPageHeader, {
        props: { title: 'T', metaActions: META_ACTIONS }
      })
      const line = getByTestId('doc-page-header').querySelector('[data-undated]')
      // The attribute is what the left compensation hangs off; the offset itself is CSS,
      // which this environment does not load.
      expect(line).not.toBeNull()
      expect(line?.querySelector('time')).toBeNull()
    })

    it('drops the undated flag once there is a date', () => {
      const { getByTestId } = render(DocPageHeader, {
        props: { title: 'T', lastUpdated: '2026-06-30', metaActions: META_ACTIONS }
      })
      const root = getByTestId('doc-page-header')
      expect(root.querySelector('[data-undated]')).toBeNull()
      expect(root.querySelector('time')).not.toBeNull()
    })
  })

  describe('last updated is the authors claim, formatted in UTC', () => {
    it('formats an ISO date for reading and keeps the machine value', () => {
      const { getByTestId } = render(DocPageHeader, {
        props: { title: 'T', lastUpdated: '2026-06-30' }
      })
      const time = getByTestId('doc-page-header').querySelector('time')
      // Parsed as UTC on purpose: read as local time a bare date slips to the 29th
      // for every reader west of Greenwich.
      expect(time?.textContent?.trim()).toBe('Jun 30, 2026')
      expect(time?.getAttribute('datetime')).toBe('2026-06-30')
    })

    it('prints a non-date string alone, with no prefix and no time element', () => {
      const { getByTestId, getByText } = render(DocPageHeader, {
        props: { title: 'T', lastUpdated: 'Updated this morning' }
      })
      const root = getByTestId('doc-page-header')
      expect(root.querySelector('time')).toBeNull()
      expect(getByText('Updated this morning').textContent?.trim()).toBe('Updated this morning')
      expect(root.textContent).not.toMatch(/Last updated/i)
    })
  })

  describe('the meta line', () => {
    it('says an action that opens a new tab does so', () => {
      const { getByRole } = render(DocPageHeader, {
        props: { title: 'T', lastUpdated: '2026-06-30', metaActions: META_ACTIONS }
      })
      const edit = getByRole('link', { name: 'Edit this page (opens in a new tab)' })
      expect(edit.getAttribute('target')).toBe('_blank')
    })

    it('renders one control per entry, in reading order', () => {
      const { getByTestId } = render(DocPageHeader, {
        props: { title: 'T', lastUpdated: '2026-06-30', metaActions: META_ACTIONS }
      })
      const labels = [
        ...getByTestId('doc-page-header').querySelectorAll('[data-testid="button"]')
      ].map((control) => control.textContent?.trim())
      expect(labels).toEqual(['Copy as Markdown', 'Agent setup', 'Edit this page'])
    })

    it('makes an entry with an href a real anchor and one without a button', () => {
      const { getByText } = render(DocPageHeader, {
        props: { title: 'T', metaActions: META_ACTIONS }
      })
      // A link the reader can middle-click, copy and open in a tab — not a button that
      // navigates, which none of those gestures reach.
      const link = getByText('Agent setup').closest('a')
      expect(link?.getAttribute('href')).toBe('/docs/agent-setup')
      expect(getByText('Copy as Markdown').closest('a')).toBeNull()
      expect(getByText('Copy as Markdown').closest('button')).not.toBeNull()
    })

    it('opens an external entry in a new tab with a safe rel', () => {
      const { getByText } = render(DocPageHeader, {
        props: { title: 'T', metaActions: META_ACTIONS }
      })
      const link = getByText('Edit this page').closest('a')
      expect(link?.getAttribute('target')).toBe('_blank')
      expect(link?.getAttribute('rel')).toContain('noopener')
    })

    it('emits (event, item) when an entry is activated', async () => {
      const { getByText, emitted } = render(DocPageHeader, {
        props: { title: 'T', metaActions: META_ACTIONS }
      })

      await fireEvent.click(getByText('Copy as Markdown'))

      const calls = emitted()['action-click'] as unknown[][]
      expect(calls).toHaveLength(1)
      // event-payloads.md: the DOM event is always first, the subject second.
      expect(calls[0][0]).toBeInstanceOf(MouseEvent)
      expect(calls[0][1]).toMatchObject({ value: 'copy', label: 'Copy as Markdown' })
    })

    it('emits for a link too, so an app can route in-page', async () => {
      const { getByText, emitted } = render(DocPageHeader, {
        props: { title: 'T', metaActions: META_ACTIONS }
      })

      await fireEvent.click(getByText('Agent setup'))

      const calls = emitted()['action-click'] as unknown[][]
      expect(calls[0][1]).toMatchObject({ value: 'agent', href: '/docs/agent-setup' })
    })

    it('hides the separators from the accessibility tree', () => {
      const { getByTestId } = render(DocPageHeader, {
        props: { title: 'T', lastUpdated: '2026-06-30', metaActions: META_ACTIONS }
      })
      const separators = getByTestId('doc-page-header').querySelectorAll(
        '[data-testid="separator"]'
      )
      expect(separators.length).toBeGreaterThan(0)
      // Three announced separators on the way to three controls is noise, not structure.
      separators.forEach((rule) => expect(rule.closest('[aria-hidden="true"]')).not.toBeNull())
    })
  })

  describe('every region is a slot over its built-in', () => {
    it('replaces the built-in breadcrumb with a passed trail', () => {
      const { getByText, queryByText } = render(DocPageHeader, {
        props: { title: 'T', breadcrumbs: CRUMBS },
        slots: { breadcrumbs: '<nav aria-label="Trail"><a href="/home">Home</a></nav>' }
      })
      expect(getByText('Home')).toBeInTheDocument()
      // The prop-fed fallback is the slot's content, so passing one replaces it.
      expect(queryByText('Docs')).not.toBeInTheDocument()
    })

    it('replaces the built-in h1 with a passed title', () => {
      const { getByText, queryByText } = render(DocPageHeader, {
        props: { title: 'Deploy an application' },
        slots: { title: '<h1>Claude Code + Azion</h1>' }
      })
      expect(getByText('Claude Code + Azion')).toBeInTheDocument()
      expect(queryByText('Deploy an application')).not.toBeInTheDocument()
    })

    it('ships nothing on the title line and keeps a passed control on it', () => {
      const { getByText, getByTestId } = render(DocPageHeader, {
        props: { title: 'Deploy an application' },
        slots: { actions: '<button type="button">Ask an agent</button>' }
      })
      const row = getByTestId('doc-page-header__title').parentElement
      expect(row?.contains(getByText('Ask an agent'))).toBe(true)
      expect(row?.contains(getByTestId('doc-page-header').querySelector('h1'))).toBe(true)
    })

    it('puts details between the deck and the meta line', () => {
      const { getByTestId, getByText } = render(DocPageHeader, {
        props: { title: 'T', description: 'The deck.', lastUpdated: '2026-06-30' },
        slots: { details: '<div data-testid="facts">Terminal</div>' }
      })
      const rows = [...getByTestId('doc-page-header').children]
      const deck = rows.findIndex((row) => row.textContent?.trim() === 'The deck.')
      const facts = rows.indexOf(getByText('Terminal'))
      const meta = rows.findIndex((row) => row.querySelector('time'))
      expect(deck).toBeLessThan(facts)
      expect(facts).toBeLessThan(meta)
    })
  })

  describe('the title line with actions (OD-1217-9)', () => {
    const LONG = 'CompetitorComparisonSectionWithAVeryLongName'
    const ACTIONS = '<button type="button" style="width: 72px">Arrows</button>'

    const at390 = async (run: () => Promise<void>) => {
      await page.viewport(390, 844)
      try {
        await run()
      } finally {
        await page.viewport(414, 896)
      }
    }

    it('keeps the title and the actions on one line at 390px', async () => {
      await at390(async () => {
        const { getByTestId, getByText } = render(DocPageHeader, {
          props: { title: LONG },
          slots: { actions: ACTIONS }
        })
        const scroller = getByTestId('doc-page-header__title')
        const heading = scroller.querySelector('h1')!
        const control = getByText('Arrows')
        const lineHeight = Number.parseFloat(getComputedStyle(heading).lineHeight)
        expect(heading.getBoundingClientRect().height).toBeLessThanOrEqual(lineHeight + 1)
        const a = scroller.getBoundingClientRect()
        const b = control.getBoundingClientRect()
        expect(Math.abs(a.top + a.height / 2 - (b.top + b.height / 2))).toBeLessThanOrEqual(2)
        expect(a.right).toBeLessThanOrEqual(b.left)
        expect(b.width).toBe(72)
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(390)
      })
    })

    it('keeps room under the line for the descenders without growing the row', async () => {
      await at390(async () => {
        const { getByTestId } = render(DocPageHeader, {
          props: { title: 'Typography and spacing' },
          slots: { actions: ACTIONS }
        })
        const scroller = getByTestId('doc-page-header__title')
        const heading = scroller.querySelector('h1')!
        const style = getComputedStyle(scroller)
        expect(Number.parseFloat(style.paddingBottom)).toBeGreaterThan(0)
        expect(style.marginBottom).toBe(`-${style.paddingBottom}`)
        expect(scroller.scrollHeight).toBeLessThanOrEqual(scroller.clientHeight + 1)
        const row = scroller.parentElement!.getBoundingClientRect()
        expect(row.height).toBeLessThanOrEqual(heading.getBoundingClientRect().height + 1)
      })
    })

    it('makes an overflowing title focusable and fades its end, then its start once scrolled', async () => {
      await at390(async () => {
        const { getByTestId, rerender } = render(DocPageHeader, {
          props: { title: LONG },
          slots: { actions: ACTIONS }
        })
        const scroller = getByTestId('doc-page-header__title')
        await vi.waitFor(() => expect(scroller).toHaveAttribute('data-overflow-end'))
        expect(scroller).toHaveAttribute('tabindex', '0')
        expect(scroller).not.toHaveAttribute('data-overflow-start')
        expect(getComputedStyle(scroller).maskImage).toContain('linear-gradient')
        expect(
          getComputedStyle(scroller).getPropertyValue('--doc-page-header-title-fade-end').trim()
        ).not.toBe('0%')

        scroller.scrollLeft = 60
        scroller.dispatchEvent(new Event('scroll'))
        await vi.waitFor(() => expect(scroller).toHaveAttribute('data-overflow-start'))

        await rerender({ title: 'Button' })
        await vi.waitFor(() => expect(scroller).not.toHaveAttribute('data-overflow-end'))
        expect(scroller).not.toHaveAttribute('data-overflow-start')
        expect(scroller).not.toHaveAttribute('tabindex')
        expect(scroller.scrollLeft).toBe(0)
      })
    })

    it('scrolls the focused title with ArrowRight and ArrowLeft, natively', async () => {
      await at390(async () => {
        const { getByTestId } = render(DocPageHeader, {
          props: { title: LONG },
          slots: { actions: ACTIONS }
        })
        const scroller = getByTestId('doc-page-header__title')
        expect(scroller).toHaveAttribute('data-slot', 'doc-page-header-title')
        await vi.waitFor(() => expect(scroller).toHaveAttribute('tabindex', '0'))
        scroller.focus()
        await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}')
        let last = -1
        await vi.waitFor(
          () => {
            const now = scroller.scrollLeft
            const settled = now > 0 && now === last
            last = now
            expect(settled).toBe(true)
          },
          { interval: 100, timeout: 3000 }
        )
        const scrolled = scroller.scrollLeft
        await userEvent.keyboard('{ArrowLeft}')
        await vi.waitFor(() => expect(scroller.scrollLeft).toBeLessThan(scrolled))
      })
    })

    it('measures the same edges in right-to-left', async () => {
      await at390(async () => {
        const Rtl = defineComponent({
          render: () =>
            h('div', { dir: 'rtl' }, [
              h(
                DocPageHeader,
                { title: LONG },
                { actions: () => h('button', { type: 'button' }, 'Arrows') }
              )
            ])
        })
        const { getByTestId, getByText } = render(Rtl)
        const scroller = getByTestId('doc-page-header__title')
        await vi.waitFor(() => expect(scroller).toHaveAttribute('data-overflow-end'))
        expect(scroller).not.toHaveAttribute('data-overflow-start')
        scroller.scrollLeft = -60
        scroller.dispatchEvent(new Event('scroll'))
        await vi.waitFor(() => expect(scroller).toHaveAttribute('data-overflow-start'))
        const control = getByText('Arrows').getBoundingClientRect()
        expect(control.right).toBeLessThanOrEqual(scroller.getBoundingClientRect().left)
      })
    })

    it('keeps the title-trailing content in view before the actions while the title scrolls', async () => {
      await at390(async () => {
        const { getByTestId, getByText } = render(DocPageHeader, {
          props: { title: LONG },
          slots: { actions: ACTIONS, 'title-trailing': '<span>Preview</span>' }
        })
        const scroller = getByTestId('doc-page-header__title')
        const trailing = getByTestId('doc-page-header__title-trailing')
        await vi.waitFor(() => expect(scroller).toHaveAttribute('data-overflow-end'))
        expect(scroller.contains(trailing)).toBe(false)
        const a = scroller.getBoundingClientRect()
        const t = trailing.getBoundingClientRect()
        const b = getByText('Arrows').getBoundingClientRect()
        expect(t.width).toBeGreaterThan(0)
        expect(a.right).toBeLessThanOrEqual(t.left)
        expect(t.right).toBeLessThanOrEqual(b.left)
        expect(t.left).toBeGreaterThanOrEqual(0)
        expect(b.right).toBeLessThanOrEqual(390)
        scroller.scrollLeft = 200
        scroller.dispatchEvent(new Event('scroll'))
        await vi.waitFor(() => expect(scroller).toHaveAttribute('data-overflow-start'))
        expect(trailing.getBoundingClientRect().left).toBe(t.left)
      })
    })

    it('puts the title-trailing content right after a title that fits', async () => {
      await page.viewport(1280, 800)
      try {
        const { getByTestId, getByText } = render(DocPageHeader, {
          props: { title: 'Button' },
          slots: { actions: ACTIONS, 'title-trailing': '<span>Preview</span>' }
        })
        const heading = getByTestId('doc-page-header__title').querySelector('h1')!
        const trailing = getByTestId('doc-page-header__title-trailing').getBoundingClientRect()
        const gap = trailing.left - heading.getBoundingClientRect().right
        expect(gap).toBeGreaterThan(0)
        expect(gap).toBeLessThanOrEqual(16)
        expect(getByText('Arrows').getBoundingClientRect().left - trailing.right).toBeGreaterThan(
          100
        )
      } finally {
        await page.viewport(414, 896)
      }
    })

    it('puts the title-trailing content beside the name without the actions slot', () => {
      const { getByTestId, getByRole } = render(DocPageHeader, {
        props: { title: 'Button' },
        slots: { 'title-trailing': '<span>Preview</span>' }
      })
      const trailing = getByTestId('doc-page-header__title-trailing')
      expect(trailing.parentElement).toHaveAttribute('data-trailing')
      const heading = getByRole('heading', { level: 1 }).getBoundingClientRect()
      const box = trailing.getBoundingClientRect()
      expect(
        Math.abs(heading.top + heading.height / 2 - (box.top + box.height / 2))
      ).toBeLessThanOrEqual(2)
      expect(box.left).toBeGreaterThan(heading.right)
    })

    it('renders the WithTitleTrailing example with no violations', async () => {
      await at390(async () => {
        const { container, getByTestId, getByText } = render(WithTitleTrailing)
        expect(getByTestId('doc-page-header__title-trailing')).toContainElement(
          getByText('Preview')
        )
        await expectNoA11yViolations(container)
      })
    })

    it('leaves the title as it was without the actions slot', async () => {
      await at390(async () => {
        const { getByTestId, queryByTestId } = render(DocPageHeader, { props: { title: LONG } })
        expect(queryByTestId('doc-page-header__title')).toBeNull()
        const heading = getByTestId('doc-page-header').querySelector('h1')!
        expect(getComputedStyle(heading).whiteSpace).not.toBe('nowrap')
      })
    })

    it('renders the WithPager example with no violations', async () => {
      await at390(async () => {
        const { container, getByTestId } = render(WithPager)
        const scroller = getByTestId('doc-page-header__title')
        await vi.waitFor(() => expect(scroller).toHaveAttribute('data-overflow-end'))
        expect(getByTestId('doc-pager')).toBeInTheDocument()
        await expectNoA11yViolations(container)
      })
    })
  })

  describe('accessibility', () => {
    it('has no violations across every region this component owns', async () => {
      const { container } = render(DocPageHeader, {
        props: {
          title: 'Deploy an application',
          description: 'Go from a template to a live application.',
          breadcrumbs: CRUMBS,
          lastUpdated: '2026-06-30',
          metaActions: META_ACTIONS
        }
      })
      await expectNoA11yViolations(container)
    })

    // The masthead's own control used to be a SplitButton, whose DropdownMenu.Trigger nests a
    // real IconButton inside a span[role=button] — axe's nested-interactive, which forced
    // these three to be skipped. The meta line is plain buttons and anchors, so they run.
    it('has no violations on the default story', async () => {
      const { container } = render(Default)
      await expectNoA11yViolations(container)
    })

    it('has no violations across the belt', async () => {
      const { container } = render(Actions)
      await expectNoA11yViolations(container)
    })

    it('prints a written date alone, with no time element, in the WrittenDate example', async () => {
      const { container, getByTestId } = render(WrittenDate)
      const root = getByTestId('doc-page-header')
      expect(root.textContent).toContain('Updated this morning')
      expect(root.querySelector('time')).toBeNull()
      expect(root.querySelector('[data-testid="doc-page-header__description"]')).toBeNull()
      await expectNoA11yViolations(container)
    })

    it('starts the meta line with the entries in the WithoutDate example', async () => {
      const { container, getByTestId } = render(WithoutDate)
      const root = getByTestId('doc-page-header')
      expect(root.querySelector('time')).toBeNull()
      expect(root.querySelector('[data-undated]')).not.toBeNull()
      expect(root.querySelectorAll('button')).toHaveLength(2)
      await expectNoA11yViolations(container)
    })

    it('renders no meta line in the WithoutMeta example', async () => {
      const { container, getByTestId } = render(WithoutMeta)
      const root = getByTestId('doc-page-header')
      expect(root.querySelector('time')).toBeNull()
      expect(root.querySelector('[data-undated]')).toBeNull()
      expect(root.querySelector('button, a')).toBeNull()
      await expectNoA11yViolations(container)
    })

    it('has no violations with the title and details slots filled', async () => {
      const { container } = render(Slots)
      await expectNoA11yViolations(container)
    })
  })

  it('marks a meta action that opens a new tab with the diagonal arrow', () => {
    const { getByRole } = render(Actions)
    const source = getByRole('link', { name: /Edit this page/ })
    expect(source.querySelector('i.az-arrow-up-right')).toHaveAttribute('aria-hidden', 'true')
    expect(source.querySelector('i.az-arrow-up-right')).toHaveClass('rtl:-scale-x-100')
    const internal = getByRole('link', { name: 'Agent setup' })
    expect(internal.querySelector('i.az-arrow-up-right')).toBeNull()
  })
})
