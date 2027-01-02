export const ALERTS_COPY = {
  title: 'Alerts',
  description: 'What is open, how severe it is, what kind it is and who is involved.',
  period: 'Period',
  last7Days: 'Last 7 days',
  last30Days: 'Last 30 days',
  last90Days: 'Last 90 days',
  last7DaysNoun: 'last 7 days',
  last30DaysNoun: 'last 30 days',
  last90DaysNoun: 'last 90 days',
  thisPeriod: 'this period',
  comparison: 'vs previous period',
  loadError: (error: string) => `Could not load the alerts. ${error}`,
  retry: 'Try again',

  summary: 'Summary',
  open: 'Open',
  openHint: 'Alerts nobody has closed yet, at any severity.',
  criticalHighOpen: 'Critical or high open',
  criticalHighOpenHint: 'Open alerts at the two highest severity levels.',
  raised: 'Alerts in the period',
  raisedHint: 'Every alert raised in the period, open or closed.',
  falsePositives: 'False positives',
  falsePositivesHint:
    'Share of the alerts closed in the period that were marked as false positives.',

  emptyTitle: (period: string) => `No alerts in the ${period}`,
  emptyDescription:
    'Alerts appear here when a detection rule flags a user, a device or a service account.',
  showLast90Days: 'Show the last 90 days',

  alertsPerDay: 'Alerts per day',
  alertsPerDayHint: 'Alerts raised each day, stacked by severity level.',
  noAlertsInPeriod: 'No alerts in this period',
  alertsPerDayEmpty: (period: string) =>
    `Nothing was raised in the ${period}. Select a longer period.`,

  byType: 'By type',
  byTypeHint: 'Alerts raised in the period, by the kind of behavior that raised them.',
  byTypeList: 'Alerts by type',

  highestRisk: 'Highest risk',
  highestRiskHint:
    'The entities with the highest risk score, from the severity and number of their open alerts.',
  entityColumn: 'Entity',
  typeColumn: 'Type',
  riskScoreColumn: 'Risk score',
  openAlertsColumn: 'Open alerts',
  noEntitiesTitle: 'No entities at risk yet',
  noEntitiesDescription: 'Entities appear here once an alert names them.',

  openAlerts: 'Open alerts',
  openAlertsHint: 'Every open alert, most severe first.',
  severityColumn: 'Severity',
  alertColumn: 'Alert',
  openedColumn: 'Opened',
  statusColumn: 'Status',
  statusOpen: 'Open',
  statusInvestigating: 'Investigating',
  noOpenAlertsTitle: 'No open alerts',
  noOpenAlertsDescription:
    'Alerts appear here when a detection rule matches. Select a longer period to see closed ones.',
  filterAlerts: 'Filter alerts by severity, entity or status',
  noMatchingAlerts: 'No matching alerts',
  noMatchingAlertsDescription: 'No open alert matches these filters.',
  clearFilters: 'Clear filters',
  severityCritical: 'Critical',
  severityHigh: 'High',
  severityMedium: 'Medium',
  severityLow: 'Low',
  severityInfo: 'Info',

  openBySeverity: 'Open by severity',
  allClosedDescription: 'Every alert raised in the period has been closed.'
}

export type AlertsCopy = typeof ALERTS_COPY
