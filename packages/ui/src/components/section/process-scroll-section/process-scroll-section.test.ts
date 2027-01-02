import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { createSSRApp, h, nextTick } from 'vue'
import { renderToString } from 'vue/server-renderer'

import Default from '../../../../examples/process-scroll-section/default.vue'
import Pinned from '../../../../examples/process-scroll-section/pinned.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import ProcessScrollSection from './process-scroll-section.vue'

const OVERFLOW_CSS =
  '[data-slot=process-scroll-section-viewport]{overflow-x:auto;width:240px}' +
  '[data-slot=process-scroll-section-viewport] ol{display:flex;width:max-content}' +
  '[data-slot=process-scroll-section-viewport] li{flex:none;width:300px}'

const withOverflow = () => {
  const style = document.createElement('style')
  style.textContent = OVERFLOW_CSS
  document.head.append(style)
  return () => style.remove()
}

const settle = async () => {
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  await nextTick()
}

describe('ProcessScrollSection', () => {
  it('carries the fallback testid and lets a consumer testid win', () => {
    const { getByTestId, unmount } = render(ProcessScrollSection, {
      props: { title: 'T', steps: [{ title: 'a', description: 'b' }] }
    })
    expect(getByTestId('process-scroll-section')).toBeInTheDocument()
    unmount()
    const custom = render(ProcessScrollSection, {
      props: { title: 'T', steps: [{ title: 'a', description: 'b' }] },
      attrs: { 'data-testid': 'custom' }
    })
    expect(custom.getByTestId('custom')).toBeInTheDocument()
  })

  it('sets the anchor as the band id on the band root', () => {
    const { getByTestId } = render(ProcessScrollSection, {
      props: { title: 'T', steps: [{ title: 'a', description: 'b' }], anchor: 'steps' }
    })
    expect(getByTestId('process-scroll-section')).toHaveAttribute('id', 'steps')
  })

  it('renders nothing without a title or steps', () => {
    const { queryByTestId } = render(ProcessScrollSection, { props: { title: 'T' } })
    expect(queryByTestId('process-scroll-section')).toBeNull()
  })

  it('lists the stages in order with their headings', () => {
    const { getByRole } = render(Default)
    const list = getByRole('list')
    expect(list.tagName).toBe('OL')
    expect([...list.querySelectorAll('h3')].map((el) => el.textContent?.trim())).toEqual([
      'Push',
      'Build',
      'Deploy',
      'Observe'
    ])
  })

  it('hides the decorative stage numbers from assistive technology', () => {
    const { getByText } = render(Default)
    expect(getByText('01').parentElement).toHaveAttribute('aria-hidden', 'true')
  })

  it('makes an overflowing row a focusable region named by the title', async () => {
    const restore = withOverflow()
    const { getByRole } = render(Default)
    await settle()
    const row = getByRole('region', { name: 'From commit to production', hidden: false })
    expect(row).toHaveAttribute('tabindex', '0')
    await userEvent.tab()
    expect(document.activeElement).toBe(row)
    restore()
  })

  it('keeps the row a tab stop in server markup, before hydration can measure it', async () => {
    const html = await renderToString(createSSRApp({ render: () => h(Default) }))
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const row = doc.querySelector('[data-slot="process-scroll-section-viewport"]')
    expect(row?.getAttribute('tabindex')).toBe('0')
  })

  it('leaves a row that fits out of the tab order', async () => {
    const { getByRole } = render(Default)
    await settle()
    const row = getByRole('region', { name: 'From commit to production' })
    expect(row).not.toHaveAttribute('tabindex')
  })

  it('draws the focus ring on a layer above the cards, outside the scroll row', () => {
    const { getByRole } = render(Default)
    const frame = getByRole('region', { name: 'From commit to production' }).parentElement
    expect(frame?.className).toContain(
      'has-[[data-slot=process-scroll-section-viewport]:focus-visible]:after:block'
    )
    expect(frame?.className).toContain('after:z-1')
  })

  it('narrows the cards from medium, so a tablet row always shows part of the next stage', () => {
    const { container } = render(Default)
    const track = container.querySelector('[data-slot="process-scroll-section-viewport"] ol')
    expect(track?.className).toContain('auto-cols-[min(22rem,80vw)]')
    expect(track?.className).toContain('md:auto-cols-[min(22rem,38vw)]')
  })

  it('renders under rtl with logical card borders', () => {
    const { container } = render({ render: () => h('div', { dir: 'rtl' }, [h(Default)]) })
    expect(container.querySelector('li')?.className).toContain('not-last:border-e')
  })

  it('does not pin by default', () => {
    const { getByTestId } = render(Default)
    const root = getByTestId('process-scroll-section')
    expect(root).not.toHaveAttribute('data-pinned')
    expect(root.style.height).toBe('')
  })

  it('marks a pinned band and sticks it under the site header token', () => {
    const { getByTestId, getByRole } = render(Pinned)
    const root = getByTestId('process-scroll-section')
    expect(root).toHaveAttribute('data-pinned')
    expect(root.style.getPropertyValue('--process-scroll-section-offset')).toBe(
      'var(--layout-header-height)'
    )
    expect(getByRole('region', { name: 'Hiring process' })).toBeInTheDocument()
  })

  it('takes a custom header offset', () => {
    const { getByTestId } = render(ProcessScrollSection, {
      props: {
        pinned: true,
        headerOffset: '4rem',
        title: 'Hiring process',
        steps: [{ title: 'Role request', description: 'A manager requests a role.' }]
      }
    })
    expect(
      getByTestId('process-scroll-section').style.getPropertyValue(
        '--process-scroll-section-offset'
      )
    ).toBe('4rem')
  })

  it('leaves the runway and the row at rest while the band is not sticky', () => {
    const { getByTestId, getByRole } = render(Pinned)
    expect(getByTestId('process-scroll-section').style.height).toBe('')
    expect(getByRole('list').style.translate).toBe('')
  })

  it('has no axe violations when pinned', async () => {
    const { container } = render(Pinned)
    await expectNoA11yViolations(container)
  })

  it('has no axe violations', async () => {
    const { container } = render(Default)
    await expectNoA11yViolations(container)
  })
})
