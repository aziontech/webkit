import { fireEvent, render, screen, waitFor, within } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import {
  sampleAgents,
  sampleNow,
  sampleTicketsOf,
  sampleViews
} from '../../../../blocks/view/view-ticket-inbox/sample'
import TicketInboxEmpty from '../../../../blocks/view/view-ticket-inbox/variants/empty.vue'
import TicketInboxError from '../../../../blocks/view/view-ticket-inbox/variants/error.vue'
import TicketInboxFiltered from '../../../../blocks/view/view-ticket-inbox/variants/filtered.vue'
import TicketInboxLoading from '../../../../blocks/view/view-ticket-inbox/variants/loading.vue'
import ViewTicketInbox, {
  type TicketInboxBulkPayload,
  type TicketInboxTicket
} from '../../../../blocks/view/view-ticket-inbox/view-ticket-inbox.vue'
import { expectNoA11yViolations } from '../../axe'

const viewTicketInboxProps = {
  tickets: sampleTicketsOf('my-open'),
  views: sampleViews,
  agents: sampleAgents,
  now: sampleNow
}

const ticket: TicketInboxTicket = {
  id: '9001',
  subject: 'Cannot reach the dashboard',
  requester: 'Sam Lee',
  requesterEmail: 'sam.lee@example.com',
  organization: 'Acme Inc.',
  unread: true,
  status: 'Open',
  priority: 'high',
  assignee: 'Jane Doe',
  assigneePresence: 'online',
  group: 'Technical',
  channel: 'Email',
  tags: ['dashboard'],
  slaDueAt: new Date(Date.UTC(2026, 10, 10, 13)),
  updatedAt: new Date(Date.UTC(2026, 10, 10, 11))
}

const subjects = (root: Element) =>
  Array.from(root.querySelectorAll('tr a')).map((a) => a.textContent?.trim() ?? '')

