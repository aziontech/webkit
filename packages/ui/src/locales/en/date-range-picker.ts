export const dateRangePicker = {
  label: 'Time range',
  placeholder: 'Select a time range',
  dialog: 'Choose a time range',
  rangeType: 'Range type',
  relative: 'Relative',
  absolute: 'Absolute',
  quickRanges: 'Quick ranges',
  custom: 'Custom range',
  showQuickRanges: 'Back to quick ranges',
  amount: 'Duration',
  unit: 'Unit',
  second: {
    one: 'Last second',
    other: 'Last {count} seconds'
  },
  minute: {
    one: 'Last minute',
    other: 'Last {count} minutes'
  },
  hour: {
    one: 'Last hour',
    other: 'Last {count} hours'
  },
  day: {
    one: 'Last day',
    other: 'Last {count} days'
  },
  week: {
    one: 'Last week',
    other: 'Last {count} weeks'
  },
  month: {
    one: 'Last month',
    other: 'Last {count} months'
  },
  year: {
    one: 'Last year',
    other: 'Last {count} years'
  },
  unitSecond: 'Seconds',
  unitMinute: 'Minutes',
  unitHour: 'Hours',
  unitDay: 'Days',
  unitWeek: 'Weeks',
  unitMonth: 'Months',
  unitYear: 'Years',
  today: 'Today',
  thisWeek: 'This week',
  thisMonth: 'This month',
  thisYear: 'This year',
  now: 'now',
  untilNow: 'End at now',
  enterDates: 'Enter dates',
  showCalendar: 'Show calendar',
  refreshEvery: 'Refresh every',
  refreshOff: 'Off',
  refreshSecond: {
    one: 'refreshes every second',
    other: 'refreshes every {count} seconds'
  },
  refreshMinute: {
    one: 'refreshes every minute',
    other: 'refreshes every {count} minutes'
  },
  refreshHour: {
    one: 'refreshes every hour',
    other: 'refreshes every {count} hours'
  },
  apply: 'Apply',
  cancel: 'Cancel',
  previous: 'Previous range',
  next: 'Next range',
  incomplete: 'Choose a start and an end.',
  order: 'The end must be after the start.',
  outOfBounds: 'Choose a range inside the allowed dates.',
  tooLong: 'Choose a range of {duration} or less.',
  invalidAmount: 'Enter a whole number greater than 0.',
  timeZoneSearch: 'Search time zones',
  timeZoneNoMatch: 'No time zone found.'
} as const
