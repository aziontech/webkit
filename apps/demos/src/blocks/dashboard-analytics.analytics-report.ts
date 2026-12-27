import type { ChartLabel, ChartSeries } from '@aziontech/ui/chart'
import { toast } from '@aziontech/ui/toast'
import { copyText } from '@aziontech/ui/utils/clipboard'
import { type CsvColumn, downloadCsv, toCsv } from '@aziontech/ui/utils/csv'
import { formatBytes } from '@aziontech/ui/utils/format-bytes'

import type { AnalyticsCopy } from './dashboard-analytics.analytics-copy'

/** The unit a figure is written in. */
export type MetricFormat = 'count' | 'bytes' | 'percentage' | 'ms' | 'seconds'

/** The parts of a Real-Time Metrics API query a card copies. */
export interface MetricQuery {
  /** Dataset the query reads. */
  dataset: string
  /** Field the query sums. */
  measure: string
  /** Most rows returned. */
  limit: number
  /** Fields the rows are grouped by. */
  groupBy: string[]
  /** Order of the rows. */
  orderBy: string
  /** Start of the window, as an ISO timestamp. */
  begin: string
  /** End of the window, as an ISO timestamp. */
  end: string
}

/** What a card menu copies and exports. */
export interface CardExport {
  /** The query Copy query writes to the clipboard. */
  query: string
  /** The file name Download CSV downloads. */
  filename: string
  /** The CSV columns. */
  columns: CsvColumn[]
  /** The CSV rows, read when the export runs. */
  rows: () => object[]
}

const apiTime = (iso: string): string => iso.replace(/(\.\d+)?Z$/, '')

export const metricQuery = (query: MetricQuery): string =>
  [
    'query {',
    `  ${query.dataset}(`,
    `    limit: ${query.limit}`,
    `    filter: { tsRange: { begin: "${apiTime(query.begin)}", end: "${apiTime(query.end)}" } }`,
    `    aggregate: { sum: ${query.measure} }`,
    `    groupBy: [${query.groupBy.join(', ')}]`,
    `    orderBy: [${query.orderBy}]`,
    '  ) {',
    ...[...query.groupBy, 'sum'].map((field) => `    ${field}`),
    '  }',
    '}'
  ].join('\n')

export const copyQuery = async (query: string, copy: AnalyticsCopy): Promise<void> => {
  if (!(await copyText(query))) {
    toast.error(copy.queryCopyFailed)
    return
  }
  toast.success(copy.queryCopied, { description: copy.queryCopiedHint })
}

export const exportCsv = (
  filename: string,
  columns: CsvColumn[],
  rows: object[],
  copy: AnalyticsCopy
): void => {
  downloadCsv(filename, toCsv({ columns, rows }))
  toast.success(copy.csvExported, { description: filename })
}

export const runCardOption = (
  value: string | number,
  card: CardExport,
  copy: AnalyticsCopy
): void => {
  if (value === 'query') {
    copyQuery(card.query, copy)
    return
  }
  exportCsv(card.filename, card.columns, card.rows(), copy)
}

export const seriesRows = (
  series: readonly ChartSeries[],
  axis: readonly ChartLabel[]
): Record<string, string | number | null>[] =>
  axis.map((label, index) => ({
    ts: label instanceof Date ? label.toISOString() : label,
    ...Object.fromEntries(series.map((entry) => [entry.id, entry.values[index] ?? '']))
  }))

export const seriesColumns = (series: readonly ChartSeries[], copy: AnalyticsCopy): CsvColumn[] => [
  { id: 'ts', header: copy.time },
  ...series.map((entry) => ({ id: entry.id, header: entry.name }))
]

type FormatNumber = (value: number, options?: Intl.NumberFormatOptions) => string

export type FormatFixed = (value: number, digits: number) => string

export const fixedFormatter =
  (formatNumber: FormatNumber): FormatFixed =>
  (value, digits) =>
    formatNumber(value, { minimumFractionDigits: digits, maximumFractionDigits: digits })

export const metricFormatters = (
  formatNumber: FormatNumber,
  locale: () => string
): Record<MetricFormat, (value: number) => string> => {
  const fixed = fixedFormatter(formatNumber)
  const compact = (value: number) =>
    formatNumber(value, { notation: 'compact', maximumFractionDigits: 1 })
  return {
    count: (value) => compact(value),
    bytes: (value) => formatBytes(value, locale()),
    percentage: (value) => `${fixed(value, 1)}%`,
    ms: (value) => `${formatNumber(value, { maximumFractionDigits: 1 })} ms`,
    seconds: (value) => `${compact(value)} s`
  }
}

/** A period of the Period Select, with the comparison label of its deltas. */
export interface ComparedPeriod {
  /** The period key. */
  value: string
  /** The label the Select shows. */
  label: string
  /** The comparison label of every delta. */
  comparison: string
}

export const comparedPeriods = (copy: AnalyticsCopy): ComparedPeriod[] => [
  { value: '1h', label: copy.lastHour, comparison: copy.previousHour },
  { value: '24h', label: copy.last24Hours, comparison: copy.previous24Hours },
  { value: '7d', label: copy.last7Days, comparison: copy.previous7Days },
  { value: '30d', label: copy.last30Days, comparison: copy.previous30Days }
]

export const comparedPeriod = (periods: ComparedPeriod[], value: string): ComparedPeriod =>
  periods.find((entry) => entry.value === value) ?? periods[1]!

export const periodSlug = (period: ComparedPeriod): string =>
  period.label.toLowerCase().replaceAll(' ', '-')

/** The start and end of a window, as ISO timestamps. */
export interface PeriodRange {
  /** Start of the window. */
  begin: string
  /** End of the window. */
  end: string
}

const HOUR = 3_600_000
const periodHours: Record<string, number> = { '1h': 1, '24h': 24, '7d': 168, '30d': 720 }

export const periodRange = (period: string): PeriodRange => {
  const end = new Date()
  return {
    begin: new Date(end.getTime() - (periodHours[period] ?? 24) * HOUR).toISOString(),
    end: end.toISOString()
  }
}

export const chartForms = (copy: AnalyticsCopy) => [
  { label: copy.line, value: 'line' },
  { label: copy.bar, value: 'bar' }
]

export const statusForms = (copy: AnalyticsCopy) => [
  ...chartForms(copy),
  { label: copy.errors, value: 'errors' }
]

export const hiddenForStatusForm = (form: string, series: { id: string }[]): string[] =>
  form === 'errors'
    ? series.filter((entry) => !/^[45]xx$/.test(entry.id)).map((entry) => entry.id)
    : []

export const requestsCell = (row: object, formatCount: (value: number) => string): string =>
  formatCount('requests' in row ? Number(row.requests) : 0)

export const transferredCell = (row: object, format?: (value: number) => string): string => {
  if (!('dataTransferred' in row)) return ''
  return format ? format(Number(row.dataTransferred)) : String(row.dataTransferred)
}