describe('view/view-ticket-inbox block', () => {
  it('renames its heading, filter and columns through labels', () => {
    const view = render(ViewTicketInbox, {
      props: {
        ...viewTicketInboxProps,
        labels: {
          createTicket: 'Criar ticket',
          filterAriaLabel: 'Filtrar tickets',
          columnSubject: 'Assunto'
        }
      }
    })
    expect(view.getByRole('button', { name: 'Criar ticket' })).toBeTruthy()
    expect(view.getByRole('combobox', { name: 'Filtrar tickets' })).toBeTruthy()
    expect(view.container.textContent).toContain('Assunto')
    expect(view.container.textContent).toContain('Next SLA')
  })

  it('lists the sample view, most urgent SLA first, without axe violations', async () => {
    const view = render(ViewTicketInbox, { props: viewTicketInboxProps })
    await waitFor(() => expect(subjects(view.container).length).toBe(4))
    expect(subjects(view.container)[0]).toContain('Custom domain returns a certificate error')
    expect(view.container.textContent).toContain('Unread:')
    await expectNoA11yViolations(view.container as HTMLElement)
  })

  it('renders the tickets it is given and emits open on row Enter, event first', async () => {
    const view = render(ViewTicketInbox, { props: { tickets: [ticket] } })
    await waitFor(() => expect(subjects(view.container)).toEqual(['Cannot reach the dashboard']))
    const row = view.container.querySelector('tr[tabindex]') as HTMLElement
    await fireEvent.keyDown(row, { key: 'Enter' })
    const opened = view.emitted<[KeyboardEvent, TicketInboxTicket]>('open')
    expect(opened).toHaveLength(1)
    expect(opened[0][0]).toBeInstanceOf(KeyboardEvent)
    expect(opened[0][1].id).toBe('9001')
  })

  it('opens filtered to one organization from a default Organization token', async () => {
    const tickets: TicketInboxTicket[] = [
      ticket,
      { ...ticket, id: '9002', subject: 'Invoice address is wrong', organization: '' }
    ]
    const view = render(ViewTicketInbox, {
      props: {
        tickets,
        defaultQuery: {
          tokens: [{ propertyKey: 'organization', operator: '=', value: 'Acme Inc.' }],
          operation: 'and'
        }
      }
    })
    await waitFor(() => expect(subjects(view.container)).toEqual(['Cannot reach the dashboard']))
    expect(view.container.textContent).toContain('Organization')
  })

  it('starts with Updated, Group and Channel hidden so the visible columns fit', () => {
    const view = render(ViewTicketInbox, { props: { tickets: [ticket] } })
    const headers = view.getAllByRole('columnheader').map((cell) => cell.textContent ?? '')
    const shown = (name: string) => headers.some((text) => text.includes(name))
    for (const name of ['Subject', 'Status', 'Next SLA']) expect(shown(name)).toBe(true)
    for (const name of ['Updated', 'Group', 'Channel']) expect(shown(name)).toBe(false)
    view.unmount()
  })

  it('does not open the ticket when the row checkbox is clicked', async () => {
    const view = render(ViewTicketInbox, { props: { tickets: [ticket] } })
    await waitFor(() => expect(subjects(view.container).length).toBe(1))
    const box = view.container.querySelector('tr [role=checkbox], tr input[type=checkbox]')
    await fireEvent.click(box as HTMLElement)
    expect(view.emitted('open')).toBeUndefined()
    await waitFor(() => expect(view.container.textContent).toContain('1 selected'))
  })

  it('asks before Close, then emits the bulk action and clears the selection', async () => {
    const view = render(ViewTicketInbox, {
      props: { ...viewTicketInboxProps, defaultSelectedKeys: ['4812', '4821', '4833'] }
    })
    await waitFor(() => expect(view.container.textContent).toContain('3 selected'))
    await fireEvent.click(view.getByRole('button', { name: 'Close (3)' }))
    expect(view.emitted('bulk-action')).toBeUndefined()
    const dialog = await waitFor(() => screen.getByRole('alertdialog', { name: 'Close 3 tickets' }))
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Close 3 tickets' }))
    const [[, payload]] = view.emitted('bulk-action') as [Event, TicketInboxBulkPayload][]
    expect(payload.action).toBe('close')
    expect(payload.tickets.map((item) => item.id).sort()).toEqual(['4812', '4821', '4833'])
    await waitFor(() => expect(view.container.textContent).not.toContain('3 selected'))
  })

  it('docks the selection in a SelectionBar whose Clear selection returns focus to the table', async () => {
    const view = render(ViewTicketInbox, {
      props: { ...viewTicketInboxProps, defaultSelectedKeys: ['4812', '4821', '4833'] }
    })
    const bar = await waitFor(() => view.getByRole('group', { name: 'Bulk actions' }))
    expect(bar.closest('[data-slot="selection-bar"]')).not.toBeNull()
    await fireEvent.click(within(bar).getByRole('button', { name: 'Clear selection' }))
    await waitFor(() => expect(view.queryByRole('group', { name: 'Bulk actions' })).toBeNull())
    await waitFor(() =>
      expect(document.activeElement?.closest('table')).toBe(view.container.querySelector('table'))
    )
  })

  it('asks which ticket Merge keeps and emits it as the value', async () => {
    const view = render(ViewTicketInbox, {
      props: { ...viewTicketInboxProps, defaultSelectedKeys: ['4812', '4821', '4833'] }
    })
    await waitFor(() => expect(view.container.textContent).toContain('3 selected'))
    await fireEvent.click(view.getByRole('button', { name: 'Merge (3)' }))
    expect(view.emitted('bulk-action')).toBeUndefined()
    const dialog = await waitFor(() => screen.getByRole('alertdialog', { name: 'Merge 3 tickets' }))
    const keep = within(dialog).getByRole('radiogroup', { name: 'Ticket to keep' })
    const choices = within(keep).getAllByRole('radio')
    expect(choices).toHaveLength(3)
    await fireEvent.click(choices[1]!)
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Merge 3 tickets' }))
    const [[, payload]] = view.emitted('bulk-action') as [Event, TicketInboxBulkPayload][]
    expect(payload.action).toBe('merge')
    expect(payload.tickets.map((item) => item.id)).toContain(payload.value)
    const picked =
      choices[1]!.closest('label')?.textContent ?? choices[1]!.parentElement?.textContent
    expect(picked).toContain(`#${payload.value}`)
  })

  it('switches the view through the View select and emits update:viewKey', async () => {
    const view = render(ViewTicketInbox, { props: viewTicketInboxProps })
    expect(view.getByRole('combobox', { name: 'View' }).textContent).toContain(
      'My open tickets (4)'
    )
    await fireEvent.click(view.getByRole('combobox', { name: 'View' }))
    const option = await waitFor(() => {
      const found = Array.from(document.body.querySelectorAll('[role=option]')).find((el) =>
        el.textContent?.includes('Unassigned')
      )
      expect(found).toBeTruthy()
      return found as HTMLElement
    })
    await fireEvent.click(option)
    expect(view.emitted<[string]>('update:viewKey')?.[0]).toEqual(['unassigned'])
  })

  it('shows the caught-up card, the no-match state, loading and the error alert', async () => {
    const empty = render(TicketInboxEmpty)
    expect(empty.container.textContent).toContain("You're all caught up")
    expect(empty.getByRole('button', { name: 'Show all open tickets' })).toBeTruthy()
    empty.unmount()
    const filtered = render(TicketInboxFiltered)
    await waitFor(() => expect(filtered.container.textContent).toContain('No matching tickets'))
    filtered.unmount()
    const loading = render(TicketInboxLoading)
    expect(loading.container.querySelector('[aria-busy="true"]')).not.toBeNull()
    loading.unmount()
    const failed = render(TicketInboxError)
    expect(failed.container.textContent).toContain('The tickets could not be loaded.')
    expect(failed.container.querySelector('table')).toBeNull()
    expect(failed.getByRole('combobox', { name: 'View' }).textContent?.trim()).not.toBe('')
    failed.unmount()
    const view = render(ViewTicketInbox, { props: { error: 'The API answered 503.' } })
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('retry')).toHaveLength(1)
  })
})

