export const WAF_TUNING_COPY = {
  title: 'Tuning',
  pageActions: 'WAF actions',
  viewInEvents: 'View in Events',
  description:
    'Requests this rule set matched, grouped by rule. Review them, then allow the ones that are legitimate.',
  downloadCsv: 'Download CSV',
  allowSelected: 'Allow selected',
  allowSelectedCount: (count: number) => `Allow ${count} selected`,

  resultsAriaLabel: 'Matched requests',
  timeRange: 'Time range',
  rangeLastHour: 'Last hour',
  rangeLast24Hours: 'Last 24 hours',
  rangeLast7Days: 'Last 7 days',
  rangeLastHourNoun: 'last hour',
  rangeLast24HoursNoun: 'last 24 hours',
  rangeLast7DaysNoun: 'last 7 days',
  minimumHits: 'Minimum hits',
  searchPlaceholder: 'Filter by rule, threat, IP address, country or path',
  searchAriaLabel: 'Filter matched requests',
  filterIp: 'IP address',
  filterCountry: 'Country',
  filterPath: 'Path',
  refresh: 'Refresh',
  refreshAriaLabel: 'Refresh matched requests',
  retry: 'Try again',

  columnRuleId: 'Rule ID',
  columnHits: 'Hits',
  columnThreat: 'Threat',
  columnIps: 'Top IP addresses',
  columnCountries: 'Top countries',
  columnPaths: 'Top paths',
  ipNoun: { one: 'IP address', other: 'IP addresses' },
  countryNoun: { one: 'country', other: 'countries' },
  pathNoun: { one: 'path', other: 'paths' },

  noMatchesTitle: (range: string) => `No matches in the ${range}`,
  noMatchesDescription: (range: string, canWiden = true) =>
    `This rule set matched no request in the ${range}. ${canWiden ? 'Widen the time range, or come' : 'Come'} back as traffic arrives.`,
  showRange: (range: string) => `Show the ${range}`,
  noMatchingRulesTitle: 'No matching rules',
  noMatchingRulesDescription: 'Nothing matches these filters.',
  clearFilters: 'Clear filters',
  belowMinimumTitle: 'No rule reaches the minimum',
  belowMinimumDescription: (hits: string, range: string, canWiden = true) =>
    `No rule matched ${hits} times or more in the ${range}. Lower the minimum hits${canWiden ? ' or widen the time range' : ''}.`,

  allowedToast: (count: number) => `${count} allowed ${count === 1 ? 'rule' : 'rules'} created.`,
  allowedToastDescription: 'Requests that match them are no longer blocked by this rule set.',

  allowDialogTitle: (count: number) => `Allow ${count} ${count === 1 ? 'rule' : 'rules'}`,
  allowDialogDescription: (paths: number) =>
    `Requests these rules matched on their paths will no longer be blocked. One allowed rule is created for each rule and path: ${paths} in all.`,
  ruleOnPaths: (threat: string, paths: number) =>
    `${threat} on ${paths} ${paths === 1 ? 'path' : 'paths'}`,
  reason: 'Reason',
  reasonDescription: 'Kept with the allowed rules, so the next person knows why.',
  reasonRequired: 'Enter why these requests are legitimate.',
  cancel: 'Cancel',
  allowRules: 'Allow rules',
  tryAgain: 'Try again',
  dialogShortcutGroup: 'Dialog'
}

export type WafTuningCopy = typeof WAF_TUNING_COPY
