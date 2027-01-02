import type { ChartColor } from '@aziontech/ui/chart'
import type { TableColumn } from '@aziontech/ui/data-table'
import type { FilteringProperty } from '@aziontech/ui/property-filter'

import type { AnalyticsCopy } from './dashboard-analytics.analytics-copy'
import { comparedPeriods, type MetricFormat, metricQuery, periodRange } from './dashboard-analytics.analytics-report'

export type PanelForm = 'area' | 'line' | 'stacked'

export interface Period {
  /** The period key. */
  value: string
  /** The label the Select shows. */
  label: string
  /** The comparison label of every delta. */
  comparison: string
  /** Start of the window of the copied queries, as an ISO timestamp. Left out, counted back from now. */
  begin?: string
  /** End of the window of the copied queries, as an ISO timestamp. Left out, now. */
  end?: string
}

export interface Tile {
  id: string
  label: string
  description: string
  format: MetricFormat
  rate?: boolean
  inverse?: boolean
}

export interface PanelSeries {
  id: string
  name: string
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
  ]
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
  ]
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
  ]
})

export const statusClassProperties = (copy: AnalyticsCopy): FilteringProperty[] => [
  {
    key: 'statusClass',
    label: copy.statusClassFilter,
    operators: ['=', '!='],
    options: ['2', '3', '4', '5'].map((value) => ({ value, label: copy.classShort(value) }))
  }
]

export const metricPeriods = (copy: AnalyticsCopy): Period[] => comparedPeriods(copy)

type TileExtra = Pick<Tile, 'rate' | 'inverse'>

const tile = (
  id: string,
  label: string,
  description: string,
  format: MetricFormat,
  extra: TileExtra = {}
): Tile => ({ id, label, description, format, ...extra })

type SeriesEntry = [id: string, name: string, color?: ChartColor]

const seriesOf = (entries: SeriesEntry[]): PanelSeries[] =>
  entries.map(([id, name, color]) => ({ id, name, ...(color ? { color } : {}) }))

const panel = (fields: Omit<Panel, 'series'>, entries: SeriesEntry[]): Panel => ({
  ...fields,
  series: seriesOf(entries)
})

const statusSeries = (copy: AnalyticsCopy): SeriesEntry[] => [
  ['2xx', copy.statusClass('2xx'), 1],
  ['3xx', copy.statusClass('3xx'), 2],
  ['4xx', copy.statusClass('4xx'), 'warning'],
  ['5xx', copy.statusClass('5xx'), 'danger']
]

const sum = (copy: AnalyticsCopy, id: string, title: string, hint: string) => ({
  id,
  title,
  hint,
  aggregation: copy.sum
})

const applicationsTiles = (copy: AnalyticsCopy): Tile[] => [
  tile('requests', copy.requests, copy.applicationsRequestsHint, 'count'),
  tile('data', copy.dataTransferred, copy.applicationsDataHint, 'bytes'),
  tile('hit-ratio', copy.cacheHitRatio, copy.cacheHitRatioHint, 'percentage', { rate: true }),
  tile('5xx', copy.status5xx, copy.status5xxHint, 'count', { inverse: true })
]

