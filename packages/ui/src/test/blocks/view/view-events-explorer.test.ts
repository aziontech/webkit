import userEvent from '@testing-library/user-event'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/vue'
import { describe, expect, it, onTestFinished, vi } from 'vitest'
import { page, userEvent as browserUser } from 'vitest/browser'

import InvestigationTabs from '../../../../blocks/view/view-events-explorer/parts/investigation-tabs.vue'
import {
  sampleCategories,
  sampleEvents,
  sampleFields,
  sampleInvestigations,
  sampleNow
} from '../../../../blocks/view/view-events-explorer/sample'
import EventsExplorerEmpty from '../../../../blocks/view/view-events-explorer/variants/empty.vue'
import EventsExplorerFailed from '../../../../blocks/view/view-events-explorer/variants/error.vue'
import EventsExplorerEventDocument from '../../../../blocks/view/view-events-explorer/variants/event-document.vue'
import EventsExplorerFiltered from '../../../../blocks/view/view-events-explorer/variants/filtered.vue'
import EventsExplorerQuery from '../../../../blocks/view/view-events-explorer/variants/query.vue'
import EventsExplorerSessions from '../../../../blocks/view/view-events-explorer/variants/sessions.vue'
import ViewEventsExplorer, {
  type EventsExplorerEvent,
  type EventsExplorerField
} from '../../../../blocks/view/view-events-explorer/view-events-explorer.vue'
import { useToastRegion } from '../../toast-region'

const viewEventsExplorerProps = {
  events: sampleEvents,
  fields: sampleFields,
  categories: sampleCategories,
  now: sampleNow
}

useToastRegion()

const now = new Date(Date.UTC(2026, 10, 1, 12))

const record = (id: string, requestUri: string, extra: Record<string, unknown> = {}) =>
  ({
    id,
    at: new Date(now.getTime() - 5 * 60_000),
    status: 502,
    requestUri,
    host: 'store.example.com',
    ...extra
  }) as EventsExplorerEvent

