import * as alerts from '../../../../blocks/dashboard/dashboard-alerts/sample'
import { ANALYTICS_COPY } from '../../../../blocks/dashboard/dashboard-analytics/analytics-copy'
import * as analytics from '../../../../blocks/dashboard/dashboard-analytics/sample'
import {
  sampleMetricPeriods,
  sampleMetricsData,
  sampleMetricsFilters,
  sampleOverviewData
} from '../../../../blocks/dashboard/dashboard-analytics/sample-metrics'
import * as breakdown from '../../../../blocks/dashboard/dashboard-breakdown/sample'
import * as configurable from '../../../../blocks/dashboard/dashboard-configurable/sample'
import * as executive from '../../../../blocks/dashboard/dashboard-executive-summary/sample'
import * as health from '../../../../blocks/dashboard/dashboard-health-score/sample'
import * as home from '../../../../blocks/dashboard/dashboard-home/sample'
import * as scan from '../../../../blocks/dashboard/dashboard-scan-results/sample'
import * as security from '../../../../blocks/dashboard/dashboard-security/sample'
import * as monitoring from '../../../../blocks/dashboard/dashboard-service-monitoring/sample'
import * as switcher from '../../../../blocks/dashboard/dashboard-switcher/sample'

export const alertsSample = {
  kpis: alerts.sampleKpis,
  periods: alerts.samplePeriods,
  series: alerts.sampleSeries,
  openByLevel: alerts.sampleOpenByLevel,
  types: alerts.sampleTypes,
  entities: alerts.sampleEntities,
  alerts: alerts.sampleAlerts,
  now: alerts.sampleNow
}

export const analyticsSample = {
  kpis: analytics.sampleKpis,
  intervals: analytics.sampleIntervals,
  requestSeries: analytics.sampleRequestSeries,
  statusSeries: analytics.sampleStatusSeries,
  countries: analytics.sampleCountries,
  hosts: analytics.sampleHosts,
  changes: analytics.sampleChanges,
  range: analytics.sampleRange
}

export const metricsSample = {
  periods: sampleMetricPeriods(ANALYTICS_COPY),
  data: sampleMetricsData(ANALYTICS_COPY, 'applications', '24h'),
  filterProperties: sampleMetricsFilters(ANALYTICS_COPY)
}

export const overviewSample = { data: sampleOverviewData(ANALYTICS_COPY, '24h') }

export const breakdownSample = {
  kpis: breakdown.sampleKpis,
  periods: breakdown.samplePeriods,
  series: breakdown.sampleSeries,
  split: breakdown.sampleSplit,
  contributors: breakdown.sampleContributors
}

export const configurableSample = {
  periods: configurable.sampleLabels,
  series: configurable.sampleSeries,
  sources: configurable.sampleSources
}

export const executiveSample = {
  quarters: executive.sampleQuarters,
  kpis: executive.sampleKpis,
  goals: executive.sampleGoals,
  periods: executive.sampleLabels,
  trends: executive.sampleTrends,
  notes: executive.sampleNotes
}

export const healthSample = {
  overall: health.sampleOverall,
  applications: health.sampleApplications,
  locations: health.sampleLocations,
  hourly: health.sampleHourly,
  incidents: health.sampleIncidents
}

export const homeSample = {
  userName: home.sampleUserName,
  metrics: home.sampleMetrics,
  workloads: home.sampleWorkloads,
  applications: home.sampleApplications,
  domains: home.sampleDomains,
  recents: home.sampleRecents
}

export const scanSample = {
  summary: scan.sampleSummary,
  verdictSplit: scan.sampleVerdictSplit,
  sources: scan.sampleSources,
  submissions: scan.sampleSubmissions
}

export const securitySample = {
  summary: security.sampleSummary,
  matchedRequests: security.sampleMatchedRequests,
  categories: security.sampleCategories,
  countries: security.sampleCountries,
  sourceIps: security.sampleSourceIps,
  attention: security.sampleAttention,
  changes: security.sampleCardChanges,
  range: security.samplePeriodRange
}

export const monitoringSample = {
  services: monitoring.sampleServices,
  latency: monitoring.sampleLatency['24h'],
  errorRate: monitoring.sampleErrorRate['24h'],
  alerts: monitoring.sampleAlerts,
  now: monitoring.sampleNow
}

export const switcherSample = {
  views: switcher.sampleViews,
  data: switcher.sampleViewData('traffic', '24h', 'q4')
}
