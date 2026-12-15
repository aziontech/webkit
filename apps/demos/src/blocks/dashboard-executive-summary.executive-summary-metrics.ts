import type { ExecutiveSummaryCopy } from './dashboard-executive-summary.executive-summary-copy'
import type {
  ExecutiveSummaryDashboardFormat,
  ExecutiveSummaryDashboardMetric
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

export const trendCharts = (
  copy: ExecutiveSummaryCopy
): {
  metric: ExecutiveSummaryDashboardMetric
  title: string
  description: string
  mark: 'area' | 'line'
  format: ExecutiveSummaryDashboardFormat
  min: number
}[] => [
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
