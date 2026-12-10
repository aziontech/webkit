export const SCAN_RESULTS_COPY = {
  title: 'Scan results',
  description:
    'Items sent for analysis inline and through the API, their verdicts, the deliveries held for a verdict and the items delivered before they were flagged.',
  refresh: 'Refresh',
  loadError: (error: string) => `Couldn't load the scan results. ${error}`,
  retry: 'Retry',
  summary: 'Summary',

  submitted: 'Submitted',
  submittedHint: 'Items sent for analysis in the selected period.',
  analyzing: 'In analysis',
  analyzingHint: 'Items waiting for a verdict right now.',
  last24h: 'Last 24 hours',
  last24hHint: 'Items submitted in the last 24 hours.',
  flagged: 'Flagged',
  flaggedHint: 'Items whose verdict marks them as harmful.',
  held: 'Held for a verdict',
  heldHint: 'Deliveries paused until their analysis finishes.',
  alertsOpen: 'Open alerts',
  alertsOpenHint: 'Items delivered before they were flagged that nobody has reviewed yet.',

  verdicts: 'Verdicts',
  verdictsHint: 'Every item analyzed in the period, by the verdict it received.',
  verdictsTotal: 'Items',
  verdictsEmptyTitle: 'No verdict yet',
  verdictsEmptyDescription: 'Verdicts appear once the first item finishes its analysis.',

  sources: 'Sources',
  sourcesHint:
    'Where the items came from: scanned inline, sent through the API, uploaded by hand or picked up by a scheduled scan.',
  sourcesEmptyTitle: 'No items yet',

  heldFlagged: 'Held and flagged',
  heldSentence: (held: string, last24h: string) =>
    `${held} deliveries held for a verdict now, ${last24h} in the last 24 hours.`,
  heldLink: 'Held deliveries',
  alertsSentence: (open: string, total: string) =>
    `${open} open alerts of ${total} for items delivered before they were flagged.`,
  alertsLink: 'Early delivery alerts',

  submissions: 'Submissions',
  submissionsHint:
    'Every item sent for analysis, newest first, with its verdict and where it came from.',
  submissionsEmptyTitle: 'No items yet',
  submissionsEmptyDescription: 'Items sent for analysis inline or through the API appear here.',
  search: 'Search by name or submitter',
  statusFilter: 'Status',
  verdictFilter: 'Verdict',
  sourceFilter: 'Source',
  noMatchTitle: 'No matching items',
  noMatchDescription: 'Change the search or the filters.',
  clearFilters: 'Clear filters',

  anyStatus: 'Any status',
  completed: 'Completed',
  anyVerdict: 'Any verdict',
  anySource: 'Any source',

  verdictClean: 'Clean',
  verdictSuspicious: 'Suspicious',
  verdictFlagged: 'Flagged',
  verdictPending: 'Pending',

  sourceInline: 'Inline scan',
  sourceApi: 'API submission',
  sourceUpload: 'Manual upload',
  sourceScheduled: 'Scheduled scan',

  columnName: 'Name',
  columnVerdict: 'Verdict',
  columnCategory: 'Category',
  columnScore: 'Score',
  columnType: 'Type',
  columnSize: 'Size',
  columnSource: 'Source',
  columnSubmitter: 'First submitter',
  columnLastSeen: 'Last seen'
}

export type ScanResultsCopy = typeof SCAN_RESULTS_COPY
