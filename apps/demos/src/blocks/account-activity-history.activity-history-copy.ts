export const ACTIVITY_HISTORY_COPY = {
  title: 'Activity history',
  description: 'Who did what in this account, from where and when. Events are kept for 90 days.',
  documentation: 'Documentation',
  documentationAriaLabel: 'Documentation (opens in a new tab)',
  retry: 'Try again',
  permissionTitle: "You can't view activity",
  permissionDescription: 'Ask an account owner for access to the activity history.',
  notFoundTitle: 'Account not found',
  notFoundDescription: 'This account no longer exists or you followed an old link.',

  event: 'Event',
  category: 'Category',
  user: 'User',
  ip: 'IP address',
  date: 'Date',

  filterPlaceholder: 'Filter activity',
  filterAriaLabel: 'Filter activity',
  periodAriaLabel: 'Activity period',
  refresh: 'Refresh',
  downloadCsv: 'Download CSV',
  tablePreferences: 'Table preferences',

  emptyPeriodTitle: 'No activity in this period',
  emptyPeriodDescription:
    'Nothing happened in the account in the selected period. Select a longer period to see older events.',
  emptyRetentionDescription:
    'Nothing happened in the account in the last 90 days, the longest period events are kept.',
  widenRange: (amount: number, unit: string) =>
    amount === 1 ? `Show the last ${unit}` : `Show the last ${amount} ${unit}s`,

  tableAriaLabel: 'Activity history',
  copyIp: 'Copy IP address',
  noMatchTitle: 'No matching events',
  noMatchDescription: 'No event in this period matches these filters.',
  clearFilters: 'Clear filters',
  loadMore: 'Load more'
}

export type ActivityHistoryCopy = typeof ACTIVITY_HISTORY_COPY
