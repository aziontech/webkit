import type { ChartSeries } from '@aziontech/ui/chart'

import {
  sampleEntities,
  sampleKpis as sampleAlertKpis,
  samplePeriods as sampleAlertDays,
  sampleSeries as sampleAlertSeries,
  sampleTypes
} from '../blocks/dashboard-alerts.sample'
import type { AlertsDashboardKpis, AlertsDashboardProps } from '../blocks/dashboard-alerts.vue'
import {
  sampleChanges,
  sampleCountries,
  sampleHosts,
  sampleIntervals,
  sampleKpis,
  sampleRange,
  sampleRequestSeries,
  sampleStatusSeries
} from '../blocks/dashboard-analytics.sample'
import type {
  AnalyticsDashboardProps,
  AnalyticsDashboardRange
} from '../blocks/dashboard-analytics.vue'
import {
  sampleGoals,
  sampleKpis as sampleScorecard,
  sampleLabels as sampleMonths,
  sampleNotes,
  sampleTrends
} from '../blocks/dashboard-executive-summary.sample'
import type {
  ExecutiveSummaryDashboardChange,
  ExecutiveSummaryDashboardGoal,
  ExecutiveSummaryDashboardMetric,
  ExecutiveSummaryDashboardNote,
  ExecutiveSummaryDashboardProps,
  ExecutiveSummaryDashboardStatus
} from '../blocks/dashboard-executive-summary.vue'
import {
  sampleApplications,
  sampleHourly,
  sampleLocations,
  sampleOverall
} from '../blocks/dashboard-health-score.sample'
import type {
  HealthScoreDashboardProps,
  HealthScorePeriod
} from '../blocks/dashboard-health-score.vue'
import { sampleServices } from '../blocks/dashboard-service-monitoring.sample'
import type {
  ServiceMonitoringService,
  ServiceMonitoringWindow
} from '../blocks/dashboard-service-monitoring.vue'
import { openAlerts, openByLevel } from './observe'

const dayMs = 24 * 60 * 60 * 1000

const total = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0)

const mean = (values: readonly number[]) => total(values) / (values.length || 1)

const jitter = (seed: string, index: number) => {
  const text = `${seed}:${index}`
  const hash = [...text].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 65521, 7)
  return ((hash * 7919) % 1000) / 500 - 1
}

const resample = (values: readonly number[], count: number, seed: string, spread: number) =>
  Array.from({ length: count }, (_, index) => {
    const place = count > 1 ? (index * (values.length - 1)) / (count - 1) : 0
    const from = values[Math.floor(place)] ?? 0
    const to = values[Math.ceil(place)] ?? from
    return (from + (to - from) * (place % 1)) * (1 + jitter(seed, index) * spread)
  })

const spreadTotal = (values: readonly number[], count: number, sum: number, seed: string) => {
  const shape = resample(values, count, seed, 0.06)
  const factor = sum / total(shape)
  return shape.map((value) => Math.round(value * factor))
}

const dayLabels = (last: number, count: number) =>
  Array.from({ length: count }, (_, index) =>
    new Date(last - (count - 1 - index) * dayMs).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC'
    })
  )

const fiveMinutes = (hour: string) =>
  Array.from({ length: 12 }, (_, index) => `${hour}:${String(index * 5).padStart(2, '0')}`)

interface AnalyticsPeriod {
  intervals: string[]
  range: AnalyticsDashboardRange
  scale: number
  deltas: Record<'requests' | 'data-transferred' | 'success-rate' | 'status-5xx', number>
}

const trafficEnd = Date.UTC(2026, 10, 14)

const analyticsPeriods: Record<string, AnalyticsPeriod> = {
  '1h': {
    intervals: fiveMinutes('10'),
    range: { begin: '2026-11-14T10:00:00Z', end: sampleRange.end },
    scale: 0.043,
    deltas: { requests: 3.2, 'data-transferred': 1.9, 'success-rate': 0.3, 'status-5xx': -8.1 }
  },
  '7d': {
    intervals: dayLabels(trafficEnd, 7),
    range: { begin: '2026-11-07T11:00:00Z', end: sampleRange.end },
    scale: 6.7,
    deltas: { requests: 6.4, 'data-transferred': -4.8, 'success-rate': 0.1, 'status-5xx': -2.6 }
  },
  '30d': {
    intervals: dayLabels(trafficEnd, 30),
    range: { begin: '2026-10-15T11:00:00Z', end: sampleRange.end },
    scale: 28.2,
    deltas: { requests: 14.7, 'data-transferred': 9.3, 'success-rate': -0.2, 'status-5xx': 11.8 }
  }
}

