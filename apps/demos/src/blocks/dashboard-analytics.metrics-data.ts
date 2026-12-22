import type { ChartColor, ChartSeries } from '@aziontech/ui/chart'
import type { TableColumn } from '@aziontech/ui/data-table'
import type { FilteringProperty } from '@aziontech/ui/property-filter'

import type { AnalyticsCopy } from './dashboard-analytics.analytics-copy'
import { comparedPeriod, comparedPeriods, type MetricFormat, metricQuery } from './dashboard-analytics.analytics-report'

export type PanelForm = 'area' | 'line' | 'stacked'

export interface Period {
  value: string
  label: string
  begin: string
  end: string
  comparison: string
  scale: number
  labels: string[]
}

export interface Tile {
  id: string
  label: string
  description: string
  format: MetricFormat
  base: number
  rate?: boolean
  inverse?: boolean
}

export interface PanelSeries {
  id: string
  name: string
  base: number
  color?: ChartColor
}

export interface Panel {
  id: string
  title: string
  hint: string
  aggregation: string
  format: MetricFormat
  form: PanelForm
  rate?: boolean
  /** Field the copied query sums; left out, the product measure. */
  measure?: string
  /** Fields the copied query groups by; left out, `ts`. */
  groupBy?: string[]
  /** False when the API has no query for the panel, so Copy query is disabled. */
  queryable?: boolean
  series: PanelSeries[]
}

export type BreakdownRow = Record<string, string | number>

export interface Breakdown {
  id: string
  title: string
  hint: string
  search: string
  columns: TableColumn[]
  rows: BreakdownRow[]
  classes?: boolean
}

export interface View {
  id: string
  label: string
  panels: string[]
  breakdowns: Breakdown[]
}

export interface Product {
  id: string
  label: string
  description: string
  dataset: string
  measure: string
  tiles: Tile[]
  panels: Panel[]
  views?: View[]
}

const breakdownColumn = (
  id: string,
  header: string,
  align: 'start' | 'end' = 'start'
): TableColumn => ({
  id,
  accessorKey: id,
  header,
  align,
  sortable: true,
  principal: id === 'status' || id === 'remoteAddress'
})

const statusRows: BreakdownRow[] = [
  [200, 200, 1284310],
  [304, 304, 214880],
  [200, 0, 182410],
  [404, 404, 41620],
  [301, 301, 28940],
  [206, 206, 19330],
  [403, 0, 12780],
  [302, 302, 8210],
  [401, 401, 5140],
  [502, 502, 3410],
  [499, 0, 2960],
  [503, 503, 1870],
  [429, 0, 1420],
  [500, 500, 960],
  [504, 504, 410]
].map(([status, upstreamStatus, requests]) => ({
  id: `${status}-${upstreamStatus}`,
  status: String(status),
  upstreamStatus: upstreamStatus ? String(upstreamStatus) : '—',
  requests: requests ?? 0
}))

const addressRows: BreakdownRow[] = [
  ['203.0.113.10', 'AS64496 Cloud provider', 'United States', 'California', 84120],
  ['198.51.100.212', 'AS64497 Residential ISP', 'United States', 'Texas', 61870],
  ['192.0.2.77', 'AS64498 Cloud provider', 'United States', 'Virginia', 48310],
  ['203.0.113.142', 'AS64499 Mobile carrier', 'Canada', 'Ontario', 37940],
  ['198.51.100.9', 'AS64496 Cloud provider', 'Germany', 'Hesse', 29660],
  ['192.0.2.2', 'AS64500 Content network', 'United States', 'California', 22180],
  ['203.0.113.88', 'AS64501 Residential ISP', 'United Kingdom', 'England', 18420],
  ['198.51.100.48', 'AS64496 Cloud provider', 'India', 'Maharashtra', 12870],
  ['192.0.2.12', 'AS64502 Transit network', 'Netherlands', 'North Holland', 9350],
  ['203.0.113.5', 'AS64501 Residential ISP', 'United Kingdom', 'Scotland', 7210],
  ['198.51.100.1', 'AS64503 Search crawler', 'United States', 'Oregon', 6480],
  ['192.0.2.20', 'AS64504 Search crawler', 'United States', 'Washington', 4120]
].map(([remoteAddress, asn, country, region, requests]) => ({
  id: String(remoteAddress),
  remoteAddress: remoteAddress ?? '',
  asn: asn ?? '',
  country: country ?? '',
  region: region ?? '',
  requests: requests ?? 0
}))

