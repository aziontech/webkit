export const contributionGraph = {
  roleDescription: 'contribution calendar',
  label: 'Contributions',
  loading: 'Loading contributions',
  noData: 'No activity recorded',
  errorTitle: "Contributions didn't load",
  hint: 'Select a day to see its activity',
  hintTouch: 'Tap a day to see its activity',
  less: 'Less',
  more: 'More',
  dayLabel: {
    one: '{count} contribution on {date}',
    other: '{count} contributions on {date}'
  },
  dayZero: 'No contributions on {date}'
} as const
