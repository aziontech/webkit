import { fireEvent, render } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'

import { announced } from '../../../test/announcer'
import { expectNoA11yViolations } from '../../../test/axe'
import type { ChartSeries } from '../lib'
import Chart, {
  ChartAxis,
  ChartBar,
  ChartBrush,
  ChartCrosshair,
  ChartLegend,
  ChartLine,
  ChartReference,
  ChartScatter,
  ChartTooltip
} from './index'

const labels = ['14:00', '14:05', '14:10', '14:15']
const threats: ChartSeries[] = [
  { id: 'allowed', name: 'WAF requests allowed', values: [1200, 1350, 1280, 1500] },
  { id: 'blocked', name: 'WAF requests blocked', values: [320, 410, null, 520] }
]

const mount = (
  props: Record<string, unknown> = {},
  children: () => unknown[] = () => [h(ChartAxis, { type: 'y' }), h(ChartAxis, { type: 'x' })],
  dir: 'ltr' | 'rtl' = 'ltr'
) =>
  render({
    render: () =>
      h('div', { style: 'width: 640px', dir }, [
        h(
          Chart,
          { series: threats, labels, ariaLabel: 'Threats vs requests', ...props },
          { default: children }
        )
      ])
  })

const measured = (view: ReturnType<typeof render>) =>
  vi.waitFor(() => {
    const layer = view.container.querySelector('figure svg')
    expect(Number(layer?.getAttribute('width'))).toBeGreaterThan(0)
  })

const plotOf = (view: ReturnType<typeof render>) => view.getByTestId('chart__plot')

afterEach(() => {
  document.documentElement.removeAttribute('dir')
})

