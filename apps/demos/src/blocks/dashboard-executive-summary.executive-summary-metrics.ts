import type { ChartSeries } from '@aziontech/ui/chart'

import type { ExecutiveSummaryCopy } from './dashboard-executive-summary.executive-summary-copy'
import type {
  ExecutiveSummaryDashboardChange,
  ExecutiveSummaryDashboardFormat,
  ExecutiveSummaryDashboardMetric,
  ExecutiveSummaryDashboardTrend
} from './dashboard-executive-summary.vue'

export const scorecardTiles = (
  copy: ExecutiveSummaryCopy
): {
  metric: ExecutiveSummaryDashboardMetric
  label: string
  description: string
  format: ExecutiveSummaryDashboardFormat
  inverse: boolean
}[] => [
  {
    metric: 'revenue',
    label: copy.revenue,
    description: copy.revenueHint,
    format: 'currency',
    inverse: false
  },
  {
    metric: 'active-users',
    label: copy.activeUsers,
    description: copy.activeUsersHint,
    format: 'count',
    inverse: false
  },
  {
    metric: 'retention',
    label: copy.retention,
    description: copy.retentionHint,
    format: 'percentage',
    inverse: false
  },
  {
    metric: 'nps',
    label: copy.nps,
    description: copy.npsHint,
    format: 'score',
    inverse: false
  },
  {
    metric: 'uptime',
    label: copy.uptime,
    description: copy.uptimeHint,
    format: 'uptime',
    inverse: false
  },
  {
    metric: 'cost-per-request',
    label: copy.costPerRequest,
    description: copy.costPerRequestHint,
    format: 'cost',
    inverse: true
  }
]

export interface TrendChart {
  metric: ExecutiveSummaryDashboardMetric
  title: string
  description: string
  mark: 'area' | 'line'
  format: ExecutiveSummaryDashboardFormat
  min: number
}

export const trendCharts = (copy: ExecutiveSummaryCopy): TrendChart[] => [
  {
    metric: 'revenue',
    title: copy.revenue,
    description: copy.revenueTrendHint,
    mark: 'area',
    format: 'currency',
    min: 0
  },
  {
    metric: 'active-users',
    title: copy.activeUsers,
    description: copy.activeUsersTrendHint,
    mark: 'area',
    format: 'count',
    min: 0
  },
  {
    metric: 'retention',
    title: copy.retention,
    description: copy.retentionTrendHint,
    mark: 'line',
    format: 'percentage',
    min: 100
  },
  {
    metric: 'nps',
    title: copy.nps,
    description: copy.npsTrendHint,
    mark: 'line',
    format: 'score',
    min: 0
  },
  {
    metric: 'uptime',
    title: copy.uptime,
    description: copy.uptimeTrendHint,
    mark: 'line',
    format: 'uptime',
    min: 99.8
  },
  {
    metric: 'cost-per-request',
    title: copy.costPerRequest,
    description: copy.costPerRequestTrendHint,
    mark: 'line',
    format: 'cost',
    min: 0
  }
]

const minimumSteps: Record<ExecutiveSummaryDashboardFormat, number> = {
  currency: 1,
  count: 1,
  percentage: 5,
  score: 10,
  uptime: 0.1,
  cost: 0.0001
}

export const trendMinimum = (
  minimum: number,
  format: ExecutiveSummaryDashboardFormat,
  values: readonly (number | null)[]
): number => {
  const lowest = Math.min(
    ...values.filter((value): value is number => value !== null && Number.isFinite(value))
  )
  if (!Number.isFinite(lowest) || lowest >= minimum) return minimum
  const step = minimumSteps[format]
  const steps = Math.floor(Number((lowest / step).toFixed(6)))
  return Number((steps * step).toFixed(6))
}

export interface TrendCard extends TrendChart {
  change: ExecutiveSummaryDashboardChange | null
  series: ChartSeries[]
}

export const trendCard = (
  chart: TrendChart,
  data: ExecutiveSummaryDashboardTrend | undefined
): TrendCard => ({
  ...chart,
  min: trendMinimum(chart.min, chart.format, data?.values ?? []),
  change: data?.change ?? null,
  series: data ? [{ id: chart.metric, name: chart.title, values: data.values }] : []
})
