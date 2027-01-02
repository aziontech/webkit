export const BREAKDOWN_COPY = {
  title: 'Cost breakdown',
  description:
    'How the organization’s spend splits across categories and the resources that drive it.',
  period: 'Period',
  last12Months: 'Last 12 months',
  last6Months: 'Last 6 months',
  thisYear: 'This year',
  periodFallback: 'period',
  exportCsv: 'Download CSV',
  loadError: (error: string) => `Could not load the cost breakdown. ${error}`,
  retry: 'Try again',
  exported: 'CSV exported.',
  exportFailed: 'The CSV could not be exported.',
  exportFailedDescription: 'Try again in a moment.',

  thisMonth: 'This month',
  comparison: 'vs last month',
  totalSpend: 'Total spend',
  totalSpendHint: 'Everything billed to the organization this month.',
  compute: 'Compute',
  computeHint: 'Spend on compute this month, the share of the total it carries.',
  database: 'Database',
  databaseHint: 'Spend on database this month, the share of the total it carries.',
  storage: 'Storage',
  storageHint: 'Spend on storage this month, the share of the total it carries.',

  emptyTitle: 'No spend in this period',
  emptyDescription:
    'Nothing was billed to the organization yet. Spend by category, the split and the top contributors fill in once a resource runs.',
  showLast12Months: 'Show the last 12 months',
  noSpendInRange: 'No spend in this range',
  noSpendInRangeDescription: 'Nothing was billed to the organization in the selected period.',

  spendByCategory: 'Spend by category',
  spendByCategoryHint:
    'Monthly spend stacked by category over the period picked in the header; the top edge is the total. Legend totals sum the whole range.',
  area: 'Area',
  bar: 'Bar',
  chartForm: 'Chart form',
  chartFormFor: (title: string) => `Chart form for ${title}`,
  moreOptionsFor: (title: string) => `More options for ${title}`,

  currentSplit: 'Current split',
  currentSplitHint: 'This month’s spend by category, with the total in the center.',

  topContributors: 'Top contributors',
  topContributorsHint:
    'The resources that cost the most this month, their share of the total and the change against last month.',
  rankColumn: 'Rank',
  nameColumn: 'Name',
  categoryColumn: 'Category',
  amountColumn: 'Amount',
  shareColumn: 'Share of total',
  changeColumn: 'Change',
  shareOfTotal: (name: string) => `${name} share of total`,

  csvMonth: 'Month',
  csvCategory: 'Category',
  csvSpend: 'Spend (USD)',
  csvRank: 'Rank',
  csvResource: 'Resource',
  csvShare: 'Share (%)',
  csvChange: 'Change (%)'
}

export type BreakdownCopy = typeof BREAKDOWN_COPY
