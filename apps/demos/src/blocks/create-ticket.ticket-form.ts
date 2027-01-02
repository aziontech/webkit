import type { TicketCopy } from './create-ticket.ticket-copy'
import type {
  CreateTicketChannel,
  CreateTicketContact,
  CreateTicketPriority,
  CreateTicketType
} from './create-ticket.vue'

export type TicketFormField =
  | 'requester'
  | 'contactName'
  | 'contactEmail'
  | 'cc'
  | 'subject'
  | 'description'

export interface TicketFormDraft {
  requesterEmail: string
  contactName: string
  contactEmail: string
  subject: string
  description: string
  channel: CreateTicketChannel | ''
  type: CreateTicketType | ''
  priority: CreateTicketPriority | ''
  groupId: string
  assigneeId: string
  tags: string[]
  cc: string[]
}

export const channelOptions: {
  value: CreateTicketChannel
  icon: string
  labelKey: keyof TicketCopy
}[] = [
  { value: 'Email', icon: 'az az-mail', labelKey: 'channelEmail' },
  { value: 'Chat', icon: 'az az-comment', labelKey: 'channelChat' },
  { value: 'Web form', icon: 'az az-globe', labelKey: 'channelWebForm' },
  { value: 'Phone', icon: 'az az-phone', labelKey: 'channelPhone' }
]

export const typeOptions: { value: CreateTicketType; labelKey: keyof TicketCopy }[] = [
  { value: 'Question', labelKey: 'typeQuestion' },
  { value: 'Incident', labelKey: 'typeIncident' },
  { value: 'Problem', labelKey: 'typeProblem' },
  { value: 'Task', labelKey: 'typeTask' }
]

export const priorityOptions: CreateTicketPriority[] = ['urgent', 'high', 'medium', 'low']

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const isEmail = (value: string) => EMAIL.test(value.trim())

export const contactOf = (name: string, email: string): CreateTicketContact => ({
  id: '',
  name: name.trim(),
  email: email.trim()
})

export const emptyDraft = (): TicketFormDraft => ({
  requesterEmail: '',
  contactName: '',
  contactEmail: '',
  subject: '',
  description: '',
  channel: '',
  type: '',
  priority: '',
  groupId: '',
  assigneeId: '',
  tags: [],
  cc: []
})

export function ticketErrors(
  draft: TicketFormDraft,
  newContact: boolean,
  copy: TicketCopy
): Record<TicketFormField, string> {
  const badCc = draft.cc.find((address) => !isEmail(address))
  return {
    requester: !newContact && !draft.requesterEmail ? copy.requesterMissing : '',
    contactName: newContact && !draft.contactName.trim() ? copy.contactNameMissing : '',
    contactEmail: !newContact
      ? ''
      : !draft.contactEmail.trim()
        ? copy.contactEmailMissing
        : isEmail(draft.contactEmail)
          ? ''
          : copy.contactEmailInvalid,
    cc: badCc ? copy.ccInvalid(badCc) : '',
    subject: draft.subject.trim() ? '' : copy.subjectMissing,
    description: draft.description.trim() ? '' : copy.descriptionMissing
  }
}
