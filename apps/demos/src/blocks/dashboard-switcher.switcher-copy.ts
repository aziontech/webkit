export const SWITCHER_COPY = {
  title: 'Dashboards',
  description:
    'Traffic, security and business views across every workload, plus a layout of your own.',
  loadError: (reason: string) => `Could not load the dashboard. ${reason}`,
  retry: 'Try again',

  controls: 'Dashboard controls',
  dashboard: 'Dashboard',
  quarter: 'Quarter',
  refresh: 'Refresh',
  period: 'Period',
  period1h: 'Last hour',
  period24h: 'Last 24 hours',
  period7d: 'Last 7 days',
  period30d: 'Last 30 days',
  comparison1h: 'vs previous hour',
  comparison24h: 'vs previous 24 hours',
  comparison7d: 'vs previous 7 days',
  comparison30d: 'vs previous 30 days',
  quarterQ2: 'Q2 2026',
  quarterQ3: 'Q3 2026',
  quarterQ4: 'Q4 2026',
  comparisonQuarter: 'vs previous quarter',

  keyFigures: 'Key figures',
  noDashboardsTitle: 'No dashboards yet',
  noDashboardsDescription: 'Dashboards appear here once your account has one.',
  chartEmptyTitle: 'No data in this period',
  chartEmptyDescription: 'Widen the period to see more.'
}

export type SwitcherCopy = typeof SWITCHER_COPY
