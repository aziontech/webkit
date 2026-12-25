import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { h, nextTick } from 'vue'

import Bar from '../../../../examples/spark-chart/bar.vue'
import Default from '../../../../examples/spark-chart/default.vue'
import Line from '../../../../examples/spark-chart/line.vue'
import Sizes from '../../../../examples/spark-chart/sizes.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import SparkChart from './spark-chart.vue'

const values = [310, 290, 340, 380, 360, 420, 410, 470, 450, 520, 500, 560]

const mount = (props: Record<string, unknown> = {}) =>
  render(SparkChart, { props: { values, ...props } })

const paths = (root: HTMLElement) => [...root.querySelectorAll('path')]

describe('SparkChart', () => {
  it('renders the fallback data-testid and lets a consumer override it', () => {
    const fallback = mount()
    expect(fallback.getByTestId('spark-chart')).toBeTruthy()
    fallback.unmount()
    expect(mount({ 'data-testid': 'requests-spark' }).getByTestId('requests-spark')).toBeTruthy()
  })

  it('defaults to an area at medium size', () => {
    const root = mount().getByTestId('spark-chart')
    expect(root.getAttribute('data-type')).toBe('area')
    expect(root.getAttribute('data-size')).toBe('medium')
  })

  it.each(['area', 'line', 'bar'] as const)('maps type %s to data-type', (type) => {
    expect(mount({ type }).getByTestId('spark-chart').getAttribute('data-type')).toBe(type)
  })

  it.each(['small', 'medium', 'large'] as const)('maps size %s to data-size', (size) => {
    expect(mount({ size }).getByTestId('spark-chart').getAttribute('data-size')).toBe(size)
  })

  it('draws a line as one unfilled stroked path in the chosen hue', () => {
    const marks = paths(mount({ type: 'line', color: 3 }).getByTestId('spark-chart'))
    expect(marks).toHaveLength(1)
    const [line] = marks
    expect(line?.getAttribute('d')).toMatch(/^M[\d.,-]+L/)
    expect(line?.getAttribute('fill')).toBe('none')
    expect(line?.getAttribute('stroke')).toBe('var(--chart-series-3)')
  })

  it('draws an area as a gradient fill plus an edge', () => {
    const root = mount({ type: 'area', color: 'success' }).getByTestId('spark-chart')
    const marks = paths(root)
    expect(marks).toHaveLength(2)
    const [fill, edge] = marks
    const gradient = root.querySelector('linearGradient')
    expect(gradient?.id).toBeTruthy()
    expect(fill?.getAttribute('fill')).toBe(`url(#${gradient?.id})`)
    expect(fill?.getAttribute('d')).toMatch(/Z$/)
    expect(edge?.getAttribute('fill')).toBe('none')
    expect(edge?.getAttribute('stroke')).toBe('var(--chart-status-success)')
  })

  it('draws one bar per finite value', () => {
    const marks = paths(mount({ type: 'bar' }).getByTestId('spark-chart'))
    expect(marks).toHaveLength(values.length)
    expect(marks.every((bar) => bar.getAttribute('fill') === 'var(--chart-series-1)')).toBe(true)
  })

  it('rounds a negative bar at its free end and grows it from the baseline', () => {
    const edgeOf = (d: string) => {
      const ys = [...d.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map((match) => Number(match[2]))
      const control = Number(/Q-?[\d.]+,(-?[\d.]+)/.exec(d)?.[1])
      return control === Math.max(...ys) ? 'bottom' : control === Math.min(...ys) ? 'top' : 'none'
    }
    const [up, down] = paths(mount({ type: 'bar', values: [4, -3] }).getByTestId('spark-chart'))
    expect(edgeOf(up?.getAttribute('d') ?? '')).toBe('top')
    expect(up?.hasAttribute('data-negative')).toBe(false)
    expect(edgeOf(down?.getAttribute('d') ?? '')).toBe('bottom')
    expect(down?.hasAttribute('data-negative')).toBe(true)
    expect(down?.getAttribute('class')).toContain('data-[negative]:origin-top')
  })

  it('leaves no bar where a value is null', () => {
    const bars = paths(
      mount({ type: 'bar', values: [4, 6, null, 8, 5] }).getByTestId('spark-chart')
    )
    expect(bars).toHaveLength(4)
  })

  it('breaks the line where a value is null', () => {
    const marks = paths(
      mount({ type: 'line', values: [4, 6, null, 8, 5] }).getByTestId('spark-chart')
    )
    expect(marks).toHaveLength(1)
    expect(marks[0]?.getAttribute('d')?.match(/M/g)).toHaveLength(2)
  })

  it.each(['area', 'line', 'bar'] as const)('renders no %s mark without a finite value', (type) => {
    const empty = mount({ type, values: [] })
    expect(paths(empty.getByTestId('spark-chart'))).toHaveLength(0)
    empty.unmount()
    const nulls = mount({ type, values: [null, null] })
    expect(paths(nulls.getByTestId('spark-chart'))).toHaveLength(0)
  })

  it('puts the oldest value at the inline start, mirrored under rtl', async () => {
    const firstX = async (dir: 'ltr' | 'rtl', type: 'line' | 'bar'): Promise<number> => {
      const view = render({
        render: () =>
          h('div', { dir, style: 'width: 200px' }, [h(SparkChart, { values: [1, 5, 9], type })])
      })
      // The direction resolves on mount, so the mirrored marks land on the next render.
      await nextTick()
      const d = view.container.querySelector('path')?.getAttribute('d') ?? ''
      view.unmount()
      return Number(/M\s*([\d.-]+)/.exec(d)?.[1])
    }
    expect(await firstX('ltr', 'line')).toBeLessThan(50)
    expect(await firstX('rtl', 'line')).toBeGreaterThan(50)
    expect(await firstX('ltr', 'bar')).toBeLessThan(50)
    expect(await firstX('rtl', 'bar')).toBeGreaterThan(50)
  })

  it('is decorative without an ariaLabel', () => {
    const svg = mount().getByTestId('spark-chart').querySelector('svg')
    expect(svg?.getAttribute('aria-hidden')).toBe('true')
    expect(svg?.getAttribute('role')).toBeNull()
  })

  it('is an image named by its ariaLabel', () => {
    const view = mount({ ariaLabel: 'Requests over the last hour, rising' })
    const image = view.getByRole('img', { name: 'Requests over the last hour, rising' })
    expect(image.tagName.toLowerCase()).toBe('svg')
    expect(image.getAttribute('aria-hidden')).toBeNull()
  })

  it('has no axe violations, decorative or labelled', async () => {
    const decorative = mount()
    await expectNoA11yViolations(decorative.container)
    decorative.unmount()
    const labelled = mount({ type: 'bar', ariaLabel: 'Requests over the last hour' })
    await expectNoA11yViolations(labelled.container)
  })

  it.each([
    ['Default', Default, 'area'],
    ['Line', Line, 'line'],
    ['Bar', Bar, 'bar']
  ] as const)('renders the %s example as its type', (_name, example, type) => {
    expect(render(example).getByTestId('spark-chart').getAttribute('data-type')).toBe(type)
  })

  it('renders the Sizes example as the whole scale, small to large', () => {
    const sizes = render(Sizes)
      .getAllByTestId('spark-chart')
      .map((root) => root.getAttribute('data-size'))
    expect(sizes).toEqual(['small', 'medium', 'large'])
  })
})
