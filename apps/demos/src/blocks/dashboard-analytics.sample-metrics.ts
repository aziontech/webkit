import type { ChartSeries } from '@aziontech/ui/chart'
import type { FilteringProperty } from '@aziontech/ui/property-filter'

import type { AnalyticsCopy } from './dashboard-analytics.analytics-copy'
import {
  metricPeriods,
  metricProducts,
  overviewHighlights,
  overviewSummary,
  type PanelSeries,
  type Period
} from './dashboard-analytics.metrics-data'
import type { MetricsFigure, MetricsPageData, OverviewPageData } from './dashboard-analytics.metrics-figures'
import { sampleBreakdownRows } from './dashboard-analytics.sample-breakdown-rows'

interface SampleWindow {
  value: string
  begin: string
  end: string
  scale: number
  labels: string[]
}

const bases: Record<string, Record<string, number>> = {
  applications: {
    requests: 2000000,
    data: 9000000000,
    'hit-ratio': 88,
    '5xx': 6000,
    hits: 1750000,
    misses: 250000,
    '2xx': 1700000,
    '3xx': 240000,
    '4xx': 60000
  },
  functions: {
    invocations: 640000,
    errors: 900,
    duration: 42,
    compute: 14000,
    p50: 18,
    p95: 42
  },
  firewall: {
    inspected: 1900000,
    denied: 42000,
    limited: 8600,
    threats: 3100,
    allowed: 1850000,
    sqli: 1200,
    xss: 900,
    traversal: 600,
    bots: 400
  },
  dns: {
    queries: 5200000,
    nxdomain: 74000,
    servfail: 410,
    latency: 4,
    noerror: 5100000,
    a: 3100000,
    aaaa: 1400000,
    cname: 500000,
    txt: 200000
  },
  'data-stream': {
    collected: 3600000,
    delivered: 3580000,
    failures: 120,
    lag: 850,
    bytes: 4200000000
  },
  overview: {
    requests: 2040000,
    data: 9200000000,
    offload: 82,
    '5xx': 6600,
    denied: 49000,
    invocations: 610000,
    hits: 1750000,
    misses: 250000,
    allowed: 1850000,
    '2xx': 1700000,
    '3xx': 240000,
    '4xx': 60000
  }
}

export const sampleMetricsFilters = (copy: AnalyticsCopy): FilteringProperty[] => [
  {
    key: 'domain',
    label: copy.domain,
    options: [{ value: 'store.example.com' }, { value: 'api.example.com' }]
  },
  {
    key: 'statusClass',
    label: copy.statusClassFilter,
    options: ['2', '3', '4', '5'].map((value) => ({ value: copy.classShort(value) }))
  },
  {
    key: 'country',
    label: copy.country,
    options: ['Brazil', 'Germany', 'Japan', 'United States'].map((value) => ({ value }))
  }
]

const periodWindows: SampleWindow[] = [
  {
    value: '1h',
    begin: '2026-11-14T13:30:00Z',
    end: '2026-11-14T14:30:00Z',
    scale: 1 / 24,
    labels: [
      '13:35',
      '13:40',
      '13:45',
      '13:50',
      '13:55',
      '14:00',
      '14:05',
      '14:10',
      '14:15',
      '14:20',
      '14:25',
      '14:30'
    ]
  },
  {
    value: '24h',
    begin: '2026-11-13T14:00:00Z',
    end: '2026-11-14T14:00:00Z',
    scale: 1,
    labels: [
      '16:00',
      '18:00',
      '20:00',
      '22:00',
      '00:00',
      '02:00',
      '04:00',
      '06:00',
      '08:00',
      '10:00',
      '12:00',
      '14:00'
    ]
  },
  {
    value: '7d',
    begin: '2026-11-04T00:00:00Z',
    end: '2026-11-10T23:59:59Z',
    scale: 7,
    labels: ['Nov 4', 'Nov 5', 'Nov 6', 'Nov 7', 'Nov 8', 'Nov 9', 'Nov 10']
  },
  {
    value: '30d',
    begin: '2026-10-12T00:00:00Z',
    end: '2026-11-10T23:59:59Z',
    scale: 30,
    labels: [
      'Oct 12',
      'Oct 15',
      'Oct 18',
      'Oct 21',
      'Oct 24',
      'Oct 27',
      'Oct 30',
      'Nov 2',
      'Nov 5',
      'Nov 8'
    ]
  }
]

