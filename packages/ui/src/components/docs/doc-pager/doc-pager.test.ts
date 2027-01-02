import { fireEvent, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { defineComponent, h, nextTick } from 'vue'

import Default from '../../../../examples/doc-pager/default.vue'
import FirstPage from '../../../../examples/doc-pager/first-page.vue'
import LastPage from '../../../../examples/doc-pager/last-page.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import DocPager from './doc-pager.vue'

const PREV = { label: 'Avatar', href: '/components/avatar' }
const NEXT = { label: 'ButtonGroup', href: '/components/button-group' }

const settle = async () => {
  await nextTick()
  await nextTick()
}

const tooltipPanel = () =>
  document.body.querySelector<HTMLElement>('[data-testid="tooltip__panel"]')

afterEach(async () => {
  await settle()
})

describe('DocPager', () => {
  describe('rendering & testid', () => {
    it('renders a named nav with both arrows and the derived testids', () => {
      const { getByTestId, getByRole } = render(DocPager, { props: { previous: PREV, next: NEXT } })
      const root = getByTestId('doc-pager')
      expect(root.tagName).toBe('NAV')
      expect(root).toHaveAttribute('data-slot', 'doc-pager')
      expect(getByRole('navigation', { name: 'Previous and next pages' })).toBe(root)
      expect(getByTestId('doc-pager__previous')).toBeInTheDocument()
      expect(getByTestId('doc-pager__next')).toBeInTheDocument()
    })

    it('lets a consumer data-testid win, and the inner ids derive from it', () => {
      const { getByTestId, queryByTestId } = render(DocPager, {
        attrs: { 'data-testid': 'header-pager' },
        props: { previous: PREV, next: NEXT }
      })
      expect(getByTestId('header-pager')).toBeInTheDocument()
      expect(getByTestId('header-pager__previous')).toBeInTheDocument()
      expect(getByTestId('header-pager__next')).toBeInTheDocument()
      expect(queryByTestId('doc-pager')).not.toBeInTheDocument()
    })

    it('takes the landmark name from the aria-label attribute', () => {
      const { getByRole } = render(DocPager, {
        props: { previous: PREV, next: NEXT, ariaLabel: 'Component pages' }
      })
      expect(getByRole('navigation', { name: 'Component pages' })).toBeInTheDocument()
    })

    it('forwards a consumer class to the root nav', () => {
      const { getByTestId } = render(DocPager, { attrs: { class: 'ms-auto' } })
      expect(getByTestId('doc-pager').classList).toContain('ms-auto')
    })
  })

  describe('enabled arrows', () => {
    it('renders each side as a link named after its destination', () => {
      const { getByRole } = render(DocPager, { props: { previous: PREV, next: NEXT } })
      const prev = getByRole('link', { name: 'Previous: Avatar' })
      const next = getByRole('link', { name: 'Next: ButtonGroup' })
      expect(prev).toHaveAttribute('href', '/components/avatar')
      expect(next).toHaveAttribute('href', '/components/button-group')
      expect(prev.querySelector('i')!.className).toContain('az-arrow-left')
      expect(next.querySelector('i')!.className).toContain('az-arrow-right')
    })

    it('rewords the names with previousAriaLabel and nextAriaLabel', () => {
      const { getByRole } = render(DocPager, {
        props: {
          previous: PREV,
          next: NEXT,
          previousAriaLabel: 'Back to {title}',
          nextAriaLabel: 'On to {title}'
        }
      })
      expect(getByRole('link', { name: 'Back to Avatar' })).toBeInTheDocument()
      expect(getByRole('link', { name: 'On to ButtonGroup' })).toBeInTheDocument()
    })

    it('opens a tooltip naming the destination, and its description equals the name', async () => {
      const { getByRole } = render(DocPager, { props: { previous: PREV, next: NEXT } })
      const next = getByRole('link', { name: 'Next: ButtonGroup' })
      await fireEvent.focusIn(next)
      await settle()
      const tip = tooltipPanel()
      expect(tip).not.toBeNull()
      expect(tip!.getAttribute('role')).toBe('tooltip')
      expect(tip!.textContent).toContain('Next: ButtonGroup')
      expect(next.getAttribute('aria-describedby')).toBe(tip!.getAttribute('id'))
    })

    it('emits navigate with the event first and the page second', async () => {
      const { getByRole, emitted } = render(DocPager, { props: { previous: PREV, next: NEXT } })
      await fireEvent.click(getByRole('link', { name: 'Previous: Avatar' }))
      await fireEvent.click(getByRole('link', { name: 'Next: ButtonGroup' }))
      const calls = emitted('navigate') as [MouseEvent, typeof PREV][]
      expect(calls).toHaveLength(2)
      expect(calls[0]![0]).toBeInstanceOf(MouseEvent)
      expect(calls[0]![1]).toEqual(PREV)
      expect(calls[1]![1]).toEqual(NEXT)
    })
  })

  describe('keyboard', () => {
    it('Tab reaches the previous arrow, then the next one, and Enter follows it', async () => {
      const { getByRole, getByTestId, emitted } = render(DocPager, { props: { next: NEXT } })
      const prev = getByTestId('doc-pager__previous')
      const next = getByRole('link', { name: 'Next: ButtonGroup' })
      next.addEventListener('click', (event) => event.preventDefault())
      prev.focus()
      expect(document.activeElement).toBe(prev)
      await userEvent.keyboard('{Tab}')
      expect(document.activeElement).toBe(next)
      await userEvent.keyboard('{Enter}')
      const calls = emitted('navigate') as [MouseEvent, typeof NEXT][]
      expect(calls).toHaveLength(1)
      expect(calls[0]![1]).toEqual(NEXT)
    })
  })

  describe('a side with no neighbour', () => {
    it('keeps the previous arrow in place, disabled, with its reason, and emits nothing', async () => {
      const { getByTestId, getByRole, emitted } = render(DocPager, { props: { next: NEXT } })
      const prev = getByTestId('doc-pager__previous')
      expect(prev.tagName).toBe('BUTTON')
      expect(prev).toHaveAttribute('aria-disabled', 'true')
      expect(prev).toHaveAttribute('title', 'No previous page')
      expect(prev).not.toHaveAttribute('href')
      expect(getByRole('button', { name: 'Previous page' })).toBe(prev)
      expect(prev.closest('[data-slot="tooltip"]')).toBeNull()
      await fireEvent.click(prev)
      expect(emitted('navigate')).toBeUndefined()
      const nav = getByTestId('doc-pager')
      expect(nav.firstElementChild!.contains(prev)).toBe(true)
    })

    it('keeps the next arrow in place, disabled, with its reason', async () => {
      const { getByTestId, getByRole, emitted } = render(DocPager, { props: { previous: PREV } })
      const next = getByTestId('doc-pager__next')
      expect(next).toHaveAttribute('aria-disabled', 'true')
      expect(next).toHaveAttribute('title', 'No next page')
      expect(getByRole('button', { name: 'Next page' })).toBe(next)
      await fireEvent.click(next)
      expect(emitted('navigate')).toBeUndefined()
      expect(getByTestId('doc-pager').lastElementChild!.contains(next)).toBe(true)
    })

    it('renders both arrows disabled when there are no neighbours', () => {
      const { getByRole } = render(DocPager)
      expect(getByRole('button', { name: 'Previous page' })).toHaveAttribute(
        'aria-disabled',
        'true'
      )
      expect(getByRole('button', { name: 'Next page' })).toHaveAttribute('aria-disabled', 'true')
    })
  })

  describe('right-to-left', () => {
    it('keeps the logical order and leaves the mirroring to the stylesheet', () => {
      const InRtl = defineComponent({
        setup: () => () => h('div', { dir: 'rtl' }, [h(DocPager, { previous: PREV, next: NEXT })])
      })
      const { getByTestId, getByRole } = render(InRtl)
      const nav = getByTestId('doc-pager')
      const prev = getByRole('link', { name: 'Previous: Avatar' })
      const next = getByRole('link', { name: 'Next: ButtonGroup' })
      expect(prev.compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
      expect(nav.firstElementChild!.contains(prev)).toBe(true)
      for (const glyph of nav.querySelectorAll('i')) {
        expect(glyph.classList).toContain('rtl:-scale-x-100')
        expect(glyph.classList).not.toContain('rtl:rotate-180')
      }
    })
  })

  describe('examples', () => {
    it('renders the three examples', () => {
      const a = render(Default)
      expect(a.getAllByRole('link')).toHaveLength(2)
      a.unmount()
      const b = render(FirstPage)
      expect(b.getByRole('button', { name: 'Previous page' })).toBeInTheDocument()
      b.unmount()
      const c = render(LastPage)
      expect(c.getByRole('button', { name: 'Next page' })).toBeInTheDocument()
      c.unmount()
    })
  })

  describe('accessibility', () => {
    it('has no axe violations with both neighbours, the first page and the last page', async () => {
      const a = render(Default)
      await expectNoA11yViolations(a.container)
      a.unmount()
      const b = render(FirstPage)
      await expectNoA11yViolations(b.container)
      b.unmount()
      const c = render(LastPage)
      await expectNoA11yViolations(c.container)
      c.unmount()
    })
  })
})