describe('view/view-events-explorer block', () => {
  it('pages with the pagination footer by default and only loads more with paging more', async () => {
    const events = Array.from({ length: 30 }, (_, index) => record(`e-${index}`, `/page-${index}`))
    const paged = render(ViewEventsExplorer, { props: { events, now, moreRows: true } })
    await waitFor(() => expect(paged.queryByTestId('data-table-pagination')).not.toBeNull())
    expect(paged.queryByRole('button', { name: 'Load more' })).toBeNull()
    paged.unmount()

    const streamed = render(ViewEventsExplorer, {
      props: { events, now, paging: 'more', moreRows: true }
    })
    await waitFor(() => expect(streamed.getByRole('button', { name: 'Load more' })).toBeTruthy())
    expect(streamed.queryByTestId('data-table-pagination')).toBeNull()
  })

  it('writes its counts in the format of the locale, for screen readers too', async () => {
    const at = new Date(now.getTime() - 60_000)
    const view = render(ViewEventsExplorer, {
      props: {
        events: [record('e-1', '/page-1')],
        now,
        chartOpen: true,
        summary: { total: 24960, errors: 12480, avgRequestTimeMs: null },
        buckets: [{ at, end: now, total: 24960, statuses: { '5xx': 24960 } }]
      }
    })
    await waitFor(() => expect(view.getByText('12,480 5xx errors, 50.0% of events')).toBeTruthy())
    expect(view.container.innerHTML).toContain('with 24,960 events.')
  })

  it('states the time zone in the toolbar, outside the time range picker', async () => {
    const view = render(ViewEventsExplorer, { props: viewEventsExplorerProps })
    expect(view.getByTestId('events-time-zone').textContent?.trim()).toBe('Times in UTC')
  })

  it('keeps the average request time reading number then unit in a right-to-left page', async () => {
    document.documentElement.dir = 'rtl'
    try {
      const view = render(ViewEventsExplorer, { props: viewEventsExplorerProps })
      const time = await waitFor(() => view.getByTestId('log-summary__request-time'))
      expect(time.getAttribute('dir')).toBe('ltr')
      expect(time.textContent?.trim()).toMatch(/^\d[\d,]* ms$/)
    } finally {
      document.documentElement.removeAttribute('dir')
    }
  })

  it('shows the zone beside the picker in the Query variant and changes it there', async () => {
    const view = render(EventsExplorerQuery)
    const zone = await waitFor(() => view.getByRole('combobox', { name: 'Time zone' }))
    expect(zone.textContent).toContain('UTC+00:00')
    await userEvent.click(zone)
    const list = await waitFor(() => document.body.querySelector<HTMLElement>('[role="listbox"]'))
    await userEvent.click(within(list as HTMLElement).getByRole('option', { name: /Sao Paulo/ }))
    await waitFor(() => expect(zone.textContent).toContain('UTC−03:00, Sao Paulo'))
  })

  it('names the status colours of the volume chart in a legend, not only in the tooltip', async () => {
    const view = render(ViewEventsExplorer, { props: viewEventsExplorerProps })
    const legend = await waitFor(() => view.getByTestId('chart-legend'))
    const names = within(legend)
      .getAllByRole('button')
      .map((item) => item.textContent?.trim())
    expect(names).toEqual(['5xx', '4xx', '3xx', '2xx'])
  })

  it('names each open button from the path and time the reader sees, not the event id', async () => {
    const view = render(ViewEventsExplorer, {
      props: { now, events: [record('ev-acme', '/acme/checkout')] }
    })
    const open = await waitFor(() =>
      view.getByRole('button', { name: /^Open event: \/acme\/checkout, / })
    )
    expect(open.getAttribute('aria-label')).not.toContain('ev-acme')
    expect(open.getAttribute('aria-label')).toMatch(/\d{2}:\d{2}:\d{2}$/)
  })

  it('opens an event from its detail button, a keyboard path to the document', async () => {
    const view = render(ViewEventsExplorer, { props: viewEventsExplorerProps })
    const [open] = await waitFor(() => view.getAllByRole('button', { name: /^Open event: / }))
    expect(open).toHaveAttribute('aria-expanded', 'false')
    await fireEvent.click(open)
    await waitFor(() => expect(open).toHaveAttribute('aria-expanded', 'true'))
  })

  it('shows the trace of a request event with its critical path, and none for an event without spans', async () => {
    const spans = [
      { id: 'request', name: 'GET /cart', start: 0, duration: 120 },
      { id: 'origin', parentId: 'request', name: 'fetch origin', start: 10, duration: 100 }
    ]
    const view = render(ViewEventsExplorer, {
      props: {
        now,
        events: [
          record('ev-trace', '/slow', { requestId: 'req-1', spans }),
          record('ev-plain', '/plain', { at: new Date(now.getTime() - 6 * 60_000) })
        ]
      }
    })
    const open = await waitFor(() => view.getByRole('button', { name: /^Open event: \/slow, / }))
    await fireEvent.click(open)
    const [trace] = await waitFor(() =>
      view.getAllByRole('treegrid', { name: 'Trace of request req-1' })
    )
    const critical = trace?.querySelectorAll('[data-critical]') ?? []
    expect([...critical].map((row) => row.getAttribute('data-span-id'))).toEqual([
      'request',
      'origin'
    ])
    await fireEvent.click(view.getByRole('button', { name: /^Open event: \/plain, / }))
    await waitFor(() => expect(view.queryAllByRole('treegrid')).toHaveLength(0))
  })

  it('shows the applied fields as tokens of the PropertyFilter (Filtered)', async () => {
    const view = render(EventsExplorerFiltered)
    const tokens = view.getAllByTestId('events-filter__token').map((token) => token.textContent)
    expect(tokens.some((text) => text?.includes('502'))).toBe(true)
    expect(tokens.some((text) => text?.includes('504'))).toBe(true)
  })

  it('renders the events it is given instead of the sample, and No events yet for none', async () => {
    const view = render(ViewEventsExplorer, {
      props: { now, events: [record('ev-acme', '/acme/checkout')] }
    })
    await waitFor(() => expect(view.container.textContent).toContain('/acme/checkout'))
    expect(view.container.textContent).not.toContain('/assets/app.js')
    expect(view.getAllByRole('button', { name: /^Open event: / })).toHaveLength(1)
    view.unmount()
    const empty = render(EventsExplorerEmpty)
    await waitFor(() => expect(empty.container.textContent).toContain('No events yet'))
  })

  it('translates the toolbar, the summary and the empty state through labels', async () => {
    const view = render(ViewEventsExplorer, {
      props: {
        now,
        events: [],
        labels: {
          timesIn: (timeZone: string) => `Horários em ${timeZone}`,
          filterAriaLabel: 'Filtrar eventos',
          summaryEvents: 'Eventos',
          noTrafficTitle: 'Nenhum evento ainda'
        }
      }
    })
    expect(view.getByTestId('events-time-zone').textContent?.trim()).toBe('Horários em UTC')
    expect(view.getByRole('combobox', { name: 'Filtrar eventos' })).toBeTruthy()
    expect(view.container.textContent).toContain('Eventos')
    await waitFor(() => expect(view.container.textContent).toContain('Nenhum evento ainda'))
    expect(view.getByRole('button', { name: 'Refresh' })).toBeTruthy()
  })

  it('builds the columns from the fields it is given', async () => {
    await page.viewport(1280, 900)
    onTestFinished(() => page.viewport(414, 896))
    const fields: EventsExplorerField[] = [
      { id: 'time', label: 'Time', core: true },
      { id: 'status', label: 'Status', core: true },
      { id: 'requestUri', label: 'Path', core: true, principal: true },
      { id: 'zone', label: 'DNS zone', category: 'dns' }
    ]
    const view = render(ViewEventsExplorer, {
      props: { now, fields, events: [record('ev-1', '/zone', { zone: 'example.org' })] }
    })
    await waitFor(() => expect(view.container.textContent).toContain('/zone'))
    const headers = Array.from(view.container.querySelectorAll('th')).map(
      (th) => th.textContent?.trim() ?? ''
    )
    expect(headers.some((text) => text.includes('Path'))).toBe(true)
    expect(headers.some((text) => text.includes('Host'))).toBe(false)
    expect(headers.some((text) => text.includes('DNS zone'))).toBe(true)
    expect(view.container.textContent).toContain('example.org')
  })

  it('shows the events of a server page as given, without filtering them again', async () => {
    const old = record('ev-old', '/matched-on-the-server', {
      at: new Date(now.getTime() - 3 * 86_400_000),
      status: 200
    })
    const view = render(ViewEventsExplorer, {
      props: { now, total: 120, events: [old], filters: { period: ['15m'], status: [502] } }
    })
    await waitFor(() => expect(view.container.textContent).toContain('/matched-on-the-server'))
  })

  it('never counts 0 values while the events load or after they fail to load', async () => {
    await page.viewport(1280, 900)
    const loading = render(ViewEventsExplorer, { props: { loading: true } })
    await waitFor(() =>
      expect(loading.getAllByTestId('field-row__count-loading').length).toBeGreaterThan(0)
    )
    expect(loading.queryAllByLabelText('0 distinct values')).toHaveLength(0)
    loading.unmount()
    const failed = render(ViewEventsExplorer, { props: { error: 'The API answered 503.' } })
    await waitFor(() =>
      expect(failed.getAllByLabelText(/values unknown$/).length).toBeGreaterThan(0)
    )
    expect(failed.queryAllByLabelText('0 distinct values')).toHaveLength(0)
    await page.viewport(414, 896)
  })

  it('gives each value count a framed trigger of at least 24 px that opens the top values', async () => {
    await page.viewport(1280, 900)
    try {
      const view = render(ViewEventsExplorer, { props: viewEventsExplorerProps })
      const trigger = await waitFor(() =>
        view.getByRole('button', { name: /^Filter by Status, \d+ values$/ })
      )
      const count = within(trigger).getByTestId('field-row__count')
      expect(count.classList.contains('min-h-6')).toBe(true)
      expect(count.classList.contains('min-w-6')).toBe(true)
      expect(count.classList.contains('hover:bg-(--bg-hover)')).toBe(true)
    } finally {
      await page.viewport(414, 896)
    }
  })

  it('focuses Filter events on / with nothing focused', async () => {
    const view = render(ViewEventsExplorer, { props: viewEventsExplorerProps })
    const field = await waitFor(() => view.getByRole('combobox', { name: 'Filter events' }))
    ;(document.activeElement as HTMLElement | null)?.blur()
    await fireEvent.keyDown(document.body, { key: '/' })
    await waitFor(() => expect(document.activeElement).toBe(field))
  })

  it('replaces the log with a danger alert whose Try again emits retry', async () => {
    const failed = render(EventsExplorerFailed)
    expect(failed.container.textContent).toContain('Could not load events.')
    failed.unmount()
    const view = render(ViewEventsExplorer, { props: { error: 'The API answered 503.' } })
    expect(view.container.textContent).toContain('The API answered 503.')
    expect(view.container.textContent).not.toContain('/assets/app.js')
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('retry')).toHaveLength(1)
  })

  it('tells a permission error and missing events from a server error', async () => {
    const denied = render(ViewEventsExplorer, {
      props: { events: [], error: { status: 403, title: 'Forbidden' } }
    })
    expect(denied.getByTestId('events-error').dataset.type).toBe('permission')
    expect(denied.container.textContent).toContain("You can't view these events")
    expect(denied.queryByRole('button', { name: 'Try again' })).toBeNull()
    denied.unmount()
    const missing = render(ViewEventsExplorer, { props: { events: [], error: { status: 404 } } })
    expect(missing.container.textContent).toContain('Events not found')
    missing.unmount()
    const failed = render(ViewEventsExplorer, {
      props: {
        events: [],
        error: { status: 500, detail: 'The API answered 500.', requestId: 'r1' }
      }
    })
    expect(failed.container.textContent).toContain('The API answered 500. Request ID r1.')
    await fireEvent.click(failed.getByRole('button', { name: 'Try again' }))
    expect(failed.emitted('retry')).toHaveLength(1)
  })

  it('loads the sample only when no events are given', async () => {
    const view = render(ViewEventsExplorer, { props: viewEventsExplorerProps })
    await waitFor(() => expect(view.container.textContent).toContain('/assets/app.js'))
  })

  it('emits refresh, select and the filter model instead of faking them', async () => {
    const given = record('ev-acme', '/acme/checkout')
    const view = render(ViewEventsExplorer, { props: { now, events: [given] } })
    await fireEvent.click(view.getByRole('button', { name: 'Refresh' }))
    expect(view.emitted('refresh')).toHaveLength(1)
    await browserUser.type(view.getByRole('combobox', { name: 'Filter events' }), 'checkout{Enter}')
    await waitFor(() => expect(view.emitted('update:search')?.at(-1)).toEqual(['checkout']))
    const open = await waitFor(() =>
      view.getByRole('button', { name: /^Open event: \/acme\/checkout, / })
    )
    await fireEvent.click(open)
    const selected = view.emitted('select') as [MouseEvent, EventsExplorerEvent][]
    expect(selected).toHaveLength(1)
    expect(selected[0][0]).toBeInstanceOf(Event)
    expect(selected[0][1]).toEqual(given)
  })

  it('keeps each investigation tab its own search, and Delete closes the focused tab (Sessions)', async () => {
    const view = render(EventsExplorerSessions)
    const search = () =>
      view
        .queryAllByTestId('events-filter__token')
        .filter((token) => token.textContent?.includes('WAF block'))
    expect(search()).toHaveLength(0)
    const security = view.getByTestId('session-tab-s3')
    await fireEvent.click(security)
    await waitFor(() => expect(search()).toHaveLength(1))
    await fireEvent.click(view.getByTestId('session-tab-s2'))
    await waitFor(() => expect(search()).toHaveLength(0))

    const tab = view.getByTestId('session-tab-s3')
    expect(tab.getAttribute('aria-keyshortcuts')).toBe('Delete')
    tab.focus()
    await fireEvent.keyDown(tab, { key: 'Delete' })
    await waitFor(() => expect(view.queryByTestId('session-tab-s3')).toBeNull())
    await waitFor(() => expect(document.activeElement).toBe(view.getByTestId('session-tab-s2')))
  })

  it('deletes a saved query with an Undo toast that brings it back (Query)', async () => {
    const view = render(EventsExplorerQuery)
    await fireEvent.click(view.getByTestId('saved-queries__trigger'))
    const panel = await waitFor(() => {
      const node = document.body.querySelector<HTMLElement>('[data-testid="saved-queries"]')
      expect(node).not.toBeNull()
      return node as HTMLElement
    })
    await fireEvent.click(within(panel).getByRole('button', { name: 'Delete Server errors' }))
    await waitFor(() =>
      expect(within(panel).queryByRole('button', { name: 'Delete Server errors' })).toBeNull()
    )
    const toast = await waitFor(
      () => {
        const node = screen
          .getAllByText('Saved query “Server errors” deleted.')
          .map((text) => text.closest<HTMLElement>('[data-toast-id]'))
          .find(Boolean)
        expect(node).toBeTruthy()
        return node as HTMLElement
      },
      { timeout: 3000 }
    )
    await fireEvent.click(within(toast).getByRole('button', { name: 'Undo' }))
    if (!document.body.querySelector('[data-testid="saved-queries"]'))
      await fireEvent.click(view.getByTestId('saved-queries__trigger'))
    await waitFor(() =>
      expect(document.body.querySelector('[aria-label="Delete Server errors"]')).not.toBeNull()
    )
  })

  it('keeps every column of the wide log when the explorer is narrow (Query, EventDocument)', async () => {
    for (const variant of [EventsExplorerQuery, EventsExplorerEventDocument]) {
      const view = render(variant)
      for (const name of [/^Time/, /^Status/, /^Remote address/, /^Method/, /^Path/, /^Host/])
        await waitFor(() => expect(view.queryByRole('columnheader', { name })).not.toBeNull())
      view.unmount()
    }
  })

  it('groups an event with no status apart in the chart, never as an error', async () => {
    const view = render(ViewEventsExplorer, {
      props: { now, chartOpen: true, events: [record('ev-1', '/one', { status: undefined })] }
    })
    const legend = await waitFor(() => view.getByTestId('chart-legend'))
    expect(within(legend).getByRole('button', { name: /No status/ })).toBeTruthy()
    expect(view.getByText('0 5xx errors, 0.0% of events')).toBeTruthy()
  })

  it('opens the event drawer on a phone without focusing a search field', async () => {
    await page.viewport(390, 844)
    const view = render(ViewEventsExplorer, { props: viewEventsExplorerProps })
    const [open] = await waitFor(() => view.getAllByRole('button', { name: /^Open event: / }))
    await fireEvent.click(open!)
    const drawer = await waitFor(() => document.querySelector<HTMLElement>('[role="dialog"]')!)
    await waitFor(() => expect(drawer.contains(document.activeElement)).toBe(true))
    expect(['INPUT', 'TEXTAREA']).not.toContain(document.activeElement?.tagName)
    await page.viewport(414, 896)
  })

  it('states the time zone in the toolbar of the EventDocument variant', () => {
    const view = render(EventsExplorerEventDocument)
    expect(view.getByTestId('events-time-zone').textContent?.trim()).toBe('Times in UTC')
  })

  it('runs its typed query on the log through the block (Query)', async () => {
    const view = render(EventsExplorerQuery)
    const opens = await waitFor(() => view.getAllByRole('button', { name: /^Open event: / }))
    const rows = opens.map((button) => button.closest<HTMLElement>('tr')!)
    for (const row of rows) {
      expect(row.textContent).toMatch(/50[24]/)
      expect(row.textContent).toContain('api.example.com')
    }
  })

  it('filters by and excludes a value from the open document, with a != token (EventDocument)', async () => {
    await page.viewport(1440, 900)
    try {
      const view = render(EventsExplorerEventDocument)
      const exclusions = () =>
        view
          .getAllByTestId('events-filter__token')
          .filter((token) => token.textContent?.includes('!='))
      expect(exclusions()[0]?.textContent).toContain('legacy.example.com')
      await waitFor(() => view.getByTestId('document-fields'))
      const query = view.getByRole('textbox', { name: 'Search in this event' })
      await fireEvent.update(query, 'zzz')
      await waitFor(() => expect(view.queryByTestId('document-fields')).toBeNull())
      await fireEvent.update(query, '')
      const fields = await waitFor(() => view.getByTestId('document-fields'))
      const exclude = within(fields).getAllByRole('button', { name: /^Exclude Host / })[0]
      await fireEvent.click(exclude)
      await waitFor(() => expect(exclusions()).toHaveLength(2))
    } finally {
      await page.viewport(414, 896)
    }
  })
})