describe('Chart', () => {
  describe('types', () => {
    it('attaches Scatter and Brush to the root for dot notation', () => {
      expect(Chart.Scatter).toBe(ChartScatter)
      expect(Chart.Brush).toBe(ChartBrush)
    })

    it('draws one dot per value in a scatter and skips gaps', async () => {
      const view = mount({}, () => [h(ChartScatter)])
      await measured(view)
      const scatter = view.getByTestId('chart-scatter')
      expect(scatter.querySelectorAll('[data-series="allowed"] circle')).toHaveLength(4)
      expect(scatter.querySelectorAll('[data-series="blocked"] circle')).toHaveLength(3)
      expect(scatter.querySelector('circle')?.getAttribute('fill')).toBe('var(--chart-series-1)')
    })

    it('draws the active scatter point as one overlay dot per series', async () => {
      const view = mount({}, () => [h(ChartScatter)])
      await measured(view)
      const scatter = view.getByTestId('chart-scatter')
      expect(scatter.querySelectorAll('[data-active]')).toHaveLength(0)
      const plot = plotOf(view)
      plot.focus()
      await fireEvent.keyDown(plot, { key: 'ArrowRight' })
      const active = scatter.querySelectorAll('circle[data-active]')
      expect(active.length).toBeGreaterThan(0)
      expect(Array.from(active).every((dot) => dot.getAttribute('r') === '6')).toBe(true)
      expect(
        Array.from(scatter.querySelectorAll('circle:not([data-active])')).every(
          (dot) => dot.getAttribute('r') === '4'
        )
      ).toBe(true)
    })

    it('places numeric labels by value on a linear label scale', async () => {
      const view = mount(
        {
          labels: [0, 10, 40],
          labelScale: 'linear',
          series: [{ id: 'latency', name: 'Latency', values: [5, 8, 9] }]
        },
        () => [h(ChartScatter)]
      )
      await measured(view)
      const xs = [...view.getByTestId('chart-scatter').querySelectorAll('circle')].map((dot) =>
        Number(dot.getAttribute('cx'))
      )
      expect(view.getByTestId('chart').getAttribute('data-label-scale')).toBe('linear')
      const [a = 0, b = 0, c = 0] = xs
      expect((b - a) / (c - a)).toBeCloseTo(0.25, 1)
    })

    it('sets a mixed chart on bands so the line sits on the bar centers', async () => {
      const view = mount({}, () => [
        h(ChartBar, { ids: ['allowed'] }),
        h(ChartLine, { ids: ['blocked'] })
      ])
      await measured(view)
      await fireEvent.keyDown(plotOf(view), { key: 'ArrowRight' })
      const marker = view.getByTestId('chart-line').querySelector('circle')
      const bar = view.getByTestId('chart-bar').querySelector('path') as SVGPathElement
      const box = bar.getBBox()
      expect(Number(marker?.getAttribute('cx'))).toBeCloseTo(box.x + box.width / 2, 0)
    })

    it('cycles the focused series with Up and Down and reads only that series', async () => {
      const view = mount({}, () => [h(ChartLine)])
      await measured(view)
      const plot = plotOf(view)
      plot.focus()
      await fireEvent.keyDown(plot, { key: 'ArrowDown' })
      expect(announced()).toContain('WAF requests allowed')
      expect(announced()).not.toContain('WAF requests blocked')
      expect(
        view
          .getByTestId('chart-line')
          .querySelector('[data-series="blocked"]')
          ?.getAttribute('data-dimmed')
      ).toBe('true')
      await fireEvent.keyDown(plot, { key: 'ArrowDown' })
      expect(announced()).toContain('WAF requests blocked')
      await fireEvent.keyDown(plot, { key: 'Escape' })
      expect(announced()).toContain('WAF requests allowed')
    })

    it('selects a range with Shift and the arrows, then commits it with Enter', async () => {
      const onRange = vi.fn()
      const view = mount({ 'onUpdate:range': onRange }, () => [h(ChartBrush), h(ChartBar)])
      await measured(view)
      const plot = plotOf(view)
      plot.focus()
      await fireEvent.keyDown(plot, { key: 'ArrowRight' })
      await fireEvent.keyDown(plot, { key: 'ArrowRight', shiftKey: true })
      await fireEvent.keyDown(plot, { key: 'ArrowRight', shiftKey: true })
      expect(view.getByTestId('chart').getAttribute('data-brushing')).toBe('true')
      expect(announced()).toBe('Selecting from 14:00 to 14:10')
      expect(view.getByTestId('chart-brush').querySelector('rect')).toBeTruthy()
      await fireEvent.keyDown(plot, { key: 'Enter' })
      expect(onRange).toHaveBeenLastCalledWith([0, 2])
      expect(announced()).toBe('Selected from 14:00 to 14:10')
    })

    it('selects a range by dragging across the plot', async () => {
      const onRange = vi.fn()
      const view = mount({ 'onUpdate:range': onRange }, () => [h(ChartBrush), h(ChartBar)])
      await measured(view)
      const plot = plotOf(view)
      const rect = plot.getBoundingClientRect()
      const y = rect.top + 20
      await fireEvent.pointerDown(plot, {
        clientX: rect.right - 4,
        clientY: y,
        button: 0,
        pointerId: 1
      })
      await fireEvent.pointerMove(plot, {
        clientX: rect.left + rect.width / 2 - 4,
        clientY: y,
        pointerId: 1
      })
      await fireEvent.pointerUp(plot, {
        clientX: rect.left + rect.width / 2 - 4,
        clientY: y,
        pointerId: 1
      })
      expect(onRange).toHaveBeenLastCalledWith([1, 3])
    })

    it('fires no point-click after a drag that selected a span', async () => {
      const onRange = vi.fn()
      const onPointClick = vi.fn()
      const view = mount({ 'onUpdate:range': onRange, onPointClick }, () => [
        h(ChartBrush),
        h(ChartBar)
      ])
      await measured(view)
      const plot = plotOf(view)
      const rect = plot.getBoundingClientRect()
      const y = rect.top + 20
      const end = { clientX: rect.left + rect.width / 2 - 4, clientY: y, pointerId: 1 }
      await fireEvent.pointerDown(plot, {
        clientX: rect.right - 4,
        clientY: y,
        button: 0,
        pointerId: 1
      })
      await fireEvent.pointerMove(plot, end)
      await fireEvent.pointerUp(plot, end)
      await fireEvent.click(plot, end)
      expect(onRange).toHaveBeenLastCalledWith([1, 3])
      expect(onPointClick).not.toHaveBeenCalled()
      await fireEvent.pointerDown(plot, { ...end, button: 0 })
      await fireEvent.pointerUp(plot, end)
      await fireEvent.click(plot, end)
      expect(onPointClick).toHaveBeenCalledTimes(1)
    })

    it('a touch tap with a brush reads the point and selects nothing; a touch drag selects', async () => {
      const onRange = vi.fn()
      const indexes: Array<number | null> = []
      const view = mount(
        {
          'onUpdate:range': onRange,
          'onUpdate:activeIndex': (i: number | null) => indexes.push(i)
        },
        () => [h(ChartBrush), h(ChartBar)]
      )
      await measured(view)
      const plot = plotOf(view)
      const rect = plot.getBoundingClientRect()
      const y = rect.top + 20
      const touch = (type: string, clientX: number) =>
        plot.dispatchEvent(
          new PointerEvent(type, {
            clientX,
            clientY: y,
            pointerType: 'touch',
            pointerId: 2,
            button: 0,
            bubbles: true
          })
        )
      touch('pointerdown', rect.right - 4)
      touch('pointerup', rect.right - 4)
      await nextTick()
      expect(indexes.at(-1)).toBe(3)
      expect(onRange).not.toHaveBeenCalled()

      touch('pointerdown', rect.right - 4)
      touch('pointermove', rect.left + rect.width / 2 - 4)
      touch('pointerup', rect.left + rect.width / 2 - 4)
      await nextTick()
      expect(onRange).toHaveBeenLastCalledWith([1, 3])
    })

    it('draws a controlled range and clears it with Escape', async () => {
      const onRange = vi.fn()
      const view = mount({ range: [1, 2], 'onUpdate:range': onRange }, () => [
        h(ChartBrush),
        h(ChartBar)
      ])
      await measured(view)
      const band = view.getByTestId('chart-brush').querySelector('rect')
      expect(Number(band?.getAttribute('width'))).toBeGreaterThan(0)
      await fireEvent.keyDown(plotOf(view), { key: 'Escape' })
      expect(onRange).toHaveBeenLastCalledWith(null)
    })

    it('runs the category axis from the right and keeps the value axis at the start under rtl', async () => {
      const view = mount(
        {},
        () => [
          h(ChartAxis, { type: 'y' }),
          h(ChartAxis, { type: 'x' }),
          h(ChartLine, { markers: true })
        ],
        'rtl'
      )
      await vi.waitFor(() => {
        const dots = view.getByTestId('chart-line').querySelectorAll('circle')
        expect(dots.length).toBeGreaterThan(1)
        expect(Number(dots[0]?.getAttribute('cx'))).toBeGreaterThan(
          Number(dots[1]?.getAttribute('cx'))
        )
      })
      const ticks = view.container
        .querySelector('[data-testid="chart-axis"][data-type="y"]')!
        .querySelectorAll('text')
      const plot = plotOf(view).getBoundingClientRect()
      const tick = (ticks[0] as SVGTextElement).getBoundingClientRect()
      expect(tick.left).toBeGreaterThan(plot.left + plot.width / 2)
      expect(ticks[0]?.getAttribute('text-anchor')).toBe('start')
    })

    it('moves forward with ArrowLeft under rtl', async () => {
      const view = mount({}, () => [h(ChartLine)], 'rtl')
      await measured(view)
      const plot = plotOf(view)
      await vi.waitFor(async () => {
        await fireEvent.keyDown(plot, { key: 'Escape' })
        await fireEvent.keyDown(plot, { key: 'ArrowLeft' })
        expect(announced()).toContain('14:00')
      })
      await fireEvent.keyDown(plot, { key: 'ArrowLeft' })
      expect(announced()).toContain('14:05')
    })

    it('grows horizontal bars from the end side under rtl', async () => {
      const view = mount(
        { orientation: 'horizontal', series: [threats[0]] },
        () => [h(ChartBar)],
        'rtl'
      )
      await vi.waitFor(() => {
        const bar = view.getByTestId('chart-bar').querySelector('path') as SVGPathElement
        const plot = plotOf(view).getBoundingClientRect()
        const box = bar.getBoundingClientRect()
        expect(box.right).toBeGreaterThan(plot.left + plot.width * 0.8)
      })
    })

    it('has no a11y violations with scatter, brush, crosshair and tooltip', async () => {
      const view = mount({ range: [0, 1] }, () => [
        h(ChartBrush),
        h(ChartScatter),
        h(ChartCrosshair),
        h(ChartTooltip)
      ])
      await measured(view)
      await expectNoA11yViolations(view.container)
    })
  })

  describe('Chart.Reference', () => {
    const summaryOf = (view: ReturnType<typeof render>) => {
      const id = plotOf(view).getAttribute('aria-describedby') ?? ''
      return document.getElementById(id)?.textContent ?? ''
    }

    it('takes the same severity map as a GaugeChart band, findings levels included', () => {
      const view = mount({}, () => [
        h(ChartReference, { value: 2000, label: 'High', severity: 'severity-high' })
      ])
      const reference = view.getByTestId('chart-reference')
      expect(reference.querySelector('g')?.getAttribute('stroke')).toBe('var(--severity-high)')
    })

    it('attaches Reference to the root for dot notation', () => {
      expect(Chart.Reference).toBe(ChartReference)
    })

    it('draws a labelled line and extends the value axis to show it', async () => {
      const view = mount({}, () => [
        h(ChartAxis, { type: 'y' }),
        h(ChartLine),
        h(ChartReference, { value: 2000, label: 'Rate limit', severity: 'danger' })
      ])
      await measured(view)
      const reference = view.getByTestId('chart-reference')
      expect(reference.getAttribute('data-type')).toBe('line')
      expect(reference.getAttribute('data-severity')).toBe('danger')
      const lines = reference.querySelectorAll('line')
      expect(lines).toHaveLength(1)
      expect(lines[0]?.getAttribute('y1')).toBe(lines[0]?.getAttribute('y2'))
      expect(reference.querySelector('g')?.getAttribute('stroke')).toBe(
        'var(--chart-status-danger)'
      )
      expect(view.getByTestId('chart-reference__label').textContent?.trim()).toBe('Rate limit')
      expect(
        view.container.querySelector('[data-testid="chart-axis"][data-type="y"]')!.textContent
      ).toContain('2K')
      expect(summaryOf(view)).toContain('Rate limit at 2K.')
    })

    it('draws a band between from and to in either order', async () => {
      const view = mount({}, () => [h(ChartReference, { from: 400, to: 300, label: 'Normal' })])
      await measured(view)
      const reference = view.getByTestId('chart-reference')
      expect(reference.getAttribute('data-type')).toBe('band')
      expect(reference.querySelectorAll('rect')).toHaveLength(1)
      expect(reference.querySelectorAll('line')).toHaveLength(2)
      expect(reference.querySelector('g')?.getAttribute('stroke')).toBe('var(--chart-label)')
      expect(summaryOf(view)).toContain('Normal from 300 to 400.')
    })

    it('moves a band label off the band when the series crosses its corner', async () => {
      const view = mount({ series: [threats[0]], min: 0, max: 2000 }, () => [
        h(ChartLine),
        h(ChartReference, { from: 1400, to: 1600, label: 'Normal' })
      ])
      await measured(view)
      const band = view.getByTestId('chart-reference__band')
      const label = view.getByTestId('chart-reference__label')
      const top = Number(band.getAttribute('y'))
      expect(Number(label.getAttribute('y'))).toBeLessThan(top)
      expect(label.getAttribute('dominant-baseline')).toBeNull()
    })

    it('keeps a band label inside the band when the series stays clear of it', async () => {
      const view = mount({ series: [threats[0]], min: 0, max: 2000 }, () => [
        h(ChartLine),
        h(ChartReference, { from: 200, to: 800, label: 'Normal' })
      ])
      await measured(view)
      const band = view.getByTestId('chart-reference__band')
      const label = view.getByTestId('chart-reference__label')
      expect(Number(label.getAttribute('y'))).toBeGreaterThan(Number(band.getAttribute('y')))
      expect(label.getAttribute('dominant-baseline')).toBe('hanging')
    })

    it('skips a reference outside a fixed axis and names an unlabelled one', async () => {
      const view = mount({ max: 1000 }, () => [
        h(ChartReference, { value: 5000 }),
        h(ChartReference, { value: 500 })
      ])
      await measured(view)
      const [outside, inside] = view.getAllByTestId('chart-reference')
      expect(outside?.getAttribute('data-type')).toBeNull()
      expect(outside?.querySelector('line')).toBeNull()
      expect(inside?.getAttribute('data-type')).toBe('line')
      expect(inside?.querySelector('text')).toBeNull()
      expect(summaryOf(view)).toContain('Reference at 500.')
    })

    it('draws across the categories in a horizontal chart', async () => {
      const view = mount({ orientation: 'horizontal', series: [threats[0]] }, () => [
        h(ChartBar),
        h(ChartReference, { value: 1000, label: 'Target' })
      ])
      await measured(view)
      const line = view.getByTestId('chart-reference').querySelector('line')
      expect(line?.getAttribute('x1')).toBe(line?.getAttribute('x2'))
    })

    it('marks a category with index, across the value axis, without stretching the value axis', async () => {
      const view = mount({ max: 2000 }, () => [
        h(ChartAxis, { type: 'y' }),
        h(ChartLine),
        h(ChartReference, { index: 2, label: 'Complete data' })
      ])
      await measured(view)
      const reference = view.getByTestId('chart-reference')
      expect(reference.getAttribute('data-axis')).toBe('category')
      const line = reference.querySelector('line')
      expect(line?.getAttribute('x1')).toBe(line?.getAttribute('x2'))
      expect(Number(line?.getAttribute('x1'))).toBeGreaterThan(0)
      expect(view.getByTestId('chart-reference__label').textContent?.trim()).toBe('Complete data')
      expect(summaryOf(view)).toContain('Complete data at 14:10.')
    })

    it('marks a category across a horizontal chart as a horizontal line', async () => {
      const view = mount({ orientation: 'horizontal', series: [threats[0]] }, () => [
        h(ChartBar),
        h(ChartReference, { index: 1 })
      ])
      await measured(view)
      const line = view.getByTestId('chart-reference').querySelector('line')
      expect(line?.getAttribute('y1')).toBe(line?.getAttribute('y2'))
    })

    it('has no a11y violations with a line and a band', async () => {
      const view = mount({}, () => [
        h(ChartReference, { from: 200, to: 600, label: 'Normal' }),
        h(ChartLine),
        h(ChartReference, { value: 1800, label: 'Quota', severity: 'warning' })
      ])
      await measured(view)
      await expectNoA11yViolations(view.container)
    })
  })
  describe('dashed series', () => {
    it('draws a dashed series with a dash pattern and a dashed legend key', async () => {
      const series: ChartSeries[] = [
        { id: 'complete', name: 'Requests', values: [10, 20, 30, null] },
        { id: 'partial', name: 'Requests so far', values: [null, null, 30, 34], dashed: true }
      ]
      const view = mount({ series }, () => [h(ChartLine), h(ChartLegend)])
      await measured(view)
      const solid = view.container.querySelector('[data-series="complete"] path')
      const dashed = view.container.querySelector('[data-series="partial"] path')
      expect(solid?.getAttribute('stroke-dasharray')).toBeNull()
      expect(solid?.getAttribute('pathLength')).toBe('1')
      expect(dashed?.getAttribute('stroke-dasharray')).toBe('6 4')
      expect(dashed?.getAttribute('pathLength')).toBeNull()
      const keys = view
        .getAllByTestId('chart-legend__item')
        .map((item) => item.querySelector('span'))
      expect(keys[0]?.hasAttribute('data-dashed')).toBe(false)
      expect(keys[1]?.hasAttribute('data-dashed')).toBe(true)
    })
  })
})
