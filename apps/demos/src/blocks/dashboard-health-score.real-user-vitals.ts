import type { HealthScoreCopy } from './dashboard-health-score.health-score-copy'

/** A figure of the real-user page. */
export type RealUserVitalId =
  | 'page-load-time'
  | 'largest-contentful-paint'
  | 'interaction-to-next-paint'
  | 'sessions'

/** The values of each figure over the period, one per interval, null for an interval with no data. */
export type RealUserTrends = Partial<Record<RealUserVitalId, (number | null)[]>>

/** The fixed part of one figure. */
export interface RealUserVital {
  /** Which figure it is. */
  id: RealUserVitalId
  /** The tile label. */
  label: string
  /** The unit of the values. */
  unit: string
  /** Decimals the figure is written with. */
  decimals: number
  /** One sentence that defines the figure. */
  description: string
  /** The highest good value and the highest value that is not poor. */
  thresholds?: [good: number, poor: number]
}

export const realUserVitals = (copy: HealthScoreCopy): RealUserVital[] => [
  {
    id: 'page-load-time',
    label: copy.pageLoadTime,
    unit: 's',
    decimals: 2,
    description: copy.pageLoadTimeHint
  },
  {
    id: 'largest-contentful-paint',
    label: copy.largestContentfulPaint,
    unit: 's',
    decimals: 2,
    description: copy.largestContentfulPaintHint,
    thresholds: [2.5, 4]
  },
  {
    id: 'interaction-to-next-paint',
    label: copy.interactionToNextPaint,
    unit: 'ms',
    decimals: 0,
    description: copy.interactionToNextPaintHint,
    thresholds: [200, 500]
  },
  {
    id: 'sessions',
    label: copy.sessions,
    unit: 'K',
    decimals: 0,
    description: copy.sessionsHint
  }
]
