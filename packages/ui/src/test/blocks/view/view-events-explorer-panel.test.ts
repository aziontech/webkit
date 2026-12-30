import '../../reflow.css'

import { render, screen, waitFor, within } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import Panel from '../../../../blocks/view/view-events-explorer/variants/panel.vue'
import PanelSide from '../../../../blocks/view/view-events-explorer/variants/panel-side.vue'

const mount = (block: typeof Panel | typeof PanelSide) =>
  render(block, { global: { stubs: { transition: false } } })
const panel = () => screen.getByRole('region', { name: 'Events' })
const explorer = () => panel().querySelector<HTMLElement>('[data-contained]')!
const total = () => explorer().querySelector('dl dd')!.textContent.trim()
const firstRow = () => screen.getAllByRole('button', { name: /^Open event:/ })[0]!
const resize = async (width: number, height = 800) => {
  await page.viewport(width, height)
  await waitFor(() => expect(window.innerWidth).toBe(width))
}

describe('view/view-events-explorer panel', () => {
  beforeEach(() => resize(1280))
  afterEach(() => resize(414, 896))

  it('opens at the bottom filtered to the resource, with a filter the reader can remove', async () => {
    mount(Panel)
    await waitFor(() => expect(panel()).toHaveAttribute('data-side', 'bottom'))
    await waitFor(() => expect(panel().textContent).toContain('Workload = storefront'))
    const filtered = Number(total())
    expect(filtered).toBeGreaterThan(40)
    await userEvent.click(within(panel()).getByRole('button', { name: /^Remove.*storefront/ }))
    await waitFor(() => expect(Number(total())).toBeGreaterThan(filtered))
    const headings = within(panel()).getAllByRole('heading')
    expect(headings.filter((heading) => !heading.closest('[inert]'))).toHaveLength(1)
  })

  it('links to the Events page with the same filter', async () => {
    mount(Panel)
    expect(await screen.findByRole('link', { name: 'Open page: Events' })).toHaveAttribute(
      'href',
      '/real-time-events?workload=storefront&period=15m'
    )
  })

  it('fills the panel and leaves one scroll area, giving the height of the chart to the rows', async () => {
    mount(Panel)
    await waitFor(() => expect(explorer().getBoundingClientRect().height).toBeGreaterThan(200))
    expect(Math.round(explorer().getBoundingClientRect().bottom)).toBeLessThanOrEqual(800)
    await waitFor(() => expect(explorer().querySelector('[data-short]')).not.toBeNull())
    expect(explorer().querySelector('[data-testid="chart"]')).toBeNull()
    const scrolling = [...panel().querySelectorAll('*')].filter(
      (node) =>
        !node.closest('[inert]') &&
        node.scrollHeight > node.clientHeight + 1 &&
        ['auto', 'scroll'].includes(getComputedStyle(node).overflowY)
    )
    expect(scrolling).toHaveLength(1)
  })

  it('opens an event beside the log at the bottom, and over it at the side', async () => {
    const bottom = mount(Panel)
    await waitFor(() => expect(firstRow()).toBeInTheDocument())
    await userEvent.click(firstRow())
    const beside = await screen.findByRole('complementary', { name: 'Event' })
    expect(beside).not.toHaveAttribute('data-cover')
    expect(document.querySelector('[role="dialog"]')).toBeNull()
    bottom.unmount()

    mount(PanelSide)
    await waitFor(() => expect(explorer()).toHaveAttribute('data-narrow'))
    const row = firstRow()
    await userEvent.click(row)
    const over = await screen.findByRole('complementary', { name: 'Event' })
    expect(over).toHaveAttribute('data-cover')
    await waitFor(() => expect(over).toHaveFocus())
    expect(row.closest('[inert]')).not.toBeNull()
    const [cover, box] = [over.getBoundingClientRect(), panel().getBoundingClientRect()]
    expect(cover.left).toBeGreaterThanOrEqual(box.left)
    expect(cover.right).toBeLessThanOrEqual(box.right + 1)

    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(panel().querySelector('[data-cover]')).toBeNull())
    expect(panel()).toHaveAttribute('data-state', 'open')
    expect(firstRow()).toHaveFocus()
  })

  it('shows each event on its own lines at the side, with no sideways scroll', async () => {
    mount(PanelSide)
    await waitFor(() => expect(explorer()).toHaveAttribute('data-narrow'))
    await waitFor(() => expect(firstRow()).toBeInTheDocument())
    expect(screen.queryByRole('columnheader', { name: /Host/ })).toBeNull()
    for (const node of panel().querySelectorAll('*')) {
      if (getComputedStyle(node).overflowX === 'auto')
        expect(node.scrollWidth).toBeLessThanOrEqual(node.clientWidth + 1)
    }
  })

  it('keeps the filter, the open event and the place in the log when it moves', async () => {
    mount(Panel)
    await waitFor(() => expect(firstRow()).toBeInTheDocument())
    await userEvent.click(firstRow())
    await screen.findByRole('complementary', { name: 'Event' })
    await userEvent.click(screen.getByRole('button', { name: 'Move Events to the side' }))
    await waitFor(() => expect(panel()).toHaveAttribute('data-side', 'end'))
    await waitFor(() =>
      expect(screen.getByRole('complementary', { name: 'Event' })).toHaveAttribute('data-cover')
    )
    await waitFor(() => expect(panel().textContent).toContain('Workload = storefront'))
  })
})
