import './reflow.css'

import { render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'

import ViewCard from '../../blocks/view/view-card/variants/preview.vue'
import { sampleEvents, sampleNow } from '../../blocks/view/view-events-explorer/sample'
import EventsExplorerEventDocument from '../../blocks/view/view-events-explorer/variants/event-document.vue'
import ViewEventsExplorer from '../../blocks/view/view-events-explorer/variants/preview.vue'
import EventsExplorerQuery from '../../blocks/view/view-events-explorer/variants/query.vue'
import EventsExplorerSessions from '../../blocks/view/view-events-explorer/variants/sessions.vue'
import EventsExplorer from '../../blocks/view/view-events-explorer/view-events-explorer.vue'
import FileBrowserInsideAFolder from '../../blocks/view/view-file-browser/variants/inside-a-folder.vue'
import FileBrowserUploading from '../../blocks/view/view-file-browser/variants/uploading.vue'
import MarketplaceSolutionPage from '../../blocks/view/view-marketplace/variants/solution-page.vue'
import QueryEditorQuery from '../../blocks/view/view-query-editor/variants/query.vue'
import ViewTableDeployments from '../../blocks/view/view-table/variants/deployments.vue'
import ViewTicketInbox from '../../blocks/view/view-ticket-inbox/variants/preview.vue'
import ViewWafTuning from '../../blocks/view/view-waf-tuning/variants/preview.vue'
import { useToastRegion } from './toast-region'

useToastRegion()

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

const atWidth = async (width: number): Promise<void> => {
  await page.viewport(width, 900)
  await vi.waitFor(() => expect(window.innerWidth).toBe(width))
  await frame()
}

const settle = async () => {
  await frame()
  await frame()
  await frame()
}

const rowOf = (el: Element): HTMLElement => el.closest<HTMLElement>('tr')!

const clipped = (el: HTMLElement) => el.scrollWidth > el.clientWidth + 1

afterEach(async () => {
  document.documentElement.removeAttribute('dir')
  await page.viewport(414, 896)
})

describe('view blocks, styled layout', () => {
  it('fills the row whose event is open in the pane (events explorer)', async () => {
    await atWidth(1280)
    const view = render(EventsExplorerEventDocument)
    const open = await waitFor(() => {
      const button = view.container.querySelector('[data-open-event]')
      expect(button).not.toBeNull()
      return button!
    })
    const closed = view.container.querySelector(
      '[aria-expanded="false"][aria-label^="Open event"]'
    )!
    const openFill = getComputedStyle(rowOf(open)).backgroundColor
    const closedFill = getComputedStyle(rowOf(closed)).backgroundColor
    expect(openFill).not.toBe(closedFill)
  })

  it('shows the request time at 1280, whole at the end of a sideways scroll (events explorer)', async () => {
    await atWidth(1280)
    const view = render(EventsExplorerSessions)
    await waitFor(() =>
      expect(view.getByRole('columnheader', { name: /^Request time/ })).toBeTruthy()
    )
    await settle()
    const headers = view.getAllByRole('columnheader')
    const header = headers[headers.length - 1]!
    const scroller = header.closest<HTMLElement>('[data-testid$="__viewport"]')
    expect(header).toBe(view.getByRole('columnheader', { name: /^Request time/ }))
    scroller?.scrollTo({ left: scroller.scrollWidth })
    await settle()
    const edge = (scroller ?? view.container).getBoundingClientRect().right
    expect(header.getBoundingClientRect().right).toBeLessThanOrEqual(edge + 1)
  })

  it('keeps every toolbar control on the line of the query field above its match count (events explorer)', async () => {
    await atWidth(1280)
    const view = render(EventsExplorerQuery)
    await settle()
    const field = view.getByRole('combobox', { name: 'Query events' }).getBoundingClientRect()
    const refresh = view.getByTestId('refresh-button').getBoundingClientRect()
    const middle = (box: DOMRect) => box.top + box.height / 2
    expect(Math.abs(middle(field) - middle(refresh))).toBeLessThanOrEqual(2)
  })

  it('sets the error count and the 5xx codes in the error text colour on a light page (events explorer)', async () => {
    await atWidth(1280)
    const view = render(ViewEventsExplorer)
    await settle()
    const swatch = document.createElement('i')
    swatch.style.color = 'var(--text-danger)'
    view.container.append(swatch)
    const danger = getComputedStyle(swatch).color
    const codes = view.container.querySelectorAll('td [data-severity="danger"]')
    const status = [...codes].filter((code) => /^5\d\d$/.test(code.textContent?.trim() ?? ''))
    expect(status.length).toBeGreaterThan(0)
    for (const code of status) expect(getComputedStyle(code).color).toBe(danger)
    const errors = view.container.querySelector('dd[data-raised]')!
    expect(getComputedStyle(errors).color).toBe(danger)
  })

  it('cuts a long path at its end in right-to-left (events explorer)', async () => {
    await atWidth(1280)
    document.documentElement.dir = 'rtl'
    const view = render(EventsExplorer, {
      props: {
        now: sampleNow,
        events: sampleEvents
          .slice(0, 5)
          .map((event) => ({ ...event, requestUri: `/reports/${'monthly-'.repeat(40)}.pdf` }))
      }
    })
    await settle()
    const messages = view.getAllByText(/^\/reports\/monthly/)
    const cut = messages.filter(clipped)
    expect(cut.length).toBeGreaterThan(0)
    for (const message of cut) {
      expect(getComputedStyle(message).direction).toBe('ltr')
      const range = document.createRange()
      range.setStart(message.firstChild!, 0)
      range.setEnd(message.firstChild!, 1)
      expect(range.getBoundingClientRect().left).toBeGreaterThanOrEqual(
        message.getBoundingClientRect().left - 1
      )
    }
  })

  it.each([390, 1280])('reads every status in full at %ipx (view card)', async (width) => {
    await atWidth(width)
    const view = render(ViewCard)
    await settle()
    const labels = view.getAllByText('Degraded')
    expect(labels.length).toBeGreaterThan(0)
    for (const label of labels) expect(clipped(label)).toBe(false)
    const cell = labels[0]!.closest('td')!.getBoundingClientRect()
    expect(cell.width).toBeGreaterThanOrEqual(119)
    expect(cell.width).toBeLessThanOrEqual(180)
  })

  it('lets the folder path take the free width of its row (file browser)', async () => {
    await atWidth(1280)
    const view = render(FileBrowserInsideAFolder)
    const labels = await waitFor(() => {
      const found = view.container.querySelectorAll<HTMLElement>(
        '[data-testid^="breadcrumb__item-"][data-testid$="__label"]'
      )
      expect(found.length).toBeGreaterThan(1)
      return Array.from(found)
    })
    await settle()
    expect(labels.filter(clipped).map((label) => label.textContent?.trim())).toEqual([])
  })

  it('keeps the integration page title the strongest heading (marketplace solution page)', async () => {
    await atWidth(1280)
    const view = render(MarketplaceSolutionPage)
    const title = await waitFor(() => view.getByRole('heading', { level: 1 }))
    const size = (el: Element) => Number.parseFloat(getComputedStyle(el).fontSize)
    const weight = (el: Element) => Number.parseFloat(getComputedStyle(el).fontWeight)
    const sections = view.getAllByRole('heading', { level: 2 })
    expect(sections.length).toBeGreaterThan(0)
    for (const heading of sections) {
      expect(size(heading)).toBeLessThanOrEqual(size(title))
      expect(weight(heading)).toBeLessThan(weight(title))
    }
    const prose = view.container.querySelector('[role="tabpanel"] p')!
    for (const heading of sections) {
      expect(size(heading)).toBeGreaterThanOrEqual(size(prose))
      expect(weight(heading)).toBeGreaterThan(weight(prose))
    }
    const description = title.parentElement?.parentElement?.textContent ?? ''
    const first = view.container.querySelector('[role="tabpanel"] p')?.textContent?.trim() ?? ''
    expect(description).not.toContain(first)
  })

  it('hides the triage line once the columns fit (ticket inbox)', async () => {
    await atWidth(1280)
    const view = render(ViewTicketInbox)
    const [triage] = await waitFor(() => view.getAllByTestId('ticket-triage'))
    expect(triage!.getBoundingClientRect().height).toBe(0)
  })

  it('keeps the filter row one height, the Columns and View settings buttons included (file browser)', async () => {
    await atWidth(1280)
    const view = render(FileBrowserInsideAFolder)
    const refresh = await waitFor(() => view.getByRole('button', { name: 'Refresh' }))
    await settle()
    const height = (el: Element) => Math.round(el.getBoundingClientRect().height)
    const search = view.container.querySelector<HTMLElement>('[aria-label="Filter files"]')!
    expect(height(view.getByRole('button', { name: 'Columns' }))).toBe(height(refresh))
    expect(height(view.getByRole('button', { name: 'View settings' }))).toBe(height(refresh))
    expect(height(view.getByRole('button', { name: 'Download CSV' }))).toBe(height(refresh))
    expect(height(search.closest('[data-size]') ?? search)).toBe(height(refresh))
  })

  it('keeps the floating upload card inside a phone screen (file browser)', async () => {
    await atWidth(390)
    const view = render(FileBrowserUploading)
    const card = await waitFor(() => view.getByTestId('upload-progress'))
    await settle()
    const box = card.getBoundingClientRect()
    expect(box.left).toBeGreaterThanOrEqual(15)
    expect(box.right).toBeLessThanOrEqual(window.innerWidth - 15)
  })

  it('never cuts a deployment version to fit the Current tag on a phone (view table)', async () => {
    await atWidth(390)
    const view = render(ViewTableDeployments)
    const versions = await waitFor(() => {
      const found = view.getAllByTestId('deployment-version')
      expect(found.length).toBeGreaterThan(0)
      return found
    })
    await settle()
    expect(versions.filter(clipped).map((version) => version.textContent?.trim())).toEqual([])
    for (const version of versions) {
      const cell = version.closest<HTMLElement>('td, [role="rowheader"]')!
      expect(version.getBoundingClientRect().right).toBeLessThanOrEqual(
        cell.getBoundingClientRect().right + 1
      )
    }
  })

  it('shows the triage facts in the subject, once, across the full width on a phone (ticket inbox)', async () => {
    await atWidth(390)
    const view = render(ViewTicketInbox)
    const triage = await waitFor(() => {
      const found = view.getAllByTestId('ticket-triage')
      expect(found.length).toBeGreaterThan(0)
      return found
    })
    await settle()
    expect(triage[0]!.getBoundingClientRect().height).toBeGreaterThan(0)
    expect(triage.some((line) => /Urgent|High/.test(line.textContent ?? ''))).toBe(true)
    for (const folded of [/^Status/, /^Priority/, /^Assignee/, /^Next SLA/]) {
      expect(view.queryByRole('columnheader', { name: folded })).toBeNull()
    }
    const subject = view.getByRole('columnheader', { name: /Subject/ })
    const scroller = subject.closest<HTMLElement>('[data-testid$="__scroll"]')!
    expect(subject.getBoundingClientRect().right).toBeGreaterThanOrEqual(
      scroller.getBoundingClientRect().right - 1
    )
  })

  it('gives the query field its own full row on a phone (events explorer)', async () => {
    await atWidth(390)
    const view = render(EventsExplorerQuery)
    const query = await waitFor(() => view.getByTestId('events-query'))
    await settle()
    const header = query.closest('header')!
    expect(query.getBoundingClientRect().width).toBeGreaterThan(header.clientWidth * 0.9)
  })

  it('never clips Run query, and keeps the results search usable on a phone (query editor)', async () => {
    await atWidth(390)
    const view = render(QueryEditorQuery)
    const run = await waitFor(() => view.getByRole('button', { name: /^Run query/ }))
    await settle()
    expect(clipped(run)).toBe(false)
    const search = view.getByRole('textbox', { name: 'Search results' })
    expect(search.getBoundingClientRect().width).toBeGreaterThan(200)
  })

  it.each([
    ['at tablet width', 768, 'ltr'],
    ['in right-to-left', 1280, 'rtl']
  ])(
    'folds list cells into +N instead of truncating a chip %s (WAF tuning)',
    async (_l, w, dir) => {
      document.documentElement.dir = dir
      await atWidth(w)
      const view = render(ViewWafTuning)
      await waitFor(() => expect(view.getAllByTestId('table-cell-tags').length).toBeGreaterThan(0))
      await settle()
      const cells = view.getAllByTestId('table-cell-tags')
      for (const cell of cells) {
        const texts = Array.from(cell.querySelectorAll<HTMLElement>('[data-tag-text]'))
        expect(texts.filter(clipped).map((text) => text.textContent)).toEqual([])
      }
      const threats = view.getAllByText(/^(SQL injection|Unwanted access|Cross-site scripting)$/)
      expect(threats.filter(clipped).map((text) => text.textContent)).toEqual([])
    }
  )
})