describe('view/view-events-explorer investigation tabs (A8-B04-9, A8-B04-11)', () => {
  const openActions = async (view: ReturnType<typeof render>) => {
    await fireEvent.click(view.getByTestId('session-actions'))
    return (label: string) =>
      waitFor(() => {
        const item = Array.from(
          document.body.querySelectorAll<HTMLElement>('[role=menuitem]')
        ).find((el) => el.textContent?.includes(label))
        expect(item).toBeDefined()
        return item!
      })
  }

  it('emits duplicate and close with the DOM event first and the tab id second', async () => {
    const view = render(InvestigationTabs, {
      props: { sessions: sampleInvestigations, currentName: 'API errors', notice: '', active: 's2' }
    })
    const item = await openActions(view)
    await fireEvent.click(await item('Close investigation'))
    const [[event, id]] = view.emitted<[Event, string]>('close')!
    expect(event).toBeInstanceOf(Event)
    expect(id).toBe('s2')
  })

  it('says why the last investigation cannot be closed', async () => {
    const view = render(InvestigationTabs, {
      props: {
        sessions: [sampleInvestigations[0]!],
        currentName: 'All traffic',
        notice: '',
        active: 's1'
      }
    })
    const item = await openActions(view)
    const close = await item('Close investigation')
    expect(close.getAttribute('aria-disabled')).toBe('true')
    expect(close.getAttribute('title')).toBe('Keep at least one investigation open.')
  })
})