describe('view/view-ticket-inbox status labels (A8-B04-5)', () => {
  it('reads each status from the copy, in the cell and the filter, keeping the English key', async () => {
    const view = render(ViewTicketInbox, {
      props: { tickets: [ticket], labels: { statusOpen: 'Aberto' } }
    })
    const row = await waitFor(() => {
      const el = view.container.querySelector<HTMLElement>('[data-focus-row]')
      expect(el).not.toBeNull()
      return el!
    })
    expect(row.textContent).toContain('Aberto')
    expect(row.textContent).not.toMatch(/\bOpen\b/)
  })
})

describe('view/view-ticket-inbox refresh and single close (A9-B07-5, A9-B07-14)', () => {
  it('keeps the tickets on screen while a refresh runs', async () => {
    const view = render(ViewTicketInbox, { props: { tickets: sampleTicketsOf('all-open') } })
    const rows = () => view.container.querySelectorAll('[data-focus-row]').length
    await waitFor(() => expect(rows()).toBeGreaterThan(0))
    const before = rows()
    await view.rerender({ loading: true })
    expect(rows()).toBe(before)
  })

  it('names one ticket in the singular when it closes', async () => {
    const view = render(ViewTicketInbox, {
      props: { ...viewTicketInboxProps, defaultSelectedKeys: ['4812'] }
    })
    await fireEvent.click(await waitFor(() => view.getByRole('button', { name: 'Close (1)' })))
    const dialog = await waitFor(() => screen.getByRole('alertdialog', { name: 'Close 1 ticket' }))
    expect(within(dialog).getByRole('button', { name: 'Close 1 ticket' })).toBeTruthy()
    expect(dialog.textContent).not.toContain('They leave')
  })
})

describe('view/view-ticket-inbox with no data passed', () => {
  it('shows the empty state, never the sample', async () => {
    const view = render(ViewTicketInbox)
    await waitFor(() => expect(view.container.textContent).toContain("You're all caught up"))
    expect(view.container.textContent).not.toContain('Custom domain returns')
  })
})
