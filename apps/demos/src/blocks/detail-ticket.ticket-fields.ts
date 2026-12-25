import type { TagSeverity } from '@aziontech/ui/tag'

import type { TicketCopy } from './detail-ticket.ticket-copy'
import type {
  DetailTicketActivity,
  DetailTicketStatus,
  DetailTicketTicket,
  DetailTicketType
} from './detail-ticket.vue'

export const TICKET_STATUSES: DetailTicketStatus[] = ['New', 'Open', 'Pending', 'On hold', 'Solved']

export const TICKET_TYPES: DetailTicketType[] = ['Question', 'Incident', 'Problem', 'Task']

export const statusSeverity: Record<DetailTicketStatus, TagSeverity> = {
  New: 'warning',
  Open: 'info',
  Pending: 'neutral',
  'On hold': 'neutral',
  Solved: 'success'
}

const STATUS_KEYS = {
  New: 'statusNew',
  Open: 'statusOpen',
  Pending: 'statusPending',
  'On hold': 'statusOnHold',
  Solved: 'statusSolved'
} as const satisfies Record<DetailTicketStatus, keyof TicketCopy>

const TYPE_KEYS = {
  Question: 'typeQuestion',
  Incident: 'typeIncident',
  Problem: 'typeProblem',
  Task: 'typeTask'
} as const satisfies Record<DetailTicketType, keyof TicketCopy>

export const ticketStatusLabel = (copy: TicketCopy, status: DetailTicketStatus) =>
  copy[STATUS_KEYS[status]]

export const ticketTypeLabel = (copy: TicketCopy, type: DetailTicketType) => copy[TYPE_KEYS[type]]

export const priorityOptions = (copy: TicketCopy) => [
  { value: 'urgent', label: copy.priorityUrgent },
  { value: 'high', label: copy.priorityHigh },
  { value: 'medium', label: copy.priorityMedium },
  { value: 'low', label: copy.priorityLow },
  { value: 'none', label: copy.priorityNone }
]

export const slaPaused = (ticket: DetailTicketTicket) =>
  ticket.status === 'Pending' || ticket.status === 'On hold'

export const activityDays = (items: DetailTicketActivity[]) => {
  const days = new Map<string, DetailTicketActivity[]>()
  for (const item of items) days.set(item.day, [...(days.get(item.day) ?? []), item])
  return [...days].map(([label, entries]) => ({ label, items: entries }))
}
