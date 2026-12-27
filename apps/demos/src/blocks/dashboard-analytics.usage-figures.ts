import type { ChartSeries } from '@aziontech/ui/chart'

import type { AnalyticsCopy } from './dashboard-analytics.analytics-copy'

/** A tile of the Data usage page. */
export type UsageFigureId =
  | 'requests'
  | 'data-transferred'
  | 'jobs-run'
  | 'images-processed'
  | 'requests-inspected'
  | 'logs-exported'

/** The figure one usage tile shows. */
export interface UsageFigure {
  /** The figure for the period; null reads as a dash. */
  value: number | null
  /** Change against the previous period, in percent; null hides it. */
  delta: number | null
  /** The sparkline, one value per interval. */
  trend: number[]
}

/** The figure of each usage tile; a tile left out reads as a dash. */
export type UsageFigures = Partial<Record<UsageFigureId, UsageFigure>>

/** One row of the Usage by project table. */
export interface UsageProject {
  /** Stable row key. */
  id: string
  /** The project name. */
  project: string
  /** Requests served in the period. */
  requests: number
  /** Data transferred in the period, in bytes. */
  dataTransferred: number
}

/** Labels and series of one usage chart. */
export interface UsageSeries {
  /** One label per interval or bar. */
  labels: string[]
  /** The series. */
  series: ChartSeries[]
}

/** The current period over the previous one: the series `current` and `previous`. */
export interface UsageComparison extends UsageSeries {
  /** Change against the previous period, in percent; null hides the tag. */
  delta: number | null
}

/** The fixed part of one usage tile. */
export interface UsageFigureDefinition {
  /** Which figure the tile shows. */
  id: UsageFigureId
  /** The tile label. */
  label: string
  /** One sentence that defines the figure. */
  description: string
  /** The unit the figure is written in. */
  unit: 'count' | 'bytes'
}

export const usageFigures = (copy: AnalyticsCopy): UsageFigureDefinition[] => [
  { id: 'requests', label: copy.requests, description: copy.usageRequestsHint, unit: 'count' },
  {
    id: 'data-transferred',
    label: copy.dataTransferred,
    description: copy.usageDataHint,
    unit: 'bytes'
  },
  { id: 'jobs-run', label: copy.jobsRun, description: copy.jobsRunHint, unit: 'count' },
  {
    id: 'images-processed',
    label: copy.imagesProcessed,
    description: copy.imagesProcessedHint,
    unit: 'count'
  },
  {
    id: 'requests-inspected',
    label: copy.requestsInspected,
    description: copy.usageInspectedHint,
    unit: 'count'
  },
  {
    id: 'logs-exported',
    label: copy.logsExported,
    description: copy.logsExportedHint,
    unit: 'bytes'
  }
]