const round = (value: number, digits: number) => Number(value.toFixed(digits))

const scaled = <T extends { requests: number }>(rows: T[], scale: number, seed: string): T[] =>
  rows
    .map((row, index) => ({
      ...row,
      requests: Math.round(row.requests * scale * (1 + jitter(seed, index) * 0.08))
    }))
    .sort((first, second) => second.requests - first.requests)

export const analyticsFor = (period: string): AnalyticsDashboardProps => {
  const entry = analyticsPeriods[period]
  if (!entry)
    return {
      kpis: sampleKpis,
      intervals: sampleIntervals,
      requestSeries: sampleRequestSeries,
      statusSeries: sampleStatusSeries,
      countries: sampleCountries,
      hosts: sampleHosts,
      changes: sampleChanges,
      range: sampleRange
    }
  const { intervals, range, scale, deltas } = entry
  const count = intervals.length
  const statusSeries: ChartSeries[] = sampleStatusSeries.map((series) => {
    const values = series.values.map((value) => value ?? 0)
    return {
      ...series,
      values: spreadTotal(values, count, total(values) * scale, `${period}:${series.id}`)
    }
  })
  const at = (id: string, index: number) =>
    statusSeries.find((series) => series.id === id)?.values[index] ?? 0
  const requests = intervals.map((_, index) =>
    total(statusSeries.map((series) => series.values[index] ?? 0))
  )
  const served = intervals.map((_, index) => at('2xx', index) + at('3xx', index))
  const transferred = sampleKpis['data-transferred']
  const bytes = spreadTotal(
    (transferred?.trend ?? []).map((value) => value ?? 0),
    count,
    (transferred?.value ?? 0) * scale,
    `${period}:bytes`
  )
  const failed = intervals.map((_, index) => at('5xx', index))
  return {
    kpis: {
      requests: { value: total(requests), delta: deltas.requests, trend: requests },
      'data-transferred': {
        value: total(bytes),
        delta: deltas['data-transferred'],
        trend: bytes
      },
      'success-rate': {
        value: round((total(served) / total(requests)) * 100, 2),
        delta: deltas['success-rate'],
        trend: served.map((value, index) => round((value / (requests[index] || 1)) * 100, 1))
      },
      'status-5xx': { value: total(failed), delta: deltas['status-5xx'], trend: failed }
    },
    intervals,
    requestSeries: sampleRequestSeries.map((series) => ({ ...series, values: requests })),
    statusSeries,
    countries: scaled(sampleCountries, scale, `${period}:country`),
    hosts: scaled(sampleHosts, scale, `${period}:host`),
    changes: { requests: deltas.requests, statusCodes: deltas.requests },
    range
  }
}

const alertDays: Record<string, number> = { '7d': 7, '90d': 90 }

const alertDeltas: Record<string, Record<'raised' | 'critical' | 'open', number>> = {
  '7d': { open: 4.5, critical: 11.1, raised: -7.9 },
  '90d': { open: 21.1, critical: 42.9, raised: 12.6 }
}

const falsePositives: Record<string, AlertsDashboardKpis['false-positives']> = {
  '7d': { value: 4, delta: -33.3 },
  '90d': { value: 8, delta: 14.3 }
}

const alertsEnd = Date.UTC(2026, 10, 10)

const alertValues = (id: string, values: readonly number[], days: number) => {
  if (days <= values.length) return values.slice(-days)
  const earlier = days - values.length
  return [
    ...Array.from({ length: earlier }, (_, index) =>
      Math.max(
        0,
        Math.round((values[index % values.length] ?? 0) * (0.85 + jitter(id, index) * 0.2))
      )
    ),
    ...values
  ]
}

