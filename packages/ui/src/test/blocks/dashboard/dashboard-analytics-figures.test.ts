import { describe, expect, it } from 'vitest'

import { ANALYTICS_COPY } from '../../../../blocks/dashboard/dashboard-analytics/analytics-copy'
import {
  metricPeriods,
  metricProducts,
  overviewHighlights as highlightsFor,
  overviewSummary as summaryFor,
  type PanelSeries,
  seededFigure,
  seededSeries,
  statusClassProperties
} from '../../../../blocks/dashboard/dashboard-analytics/metrics-data'

const periods = metricPeriods(ANALYTICS_COPY)
const products = metricProducts(ANALYTICS_COPY)
const overviewHighlights = highlightsFor(ANALYTICS_COPY)
const overviewSummary = summaryFor(ANALYTICS_COPY)

type Plotted = { series: PanelSeries[]; rate?: boolean }
type Figure = { id: string; base: number; rate?: boolean }

const sum = (values: readonly (number | null)[]) =>
  values.reduce<number>((total, value) => total + (value ?? 0), 0)

function expectOneFigure(prefix: string, tiles: Figure[], plots: Plotted[]) {
  for (const period of periods) {
    const charted = new Map<string, number>()
    for (const plot of plots) {
      for (const series of seededSeries(prefix, plot.series, period, plot.rate)) {
        const total = sum(series.values)
        const seen = charted.get(series.id)
        if (seen !== undefined) expect(total, `${prefix} ${series.id} ${period.value}`).toBe(seen)
        charted.set(series.id, total)
      }
    }
    for (const tile of tiles) {
      const plotted = charted.get(tile.id)
      if (plotted === undefined || tile.rate) continue
      const { value } = seededFigure(`${prefix}:${tile.id}:${period.value}`, tile.base, period)
      expect(value, `${prefix} tile ${tile.id} ${period.value}`).toBe(plotted)
    }
  }
}

describe('dashboard/dashboard-analytics figures', () => {
  it.each(products.map((product) => [product.id, product] as const))(
    '%s: a tile and every chart that plots the same series show one figure',
    (_id, product) => expectOneFigure(product.id, product.tiles, product.panels)
  )

  it('Metrics overview: a tile and every chart that plots the same series show one figure', () => {
    expectOneFigure('overview', overviewSummary, overviewHighlights)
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
