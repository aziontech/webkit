import '../../reflow.css'

import { cleanup, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'

import ConnectorsPreview from '../../../../blocks/view/view-connectors/variants/preview.vue'
import ConnectorsSettings from '../../../../blocks/view/view-connectors/variants/settings.vue'
import CustomPagesSettings from '../../../../blocks/view/view-custom-pages/variants/settings.vue'
import { sampleCategories, sampleFields } from '../../../../blocks/view/view-events-explorer/sample'
import EventsExplorerPreview from '../../../../blocks/view/view-events-explorer/variants/preview.vue'
import ViewEventsExplorer from '../../../../blocks/view/view-events-explorer/view-events-explorer.vue'
import FileBrowserUploading from '../../../../blocks/view/view-file-browser/variants/uploading.vue'
import ConfigurePage from '../../../../blocks/view/view-marketplace/parts/configure-page.vue'
import { sampleWaitingRoomSettings } from '../../../../blocks/view/view-marketplace/sample'
import NetworkListDetail from '../../../../blocks/view/view-network-lists/variants/detail.vue'
import { sampleTablesWithEvents } from '../../../../blocks/view/view-query-editor/sample'
import QueryEditorQuery from '../../../../blocks/view/view-query-editor/variants/query.vue'
import TablesUnavailable from '../../../../blocks/view/view-query-editor/variants/tables-unavailable.vue'
import ViewQueryEditor from '../../../../blocks/view/view-query-editor/view-query-editor.vue'
import RevocationListFacts from '../../../../blocks/view/view-revocation-lists/parts/revocation-list-facts.vue'
import {
  sampleReferenceTime,
  sampleRevocationLists
} from '../../../../blocks/view/view-revocation-lists/sample'
import RevocationListDetail from '../../../../blocks/view/view-revocation-lists/variants/detail.vue'
import ViewRevocationLists from '../../../../blocks/view/view-revocation-lists/view-revocation-lists.vue'
import TicketInboxLoading from '../../../../blocks/view/view-ticket-inbox/variants/loading.vue'
import WafAllow from '../../../../blocks/view/view-waf-tuning/variants/allow.vue'
import WafTuningPreview from '../../../../blocks/view/view-waf-tuning/variants/preview.vue'
import ViewWafTuning from '../../../../blocks/view/view-waf-tuning/view-waf-tuning.vue'

afterEach(async () => {
  cleanup()
  document.documentElement.dir = ''
  await page.viewport(1280, 900)
})

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
const settle = async () => {
  for (let i = 0; i < 6; i += 1) await frame()
}

const sectionGap = () =>
  parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--layout-section-gap')) *
  parseFloat(getComputedStyle(document.documentElement).fontSize)

const bandGaps = (root: Element) => {
  const bands = [...root.querySelectorAll<HTMLElement>('[data-slot="settings-group"]')]
  return bands.slice(1).map((band, index) => {
    const before = bands[index]!.getBoundingClientRect().bottom
    return Math.round(band.getBoundingClientRect().top - before)
  })
}

const headers = (root: Element) =>
  [...root.querySelectorAll<HTMLElement>('th')].map((cell) => ({
    text: cell.textContent?.trim() ?? '',
    width: Math.round(cell.getBoundingClientRect().width),
    cut: [...cell.querySelectorAll<HTMLElement>('*')].some(
      (el) => el.children.length === 0 && el.clientWidth > 1 && el.scrollWidth > el.clientWidth + 1
    )
  }))

describe('view blocks — settings bands', () => {
  it.each([
    ['view/view-connectors', ConnectorsSettings],
    ['view/view-custom-pages', CustomPagesSettings]
  ])('%s keeps one section step between its bands', async (_name, Variant) => {
    const view = render(Variant)
    await settle()
    const gaps = bandGaps(view.container)
    expect(gaps.length).toBeGreaterThan(0)
    for (const gap of gaps) expect(gap).toBe(Math.round(sectionGap()))
  })

  it.each([
    ['view/view-network-lists', NetworkListDetail],
    ['view/view-revocation-lists', RevocationListDetail]
  ])('%s keeps one section step before the danger zone', async (_name, Detail) => {
    const view = render(Detail)
    await settle()
    const danger = view.container.querySelector<HTMLElement>('[data-slot="settings-group"]')!
    const band = danger.parentElement!
    const before = band.previousElementSibling!
    const gap = danger.getBoundingClientRect().top - before.getBoundingClientRect().bottom
    expect(Math.round(gap)).toBe(Math.round(sectionGap()))
  })

  it('view/view-connectors shows a locked type as readable text, not disabled cards', async () => {
    const view = render(ConnectorsSettings)
    await settle()
    expect(view.queryByRole('radiogroup', { name: 'Type' })).toBeNull()
    const value = view.getByText('HTTP', { selector: 'span' })
    expect(getComputedStyle(value).color).toBe(
      getComputedStyle(view.getByText('Type', { selector: '[data-testid$="__title"]' })).color
    )
  })
})

describe('view blocks — right-to-left values', () => {
  it('keeps an IPv6 range in its order in right-to-left', async () => {
    document.documentElement.dir = 'rtl'
    const view = render(NetworkListDetail)
    await settle()
    const entry = view.getByText('2001:db8::/48')
    expect(entry.getAttribute('dir')).toBe('ltr')
    expect(getComputedStyle(entry).direction).toBe('ltr')
  })

  it('keeps table data and query history in code order in right-to-left', async () => {
    document.documentElement.dir = 'rtl'
    const data = render(ViewQueryEditor, {
      props: { tables: sampleTablesWithEvents, table: 'tbl-events' }
    })
    await settle()
    const path = data.getAllByText('/pricing')[0]!
    expect(getComputedStyle(path).direction).toBe('ltr')
    cleanup()
    const query = render(QueryEditorQuery)
    await settle()
    const sql = [...query.container.querySelectorAll<HTMLElement>('[title^="SELECT"] span')].find(
      (el) => el.children.length === 0 && el.textContent?.trim().startsWith('SELECT')
    )
    expect(sql).toBeTruthy()
    expect(getComputedStyle(sql!).direction).toBe('ltr')
  })
})

describe('view blocks — column widths', () => {
  it('view/view-events-explorer cuts no header while loading and keeps the loaded widths', async () => {
    const loading = render(ViewEventsExplorer, {
      props: { fields: sampleFields, categories: sampleCategories, loading: true }
    })
    await settle()
    const before = headers(loading.container).filter((cell) => cell.text)
    expect(before.filter((cell) => cell.cut).map((cell) => cell.text)).toEqual([])
    cleanup()
    const loaded = render(EventsExplorerPreview)
    await settle()
    const after = headers(loaded.container).filter((cell) => cell.text)
    for (const cell of before) {
      const match = after.find((other) => other.text === cell.text)
      if (match && !match.text.startsWith('Event')) expect(match.width).toBe(cell.width)
    }
  })

  it('view/view-events-explorer lets the source wrap instead of cutting it on a phone', async () => {
    await page.viewport(390, 844)
    const view = render(EventsExplorerPreview)
    await settle()
    const sources = await vi.waitFor(() => {
      const found = [...view.container.querySelectorAll<HTMLElement>('td .text-body-xs')]
      expect(found.length).toBeGreaterThan(0)
      return found
    })
    for (const source of sources)
      expect(source.scrollWidth).toBeLessThanOrEqual(source.clientWidth + 1)
  })

  it('view/view-waf-tuning cuts no header while loading and end-aligns the hits', async () => {
    const loading = render(ViewWafTuning, { props: { loading: true } })
    await settle()
    const before = headers(loading.container).filter((cell) => cell.text)
    expect(before.filter((cell) => cell.cut).map((cell) => cell.text)).toEqual([])
    cleanup()
    const loaded = render(WafTuningPreview)
    await settle()
    const after = headers(loaded.container).filter((cell) => cell.text)
    for (const name of ['Hits', 'Top IP addresses', 'Top countries', 'Top paths']) {
      const a = before.find((cell) => cell.text.startsWith(name))
      const b = after.find((cell) => cell.text.startsWith(name))
      expect(b?.width).toBe(a?.width)
    }
    const hits = [...loaded.container.querySelectorAll<HTMLElement>('tbody td')].filter((cell) =>
      /^[\d,]+$/.test(cell.textContent?.trim() ?? '')
    )
    const ends = new Set(
      hits.map((cell) => Math.round(cell.querySelector('span')!.getBoundingClientRect().right))
    )
    expect(hits.length).toBeGreaterThan(1)
    expect(ends.size).toBe(1)
  })

  it('view/view-waf-tuning starts every rule description on one edge in the allow dialog', async () => {
    render(WafAllow)
    await waitFor(() => expect(document.body.querySelector('[role="dialog"] ul li')).not.toBeNull())
    await settle()
    const items = [...document.body.querySelectorAll<HTMLElement>('[role="dialog"] ul li')]
    const starts = new Set(
      items.map((item) => Math.round(item.children[1]!.getBoundingClientRect().left))
    )
    expect(items.length).toBeGreaterThan(1)
    expect(starts.size).toBe(1)
  })

  it('view/view-connectors leaves the target host readable at tablet width', async () => {
    await page.viewport(768, 900)
    const view = render(ConnectorsPreview)
    await settle()
    const target = [...view.container.querySelectorAll<HTMLElement>('th')].find(
      (cell) => cell.textContent?.trim() === 'Target'
    )!
    expect(target.getBoundingClientRect().width).toBeGreaterThanOrEqual(208)
  })
})

describe('view blocks — states', () => {
  it('view/view-query-editor shows both unavailable actions in full', async () => {
    const view = render(TablesUnavailable)
    await settle()
    for (const name of ['Open editor', 'Try again']) {
      const button = view.getByRole('button', { name })
      const label = [...button.querySelectorAll<HTMLElement>('*')].find(
        (el) => el.children.length === 0 && el.textContent?.trim() === name
      )!
      expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth + 1)
    }
  })

  it('view/view-revocation-lists draws as many loading facts as loaded facts', async () => {
    const base = {
      issuer: '',
      lastUpdate: new Date(sampleReferenceTime),
      nextUpdate: null,
      revokedCount: 0,
      usedBy: [],
      now: sampleReferenceTime,
      label: 'Facts'
    }
    const loading = render(RevocationListFacts, { props: { ...base, loading: true } })
    const loadingCount = loading.container.querySelectorAll('dt').length
    cleanup()
    const loaded = render(RevocationListFacts, { props: { ...base, number: '1A' } })
    expect(loadingCount).toBe(loaded.container.querySelectorAll('dt').length)
  })

  it('view/view-revocation-lists reads its next updates on the block clock', async () => {
    const view = render(ViewRevocationLists, {
      props: { revocationLists: sampleRevocationLists, now: new Date(sampleReferenceTime) }
    })
    await settle()
    const row = [...view.container.querySelectorAll('tbody tr')].find((tr) =>
      tr.textContent?.includes('devices-crl')
    )!
    expect(row.textContent).toContain('Expiring soon')
    expect(row.textContent).toMatch(/in 5 days/)
  })

  it('view/view-ticket-inbox shows the View placeholder while loading, aligned with the row', async () => {
    const view = render(TicketInboxLoading)
    await settle()
    const trigger = view.getByRole('combobox', { name: 'View' })
    expect(trigger.textContent).toContain('View')
    const value = trigger.querySelector('[data-filled]')!
    expect(value.getAttribute('data-filled')).toBe('false')
  })

  it('view/view-file-browser keeps the pagination clear of the transfer card on a phone', async () => {
    await page.viewport(390, 844)
    const view = render(FileBrowserUploading)
    await settle()
    const card = document.body.querySelector<HTMLElement>('[data-slot="upload-progress"]')
    const pager = view.container.querySelector<HTMLElement>('nav[aria-label*="agination"]')
    expect(card).not.toBeNull()
    expect(pager).not.toBeNull()
    window.scrollTo(0, document.documentElement.scrollHeight)
    await settle()
    expect(pager!.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      card!.getBoundingClientRect().top
    )
  })

  it('view/view-marketplace puts the configure form in the form column, its settings rows on one edge', async () => {
    const view = render(ConfigurePage, { props: { settings: sampleWaitingRoomSettings } })
    await settle()
    const form = view.container.querySelector<HTMLElement>('form')!
    expect(form.getBoundingClientRect().width).toBeLessThan(1100)
    const switchEl = view.getByRole('switch', { name: 'Queue visitors' })
    const capacity = view.getByRole('textbox', { name: /Capacity/ })
    const fieldOf = (el: HTMLElement) => el.closest<HTMLElement>('[data-slot="settings-row"]')!
    expect(Math.round(fieldOf(switchEl).getBoundingClientRect().left)).toBe(
      Math.round(fieldOf(capacity).getBoundingClientRect().left)
    )
  })
})