const sourceRows: BreakdownRow[] = [
  ['203.0.113.233', 'AS64505 Hosting provider', 'Netherlands', 'SQL injection', 9120],
  ['198.51.100.47', 'AS64506 Anonymizing proxy', 'Germany', 'Cross-site scripting', 7640],
  ['192.0.2.159', 'AS64507 Unmanaged network', 'Romania', 'Path traversal', 6210],
  ['203.0.113.172', 'AS64505 Hosting provider', 'Netherlands', 'Bad bots', 5480],
  ['198.51.100.139', 'AS64508 VPN service', 'Seychelles', 'SQL injection', 4360],
  ['192.0.2.221', 'AS64509 Research scanner', 'United States', 'Bad bots', 3790],
  ['198.51.100.130', 'AS64510 Cloud provider', 'United States', 'Path traversal', 2810],
  ['192.0.2.23', 'AS64511 Residential ISP', 'United States', 'Cross-site scripting', 1960]
].map(([remoteAddress, asn, country, threat, requests]) => ({
  id: String(remoteAddress),
  remoteAddress: remoteAddress ?? '',
  asn: asn ?? '',
  country: country ?? '',
  threat: threat ?? '',
  requests: requests ?? 0
}))

const statusBreakdown = (copy: AnalyticsCopy): Breakdown => ({
  id: 'status-upstream',
  title: copy.statusUpstream,
  hint: copy.statusUpstreamHint,
  search: copy.filterStatusCodes,
  classes: true,
  columns: [
    breakdownColumn('status', copy.status),
    breakdownColumn('upstreamStatus', copy.upstreamStatus),
    breakdownColumn('requests', copy.requests, 'end')
  ],
  rows: statusRows
})

const addressBreakdown = (copy: AnalyticsCopy): Breakdown => ({
  id: 'addresses',
  title: copy.addresses,
  hint: copy.addressesHint,
  search: copy.filterAddresses,
  columns: [
    breakdownColumn('remoteAddress', copy.ipAddress),
    breakdownColumn('asn', copy.network),
    breakdownColumn('country', copy.country),
    breakdownColumn('region', copy.region),
    breakdownColumn('requests', copy.requests, 'end')
  ],
  rows: addressRows
})

const sourceBreakdown = (copy: AnalyticsCopy): Breakdown => ({
  id: 'sources',
  title: copy.deniedSources,
  hint: copy.deniedSourcesHint,
  search: copy.filterDeniedSources,
  columns: [
    breakdownColumn('remoteAddress', copy.ipAddress),
    breakdownColumn('asn', copy.network),
    breakdownColumn('country', copy.country),
    breakdownColumn('threat', copy.mainThreat),
    breakdownColumn('requests', copy.deniedRequests, 'end')
  ],
  rows: sourceRows
})

export const statusClassProperties = (copy: AnalyticsCopy): FilteringProperty[] => [
  {
    key: 'statusClass',
    label: copy.statusClassFilter,
    operators: ['=', '!='],
    options: ['2', '3', '4', '5'].map((value) => ({ value, label: copy.classShort(value) }))
  }
]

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