export const alertsFor = (period: string): AlertsDashboardProps => {
  const open = total(openByLevel.map((entry) => entry.count))
  const urgent = total(
    openByLevel
      .filter((entry) => entry.id === 'critical' || entry.id === 'high')
      .map((entry) => entry.count)
  )
  const days = alertDays[period]
  const deltas = alertDeltas[period]
  const queue = { openByLevel, entities: sampleEntities, alerts: openAlerts }
  if (!days || !deltas)
    return {
      ...queue,
      kpis: {
        ...sampleAlertKpis,
        open: { value: open, delta: sampleAlertKpis.open?.delta ?? null },
        'critical-high': { value: urgent, delta: sampleAlertKpis['critical-high']?.delta ?? null }
      },
      periods: sampleAlertDays,
      series: sampleAlertSeries,
      types: sampleTypes
    }
  const series = sampleAlertSeries.map((entry) => ({
    ...entry,
    values: alertValues(
      entry.id ?? entry.name,
      entry.values.map((value) => value ?? 0),
      days
    )
  }))
  const raised = total(series.map((entry) => total(entry.values)))
  const share = raised / (sampleAlertKpis.raised?.value ?? raised)
  return {
    ...queue,
    kpis: {
      open: { value: open, delta: deltas.open },
      'critical-high': { value: urgent, delta: deltas.critical },
      raised: { value: raised, delta: deltas.raised },
      'false-positives': falsePositives[period]
    },
    periods: dayLabels(alertsEnd, days),
    series,
    types: sampleTypes
      .map((type, index) => ({
        ...type,
        value: Math.max(
          1,
          Math.round(type.value * share * (1 + jitter(`${period}:type`, index) * 0.18))
        )
      }))
      .sort((first, second) => second.value - first.value)
  }
}

const bandOf = (score: number) => {
  if (score >= 80) return { label: 'Good', severity: 'success' } as const
  if (score >= 50) return { label: 'Fair', severity: 'warning' } as const
  return { label: 'Poor', severity: 'danger' } as const
}

const shifted = <T extends { value: number }>(items: T[], shift: number, seed: string): T[] =>
  items
    .map((item, index) => ({
      ...item,
      value: Math.min(99, Math.round(item.value + shift + jitter(seed, index) * 4))
    }))
    .sort((first, second) => first.value - second.value)

const experiencePeriods: Record<
  Exclude<HealthScorePeriod, '24h'>,
  { labels: string[]; scores: number[]; shift: number; copy: HealthScoreDashboardProps['labels'] }
> = {
  '1h': {
    labels: fiveMinutes('23'),
    scores: [85, 85, 84, 83, 84, 84, 85, 83, 82, 84, 85, 84],
    shift: 5,
    copy: {
      hourlyScore: 'Score every 5 minutes',
      hourlyScoreHint: 'One block per 5 minutes for each application, colored by its band.',
      scorePerHour: (name) => `${name}, score every 5 minutes`
    }
  },
  '7d': {
    labels: dayLabels(alertsEnd, 7),
    scores: [83, 82, 80, 84, 85, 81, 79],
    shift: 3,
    copy: {
      hourlyScore: 'Daily score',
      hourlyScoreHint: 'One block per day for each application, colored by its band.',
      scorePerHour: (name) => `${name}, score per day`
    }
  }
}

export const experienceFor = (period: HealthScorePeriod): HealthScoreDashboardProps => {
  if (period === '24h')
    return {
      overall: sampleOverall,
      applications: sampleApplications,
      locations: sampleLocations,
      hourly: sampleHourly
    }
  const { labels, scores, shift, copy } = experiencePeriods[period]
  const score = Math.round(mean(scores))
  const applications = shifted(sampleApplications, shift, `${period}:application`)
  return {
    overall: {
      score,
      band: bandOf(score),
      cause: sampleOverall.cause,
      labels,
      series: [{ id: 'score', name: 'Score', values: scores }]
    },
    applications,
    locations: shifted(sampleLocations, shift, `${period}:location`),
    hourly: sampleHourly.map((row) => {
      const base = applications.find((item) => item.id === row.id)?.value ?? score
      return {
        ...row,
        band: bandOf(base),
        blocks: labels.map((label, index) => {
          const value = Math.min(99, Math.round(base + jitter(`${period}:${row.id}`, index) * 5))
          const band = bandOf(value)
          return {
            id: `${row.id}-${label}`,
            severity: band.severity,
            label: `${label}, ${value}, ${band.label}`
          }
        })
      }
    }),
    labels: copy
  }
}

