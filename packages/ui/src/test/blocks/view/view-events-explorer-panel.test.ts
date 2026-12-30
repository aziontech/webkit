import '../../reflow.css'

import { render, screen, waitFor, within } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h, reactive } from 'vue'

import EventsPanel from '../../../../blocks/view/view-events-explorer/parts/events-panel.vue'
import SampleConsole from '../../../../blocks/view/view-events-explorer/parts/sample-console.vue'
import {
  sampleNow,
  sampleWorkloadEvents,
  sampleWorkloadFields
} from '../../../../blocks/view/view-events-explorer/sample'
import Panel from '../../../../blocks/view/view-events-explorer/variants/panel.vue'
import PanelSide from '../../../../blocks/view/view-events-explorer/variants/panel-side.vue'
import ViewEventsExplorer from '../../../../blocks/view/view-events-explorer/view-events-explorer.vue'

const mount = (block: typeof Panel | typeof PanelSide) =>
  render(block, { global: { stubs: { transition: false } } })
const panel = () => screen.getByRole('region', { name: 'Events' })
const explorer = () => panel().querySelector<HTMLElement>('[data-contained]')!
const total = () => explorer().querySelector('dl dd')!.textContent.trim()
const firstRow = () => screen.getAllByRole('button', { name: /^Open event:/ })[0]!
const chart = () => explorer().querySelector('[data-testid="chart"]')
const toggle = () => within(panel()).getByRole('button', { name: 'Volume chart' })
const separator = () => within(panel()).getByRole('separator', { name: 'Resize Events' })
const height = () => Math.round(panel().getBoundingClientRect().height)
const rowsInView = () => {
  const { bottom } = explorer().getBoundingClientRect()
  return screen
    .getAllByRole('button', { name: /^Open event:/ })
    .filter((row) => row.getBoundingClientRect().bottom <= bottom).length
}
const settledAt = (value: number) => waitFor(() => expect(height()).toBe(value))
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

  it('fills the panel and leaves one scroll area under the chart', async () => {
    mount(Panel)
    await waitFor(() => expect(explorer().getBoundingClientRect().height).toBeGreaterThan(200))
    expect(Math.round(explorer().getBoundingClientRect().bottom)).toBeLessThanOrEqual(800)
    await waitFor(() => expect(chart()).not.toBeNull())
    const scrolling = [...panel().querySelectorAll('*')].filter(
      (node) =>
        !node.closest('[inert]') &&
        node.scrollHeight > node.clientHeight + 1 &&
        ['auto', 'scroll'].includes(getComputedStyle(node).overflowY)
    )
    expect(scrolling).toHaveLength(1)
  })

  it('shows the chart with rows in view, and gives its height back when it hides', async () => {
    await resize(1280, 900)
    mount(Panel)
    await settledAt(564)
    expect(chart()).not.toBeNull()
    await waitFor(() => expect(rowsInView()).toBeGreaterThanOrEqual(5))
    await userEvent.click(toggle())
    await settledAt(440)
    expect(chart()).toBeNull()
    expect(rowsInView()).toBeGreaterThanOrEqual(5)
    await userEvent.click(toggle())
    await settledAt(564)
    expect(chart()).not.toBeNull()
  })

  it('starts without the chart in a low window, and grows as far as it can when asked', async () => {
    await resize(1280, 700)
    mount(Panel)
    await settledAt(440)
    expect(toggle()).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(toggle())
    await settledAt(500)
    expect(chart()).not.toBeNull()
    await waitFor(() => expect(rowsInView()).toBeGreaterThanOrEqual(4))
    await userEvent.click(toggle())
    await settledAt(440)
  })

  it('keeps one height of the reader with the chart and one without it', async () => {
    await resize(1280, 1000)
    mount(Panel)
    await settledAt(564)
    separator().focus()
    await userEvent.keyboard('{ArrowUp}')
    await waitFor(() => expect(height()).toBeGreaterThan(564))
    const withChart = height()
    await userEvent.click(toggle())
    await settledAt(withChart - 124)
    separator().focus()
    await userEvent.keyboard('{Shift>}{ArrowDown}{/Shift}')
    await waitFor(() => expect(height()).toBeLessThan(withChart - 124))
    const without = height()
    await userEvent.click(toggle())
    await settledAt(withChart)
    await userEvent.click(toggle())
    await settledAt(without)
    await resize(1280, 640)
    await settledAt(Math.min(without, 440))
    await resize(1280, 1000)
    await settledAt(without)
  })

  it('never shrinks until fewer than two whole rows show, with the chart and without it', async () => {
    await resize(1280, 1000)
    mount(Panel)
    await settledAt(564)
    separator().focus()
    await userEvent.keyboard('{Home}')
    await settledAt(440)
    expect(separator()).toHaveAttribute('aria-valuemin', '440')
    expect(chart()!.getBoundingClientRect().bottom).toBeLessThanOrEqual(1000)
    await waitFor(() => expect(rowsInView()).toBeGreaterThanOrEqual(2))
    await userEvent.click(toggle())
    await waitFor(() => expect(separator()).toHaveAttribute('aria-valuemin', '300'))
    separator().focus()
    await userEvent.keyboard('{Home}')
    await settledAt(300)
    expect(rowsInView()).toBeGreaterThanOrEqual(2)
    await userEvent.click(toggle())
    await settledAt(440)
    expect(rowsInView()).toBeGreaterThanOrEqual(2)
  })

  it('holds stored heights to two whole rows, however many lines the filters take', async () => {
    await resize(1100, 1000)
    const state = reactive({
      dock: {
        pinned: true,
        side: 'top' as unknown as 'bottom',
        sizes: { bottom: 40 },
        chartHeight: Number.NaN
      },
      chart: false,
      filters: { period: ['24h'] } as Record<string, string[]>
    })
    render({
      render: () =>
        h(SampleConsole, null, {
          default: () =>
            h(
              EventsPanel,
              { open: true, dock: state.dock, chartOpen: state.chart },
              {
                default: ({ chartOpen }: { chartOpen?: boolean }) =>
                  h(ViewEventsExplorer, {
                    contained: true,
                    paging: 'more',
                    chartOpen,
                    events: sampleWorkloadEvents,
                    fields: sampleWorkloadFields,
                    now: sampleNow,
                    filters: state.filters
                  })
              }
            )
        })
    })
    await settledAt(300)
    expect(panel()).toHaveAttribute('data-side', 'bottom')
    await waitFor(() => expect(rowsInView()).toBeGreaterThanOrEqual(2))
    state.filters = {
      period: ['24h'],
      level: ['Error', 'Warning', 'Info', 'Debug'],
      source: ['http', 'security', 'services', 'access'],
      workload: ['storefront', 'a-workload-with-a-long-name', 'another-workload-with-a-long-name'],
      host: [...new Set(sampleWorkloadEvents.map((event) => String(event.host)))]
    }
    await waitFor(() => expect(height()).toBeGreaterThan(300))
    await waitFor(() => expect(rowsInView()).toBeGreaterThanOrEqual(2))
    expect(state.dock.sizes.bottom).toBe(40)
    state.chart = true
    await waitFor(() => expect(height()).toBeGreaterThan(440))
    await waitFor(() => expect(rowsInView()).toBeGreaterThanOrEqual(2))
  })

  it('opens from the console with one press after a narrow window hid it', async () => {
    await resize(820)
    mount(Panel)
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(screen.queryByRole('dialog')).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: /actions/i }))
    await userEvent.click(await screen.findByRole('menuitem', { name: 'View in Events' }))
    expect(await screen.findByRole('dialog', { name: 'Events' })).toBeVisible()
  })

  it('leaves the height alone at the side', async () => {
    mount(PanelSide)
    await waitFor(() => expect(chart()).not.toBeNull())
    const width = panel().getBoundingClientRect().width
    const before = height()
    await userEvent.click(toggle())
    await waitFor(() => expect(chart()).toBeNull())
    expect(panel().getBoundingClientRect().width).toBe(width)
    expect(height()).toBe(before)
    separator().focus()
    await userEvent.keyboard('{ArrowLeft}')
    await userEvent.click(
      within(panel()).getByRole('button', { name: 'Move Events to the bottom' })
    )
    await settledAt(440)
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