const catchCsv = () => {
  let blob: Blob | null = null
  const spies = [
    vi.spyOn(URL, 'createObjectURL').mockImplementation((value) => {
      blob = value as Blob
      return 'blob:test'
    }),
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {}),
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
  ]
  onTestFinished(() => spies.forEach((spy) => spy.mockRestore()))
  return () =>
    waitFor(async () => {
      expect(blob).not.toBeNull()
      return blob!.text()
    })
}

describe('view/view-events-explorer log and filters (A9-B06)', () => {
  const fields: EventsExplorerField[] = [
    { id: 'time', label: 'Time', core: true },
    { id: 'status', label: 'Status', core: true },
    { id: 'requestUri', label: 'Path', core: true, principal: true },
    { id: 'host', label: 'Host', category: 'request' },
    { id: 'scheme', label: 'Scheme', category: 'request' },
    { id: 'region', label: 'Region', category: 'other' },
    { id: 'zone', label: 'Zone', category: 'other' }
  ]
  const categories = [
    { id: 'request', label: 'Request' },
    { id: 'other', label: 'Other' }
  ]
  const openNames = (view: ReturnType<typeof render>) =>
    view.queryAllByRole('button', { name: /^Open event: / }).map((el) => el.ariaLabel ?? '')

  it('sorts and exports Time by the moment, across a month boundary (A9-B06-4)', async () => {
    await page.viewport(1600, 900)
    const csv = catchCsv()
    const events = [
      record('b', '/second', { at: new Date(Date.UTC(2026, 11, 1, 0, 10)) }),
      record('a', '/first', { at: new Date(Date.UTC(2026, 10, 30, 23, 50)) })
    ]
    const view = render(ViewEventsExplorer, {
      props: {
        events,
        fields,
        categories,
        now: new Date(Date.UTC(2026, 11, 1, 1)),
        filters: { period: ['24h'] }
      }
    })
    await waitFor(() => expect(openNames(view)).toHaveLength(2))
    const timeHead = () =>
      view
        .getAllByRole('columnheader', { name: /Time/ })
        .find((head) => head.hasAttribute('data-sortable'))!
    const isAscending = () => timeHead().ariaSort
    for (let step = 0; step < 2 && isAscending() !== 'ascending'; step += 1)
      await fireEvent.click(within(timeHead()).getByRole('button', { name: /^Sort by/ }))
    expect(isAscending()).toBe('ascending')
    expect(openNames(view).map((name) => name.includes('/first'))).toEqual([true, false])
    await fireEvent.click(view.getByRole('button', { name: 'Download CSV' }))
    const [header, first, second] = (await csv()).replace('\uFEFF', '').split('\r\n')
    expect(header).toMatch(/^Time,Status,Path/)
    expect(first).toMatch(/^"Nov 30, 23:50:00",502,\/first/)
    expect(second).toMatch(/^"Dec 0?1, 00:10:00",502,\/second/)
  })

  it('keeps an event that holds every searched word in any field (A9-B06-3)', async () => {
    const view = render(ViewEventsExplorer, {
      props: {
        events: [record('a', '/api/session?user=ana'), record('b', '/api/orders')],
        fields,
        categories,
        now,
        search: 'session ana store.example.com'
      }
    })
    await waitFor(() => expect(openNames(view)).toHaveLength(1))
    expect(openNames(view)[0]).toContain('/api/session')
  })

  it.each(['status >= 500 AND host : kubernetes', 'host : kubernetes'])(
    'clears the whole typed query with Clear filters: %s (A9-B06-10)',
    async (text) => {
      const view = render(EventsExplorerQuery)
      const bar = await waitFor(() => view.getByRole('combobox', { name: /query/i }))
      await fireEvent.update(bar, text)
      await fireEvent.keyDown(bar, { key: 'Enter' })
      const clear = await waitFor(() => view.getByRole('button', { name: 'Clear filters' }))
      expect(openNames(view)).toHaveLength(0)
      await fireEvent.click(clear)
      await waitFor(() => expect(openNames(view).length).toBeGreaterThan(0))
      expect((bar as HTMLInputElement).value).toBe('')
    }
  )

  it('offers no Clear filters when match rejects nothing (A9-B06-10)', async () => {
    const events = [record('old', '/old', { at: new Date(now.getTime() - 5 * 86_400_000) })]
    const view = render(ViewEventsExplorer, {
      props: { events, fields, categories, now, match: () => true }
    })
    await waitFor(() => expect(view.container.textContent).toContain('No events in this window'))
    expect(view.queryByRole('button', { name: 'Clear filters' })).toBeNull()
  })

  it('keeps the keyboard focus in the fields panel when a field changes list (A9-B06-14)', async () => {
    await page.viewport(1600, 900)
    const view = render(ViewEventsExplorer, {
      props: { events: [record('a', '/first')], fields, categories, now }
    })
    const checkbox = (name: string) => view.getByRole('checkbox', { name }) as HTMLInputElement
    await waitFor(() => expect(checkbox('Host').checked).toBe(true))
    const user = userEvent.setup()
    checkbox('Host').focus()
    await user.keyboard(' ')
    await waitFor(() => expect(checkbox('Host').checked).toBe(false))
    await waitFor(() => expect(document.activeElement).toBe(checkbox('Host')))
    await user.keyboard(' ')
    await waitFor(() => expect(checkbox('Host').checked).toBe(true))
    await waitFor(() => expect(document.activeElement).toBe(checkbox('Host')))

    await fireEvent.click(view.getByRole('button', { name: /^Other/ }))
    await waitFor(() => checkbox('Region'))
    checkbox('Region').focus()
    await user.keyboard(' ')
    await waitFor(() => expect(checkbox('Region').checked).toBe(true))
    await fireEvent.click(view.getByRole('button', { name: /^Other/ }))
    await waitFor(() => expect(checkbox('Zone').closest('[hidden]')).not.toBeNull())
    checkbox('Region').focus()
    await user.keyboard(' ')
    await waitFor(() => expect(checkbox('Region').checked).toBe(false))
    await waitFor(() => expect(document.activeElement).toBe(checkbox('Host')))
  })
})

describe('view/view-events-explorer with no data passed', () => {
  it('shows the empty state, never the sample', async () => {
    const view = render(ViewEventsExplorer)
    await waitFor(() => expect(view.container.textContent).toContain('No events yet'))
    expect(view.container.textContent).not.toContain('api.example.com')
  })
})