const earlierMonths: Record<ExecutiveSummaryDashboardMetric, number[]> = {
  revenue: [
    985000, 1002000, 1060000, 1038000, 1071000, 1104000, 1118000, 1149000, 1172000, 1195000,
    1231000, 1268000
  ],
  'active-users': [
    70100, 72300, 74800, 74200, 77000, 79900, 82100, 84600, 88000, 90300, 92700, 95600
  ],
  retention: [101, 101, 102, 102, 103, 103, 104, 104, 104, 105, 105, 106],
  nps: [31, 31, 33, 32, 33, 35, 34, 35, 36, 36, 37, 37],
  uptime: [99.9, 99.92, 99.88, 99.93, 99.95, 99.91, 99.94, 99.96, 99.89, 99.93, 99.95, 99.92],
  'cost-per-request': [
    0.0034, 0.0034, 0.0033, 0.0033, 0.0032, 0.0031, 0.0031, 0.003, 0.003, 0.0029, 0.0029, 0.0028
  ]
}

const metrics: ExecutiveSummaryDashboardMetric[] = [
  'revenue',
  'active-users',
  'retention',
  'nps',
  'uptime',
  'cost-per-request'
]

const months = [
  ...sampleMonths.map((month) => month.replace(/\d{4}$/, (year) => String(Number(year) - 1))),
  ...sampleMonths
]

const monthly = (metric: ExecutiveSummaryDashboardMetric) => [
  ...earlierMonths[metric],
  ...(sampleTrends[metric]?.values ?? []).map((value) => value ?? 0)
]

interface QuarterPlan {
  end: number
  targets: Partial<Record<string, number>>
  deals: number
  notes: { date: string; bodies: [string, string] }
}

const quarterPlans: Record<string, QuarterPlan> = {
  '2026-q2': {
    end: 21,
    targets: {
      revenue: 4600000,
      'active-users': 125000,
      retention: 109,
      nps: 46,
      'enterprise-deals': 28
    },
    deals: 26,
    notes: {
      date: '2026-06-30',
      bodies: [
        'Revenue closed just under the goal. Expansion in existing accounts made up most of the growth.',
        'The new onboarding is in review with three customers and ships next quarter.'
      ]
    }
  },
  '2026-q1': {
    end: 18,
    targets: {
      revenue: 4300000,
      'active-users': 115000,
      retention: 108,
      nps: 44,
      'enterprise-deals': 25
    },
    deals: 22,
    notes: {
      date: '2026-03-31',
      bodies: [
        'January started slow after the holidays, and March made up for it. Two large deals moved to April.',
        'Active users grew every month since January. The mobile sign-in fix removed the largest drop-off.'
      ]
    }
  },
  '2025-q4': {
    end: 15,
    targets: {
      revenue: 4200000,
      'active-users': 105000,
      retention: 108,
      nps: 45,
      'enterprise-deals': 24
    },
    deals: 24,
    notes: {
      date: '2025-12-31',
      bodies: [
        'Enterprise deals met the goal in the last week of the quarter. Renewals held through December.',
        'Peak season passed with no incident, and the score people give us rose every month.'
      ]
    }
  },
  '2025-q3': {
    end: 12,
    targets: {
      revenue: 4000000,
      'active-users': 100000,
      retention: 106,
      nps: 42,
      'enterprise-deals': 20
    },
    deals: 15,
    notes: {
      date: '2025-09-30',
      bodies: [
        'Revenue missed the goal: fewer enterprise deals closed than planned over the summer.',
        'Slow replies are the first reason people give for a low score. Support hires start in October.'
      ]
    }
  }
}

const summed: ExecutiveSummaryDashboardMetric[] = ['revenue']
const averaged: ExecutiveSummaryDashboardMetric[] = ['uptime', 'cost-per-request']

