export const SERVICE_MONITORING_COPY = {
  title: 'Service monitoring',
  description: 'Latency and error rate of every service, with the alerts still open.',
  window: 'Window',
  window1h: '1h',
  window6h: '6h',
  window24h: '24h',
  loadError: (reason: string) => `Couldn't load service monitoring. ${reason}`,
  retry: 'Try again',
  openAlertsLink: (count: number) => (count === 1 ? '1 open alert' : `${count} open alerts`),

  deltaLabel1h: 'p95 latency vs previous hour',
  deltaLabel6h: 'p95 latency vs previous 6 hours',
  deltaLabel24h: 'p95 latency vs previous 24 hours',

  latencyTitle: 'Latency',
  latencyHint: 'Time to the first byte, by percentile, across every service.',
  latencyEmpty: 'Latency appears here once a service serves requests.',
  errorRateTitle: 'Error rate',
  errorRateHint: 'Share of responses with a 4xx or 5xx status, across every service.',
  errorRateEmpty: 'Error rates appear here once a service serves requests.',
  chartEmptyTitle: 'No traffic yet',

  openAlerts: 'Open alerts',
  openedAgo: (when: string) => `Opened ${when}`,
  noOpenAlertsTitle: 'No open alerts',
  noOpenAlertsDescription: 'Alerts appear here when a service crosses a threshold.'
}

export type ServiceMonitoringCopy = typeof SERVICE_MONITORING_COPY
