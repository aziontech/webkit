import './reflow.css'

import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { type Component, defineComponent, h, nextTick } from 'vue'

import BarList from '../components/chart/bar-list/bar-list.vue'
import Chart from '../components/chart/chart'
import ContributionGraph from '../components/chart/contribution-graph/contribution-graph.vue'
import DonutChart from '../components/chart/donut-chart/donut-chart.vue'
import GaugeChart from '../components/chart/gauge-chart/gauge-chart.vue'
import MapChart from '../components/chart/map-chart/map-chart.vue'
import Tracker from '../components/chart/tracker/tracker.vue'
import Trace from '../components/code/trace/trace.vue'
import Timeline from '../components/content/timeline/timeline.vue'
import CardList from '../components/data/card-list/card-list.vue'
import Tree from '../components/data/tree/tree.vue'

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

const series = [{ id: 'requests', name: 'Requests', values: [12, 18, 15, 22] }]
const labels = ['14:00', '14:05', '14:10', '14:15']
const failed = {
  error: 'The analytics service did not answer. Check your connection and try again.',
  onRetry: () => undefined
}

interface Case {
  name: string
  component: Component
  testId: string
  base: Record<string, unknown>
  empty: Record<string, unknown>
  children?: () => unknown
  errorGrowsToHoldCard?: boolean
}

const CASES: Case[] = [
  {
    name: 'Chart',
    component: Chart,
    testId: 'chart',
    base: { series, labels, ariaLabel: 'Requests' },
    empty: { series: [{ id: 'requests', name: 'Requests', values: [null, null] }] },
    children: () => h(Chart.Line)
  },
  {
    name: 'DonutChart',
    component: DonutChart,
    testId: 'donut-chart',
    base: { series, ariaLabel: 'Requests' },
    empty: { series: [{ id: 'requests', name: 'Requests', values: [0] }] }
  },
  {
    name: 'MapChart',
    component: MapChart,
    testId: 'map-chart',
    base: { regions: [{ id: 'US', value: 120 }], ariaLabel: 'Requests by country' },
    empty: { regions: [] }
  },
  {
    name: 'GaugeChart',
    component: GaugeChart,
    testId: 'gauge-chart',
    base: { value: 72, size: 'large', ariaLabel: 'Cache hit ratio' },
    empty: { value: null },
    errorGrowsToHoldCard: true
  },
  {
    name: 'BarList',
    component: BarList,
    testId: 'bar-list',
    base: { items: [{ name: '/api', value: 12 }], ariaLabel: 'Top paths' },
    empty: { items: [] }
  },
  {
    name: 'Tracker',
    component: Tracker,
    testId: 'tracker',
    base: { items: [{ severity: 'success', label: 'Day 1' }], ariaLabel: 'Uptime' },
    empty: { items: [] }
  },
  {
    name: 'ContributionGraph',
    component: ContributionGraph,
    testId: 'contribution-graph',
    base: { items: [{ date: '2026-09-01', count: 2 }], ariaLabel: 'Contributions' },
    empty: { items: [] }
  },
  {
    name: 'CardList',
    component: CardList as Component,
    testId: 'card-list',
    base: { items: [], ariaLabel: 'Applications' },
    empty: {}
  },
  {
    name: 'Tree',
    component: Tree,
    testId: 'tree',
    base: { items: [], ariaLabel: 'Objects' },
    empty: {}
  },
  {
    name: 'Timeline',
    component: Timeline,
    testId: 'timeline',
    base: { ariaLabel: 'Activity' },
    empty: {}
  },
  {
    name: 'Trace',
    component: Trace,
    testId: 'trace',
    base: { spans: [], ariaLabel: 'Request trace' },
    empty: {}
  }
]

async function heightOf(entry: Case, props: Record<string, unknown>): Promise<number> {
  const Host = defineComponent({
    setup: () => () =>
      h('div', { style: { width: '480px' } }, [
        h(entry.component, { ...entry.base, ...props }, entry.children ? entry.children : undefined)
      ])
  })
  const view = render(Host)
  await nextTick()
  await frame()
  await frame()
  const box = view.getByTestId(entry.testId).getBoundingClientRect()
  const card = view.queryByTestId(`${entry.testId}__error`)?.getBoundingClientRect()
  if (card && entry.errorGrowsToHoldCard) {
    expect(card.top).toBeGreaterThanOrEqual(box.top - 0.5)
    expect(card.bottom).toBeLessThanOrEqual(box.bottom + 0.5)
  }
  const height = box.height
  view.unmount()
  return height
}

describe('load states keep the box (roadmap 1.11, R1-L7-1, R2-E3-1)', () => {
  it.each(CASES)('$name is as tall loading, empty and failed', async (entry) => {
    const loading = await heightOf(entry, { loading: true })
    const empty = await heightOf(entry, entry.empty)
    const error = await heightOf(entry, { ...entry.empty, ...failed })
    expect(loading).toBeGreaterThan(0)
    expect(Math.abs(empty - loading)).toBeLessThanOrEqual(1)
    if (entry.errorGrowsToHoldCard) expect(error).toBeGreaterThanOrEqual(loading - 1)
    else expect(Math.abs(error - loading)).toBeLessThanOrEqual(1)
  })
})
