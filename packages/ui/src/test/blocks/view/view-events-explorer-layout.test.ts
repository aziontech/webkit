import '../../reflow.css'

import { render, screen, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import {
  sampleCategories,
  sampleEvents,
  sampleFields,
  sampleNow
} from '../../../../blocks/view/view-events-explorer/sample'
import Panel from '../../../../blocks/view/view-events-explorer/variants/panel.vue'
import PanelSide from '../../../../blocks/view/view-events-explorer/variants/panel-side.vue'
import ViewEventsExplorer from '../../../../blocks/view/view-events-explorer/view-events-explorer.vue'

const props = {
  events: sampleEvents,
  fields: sampleFields,
  categories: sampleCategories,
  now: sampleNow
}

const box = (element: Element) => element.getBoundingClientRect()
const root = () =>
  document.querySelector<HTMLElement>('[data-block="view/view-events-explorer"][data-layout-fill]')!
const chart = () => root().querySelector('[data-testid="chart"]')
const chartToggle = () => within(root()).getByRole('button', { name: 'Volume chart' })
const firstRow = () => within(root()).getAllByRole('button', { name: /^Open event:/ })[0]!

const resize = async (width: number, height = 844) => {
  await page.viewport(width, height)
  await waitFor(() => expect(window.innerWidth).toBe(width))
}

async function expectControlsAligned() {
  await waitFor(() => {
    const rtl = document.documentElement.dir === 'rtl'
    const filter = box(within(root()).getByTestId('events-filter').firstElementChild!)
    const period = box(within(root()).getByRole('combobox', { name: 'Period' }))
    const last = box(within(root()).getByTestId('export-button'))
    const start = rtl ? 'right' : 'left'
    const end = rtl ? 'left' : 'right'
    if (period.top < filter.bottom) {
      expect(Math.abs(period.top - filter.top)).toBeLessThanOrEqual(1)
      return
    }
    expect(Math.abs(period[start] - filter[start])).toBeLessThanOrEqual(1)
    expect(Math.abs(last[end] - filter[end])).toBeLessThanOrEqual(1)
  })
}

const scrollers = (axis: 'x' | 'y') =>
  [root(), ...root().querySelectorAll('*')].filter((node) => {
    const style = getComputedStyle(node)
    if (node.closest('[inert]')) return false
    return axis === 'x'
      ? ['auto', 'scroll'].includes(style.overflowX) && node.scrollWidth > node.clientWidth + 1
      : ['auto', 'scroll'].includes(style.overflowY) && node.scrollHeight > node.clientHeight + 1
  })

describe('view/view-events-explorer layout', () => {
  afterEach(async () => {
    document.documentElement.removeAttribute('dir')
    await resize(414, 896)
  })

  it.each(['ltr', 'rtl'])(
    'starts the period at the start of the filter and ends the row at its end, at every width (%s)',
    async (dir) => {
      document.documentElement.dir = dir
      render(ViewEventsExplorer, { props })
      for (const width of [320, 390, 480, 600, 768, 1024, 1440]) {
        await resize(width)
        await expectControlsAligned()
      }
    }
  )

  it.each(['ltr', 'rtl'])('lines the controls up in a panel at the side too (%s)', async (dir) => {
    await resize(1280, 800)
    document.documentElement.dir = dir
    render(PanelSide)
    await waitFor(() => expect(root()).toHaveAttribute('data-narrow'))
    await expectControlsAligned()
  })

  it('keeps the time zone in the period list and its description where the text does not fit', async () => {
    await resize(390)
    render(ViewEventsExplorer, { props })
    const zone = screen.getByTestId('events-time-zone')
    await waitFor(() => expect(box(zone).width).toBeLessThanOrEqual(1))
    const period = screen.getByRole('combobox', { name: 'Period' })
    expect(period).toHaveAccessibleDescription('Times in UTC')
    await userEvent.click(period)
    const visible = await screen.findAllByText('Times in UTC')
    expect(visible.some((text) => box(text).width > 40)).toBe(true)
    await userEvent.keyboard('{Escape}')
    await resize(1280)
    await waitFor(() => expect(box(zone).width).toBeGreaterThan(40))
  })

  it('opens on the last 15 minutes with a full log and one bar a minute', async () => {
    await resize(1280, 900)
    render(ViewEventsExplorer, { props })
    expect(screen.getByRole('combobox', { name: 'Period' })).toHaveTextContent('Last 15 minutes')
    const total = Number(root().querySelector('dl dd')!.textContent)
    expect(total).toBeGreaterThan(80)
    expect(total).toBeLessThan(400)
    await waitFor(() => expect(chart()).not.toBeNull())
  })

  it('scrolls as one page on a phone, and only the log slides sideways with its time and status fixed', async () => {
    await resize(390)
    render(ViewEventsExplorer, { props })
    await waitFor(() => expect(root()).toHaveAttribute('data-page'))
    await waitFor(() => expect(firstRow()).toBeVisible())
    await waitFor(() => expect(scrollers('y')).toEqual([root()]))
    expect(chart()).toBeNull()
    await waitFor(() => expect(scrollers('x')).toHaveLength(1))
    const [log] = scrollers('x')
    const head = (name: RegExp) => within(root()).getByRole('columnheader', { name })
    const before = [head(/^Time/), head(/^Status/), head(/^Host/)].map((cell) => box(cell).left)
    log!.scrollTo({ left: 200 })
    await waitFor(() => expect(box(head(/^Host/)).left).toBeLessThan(before[2]! - 100))
    expect(box(head(/^Time/)).left).toBeCloseTo(before[0]!, 0)
    expect(box(head(/^Status/)).left).toBeCloseTo(before[1]!, 0)
    const row = firstRow().closest('tr')!
    expect(box(row).height).toBeLessThanOrEqual(48)
    for (const cell of row.querySelectorAll('td span'))
      expect(cell.scrollWidth).toBeLessThanOrEqual(cell.clientWidth + 1)

    const toolbar = root().querySelector('header')!
    root().scrollTo({ top: 600 })
    await waitFor(() => expect(root().scrollTop).toBeGreaterThan(100))
    expect(Math.abs(box(toolbar).top - box(root()).top)).toBeLessThanOrEqual(1)
  })

  it('lets the controls scroll away on a phone held on its side', async () => {
    await resize(844, 390)
    render(ViewEventsExplorer, { props })
    await waitFor(() => expect(root()).toHaveAttribute('data-page'))
    root().scrollTo({ top: 400 })
    await waitFor(() => expect(box(root().querySelector('header')!).bottom).toBeLessThan(0))
  })

  it('hides and shows the chart and gives its height to the log', async () => {
    await resize(1280, 900)
    const view = render(ViewEventsExplorer, { props })
    await waitFor(() => expect(chart()).not.toBeNull())
    const toggle = chartToggle()
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    const region = document.getElementById(toggle.getAttribute('aria-controls')!)!
    expect(region.contains(chart())).toBe(true)
    const before = box(firstRow()).top
    await userEvent.click(toggle)
    await waitFor(() => expect(chart()).toBeNull())
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(region).not.toBeVisible()
    expect(before - box(firstRow()).top).toBeGreaterThan(60)
    expect(root().querySelectorAll('dl dt')).toHaveLength(3)
    expect(view.emitted('update:chartOpen')).toEqual([[false]])
    await userEvent.click(toggle)
    await waitFor(() => expect(chart()).not.toBeNull())
  })

  it('opens with the chart the reader left, on a phone too', async () => {
    await resize(390)
    render(ViewEventsExplorer, { props: { ...props, chartOpen: false } })
    await waitFor(() => expect(firstRow()).toBeVisible())
    expect(chart()).toBeNull()
    expect(chartToggle()).toHaveAttribute('aria-expanded', 'false')
  })

  it('brings the chart back in a low panel when the reader asks for it', async () => {
    await resize(1280, 700)
    render(Panel)
    await waitFor(() => expect(root().querySelector('[data-short]')).not.toBeNull())
    expect(chartToggle()).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(chartToggle())
    await waitFor(() => expect(chart()).not.toBeNull())
    await waitFor(() => expect(scrollers('y')).toHaveLength(1))
  })

  it('brings the head of the log back into view on the next page of a phone', async () => {
    await resize(390)
    render(ViewEventsExplorer, { props })
    await waitFor(() => expect(firstRow()).toBeVisible())
    root().scrollTo({ top: root().scrollHeight })
    await userEvent.click(within(root()).getByRole('button', { name: /next page/i }))
    await waitFor(() => {
      const top = box(firstRow()).top
      expect(top).toBeGreaterThan(0)
      expect(top).toBeLessThan(window.innerHeight)
    })
  })
})
