import { describe, expect, it } from 'vitest'

import { ANALYTICS_COPY } from '../../../../blocks/dashboard/dashboard-analytics/analytics-copy'
import {
  metricPeriods,
  metricProducts,
  overviewHighlights as highlightsFor,
  overviewSummary as summaryFor,
  statusClassProperties
} from '../../../../blocks/dashboard/dashboard-analytics/metrics-data'
import type { MetricsPageData } from '../../../../blocks/dashboard/dashboard-analytics/metrics-figures'
import {
  sampleMetricsData,
  sampleOverviewData
} from '../../../../blocks/dashboard/dashboard-analytics/sample-metrics'

const periods = metricPeriods(ANALYTICS_COPY)
const products = metricProducts(ANALYTICS_COPY)
const overviewHighlights = highlightsFor(ANALYTICS_COPY)
const overviewSummary = summaryFor(ANALYTICS_COPY)

type Figure = { id: string; rate?: boolean }
type Plot = { id: string; rate?: boolean }
type Figures = Pick<MetricsPageData, 'tiles' | 'panels'>

const sum = (values: readonly (number | null)[]) =>
  values.reduce<number>((total, value) => total + (value ?? 0), 0)

function expectOneFigure(
  prefix: string,
  tiles: Figure[],
  plots: Plot[],
  figures: (period: string) => Figures
) {
  for (const { value: period } of periods) {
    const data = figures(period)
    const charted = new Map<string, number>()
    for (const plot of plots) {
      for (const series of data.panels[plot.id]!) {
        const total = sum(series.values as (number | null)[])
        const id = String(series.id)
        const seen = charted.get(id)
        if (seen !== undefined) expect(total, `${prefix} ${id} ${period}`).toBe(seen)
        charted.set(id, total)
      }
    }
    for (const tile of tiles) {
      const plotted = charted.get(tile.id)
      if (plotted === undefined || tile.rate) continue
      expect(data.tiles[tile.id]!.value, `${prefix} tile ${tile.id} ${period}`).toBe(plotted)
    }
  }
}

describe('dashboard/dashboard-analytics sample figures', () => {
  it.each(products.map((product) => [product.id, product] as const))(
    '%s: a tile and every chart that plots the same series show one figure',
    (id, product) =>
      expectOneFigure(id, product.tiles, product.panels, (period) =>
        sampleMetricsData(ANALYTICS_COPY, id, period)
      )
  )

  it('Metrics overview: a tile and every chart that plots the same series show one figure', () => {
    expectOneFigure('overview', overviewSummary, overviewHighlights, (period) =>
      sampleOverviewData(ANALYTICS_COPY, period)
    )
  })

  it('draws each status class in one colour on every chart', () => {
    const colours = new Map<string, unknown>()
    const all = [...products.flatMap((product) => product.panels), ...overviewHighlights]
    for (const series of all.flatMap((plot) => plot.series)) {
      if (!/^[2345]xx$/.test(series.id)) continue
      expect(series.color, series.id).toBeDefined()
      if (colours.has(series.id)) expect(series.color).toBe(colours.get(series.id))
      colours.set(series.id, series.color)
    }
    expect(colours.get('5xx')).toBe('danger')
  })

  it('filters the status-class breakdowns by class, with the labels the copy writes', () => {
    const filtered = products
      .flatMap((product) => (product.views ?? []).flatMap((view) => view.breakdowns))
      .filter((breakdown) => breakdown.classes)
    expect(filtered.length).toBeGreaterThan(0)
    for (const breakdown of filtered) expect(breakdown.search, breakdown.id).toMatch(/^Filter /)
    const [property] = statusClassProperties(ANALYTICS_COPY)
    expect(property?.label).toBe('Status class')
    expect(property?.options?.map((option) => option.label)).toEqual(['2xx', '3xx', '4xx', '5xx'])
  })

  it('stacks every multi-class Status codes chart, so 4xx and 5xx are not flat on the 2xx scale', () => {
    const all = [...products.flatMap((product) => product.panels), ...overviewHighlights]
    const statusCharts = all.filter(
      (plot) => plot.series.filter((series) => /^[2345]xx$/.test(series.id)).length > 1
    )
    expect(statusCharts.length).toBeGreaterThan(0)
    for (const plot of statusCharts) expect(plot.form).toBe('stacked')
  })
})
