import { describe, it } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import BarList from '../components/chart/bar-list/bar-list.vue'
import Chart from '../components/chart/chart'
import DonutChart from '../components/chart/donut-chart/donut-chart.vue'
import type { ChartSeries, ChartSlot } from '../components/chart/lib/types'
import MapChart from '../components/chart/map-chart/map-chart.vue'
import { MAP_CHART_COUNTRIES } from '../components/chart/map-chart/map-chart-countries'
import Tracker from '../components/chart/tracker/tracker.vue'
import FlowDiagram from '../components/data/flow-diagram/flow-diagram.vue'
import { calibrateBudgets, type Case, check, measure, series, settle } from './performance-harness'

calibrateBudgets()

function chartCase(): Case {
  const n = 10_000
  const labels = Array.from({ length: n }, (_, i) => `t${i}`)
  const data = ref<ChartSeries[]>([
    { id: 'allowed', name: 'Allowed', color: 'success', values: series(n, 0) },
    { id: 'blocked', name: 'Blocked', color: 'danger', values: series(n, 1) }
  ])
  return {
    mount: () => ({
      render: () =>
        h('div', { style: 'width:800px' }, [
          h(
            Chart,
            { series: data.value, labels, ariaLabel: 'Requests' },
            {
              default: () => [
                h(Chart.Grid),
                h(Chart.Axis, { type: 'y' }),
                h(Chart.Axis, { type: 'x' }),
                h(Chart.Area, { ids: ['allowed'] }),
                h(Chart.Line, { ids: ['blocked'] }),
                h(Chart.Crosshair),
                h(Chart.Tooltip),
                h(Chart.Legend, { totals: true })
              ]
            }
          )
        ])
    }),
    update: () => {
      data.value = data.value.map((s, i) => ({ ...s, values: series(n, i + 2) }))
    }
  }
}

function chartHoverCase(): Case {
  const n = 10_000
  const labels = Array.from({ length: n }, (_, i) => i)
  const data: ChartSeries[] = [
    { id: 'allowed', name: 'Allowed', color: 'success', values: series(n, 0) },
    { id: 'blocked', name: 'Blocked', color: 'danger', values: series(n, 1) },
    { id: 'cached', name: 'Cached', color: 'info', values: series(n, 2) }
  ]
  const active = ref<number | null>(null)
  return {
    mount: () => ({
      render: () =>
        h('div', { style: 'width:800px' }, [
          h(
            Chart,
            {
              series: data,
              labels,
              ariaLabel: 'Requests',
              activeIndex: active.value,
              'onUpdate:activeIndex': (v: number | null) => (active.value = v)
            },
            { default: () => [h(Chart.Line), h(Chart.Scatter, { ids: ['cached'] })] }
          )
        ])
    }),
    update: async () => {
      for (let i = 0; i < 40; i++) {
        active.value = 100 + i * 211
        await nextTick()
      }
    }
  }
}

function donutCase(): Case {
  const make = (seed: number) =>
    Array.from({ length: 500 }, (_, i) => ({
      id: `c${i}`,
      name: `Country ${i}`,
      values: [1000 + ((i * 37 + seed) % 900)]
    }))
  const data = ref(make(0))
  return {
    mount: () => ({ render: () => h(DonutChart, { series: data.value, ariaLabel: 'Countries' }) }),
    update: () => {
      data.value = make(1)
    }
  }
}

function barListCase(): Case {
  const make = (seed: number) =>
    Array.from({ length: 1000 }, (_, i) => ({ name: `/path/${i}`, value: (i * 53 + seed) % 5000 }))
  const items = ref(make(0))
  return {
    mount: () => ({ render: () => h(BarList, { items: items.value, ariaLabel: 'Paths' }) }),
    update: () => {
      items.value = make(7)
    }
  }
}

const flowDiagramNodes = () => document.querySelectorAll('[data-slot="flow-diagram-node"]').length

async function flowDiagramReady() {
  for (let i = 0; i < 100 && flowDiagramNodes() < 200; i++) {
    await new Promise((resolve) => setTimeout(resolve, 10))
  }
}

function flowDiagramCase(): Case {
  const steps = Array.from({ length: 200 }, (_, i) => ({
    id: `n${i}`,
    eyebrow: 'Function',
    title: `step-${i}`,
    message: `Runs step ${i}.`
  }))
  const running = ref('n1')
  const openKeys = ref<string[]>([])
  const Host = defineComponent({
    setup: () => () =>
      h(FlowDiagram, {
        nodes: steps.map((step) =>
          step.id === running.value ? { ...step, status: 'Running' } : step
        ),
        openKeys: openKeys.value,
        'onUpdate:openKeys': (keys: string[] | undefined) => (openKeys.value = keys ?? []),
        orientation: 'vertical',
        ariaLabel: 'Pipeline'
      })
  })
  return {
    mount: () => Host,
    ready: flowDiagramReady,
    update: async () => {
      for (const id of ['n50', 'n100', 'n150']) {
        running.value = id
        openKeys.value = [id]
        await settle()
      }
      if (flowDiagramNodes() < 200) throw new Error('FlowDiagram rendered no steps')
    }
  }
}

