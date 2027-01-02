import type { BarListItem } from '@aziontech/ui/bar-list'

import {
  sampleAttention,
  sampleCardChanges,
  sampleCategories,
  sampleCountries,
  sampleMatchedRequests,
  sampleSourceIps,
  sampleSummary
} from '../blocks/dashboard-security.sample'
import type {
  SecurityAttentionEntry,
  SecurityCardChanges,
  SecurityMatchedRequests,
  SecurityMetric,
  SecurityPeriod,
  SecurityPeriodRange,
  SecuritySourceIp,
  SecuritySummary
} from '../blocks/dashboard-security.vue'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const PERIODS: Record<SecurityPeriod, { factor: number; points: number; step: number }> = {
  '1h': { factor: 0.05, points: 12, step: 5 * MINUTE },
  '24h': { factor: 1, points: 24, step: HOUR },
  '7d': { factor: 6.4, points: 7, step: DAY },
  '30d': { factor: 26, points: 30, step: DAY }
}

const PERIOD_END = Date.UTC(2026, 10, 10)

export interface SecurityFigures {
  summary: SecuritySummary
  matchedRequests: SecurityMatchedRequests
  categories: BarListItem[]
  countries: BarListItem[]
  sourceIps: SecuritySourceIp[]
  attention: SecurityAttentionEntry[]
  changes: SecurityCardChanges
  range: SecurityPeriodRange
}

export function securityFigures(period: SecurityPeriod): SecurityFigures {
  const { factor, points, step } = PERIODS[period]
  const begin = PERIOD_END - points * step
  const scale = (value: number) => Math.round(value * factor)
  const perPoint = (factor * 24) / points
  const resample = (values: readonly (number | null)[]) =>
    Array.from({ length: points }, (_, index) =>
      Math.round((values[index % values.length] ?? 0) * perPoint)
    )
  const metric = (source: SecurityMetric): SecurityMetric => ({
    ...source,
    value: source.value === null ? null : scale(source.value),
    trend: resample(source.trend)
  })
  const items = (list: readonly BarListItem[]) =>
    list.map((item) => ({ ...item, value: scale(item.value) }))
  return {
    summary: {
      blocked: metric(sampleSummary.blocked),
      inspected: metric(sampleSummary.inspected),
      blockRate: sampleSummary.blockRate
    },
    matchedRequests: {
      labels: Array.from({ length: points }, (_, index) => new Date(begin + index * step)),
      series: sampleMatchedRequests.series.map((entry) => ({
        ...entry,
        values: resample(entry.values)
      }))
    },
    categories: items(sampleCategories),
    countries: items(sampleCountries),
    sourceIps: sampleSourceIps.map((row) => ({ ...row, requests: scale(row.requests) })),
    attention: sampleAttention,
    changes: sampleCardChanges,
    range: {
      begin: new Date(begin).toISOString(),
      end: new Date(PERIOD_END - 1000).toISOString()
    }
  }
}
