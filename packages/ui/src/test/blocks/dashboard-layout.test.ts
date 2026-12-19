import '../reflow.css'

import { cleanup, fireEvent, render, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import DashboardAlerts from '../../../blocks/dashboard/dashboard-alerts/dashboard-alerts.vue'
import AlertsLoading from '../../../blocks/dashboard/dashboard-alerts/variants/loading.vue'
import AnalyticsUsage from '../../../blocks/dashboard/dashboard-analytics/variants/usage.vue'
import BreakdownLoading from '../../../blocks/dashboard/dashboard-breakdown/variants/loading.vue'
import RealUser from '../../../blocks/dashboard/dashboard-health-score/variants/real-user.vue'
import DashboardHome from '../../../blocks/dashboard/dashboard-home/dashboard-home.vue'
import SourceIpNoMatch from '../../../blocks/dashboard/dashboard-security/variants/source-ip-no-match.vue'
import ServiceMonitoring from '../../../blocks/dashboard/dashboard-service-monitoring/dashboard-service-monitoring.vue'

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
    const view = render(DashboardAlerts)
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
    const view = render(DashboardHome)
    await settle()
    const grid = view.container.querySelector<HTMLElement>('section[data-columns]')!
    const workloads = panelOf(view.container, 'Workloads')
    const domains = panelOf(view.container, 'Domains')
    expect(Math.round(box(domains).width)).toBe(Math.round(box(grid).width))
    expect(Math.round(box(workloads).width)).toBeLessThan(Math.round(box(grid).width))
  })

  it('keeps every Home panel row one line high on a desktop', async () => {
    const view = render(DashboardHome)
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
      const view = render(ServiceMonitoring)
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
})
