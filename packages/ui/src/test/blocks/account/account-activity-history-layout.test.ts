import '../../reflow.css'

import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import AccountActivityHistory from '../../../../blocks/account/account-activity-history/account-activity-history.vue'
import { sampleEvents, sampleNow } from '../../../../blocks/account/account-activity-history/sample'

const renderPage = (options: { props?: Record<string, unknown> } = {}) =>
  render(AccountActivityHistory, {
    ...options,
    props: { events: sampleEvents, now: sampleNow, ...options.props }
  })

afterEach(async () => {
  cleanup()
  await page.viewport(1280, 900)
})

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
const settle = async () => {
  for (let i = 0; i < 6; i += 1) await frame()
}

const headerBoxes = (root: Element) =>
  [...root.querySelectorAll<HTMLElement>('th')].map((cell) => {
    const box = cell.getBoundingClientRect()
    return { left: Math.round(box.left), width: Math.round(box.width) }
  })

describe('account/account-activity-history layout', () => {
  it('keeps the column widths when rows load, match nothing or show', async () => {
    await page.viewport(1280, 1600)
    const layouts = []
    for (const props of [{}, { events: [], loading: true }, { defaultText: 'kubernetes' }]) {
      const view = renderPage({ props })
      await settle()
      layouts.push(headerBoxes(view.container))
      cleanup()
    }
    expect(layouts[0]?.length).toBeGreaterThan(0)
    expect(layouts[1]).toEqual(layouts[0])
    expect(layouts[2]).toEqual(layouts[0])
  })

  it('shows no pager when no event matches', async () => {
    const view = renderPage({ props: { defaultText: 'kubernetes' } })
    await settle()
    expect(view.container.textContent).not.toMatch(/Showing 0/)
    expect(view.container.querySelector('[data-testid="data-table-pagination"]')).toBeNull()
  })

  it('keeps the sorted Date column in view on a tablet', async () => {
    await page.viewport(768, 900)
    const view = renderPage()
    await settle()
    const date = [...view.container.querySelectorAll<HTMLElement>('th')].find((cell) =>
      cell.textContent?.includes('Date')
    )
    expect(date).toBeTruthy()
    expect(date!.getBoundingClientRect().right).toBeLessThanOrEqual(768)
  })

  it.each(['ltr', 'rtl'] as const)(
    'wraps a long event title on a phone instead of scrolling sideways (%s)',
    async (dir) => {
      await page.viewport(390, 900)
      document.documentElement.dir = dir
      try {
        const view = renderPage()
        await settle()
        const scroller = view.container.querySelector<HTMLElement>('table')!.parentElement!
        expect(scroller.scrollWidth).toBeLessThanOrEqual(scroller.clientWidth)
        const title = view.getAllByText(/Changed the role of/)[0]!
        expect(getComputedStyle(title).whiteSpace).toBe('normal')
        expect(title.getBoundingClientRect().height).toBeGreaterThan(
          parseFloat(getComputedStyle(title).lineHeight)
        )
        const titles = [
          ...view.container.querySelectorAll<HTMLElement>('td [data-slot="narrow-summary"]')
        ].map((summary) => summary.previousElementSibling as HTMLElement)
        expect(titles.length).toBeGreaterThan(0)
        for (const each of titles) {
          const cell = each.closest('td')!.getBoundingClientRect()
          const box = each.getBoundingClientRect()
          const inset = dir === 'rtl' ? cell.right - box.right : box.left - cell.left
          expect(inset).toBeLessThanOrEqual(24)
        }
      } finally {
        document.documentElement.dir = ''
      }
    }
  )
})