const applicationsPanels = (copy: AnalyticsCopy): Panel[] => [
  panel(
    {
      ...sum(copy, 'requests', copy.requests, copy.applicationsRequestsPanelHint),
      format: 'count',
      form: 'area'
    },
    [['requests', copy.requests]]
  ),
  panel(
    {
      ...sum(copy, 'data', copy.dataTransferred, copy.applicationsDataPanelHint),
      measure: 'bytesSent',
      format: 'bytes',
      form: 'area'
    },
    [['data', copy.dataTransferred]]
  ),
  panel(
    {
      ...sum(copy, 'status', copy.statusCodes, copy.applicationsStatusPanelHint),
      groupBy: ['ts', 'status'],
      format: 'count',
      form: 'stacked'
    },
    statusSeries(copy)
  ),
  panel(
    {
      ...sum(copy, 'cache', copy.cacheHitsAndMisses, copy.applicationsCachePanelHint),
      groupBy: ['ts', 'upstreamCacheStatus'],
      format: 'count',
      form: 'stacked'
    },
    [
      ['hits', copy.hits],
      ['misses', copy.misses]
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
  tile('invocations', copy.invocations, copy.invocationsHint, 'count'),
  tile('errors', copy.errors, copy.functionErrorsHint, 'count', { inverse: true }),
  tile('duration', copy.durationP95, copy.durationP95Hint, 'ms', { rate: true, inverse: true }),
  tile('compute', copy.computeTime, copy.computeTimeHint, 'seconds')
]

const functionsPanels = (copy: AnalyticsCopy): Panel[] => [
  panel(
    {
      ...sum(copy, 'invocations', copy.invocations, copy.invocationsPanelHint),
      format: 'count',
      form: 'area'
    },
    [['invocations', copy.invocations]]
  ),
  panel(
    {
      ...sum(copy, 'errors', copy.errors, copy.functionErrorsPanelHint),
      queryable: false,
      format: 'count',
      form: 'area'
    },
    [['errors', copy.errors]]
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
      ['p50', copy.p50],
      ['p95', copy.p95]
    ]
  ),
  panel(
    {
      ...sum(copy, 'compute', copy.computeTime, copy.computeTimePanelHint),
      measure: 'computeTime',
      format: 'seconds',
      form: 'area'
    },
    [['compute', copy.computeTime]]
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
  tile('inspected', copy.requestsInspected, copy.requestsInspectedHint, 'count'),
  tile('denied', copy.denied, copy.deniedHint, 'count', { inverse: true }),
  tile('limited', copy.rateLimited, copy.rateLimitedHint, 'count', { inverse: true }),
  tile('threats', copy.threats, copy.threatsHint, 'count', { inverse: true })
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
      ['allowed', copy.allowed],
      ['denied', copy.denied, 'danger']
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
      ['sqli', copy.sqlInjection],
      ['xss', copy.crossSiteScripting],
      ['traversal', copy.pathTraversal],
      ['bots', copy.badBots]
    ]
  ),
  panel(
    {
      ...sum(copy, 'limited', copy.rateLimited, copy.rateLimitedPanelHint),
      queryable: false,
      format: 'count',
      form: 'area'
    },
    [['limited', copy.rateLimited]]
  ),
  panel(
    {
      ...sum(copy, 'inspected', copy.requestsInspected, copy.requestsInspectedPanelHint),
      format: 'count',
      form: 'area'
    },
    [['inspected', copy.requestsInspected]]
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

const recordTypes = ['A', 'AAAA', 'CNAME', 'TXT']

const dnsTiles = (copy: AnalyticsCopy): Tile[] => [
  tile('queries', copy.queries, copy.queriesHint, 'count'),
  tile('nxdomain', copy.nxdomain, copy.nxdomainHint, 'count', { inverse: true }),
  tile('servfail', copy.servfail, copy.servfailHint, 'count', { inverse: true }),
  tile('latency', copy.responseTime, copy.responseTimeHint, 'ms', { rate: true, inverse: true })
]

const dnsPanels = (copy: AnalyticsCopy): Panel[] => [
  panel(
    { ...sum(copy, 'queries', copy.queries, copy.queriesPanelHint), format: 'count', form: 'area' },
    [['queries', copy.queries]]
  ),
  panel(
    {
      ...sum(copy, 'codes', copy.responseCodes, copy.responseCodesHint),
      queryable: false,
      format: 'count',
      form: 'line'
    },
    [
      ['noerror', copy.noError],
      ['nxdomain', copy.nxdomain],
      ['servfail', copy.servfail]
    ]
  ),
  panel(
    {
      ...sum(copy, 'types', copy.queryTypes, copy.queryTypesHint),
      groupBy: ['ts', 'qtype'],
      format: 'count',
      form: 'stacked'
    },
    recordTypes.map((type) => [type.toLowerCase(), type])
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
    [['latency', copy.responseTime]]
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
  tile('collected', copy.recordsCollected, copy.recordsCollectedHint, 'count'),
  tile('delivered', copy.recordsDelivered, copy.recordsDeliveredHint, 'count'),
  tile('failures', copy.deliveryFailures, copy.deliveryFailuresHint, 'count', {
    inverse: true
  }),
  tile('lag', copy.deliveryLag, copy.deliveryLagHint, 'ms', { rate: true, inverse: true })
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
      ['collected', copy.collected],
      ['delivered', copy.delivered]
    ]
  ),
  panel(
    {
      ...sum(copy, 'failures', copy.deliveryFailures, copy.deliveryFailuresPanelHint),
      queryable: false,
      format: 'count',
      form: 'area'
    },
    [['failures', copy.deliveryFailures]]
  ),
  panel(
    {
      ...sum(copy, 'bytes', copy.dataDelivered, copy.dataDeliveredPanelHint),
      measure: 'dataStreamed',
      format: 'bytes',
      form: 'area'
    },
    [['bytes', copy.dataDelivered]]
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
    [['lag', copy.deliveryLag]]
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
  rate?: boolean
  inverse?: boolean
}

export interface HighlightSeries {
  id: string
  name: string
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
  { id: 'requests', label: copy.requests, format: 'count' },
  { id: 'data', label: copy.dataTransferred, format: 'bytes' },
  { id: 'offload', label: copy.cacheOffload, format: 'percentage', rate: true },
  { id: '5xx', label: copy.status5xx, format: 'count', inverse: true },
  { id: 'denied', label: copy.requestsDenied, format: 'count', inverse: true },
  { id: 'invocations', label: copy.functionInvocations, format: 'count' }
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
  href: `/metrics/${product[1]}?${new URLSearchParams({ view: product[2] })}`,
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
    [['requests', copy.requests]]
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
      ['hits', copy.hits],
      ['misses', copy.misses]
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
    statusSeries(copy)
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
    [['5xx', copy.status5xx, 'danger']]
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
      ['allowed', copy.allowed],
      ['denied', copy.denied, 'danger']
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
    [['invocations', copy.invocations]]
  )
]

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

const periodWindow = ({ value, begin, end }: Period) => {
  const counted = periodRange(value)
  return { begin: begin ?? counted.begin, end: end ?? counted.end }
}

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
    ...periodWindow(period)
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
    ...periodWindow(period)
  })
}
