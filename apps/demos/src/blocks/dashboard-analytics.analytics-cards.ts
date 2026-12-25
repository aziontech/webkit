import type { TableColumn } from '@aziontech/ui/data-table'
import type { PropertyFilterQuery } from '@aziontech/ui/property-filter'
import type { CsvColumn } from '@aziontech/ui/utils/csv'

import type { AnalyticsCopy } from './dashboard-analytics.analytics-copy'
import { fixedFormatter, type FormatFixed, metricFormatters, metricQuery } from './dashboard-analytics.analytics-report'
import type {
  AnalyticsDashboardCardId,
  AnalyticsDashboardKpiId,
  AnalyticsDashboardRange
} from './dashboard-analytics.vue'
import type { MetricCardVariation } from './dashboard-analytics-metric-card.vue'

export type FigureFormat = 'count' | 'bytes' | 'percentage'

export interface FigureDefinition {
  id: AnalyticsDashboardKpiId
  label: string
  description: string
  format: FigureFormat
  inverse: boolean
}

export const trafficFigures = (copy: AnalyticsCopy): FigureDefinition[] => [
  {
    label: copy.requests,
    id: 'requests',
    description: copy.requestsHint,
    format: 'count',
    inverse: false
  },
  {
    label: copy.dataTransferred,
    id: 'data-transferred',
    description: copy.dataTransferredHint,
    format: 'bytes',
    inverse: false
  },
  {
    label: copy.successRate,
    id: 'success-rate',
    description: copy.successRateHint,
    format: 'percentage',
    inverse: false
  },
  {
    label: copy.status5xx,
    id: 'status-5xx',
    description: copy.status5xxHint,
    format: 'count',
    inverse: true
  }
]

const hostColumn = (id: string, header: string, align: 'start' | 'end'): TableColumn => ({
  accessorKey: id,
  id,
  header,
  align,
  sortable: true,
  ...(id === 'host' ? { principal: true } : {})
})
export const hostColumns = (copy: AnalyticsCopy): TableColumn[] => [
  hostColumn('host', copy.host, 'start'),
  hostColumn('service', copy.service, 'start'),
  hostColumn('requests', copy.requests, 'end')
]

export interface TrafficCard {
  label: string
  description: string
  limit: number
  groupBy: string[]
  orderBy: string
  columns: CsvColumn[]
}

export const trafficCards = (
  copy: AnalyticsCopy
): Record<AnalyticsDashboardCardId, TrafficCard> => {
  const timeColumn: CsvColumn = { header: copy.time, id: 'ts' }
  return {
    requests: {
      label: copy.requestsOverTime,
      description: copy.requestsOverTimeHint,
      limit: 10000,
      groupBy: ['ts'],
      orderBy: 'ts_ASC',
      columns: [timeColumn, { header: copy.requests, id: 'requests' }]
    },
    'status-codes': {
      label: copy.statusCodes,
      description: copy.statusCodesHint,
      limit: 10000,
      groupBy: ['ts', 'status'],
      orderBy: 'ts_ASC',
      columns: [
        timeColumn,
        ...['2xx', '3xx', '4xx', '5xx'].map((id) => ({ header: copy.statusClass(id), id }))
      ]
    },
    countries: {
      label: copy.requestsByCountry,
      description: copy.requestsByCountryHint,
      limit: 10,
      groupBy: ['geolocCountryName'],
      orderBy: 'sum_DESC',
      columns: [
        { header: copy.country, id: 'country' },
        { header: copy.requests, id: 'requests' }
      ]
    },
    hosts: {
      label: copy.topHosts,
      description: copy.topHostsHint,
      limit: 1000,
      groupBy: ['host', 'configurationId'],
      orderBy: 'sum_DESC',
      columns: [
        { header: copy.host, id: 'host' },
        { header: copy.service, id: 'service' },
        { header: copy.requests, id: 'requests' }
      ]
    }
  }
}

export const trafficQuery = (report: TrafficCard, range: AnalyticsDashboardRange): string =>
  metricQuery({
    dataset: 'workloadMetrics',
    measure: 'requests',
    limit: report.limit,
    groupBy: report.groupBy,
    orderBy: report.orderBy,
    begin: range.begin,
    end: range.end
  })

export const changeVariation = (
  change: number | null,
  fixed: FormatFixed
): MetricCardVariation | null =>
  change === null
    ? null
    : {
        label: `${change >= 0 ? '+' : ''}${fixed(change, 2)}%`,
        severity: change >= 0 ? 'success' : 'danger',
        icon: change >= 0 ? 'az az-arrow-up-right rtl:-scale-x-100' : 'az az-arrow-down-right'
      }

export const figureFormatters = (
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string,
  locale: () => string
): Record<FigureFormat, (value: number) => string> => {
  const metric = metricFormatters(formatNumber, locale)
  const fixed = fixedFormatter(formatNumber)
  return {
    count: metric.count,
    bytes: metric.bytes,
    percentage: (value) => `${fixed(value, 0)}%`
  }
}

export const textQuery = (text: string): PropertyFilterQuery => ({
  tokens: text ? [{ operator: ':', value: text }] : [],
  operation: 'and'
})