const periodWindows: Omit<Period, 'label' | 'comparison'>[] = [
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

export const metricPeriods = (copy: AnalyticsCopy): Period[] => {
  const compared = comparedPeriods(copy)
  return periodWindows.map((window) => ({
    ...window,
    label: comparedPeriod(compared, window.value).label,
    comparison: comparedPeriod(compared, window.value).comparison
  }))
}

type TileExtra = Pick<Tile, 'rate' | 'inverse'>

const tile = (
  id: string,
  label: string,
  description: string,
  format: MetricFormat,
  base: number,
  extra: TileExtra = {}
): Tile => ({ id, label, description, format, base, ...extra })

type SeriesEntry = [id: string, name: string, base: number, color?: ChartColor]

const seriesOf = (entries: SeriesEntry[]): PanelSeries[] =>
  entries.map(([id, name, base, color]) => ({ id, name, base, ...(color ? { color } : {}) }))

const panel = (fields: Omit<Panel, 'series'>, entries: SeriesEntry[]): Panel => ({
  ...fields,
  series: seriesOf(entries)
})

const statusSeries = (copy: AnalyticsCopy, base5xx: number): SeriesEntry[] => [
  ['2xx', copy.statusClass('2xx'), 1700000, 1],
  ['3xx', copy.statusClass('3xx'), 240000, 2],
  ['4xx', copy.statusClass('4xx'), 60000, 'warning'],
  ['5xx', copy.statusClass('5xx'), base5xx, 'danger']
]

const sum = (copy: AnalyticsCopy, id: string, title: string, hint: string) => ({
  id,
  title,
  hint,
  aggregation: copy.sum
})

const applicationsTiles = (copy: AnalyticsCopy): Tile[] => [
  tile('requests', copy.requests, copy.applicationsRequestsHint, 'count', 2000000),
  tile('data', copy.dataTransferred, copy.applicationsDataHint, 'bytes', 9000000000),
  tile('hit-ratio', copy.cacheHitRatio, copy.cacheHitRatioHint, 'percentage', 88, { rate: true }),
  tile('5xx', copy.status5xx, copy.status5xxHint, 'count', 6000, { inverse: true })
]

const applicationsPanels = (copy: AnalyticsCopy): Panel[] => [
  panel(
    {
      ...sum(copy, 'requests', copy.requests, copy.applicationsRequestsPanelHint),
      format: 'count',
      form: 'area'
    },
    [['requests', copy.requests, 2000000]]
  ),
  panel(
    {
      ...sum(copy, 'data', copy.dataTransferred, copy.applicationsDataPanelHint),
      measure: 'bytesSent',
      format: 'bytes',
      form: 'area'
    },
    [['data', copy.dataTransferred, 9000000000]]
  ),
  panel(
    {
      ...sum(copy, 'status', copy.statusCodes, copy.applicationsStatusPanelHint),
      groupBy: ['ts', 'status'],
      format: 'count',
      form: 'stacked'
    },
    statusSeries(copy, 6000)
  ),
  panel(
    {
      ...sum(copy, 'cache', copy.cacheHitsAndMisses, copy.applicationsCachePanelHint),
      groupBy: ['ts', 'upstreamCacheStatus'],
      format: 'count',
      form: 'stacked'
    },
    [
      ['hits', copy.hits, 1750000],
      ['misses', copy.misses, 250000]
    ]
  )
]

const applications = (copy: AnalyticsCopy): Product => ({
  id: 'applications',
  label: copy.applications,
  description: copy.applicationsDescription,
  dataset: 'workloadMetrics',
  measure: 'requests',
  views: [
    {
      id: 'overview',
      label: copy.overview,
      panels: ['requests', 'data', 'status', 'cache'],
      breakdowns: []
    },
    {
      id: 'status-codes',
      label: copy.statusCodes,
      panels: ['status'],
      breakdowns: [statusBreakdown(copy)]
    },
    {
      id: 'request-breakdown',
      label: copy.requestBreakdown,
      panels: [],
      breakdowns: [addressBreakdown(copy)]
    }
  ],
  tiles: applicationsTiles(copy),
  panels: applicationsPanels(copy)
})

const functionsTiles = (copy: AnalyticsCopy): Tile[] => [
  tile('invocations', copy.invocations, copy.invocationsHint, 'count', 640000),
  tile('errors', copy.errors, copy.functionErrorsHint, 'count', 900, { inverse: true }),
  tile('duration', copy.durationP95, copy.durationP95Hint, 'ms', 42, { rate: true, inverse: true }),
  tile('compute', copy.computeTime, copy.computeTimeHint, 'seconds', 14000)
]

const functionsPanels = (copy: AnalyticsCopy): Panel[] => [
  panel(
    {
      ...sum(copy, 'invocations', copy.invocations, copy.invocationsPanelHint),
      format: 'count',
      form: 'area'
    },
    [['invocations', copy.invocations, 640000]]
  ),
  panel(
    {
      ...sum(copy, 'errors', copy.errors, copy.functionErrorsPanelHint),
      queryable: false,
      format: 'count',
      form: 'area'
    },
    [['errors', copy.errors, 900]]
  ),
  panel(
    {
      id: 'duration',
      title: copy.duration,
      hint: copy.durationPanelHint,
      queryable: false,
      aggregation: copy.percentile,
      format: 'ms',
      form: 'line',
      rate: true
    },
    [
      ['p50', copy.p50, 18],
      ['p95', copy.p95, 42]
    ]
  ),
  panel(
    {
      ...sum(copy, 'compute', copy.computeTime, copy.computeTimePanelHint),
      measure: 'computeTime',
      format: 'seconds',
      form: 'area'
    },
    [['compute', copy.computeTime, 14000]]
  )
]

const functions = (copy: AnalyticsCopy): Product => ({
  id: 'functions',
  label: copy.functions,
  description: copy.functionsDescription,
  dataset: 'functionsMetrics',
  measure: 'invocations',
  tiles: functionsTiles(copy),
  panels: functionsPanels(copy)
})

const firewallTiles = (copy: AnalyticsCopy): Tile[] => [
  tile('inspected', copy.requestsInspected, copy.requestsInspectedHint, 'count', 1900000),
  tile('denied', copy.denied, copy.deniedHint, 'count', 42000, { inverse: true }),
  tile('limited', copy.rateLimited, copy.rateLimitedHint, 'count', 8600, { inverse: true }),
  tile('threats', copy.threats, copy.threatsHint, 'count', 3100, { inverse: true })
]

const firewallPanels = (copy: AnalyticsCopy): Panel[] => [
  panel(
    {
      ...sum(copy, 'decisions', copy.allowedAndDenied, copy.allowedAndDeniedHint),
      groupBy: ['ts', 'wafBlock'],
      format: 'count',
      form: 'stacked'
    },
    [
      ['allowed', copy.allowed, 1850000],
      ['denied', copy.denied, 42000, 'danger']
    ]
  ),
  panel(
    {
      ...sum(copy, 'threats', copy.threatsByType, copy.threatsByTypeHint),
      groupBy: ['ts', 'wafAttackFamily'],
      format: 'count',
      form: 'line'
    },
    [
      ['sqli', copy.sqlInjection, 1200],
      ['xss', copy.crossSiteScripting, 900],
      ['traversal', copy.pathTraversal, 600],
      ['bots', copy.badBots, 400]
    ]
  ),
  panel(
    {
      ...sum(copy, 'limited', copy.rateLimited, copy.rateLimitedPanelHint),
      queryable: false,
      format: 'count',
      form: 'area'
    },
    [['limited', copy.rateLimited, 8600]]
  ),
  panel(
    {
      ...sum(copy, 'inspected', copy.requestsInspected, copy.requestsInspectedPanelHint),
      format: 'count',
      form: 'area'
    },
    [['inspected', copy.requestsInspected, 1900000]]
  )
]

const firewall = (copy: AnalyticsCopy): Product => ({
  id: 'firewall',
  label: copy.firewall,
  description: copy.firewallDescription,
  dataset: 'workloadMetrics',
  measure: 'requests',
  views: [
    {
      id: 'overview',
      label: copy.overview,
      panels: ['decisions', 'threats', 'limited', 'inspected'],
      breakdowns: []
    },
    {
      id: 'sources',
      label: copy.deniedSourcesView,
      panels: ['decisions'],
      breakdowns: [sourceBreakdown(copy)]
    }
  ],
  tiles: firewallTiles(copy),
  panels: firewallPanels(copy)
})

const recordTypes: [type: string, base: number][] = [
  ['A', 3100000],
  ['AAAA', 1400000],
  ['CNAME', 500000],
  ['TXT', 200000]
]

const dnsTiles = (copy: AnalyticsCopy): Tile[] => [
  tile('queries', copy.queries, copy.queriesHint, 'count', 5200000),
  tile('nxdomain', copy.nxdomain, copy.nxdomainHint, 'count', 74000, { inverse: true }),
  tile('servfail', copy.servfail, copy.servfailHint, 'count', 410, { inverse: true }),
  tile('latency', copy.responseTime, copy.responseTimeHint, 'ms', 4, { rate: true, inverse: true })
]

const dnsPanels = (copy: AnalyticsCopy): Panel[] => [
  panel(
    { ...sum(copy, 'queries', copy.queries, copy.queriesPanelHint), format: 'count', form: 'area' },
    [['queries', copy.queries, 5200000]]
  ),
  panel(
    {
      ...sum(copy, 'codes', copy.responseCodes, copy.responseCodesHint),
      queryable: false,
      format: 'count',
      form: 'line'
    },
    [
      ['noerror', copy.noError, 5100000],
      ['nxdomain', copy.nxdomain, 74000],
      ['servfail', copy.servfail, 410]
    ]
  ),
  panel(
    {
      ...sum(copy, 'types', copy.queryTypes, copy.queryTypesHint),
      groupBy: ['ts', 'qtype'],
      format: 'count',
      form: 'stacked'
    },
    recordTypes.map(([type, base]) => [type.toLowerCase(), type, base])
  ),
  panel(
    {
      id: 'latency',
      title: copy.responseTime,
      hint: copy.responseTimePanelHint,
      queryable: false,
      aggregation: copy.median,
      format: 'ms',
      form: 'line',
      rate: true
    },
    [['latency', copy.responseTime, 4]]
  )
]

const dns = (copy: AnalyticsCopy): Product => ({
  id: 'dns',
  label: copy.dns,
  description: copy.dnsDescription,
  dataset: 'idnsQueriesMetrics',
  measure: 'requests',
  tiles: dnsTiles(copy),
  panels: dnsPanels(copy)
})

const dataStreamTiles = (copy: AnalyticsCopy): Tile[] => [
  tile('collected', copy.recordsCollected, copy.recordsCollectedHint, 'count', 3600000),
  tile('delivered', copy.recordsDelivered, copy.recordsDeliveredHint, 'count', 3580000),
  tile('failures', copy.deliveryFailures, copy.deliveryFailuresHint, 'count', 120, {
    inverse: true
  }),
  tile('lag', copy.deliveryLag, copy.deliveryLagHint, 'ms', 850, { rate: true, inverse: true })
]

const dataStreamPanels = (copy: AnalyticsCopy): Panel[] => [
  panel(
    {
      ...sum(copy, 'records', copy.recordsCollectedAndDelivered, copy.recordsPanelHint),
      measure: 'streamedLines',
      format: 'count',
      form: 'line'
    },
    [
      ['collected', copy.collected, 3600000],
      ['delivered', copy.delivered, 3580000]
    ]
  ),
  panel(
    {
      ...sum(copy, 'failures', copy.deliveryFailures, copy.deliveryFailuresPanelHint),
      queryable: false,
      format: 'count',
      form: 'area'
    },
    [['failures', copy.deliveryFailures, 120]]
  ),
  panel(
    {
      ...sum(copy, 'bytes', copy.dataDelivered, copy.dataDeliveredPanelHint),
      measure: 'dataStreamed',
      format: 'bytes',
      form: 'area'
    },
    [['bytes', copy.dataDelivered, 4200000000]]
  ),
  panel(
    {
      id: 'lag',
      title: copy.deliveryLag,
      hint: copy.deliveryLagPanelHint,
      queryable: false,
      aggregation: copy.median,
      format: 'ms',
      form: 'line',
      rate: true
    },
    [['lag', copy.deliveryLag, 850]]
  )
]

const dataStream = (copy: AnalyticsCopy): Product => ({
  id: 'data-stream',
  label: copy.dataStream,
  description: copy.dataStreamDescription,
  dataset: 'dataStreamedMetrics',
  measure: 'requests',
  tiles: dataStreamTiles(copy),
  panels: dataStreamPanels(copy)
})

export const metricProducts = (copy: AnalyticsCopy): Product[] => [
  applications(copy),
  functions(copy),
  firewall(copy),
  dns(copy),
  dataStream(copy)
]

export interface SummaryTile {
  id: string
  label: string
  format: MetricFormat
  base: number
  rate?: boolean
  inverse?: boolean
}

export interface HighlightSeries {
  id: string
  name: string
  base: number
  color?: ChartColor
}

export interface Highlight {
  id: string
  title: string
  hint: string
  product: string
  href: string
  dataset: string
  measure: string
  /** Fields the copied query groups by; left out, `ts`. */
  groupBy?: string[]
  format: MetricFormat
  form: PanelForm
  series: HighlightSeries[]
}

export const overviewSummary = (copy: AnalyticsCopy): SummaryTile[] => [
  { id: 'requests', label: copy.requests, format: 'count', base: 2040000 },
  { id: 'data', label: copy.dataTransferred, format: 'bytes', base: 9200000000 },
  { id: 'offload', label: copy.cacheOffload, format: 'percentage', base: 82, rate: true },
  { id: '5xx', label: copy.status5xx, format: 'count', base: 6600, inverse: true },
  { id: 'denied', label: copy.requestsDenied, format: 'count', base: 49000, inverse: true },
  { id: 'invocations', label: copy.functionInvocations, format: 'count', base: 610000 }
]

type HighlightFields = Pick<Highlight, 'id' | 'title' | 'hint' | 'format' | 'form' | 'groupBy'>

type HighlightSource = [label: string, slug: string, view: string, dataset: string, measure: string]

const highlight = (
  product: HighlightSource,
  fields: HighlightFields,
  entries: SeriesEntry[]
): Highlight => ({
  ...fields,
  product: product[0],
  href: `/metrics/${product[1]}?view=${product[2]}`,
  dataset: product[3],
  measure: product[4],
  series: seriesOf(entries)
})

const applicationsSource = (copy: AnalyticsCopy, view: string): HighlightSource => [
  copy.applications,
  'applications',
  view,
  'workloadMetrics',
  'requests'
]

const trafficHighlights = (copy: AnalyticsCopy): Highlight[] => [
  highlight(
    applicationsSource(copy, 'overview'),
    {
      id: 'requests',
      title: copy.requests,
      hint: copy.overviewRequestsHint,
      format: 'count',
      form: 'area'
    },
    [['requests', copy.requests, 2040000]]
  ),
  highlight(
    applicationsSource(copy, 'overview'),
    {
      id: 'cache',
      title: copy.cacheHitsAndMisses,
      hint: copy.overviewCacheHint,
      groupBy: ['ts', 'upstreamCacheStatus'],
      format: 'count',
      form: 'stacked'
    },
    [
      ['hits', copy.hits, 1750000],
      ['misses', copy.misses, 250000]
    ]
  )
]

const statusHighlights = (copy: AnalyticsCopy): Highlight[] => [
  highlight(
    applicationsSource(copy, 'status-codes'),
    {
      id: 'status',
      title: copy.statusCodes,
      hint: copy.overviewStatusHint,
      groupBy: ['ts', 'status'],
      format: 'count',
      form: 'stacked'
    },
    statusSeries(copy, 6600)
  ),
  highlight(
    applicationsSource(copy, 'status-codes'),
    {
      id: '5xx',
      title: copy.status5xx,
      hint: copy.overview5xxHint,
      groupBy: ['ts', 'status'],
      format: 'count',
      form: 'area'
    },
    [['5xx', copy.status5xx, 6600, 'danger']]
  )
]

export const overviewHighlights = (copy: AnalyticsCopy): Highlight[] => [
  ...trafficHighlights(copy),
  highlight(
    [copy.firewall, 'firewall', 'overview', 'workloadMetrics', 'requests'],
    {
      id: 'decisions',
      title: copy.allowedAndDenied,
      hint: copy.overviewDecisionsHint,
      groupBy: ['ts', 'wafBlock'],
      format: 'count',
      form: 'stacked'
    },
    [
      ['allowed', copy.allowed, 1850000],
      ['denied', copy.denied, 49000, 'danger']
    ]
  ),
  ...statusHighlights(copy),
  highlight(
    [copy.functions, 'functions', 'overview', 'functionsMetrics', 'invocations'],
    {
      id: 'invocations',
      title: copy.functionInvocations,
      hint: copy.overviewInvocationsHint,
      format: 'count',
      form: 'area'
    },
    [['invocations', copy.invocations, 610000]]
  )
]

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

const seriesValues = (seed: string, base: number, period: Period, rate?: boolean): number[] => {
  const perPoint = rate ? base : (base * period.scale * 12) / period.labels.length
  return seeded(seed, period.labels.length).map((u) => {
    const value = perPoint * (0.78 + u * 0.44)
    return rate ? Math.round(value * 10) / 10 : Math.round(value)
  })
}

const apiFields: Record<string, string> = {
  asn: 'geolocAsn',
  country: 'geolocCountryName',
  region: 'geolocRegionName',
  threat: 'wafAttackFamily'
}

const breakdownOnlyFields = ['remoteAddress', 'geolocAsn']
const breakdownDatasetFields = [
  'host',
  'geolocCountryName',
  'geolocRegionName',
  'geolocAsn',
  'remoteAddress',
  'httpUserAgent',
  'requestPath',
  'httpReferer',
  'sentHttpContentType',
  'upstreamAddr'
]

export const timeQuery = (
  dataset: string,
  measure: string,
  period: Period,
  groupBy: string[] = ['ts']
): string =>
  metricQuery({
    dataset,
    measure,
    limit: 10000,
    groupBy,
    orderBy: 'ts_ASC',
    begin: period.begin,
    end: period.end
  })

export const breakdownQuery = (product: Product, breakdown: Breakdown, period: Period): string => {
  const fields = breakdown.columns
    .map((column) => column.id ?? '')
    .filter((id) => id !== 'requests')
    .map((id) => apiFields[id] ?? id)
  const needsBreakdown =
    product.dataset === 'workloadMetrics' &&
    fields.some((field) => breakdownOnlyFields.includes(field))
  return metricQuery({
    dataset: needsBreakdown ? 'workloadBreakdownMetrics' : product.dataset,
    measure: product.measure,
    limit: 1000,
    groupBy: needsBreakdown
      ? fields.filter((field) => breakdownDatasetFields.includes(field))
      : fields,
    orderBy: 'sum_DESC',
    begin: period.begin,
    end: period.end
  })
}

export const seededSeries = (
  prefix: string,
  series: readonly PanelSeries[],
  period: Period,
  rate?: boolean
): ChartSeries[] =>
  series.map((entry) => ({
    id: entry.id,
    name: entry.name,
    ...(entry.color ? { color: entry.color } : {}),
    values: seriesValues(`${prefix}:${entry.id}:${period.value}`, entry.base, period, rate)
  }))

export const seededFigure = (
  seed: string,
  base: number,
  period: Period,
  rate?: boolean
): { trend: number[]; value: number; delta: number } => {
  const trend = seriesValues(seed, base, period, rate)
  const total = trend.reduce((sum, point) => sum + point, 0)
  const [swing] = seeded(`${seed}:delta`, 1)
  return {
    trend,
    value: rate ? total / trend.length : total,
    delta: Math.round(((swing ?? 0.5) * 30 - 15) * 100) / 100
  }
}
