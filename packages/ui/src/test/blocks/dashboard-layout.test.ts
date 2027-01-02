import '../reflow.css'

import { cleanup, fireEvent, render, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import DashboardAlerts from '../../../blocks/dashboard/dashboard-alerts/dashboard-alerts.vue'
import AlertsLoading from '../../../blocks/dashboard/dashboard-alerts/variants/loading.vue'
import DashboardAnalytics from '../../../blocks/dashboard/dashboard-analytics/dashboard-analytics.vue'
import AnalyticsUsage from '../../../blocks/dashboard/dashboard-analytics/variants/usage.vue'
import BreakdownLoading from '../../../blocks/dashboard/dashboard-breakdown/variants/loading.vue'
import HealthScore from '../../../blocks/dashboard/dashboard-health-score/dashboard-health-score.vue'
import RealUser from '../../../blocks/dashboard/dashboard-health-score/variants/real-user.vue'
import DashboardHome from '../../../blocks/dashboard/dashboard-home/dashboard-home.vue'
import HomeFailed from '../../../blocks/dashboard/dashboard-home/variants/error.vue'
import HomeLoading from '../../../blocks/dashboard/dashboard-home/variants/loading.vue'
import ScanResults from '../../../blocks/dashboard/dashboard-scan-results/dashboard-scan-results.vue'
import Security from '../../../blocks/dashboard/dashboard-security/dashboard-security.vue'
import SourceIpNoMatch from '../../../blocks/dashboard/dashboard-security/variants/source-ip-no-match.vue'
import ServiceMonitoring from '../../../blocks/dashboard/dashboard-service-monitoring/dashboard-service-monitoring.vue'
import DashboardSwitcher from '../../../blocks/dashboard/dashboard-switcher/dashboard-switcher.vue'
import {
  alertsSample,
  analyticsSample,
  healthSample,
  homeSample,
  monitoringSample,
  scanSample,
  securitySample,
  switcherSample
} from './dashboard/sample-props'

afterEach(async () => {
  cleanup()
  document.documentElement.dir = ''
  document.body.style.margin = ''
  await page.viewport(1280, 900)
})

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
const settle = async () => {
  for (let i = 0; i < 6; i += 1) await frame()
}

const box = (el: Element) => el.getBoundingClientRect()

const panelOf = (root: Element, label: string) =>
  [...root.querySelectorAll<HTMLElement>('section > div')].find(
    (panel) => panel.querySelector('h2')?.textContent?.trim() === label
  )!

describe('dashboard blocks layout', () => {
  it('sets the Usage figures in the same sans face as the other analytics pages', async () => {
    const view = render(AnalyticsUsage)
    await settle()
    const tiles = [...view.container.querySelectorAll('[data-testid="stat-tile"]')]
    expect(tiles.length).toBeGreaterThan(0)
    for (const tile of tiles) expect(tile.getAttribute('data-variant')).toBe('sans')
  })

  it('keeps Updating and the period Select on one line, so a refetch moves nothing', async () => {
    const view = render(DashboardAnalytics, { props: analyticsSample })
    await settle()
    const select = view.getByTestId('page-header__actions').querySelector('[data-slot="select"]')!
    const before = box(select)
    const header = box(view.getByTestId('page-header')).height
    await view.rerender({ refetching: true })
    await settle()
    const after = box(select)
    const updating = box(view.getByTestId('period-header__updating'))
    expect(Math.abs(after.width - before.width)).toBeLessThan(1)
    expect(Math.abs(box(view.getByTestId('page-header')).height - header)).toBeLessThan(1)
    expect(updating.right).toBeLessThan(after.left)
  })

  it('writes the usage table bytes the way the bar list beside it does', async () => {
    const view = render(AnalyticsUsage)
    await settle()
    const table = view.getAllByRole('table').at(-1)!
    const row = within(table).getByRole('row', { name: /marketing-site/ })
    expect(row.textContent).toContain('76 GB')
    expect(row.textContent).not.toContain('76.0 GB')
  })

  it.each([
    ['dashboard-breakdown', BreakdownLoading, 'Rank'],
    ['dashboard-alerts', AlertsLoading, 'Open alerts']
  ])('%s keeps its sortable header whole while loading', async (_name, variant, header) => {
    const view = render(variant)
    await settle()
    const cell = [...view.container.querySelectorAll<HTMLElement>('th')].find((th) =>
      th.textContent?.trim().startsWith(header)
    )
    expect(cell).toBeTruthy()
    const label = [...cell!.querySelectorAll<HTMLElement>('*')].find(
      (el) => el.children.length === 0 && el.textContent?.trim() === header
    )!
    expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth + 1)
  })

  it('reads the Opened times from the sample clock, so the rows tell apart', async () => {
    const view = render(DashboardAlerts, { props: alertsSample })
    await settle()
    const table = view.getAllByRole('table').at(-1)!
    const texts = within(table)
      .getAllByRole('row')
      .slice(1)
      .map((row) => row.textContent ?? '')
    expect(texts.some((text) => text.includes('2 hours ago'))).toBe(true)
    expect(texts.every((text) => !text.includes('last month'))).toBe(true)
  })

  it('leaves no empty cell in the Home panels on a tablet', async () => {
    await page.viewport(768, 900)
    const view = render(DashboardHome, { props: homeSample })
    await settle()
    const grid = view.container.querySelector<HTMLElement>('section[data-columns]')!
    const workloads = panelOf(view.container, 'Workloads')
    const domains = panelOf(view.container, 'Domains')
    expect(Math.round(box(domains).width)).toBe(Math.round(box(grid).width))
    expect(Math.round(box(workloads).width)).toBeLessThan(Math.round(box(grid).width))
  })

  it('keeps every Home panel row one line high on a desktop', async () => {
    const view = render(DashboardHome, { props: homeSample })
    await settle()
    const heights = [
      ...view.container.querySelectorAll<HTMLElement>('section[data-columns] [data-slot="item"]')
    ].map((row) => Math.round(box(row).height))
    expect(heights.length).toBeGreaterThan(3)
    expect(new Set(heights).size).toBe(1)
  })

  it.each(['ltr', 'rtl'] as const)(
    'keeps Open alerts on the page column below the desktop split (%s)',
    async (dir) => {
      await page.viewport(1024, 900)
      document.documentElement.dir = dir
      document.body.style.margin = '0'
      const view = render(ServiceMonitoring, { props: monitoringSample })
      await settle()
      const aside = view.container.querySelector<HTMLElement>('aside')!
      const tile = view.container.querySelector<HTMLElement>('[data-testid="stat-tile"]')!
      const column = tile.closest('ul')!
      expect(Math.round(box(aside).left)).toBe(Math.round(box(column).left))
      expect(Math.round(box(aside).right)).toBe(Math.round(box(column).right))
      const tiles = [...column.querySelectorAll<HTMLElement>('li')]
      expect(Math.round(box(tiles[1]!).top)).toBe(Math.round(box(tiles[0]!).top))
    }
  )

  it('offers Clear search when no source IP matches, and clears it', async () => {
    const view = render(SourceIpNoMatch)
    await settle()
    const field = view.getByRole('textbox', { name: /Search addresses/ }) as HTMLInputElement
    expect(field.value).not.toBe('')
    await fireEvent.click(view.getByRole('button', { name: 'Clear search' }))
    expect(field.value).toBe('')
    expect(view.queryByText('No matching rows')).toBeNull()
  })

  it('sets the trend qualifier at the metric label size and keeps the vital names whole', async () => {
    const view = render(RealUser)
    await settle()
    const qualifier = view.getAllByText('Last hour')[0]!
    const label = qualifier
      .closest('[data-testid="stat-tile"]')!
      .querySelector<HTMLElement>('.truncate')!
    expect(getComputedStyle(qualifier).fontSize).toBe(getComputedStyle(label).fontSize)
    for (const name of ['Largest contentful paint', 'Interaction to next paint']) {
      const text = view.getAllByText(name)[0]!
      expect(text.scrollWidth).toBeLessThanOrEqual(text.clientWidth + 1)
    }
  })

  it.each(['ltr', 'rtl'] as const)(
    'starts the health score on the edge of its caption in %s',
    async (dir) => {
      document.documentElement.dir = dir
      const view = render(HealthScore, { props: healthSample })
      await settle()
      const score = view.getByTestId('dashboard-health-score__score')
      const side = dir === 'rtl' ? 'right' : 'left'
      expect(Math.round(box(score)[side])).toBe(Math.round(box(score.parentElement!)[side]))
      expect(box(score).width).toBeLessThan(box(score.parentElement!).width)
    }
  )

  it('starts the Home panels on one line with or without a View all link', async () => {
    const view = render(DashboardHome, { props: homeSample })
    await settle()
    const tops = ['Workloads', 'Applications', 'Domains'].map((label) =>
      Math.round(box(panelOf(view.container, label).querySelector('ul')!).top)
    )
    expect(new Set(tops).size).toBe(1)
  })

  it.each([
    ['loading', HomeLoading],
    ['error', HomeFailed]
  ])('lists the recents in the Home %s variant', async (_name, variant) => {
    const view = render(variant)
    await settle()
    expect(panelOf(view.container, 'Recents').querySelectorAll('a').length).toBeGreaterThan(0)
    expect(view.queryByText('Nothing opened yet')).toBeNull()
  })

  it('stretches the Held and flagged card to the height of its row', async () => {
    const view = render(ScanResults, { props: scanSample })
    await settle()
    const card = view.getByText('Held and flagged').closest('[data-slot="card"]')!
    const sources = view.getByText('Sources').closest('[data-slot="chart-card"]')!
    expect(Math.round(box(card).height)).toBe(Math.round(box(sources).height))
  })

  it('starts the Needs attention rows on the edge of the card title', async () => {
    const view = render(Security, { props: securitySample })
    await settle()
    const title = view.getByText('Needs attention')
    const list = view.getByRole('list', { name: 'Needs attention' })
    const icon = list.querySelector('[data-slot="item-media"]')!
    expect(Math.abs(box(icon).left - box(title).left)).toBeLessThanOrEqual(1)
  })

  it.each([390, 1280])('keeps the security hints beside their titles at %ipx', async (width) => {
    await page.viewport(width, 900)
    document.body.style.margin = '0'
    const view = render(Security, { props: securitySample })
    await settle()
    const headers = [...view.container.querySelectorAll('[data-slot="chart-card-header"]')]
    expect(headers.length).toBeGreaterThan(0)
    for (const header of headers) {
      const title = header.querySelector('[data-slot="chart-card-title"]')!
      const hint = title.nextElementSibling!
      const action = title.parentElement!.nextElementSibling!
      expect(box(hint).left - box(title).right).toBeLessThanOrEqual(6)
      expect(box(action).top).toBeLessThan(box(title).bottom)
      expect(box(action).left).toBeGreaterThan(box(hint).left)
    }
  })

  it('fills the time window toggle on a phone, hugs it on a desktop and prints the delta label whole', async () => {
    await page.viewport(390, 844)
    const view = render(ServiceMonitoring, { props: monitoringSample })
    await settle()
    const group = view.getByRole('radiogroup')
    const options = within(group).getAllByRole('radio')
    expect(box(group).right - box(options.at(-1)!).right).toBeLessThan(8)
    for (const label of view.getAllByText('p95 vs previous 24 hours')) {
      expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth)
    }
    await page.viewport(1280, 900)
    await settle()
    expect(box(group).width).toBeLessThan(240)
    expect(new Set(options.map((option) => Math.round(box(option).top))).size).toBe(1)
  })

  it('draws the period select and Refresh in one outline colour', async () => {
    const view = render(DashboardSwitcher, { props: switcherSample })
    await settle()
    const root = view.container.querySelector<HTMLElement>('section')!.parentElement!
    root.dataset.theme = 'dark'
    await settle()
    const period = view.getByRole('combobox', { name: 'Period' })
    const refresh = view.getByRole('button', { name: 'Refresh' })
    await expect
      .poll(() => getComputedStyle(period).borderTopColor)
      .toBe(getComputedStyle(refresh).borderTopColor)
  })
})
