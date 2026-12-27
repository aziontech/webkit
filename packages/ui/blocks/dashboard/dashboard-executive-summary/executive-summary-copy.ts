export const EXECUTIVE_SUMMARY_COPY = {
  title: 'Executive summary',
  description:
    'Headline results for the quarter, progress on its goals, twelve-month trends and notes from the leads.',
  quarter: 'Quarter',
  thisQuarter: 'this quarter',
  export: 'Export',
  loadError: (error: string) => `Could not load the executive summary. ${error}`,
  retry: 'Try again',

  scorecard: 'Scorecard',
  comparison: 'vs last quarter',
  revenue: 'Revenue',
  revenueHint: 'Recognized revenue for the quarter.',
  revenueTrendHint: 'Recognized revenue per month.',
  activeUsers: 'Monthly active users',
  activeUsersHint: 'People who signed in at least once in the last month of the quarter.',
  activeUsersTrendHint: 'People who signed in at least once in the month.',
  retention: 'Net revenue retention',
  retentionHint: 'Revenue kept from existing customers, expansion included, over twelve months.',
  retentionTrendHint: 'Trailing twelve months, measured at month end.',
  nps: 'NPS',
  npsHint: 'Net promoter score from the quarterly customer survey.',
  npsTrendHint: 'Net promoter score from the monthly pulse survey.',
  uptime: 'Uptime',
  uptimeHint: 'Share of minutes every public service answered, averaged over the quarter.',
  uptimeTrendHint: 'Share of minutes every public service answered.',
  costPerRequest: 'Cost per request',
  costPerRequestHint: 'Infrastructure spend divided by requests served. A rise is a regression.',
  costPerRequestTrendHint: 'Infrastructure spend divided by requests served.',

  emptyTitle: (quarter: string) => `No results reported for ${quarter}`,
  emptyDescription:
    'The scorecard, trends, goals and notes fill in once the quarter reports its first month.',
  showQuarter: (quarter: string) => `Show ${quarter}`,

  trends: 'Trends',
  overMonths: (count: number) => `over ${count} months`,
  chartEmptyTitle: (quarter: string) => `No results for ${quarter}`,
  chartEmptyDescription: 'Nothing was reported in this period. Select a later quarter.',

  goalsTitle: (quarter: string) => `${quarter} goals`,
  goalProgress: (current: string, target: string) => `${current} of ${target}`,
  goalsEmptyTitle: (quarter: string) => `No goal results for ${quarter}`,
  goalsEmptyDescription: 'Progress appears once the quarter reports its first month.',

  commentary: 'Commentary',
  notesEmptyTitle: (quarter: string) => `No notes for ${quarter}`,
  notesEmptyDescription: 'Leads add notes here when they review the quarter.',

  csvSection: 'Section',
  csvMetric: 'Metric',
  csvValue: 'Value',
  csvDetail: 'Change or target',
  csvScorecard: 'Scorecard',
  csvGoals: 'Goals',
  csvDelta: (delta: number, comparison: string) => `${delta}% ${comparison}`,
  csvTarget: (target: string, status: string) => `Target ${target}, ${status}`,
  exported: 'CSV exported.',
  exportFailed: 'The CSV could not be exported.',
  exportFailedDescription: 'Try again in a moment.'
}

export type ExecutiveSummaryCopy = typeof EXECUTIVE_SUMMARY_COPY