const quarterFigure = (metric: ExecutiveSummaryDashboardMetric, end: number) => {
  const values = monthly(metric).slice(end - 3, end)
  if (summed.includes(metric)) return total(values)
  if (averaged.includes(metric)) return round(mean(values), 5)
  return values.at(-1) ?? 0
}

const percentChange = (value: number, before: number, digits: number) =>
  round(((value - before) / before) * 100, digits)

const trendChange = (
  metric: ExecutiveSummaryDashboardMetric,
  values: number[]
): ExecutiveSummaryDashboardChange => {
  const digits = metric === 'uptime' ? 2 : 1
  const change = percentChange(values.at(-1) ?? 0, values[0] ?? 1, digits)
  const better = metric === 'cost-per-request' ? change <= 0 : change >= 0
  return {
    label: `${change < 0 ? '\u2212' : '+'}${Math.abs(change).toFixed(digits)}%`,
    severity: better ? 'success' : 'danger',
    icon:
      change < 0
        ? (sampleTrends['cost-per-request']?.change?.icon ?? '')
        : (sampleTrends.revenue?.change?.icon ?? '')
  }
}

const goalStatus = (reached: number): ExecutiveSummaryDashboardStatus => {
  if (reached >= 0.94) return { label: 'On track', severity: 'success' }
  if (reached >= 0.9) return { label: 'At risk', severity: 'warning' }
  return { label: 'Off track', severity: 'danger' }
}

const quarterGoals = (plan: QuarterPlan): ExecutiveSummaryDashboardGoal[] =>
  sampleGoals.map((goal) => {
    const metric = metrics.find((entry) => entry === goal.id)
    const current = metric ? quarterFigure(metric, plan.end) : plan.deals
    const target = plan.targets[goal.id] ?? goal.target
    return { ...goal, current, target, status: goalStatus(current / target) }
  })

const quarterNotes = ({ notes }: QuarterPlan): ExecutiveSummaryDashboardNote[] =>
  notes.bodies.flatMap((body, index) => {
    const author = sampleNotes[index]
    if (!author) return []
    const date = new Date(Date.parse(notes.date) - index * 4 * dayMs)
    return [
      {
        ...author,
        id: `${notes.date}-${index + 1}`,
        date: date.toISOString().slice(0, 10),
        dateLabel: date.toLocaleDateString('en-US', { dateStyle: 'medium', timeZone: 'UTC' }),
        body
      }
    ]
  })

export const summaryFor = (quarter: string): ExecutiveSummaryDashboardProps => {
  const plan = quarterPlans[quarter]
  if (!plan)
    return {
      kpis: sampleScorecard,
      goals: sampleGoals,
      periods: sampleMonths,
      trends: sampleTrends,
      notes: sampleNotes
    }
  const { end } = plan
  return {
    kpis: Object.fromEntries(
      metrics.map((metric) => {
        const value = quarterFigure(metric, end)
        const digits = metric === 'uptime' ? 2 : 1
        return [
          metric,
          { value, delta: percentChange(value, quarterFigure(metric, end - 3), digits) }
        ]
      })
    ),
    goals: quarterGoals(plan),
    periods: months.slice(end - 12, end),
    trends: Object.fromEntries(
      metrics.map((metric) => {
        const values = monthly(metric).slice(end - 12, end)
        return [metric, { values, change: trendChange(metric, values) }]
      })
    ),
    notes: quarterNotes(plan)
  }
}

const servicePoints: Record<Exclude<ServiceMonitoringWindow, '24h'>, number> = {
  '1h': 12,
  '6h': 24
}

export const servicesFor = (timeWindow: ServiceMonitoringWindow): ServiceMonitoringService[] => {
  if (timeWindow === '24h') return sampleServices
  const count = servicePoints[timeWindow]
  return sampleServices.map((service, index) => {
    const recent = service.trend.slice(-count / 2).map((value) => value ?? 0)
    const trend = resample(recent, count, `${timeWindow}:${service.id}`, 0.05).map((value) =>
      round(value, 2)
    )
    return {
      ...service,
      latency: Math.round(mean(trend)),
      delta: round(jitter(`${timeWindow}:delta`, index) * 9, 2),
      trend
    }
  })
}