const windowOf = (period: string): SampleWindow =>
  periodWindows.find((entry) => entry.value === period) ?? periodWindows[1]!

export const sampleMetricPeriods = (copy: AnalyticsCopy): Period[] =>
  metricPeriods(copy).map((period) => {
    const { begin, end } = windowOf(period.value)
    return { ...period, begin, end }
  })

const seeded = (seed: string, length: number): number[] => {
  let h = 0x811c9dc5
  for (const char of seed) {
    h ^= char.charCodeAt(0)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return Array.from({ length }, () => {
    h ^= h << 13
    h ^= h >>> 17
    h ^= h << 5
    h >>>= 0
    return (h % 1000) / 1000
  })
}

const seriesValues = (
  prefix: string,
  id: string,
  period: SampleWindow,
  rate?: boolean
): number[] => {
  const base = bases[prefix]?.[id] ?? 0
  const perPoint = rate ? base : (base * period.scale * 12) / period.labels.length
  return seeded(`${prefix}:${id}:${period.value}`, period.labels.length).map((share) => {
    const value = perPoint * (0.78 + share * 0.44)
    return rate ? Math.round(value * 10) / 10 : Math.round(value)
  })
}

const seededSeries = (
  prefix: string,
  series: readonly PanelSeries[],
  period: SampleWindow,
  rate?: boolean
): ChartSeries[] =>
  series.map((entry) => ({
    ...entry,
    values: seriesValues(prefix, entry.id, period, rate)
  }))

const seededFigure = (
  prefix: string,
  id: string,
  period: SampleWindow,
  rate?: boolean
): MetricsFigure => {
  const trend = seriesValues(prefix, id, period, rate)
  const total = trend.reduce((sum, point) => sum + point, 0)
  const [swing] = seeded(`${prefix}:${id}:${period.value}:delta`, 1)
  return {
    trend,
    value: rate ? total / trend.length : total,
    delta: Math.round(((swing ?? 0.5) * 30 - 15) * 100) / 100
  }
}

export const sampleMetricsData = (
  copy: AnalyticsCopy,
  product: string,
  period: string
): MetricsPageData => {
  const window = windowOf(period)
  const entry = metricProducts(copy).find(({ id }) => id === product)
  if (!entry) return { labels: window.labels, tiles: {}, panels: {}, breakdowns: {} }
  return {
    labels: window.labels,
    tiles: Object.fromEntries(
      entry.tiles.map(({ id, rate }) => [id, seededFigure(entry.id, id, window, rate)])
    ),
    panels: Object.fromEntries(
      entry.panels.map(({ id, series, rate }) => [id, seededSeries(entry.id, series, window, rate)])
    ),
    breakdowns: Object.fromEntries(
      (entry.views ?? [])
        .flatMap((view) => view.breakdowns)
        .map(({ id }) => [
          id,
          (sampleBreakdownRows[id] ?? []).map((row) => ({
            ...row,
            requests: Math.round(Number(row.requests) * window.scale)
          }))
        ])
    )
  }
}

export const sampleOverviewData = (copy: AnalyticsCopy, period: string): OverviewPageData => {
  const window = windowOf(period)
  return {
    labels: window.labels,
    tiles: Object.fromEntries(
      overviewSummary(copy).map(({ id, rate }) => [id, seededFigure('overview', id, window, rate)])
    ),
    panels: Object.fromEntries(
      overviewHighlights(copy).map(({ id, series }) => [
        id,
        seededSeries('overview', series, window)
      ])
    )
  }
}