function scatterCase(): Case {
  const n = 10_000
  const labels = Array.from({ length: n }, (_, i) => `t${i}`)
  const data: ChartSeries[] = [{ id: 'latency', name: 'Latency', color: 1, values: series(n, 0) }]
  const active = ref<number | null>(null)
  return {
    mount: () => ({
      render: () =>
        h('div', { style: 'width:800px' }, [
          h(
            Chart,
            {
              series: data,
              labels,
              ariaLabel: 'Latency',
              activeIndex: active.value,
              'onUpdate:activeIndex': (v: number | null) => (active.value = v)
            },
            { default: () => [h(Chart.Axis, { type: 'y' }), h(Chart.Scatter)] }
          )
        ])
    }),
    update: () => {
      active.value = 5000
    }
  }
}

function barCase(): Case {
  const n = 1000
  const labels = Array.from({ length: n }, (_, i) => `c${i}`)
  const data = ref<ChartSeries[]>(
    [0, 1, 2].map((slot) => ({
      id: `s${slot}`,
      name: `Series ${slot}`,
      color: (slot + 1) as ChartSlot,
      values: series(n, slot)
    }))
  )
  return {
    mount: () => ({
      render: () =>
        h('div', { style: 'width:800px' }, [
          h(
            Chart,
            { series: data.value, labels, ariaLabel: 'Requests' },
            { default: () => [h(Chart.Axis, { type: 'y' }), h(Chart.Bar)] }
          )
        ])
    }),
    update: () => {
      data.value = data.value.map((s, i) => ({ ...s, values: series(n, i + 4) }))
    }
  }
}

function mapChartCase(): Case {
  const regions = Object.keys(MAP_CHART_COUNTRIES).map((id, i) => ({ id, value: (i * 97) % 1000 }))
  const points = Array.from({ length: 1000 }, (_, i) => ({
    id: `p${i}`,
    name: `Point ${i}`,
    lat: ((i * 37) % 160) - 80,
    lon: ((i * 53) % 340) - 170,
    value: 100 + ((i * 31) % 900)
  }))
  const active = ref<string | null>(null)
  return {
    mount: () => ({
      render: () =>
        h('div', { style: 'width:800px' }, [
          h(MapChart, {
            regions,
            points,
            ariaLabel: 'Requests by location',
            activeKey: active.value,
            'onUpdate:activeKey': (v: string | null) => (active.value = v)
          })
        ])
    }),
    update: () => {
      active.value = 'p500'
    }
  }
}

function trackerCase(): Case {
  const statuses = ['success', 'success', 'warning', 'danger'] as const
  const items = Array.from({ length: 1000 }, (_, i) => ({
    id: `d${i}`,
    severity: statuses[i % statuses.length],
    label: `Day ${i}`
  }))
  const active = ref<number | null>(null)
  return {
    mount: () => ({
      render: () =>
        h('div', { style: 'width:800px' }, [
          h(Tracker, {
            items,
            ariaLabel: 'Uptime',
            activeIndex: active.value,
            'onUpdate:activeIndex': (v: number | null) => (active.value = v)
          })
        ])
    }),
    update: () => {
      active.value = 500
    }
  }
}

describe('runtime budgets (perf-budgets.json)', { timeout: 60_000 }, () => {
  it('Chart with 10k points per series', async () => {
    check('chart-10k', await measure(chartCase))
  })
  it('Chart with 3 series of 10k points: walk the active index 40 times', async () => {
    check('chart-10k-hover', await measure(chartHoverCase))
  })
  it('DonutChart with 500 slices', async () => {
    check('donut-chart-500', await measure(donutCase))
  })
  it('BarList with 1k rows', async () => {
    check('bar-list-1k', await measure(barListCase))
  })
  it('FlowDiagram with 200 steps: mount, then move the running step and open it three times', async () => {
    check('flow-diagram-200', await measure(flowDiagramCase))
  })
  it('Chart scatter with 10k points: mount and move the active index', async () => {
    check('chart-scatter-10k', await measure(scatterCase))
  })
  it('Chart bar with 1k categories x 3 series', async () => {
    check('chart-bar-1k-x3', await measure(barCase))
  })
  it('MapChart with all countries + 1k points: mount and walk', async () => {
    check('map-chart-1k-points', await measure(mapChartCase))
  })
  it('Tracker with 1k items: mount and move', async () => {
    check('tracker-1k', await measure(trackerCase))
  })
})
