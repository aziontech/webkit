import type { PriorityTagPriority } from '@aziontech/ui/priority-tag'
import type { TagSeverity } from '@aziontech/ui/tag'

import type { TicketInboxCopy } from './view-ticket-inbox.ticket-inbox-copy'
import type { TicketInboxStatus, TicketInboxTicket } from './view-ticket-inbox.vue'

export const TICKET_STATUSES: TicketInboxStatus[] = ['New', 'Open', 'Pending', 'On hold', 'Solved']

export const statusSeverity: Record<TicketInboxStatus, TagSeverity> = {
  New: 'warning',
  Open: 'info',
  Pending: 'neutral',
  'On hold': 'neutral',
  Solved: 'success'
}

const PRIORITY_RANK: Record<PriorityTagPriority, number> = {
  urgent: 0,
  high: 1,
  medium: 2,
  low: 3,
  none: 4
}

export const priorityOptionsOf = (copy: TicketInboxCopy) => [
  { value: 'urgent', label: copy.priorityUrgent },
  { value: 'high', label: copy.priorityHigh },
  { value: 'medium', label: copy.priorityMedium },
  { value: 'low', label: copy.priorityLow },
  { value: 'none', label: copy.priorityNone }
]

export const optionsOf = (values: string[]) =>
  [...new Set(values.filter(Boolean))].sort().map((value) => ({ value }))

export const slaPaused = (ticket: TicketInboxTicket) =>
  ticket.status === 'Pending' || ticket.status === 'On hold'

export const ticketComparators = {
  priority: (a: TicketInboxTicket, b: TicketInboxTicket) =>
    PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority],
  slaDueAt: (a: TicketInboxTicket, b: TicketInboxTicket) =>
    (a.slaDueAt?.getTime() ?? Number.POSITIVE_INFINITY) -
    (b.slaDueAt?.getTime() ?? Number.POSITIVE_INFINITY)
}

export const ticketDefaultSort = [{ id: 'slaDueAt', desc: false }]

export const ticketHiddenColumns = [
  { id: 'updatedAt', visible: false },
  { id: 'group', visible: false },
  { id: 'channel', visible: false }
]
