export const filterMenu = {
  label: 'Filter',
  triggerCount: {
    one: '{label}, {count} applied',
    other: '{label}, {count} applied'
  },
  searchFields: 'Filter by…',
  searchFieldsLabel: 'Search filter fields',
  searchValues: 'Filter {field}…',
  searchValuesLabel: 'Search {field} values',
  back: 'Back to all filters',
  backToPeriods: 'Back to date periods',
  noMatch: 'No match for “{query}”.',
  clear: 'Clear {field}',
  last24Hours: 'Last 24 hours',
  last7Days: 'Last 7 days',
  last30Days: 'Last 30 days',
  last3Months: 'Last 3 months',
  customRange: 'Custom range…',
  pickRange: 'Pick a range',
  rangeBetween: '{start} – {end}',
  rangeSince: 'Since {date}',
  rangeUntil: 'Until {date}',
  more: '+{count}',
  moreValues: {
    one: '{count} more value. Type to narrow the list.',
    other: '{count} more values. Type to narrow the list.'
  },
  applied: 'Applied filters',
  previous: 'Previous filters',
  next: 'Next filters'
} as const
