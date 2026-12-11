export const CUSTOMER_COPY = {
  titleFallback: 'Customer',
  edit: 'Edit',
  moreActions: 'More actions',
  mergeCustomer: 'Merge customer',
  exportData: 'Export data',
  deleteCustomer: 'Delete customer',
  newTicket: 'New ticket',
  loadErrorTitle: "Couldn't load this customer",
  retry: 'Retry',
  tabTickets: 'Tickets',
  tabActivity: 'Activity',
  tabNotes: 'Notes',

  detailsTitle: 'Details',
  detailsLabel: 'Customer details',
  email: 'Email',
  copyEmail: 'Copy email',
  phone: 'Phone',
  copyPhone: 'Copy phone number',
  localTime: 'Local time',
  language: 'Language',
  organization: 'Organization',
  tags: 'Tags',
  customerSince: 'Customer since',
  satisfactionTitle: 'Satisfaction',
  surveysCount: (count: number, formatted: string) =>
    count === 1 ? `${formatted} survey` : `${formatted} surveys`,
  ratingSummary: (score: string, surveys: string) => `${score} out of 5 from ${surveys}`,
  noRatings: 'No ratings yet',

  columnSubject: 'Subject',
  columnStatus: 'Status',
  columnPriority: 'Priority',
  columnNextReply: 'Next reply',
  columnUpdated: 'Updated',
  statusOpen: 'Open',
  statusPending: 'Pending',
  statusSolved: 'Solved',
  statusClosed: 'Closed',
  ticketsOf: (name: string) => (name ? `Tickets from ${name}` : 'Tickets'),
  noSla: 'No SLA running',
  ticketsEmptyTitle: 'No tickets yet',
  ticketsEmptyDescription: (name: string) =>
    `${name || 'This customer'} has not contacted support yet.`,

  activityEmptyTitle: 'No activity yet',
  activityEmptyDescription: 'Tickets, replies and ratings show here as they happen.',
  activityOf: (name: string) => (name ? `Activity of ${name}` : 'Activity'),

  notesOf: (name: string) => (name ? `Notes on ${name}` : 'Notes'),
  addNoteLabel: 'Add a note',
  notesHint: 'Only agents can read notes.',
  noteMissing: 'Write the note first.',
  addNote: 'Add note',
  savingNote: 'Saving the note'
}

export type CustomerCopy = typeof CUSTOMER_COPY
