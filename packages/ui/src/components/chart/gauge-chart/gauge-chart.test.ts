import '../../../test/reflow.css'

import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'
import { h } from 'vue'

import Bands from '../../../../examples/gauge-chart/bands.vue'
import Empty from '../../../../examples/gauge-chart/empty.vue'
import ErrorExample from '../../../../examples/gauge-chart/error.vue'
import Loading from '../../../../examples/gauge-chart/loading.vue'
import Refetching from '../../../../examples/gauge-chart/refetching.vue'
import Sizes from '../../../../examples/gauge-chart/sizes.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import GaugeChart from './gauge-chart.vue'

const thresholds = [
  { value: 0, severity: 'success' as const, label: 'Healthy' },
  { value: 70, severity: 'warning' as const, label: 'Busy' },
  { value: 90, severity: 'danger' as const, label: 'Critical' }
]

const mount = (props: Record<string, unknown> = {}, dir: 'ltr' | 'rtl' = 'ltr') =>
  render({
    render: () =>
      h('div', { dir, style: 'width: 320px' }, [
        h(GaugeChart, {
          value: 62,
          label: 'CPU usage',
          formatValue: (value: number) => `${value}%`,
          ...props
        })
      ])
  })

describe('GaugeChart', () => {
  it('renders the fallback data-testid and lets a consumer override it', () => {
    const view = mount()
    expect(view.getByTestId('gauge-chart').tagName).toBe('FIGURE')
    view.unmount()
    expect(mount({ 'data-testid': 'cpu' }).getByTestId('cpu')).toBeTruthy()
  })

  it('exposes the reading as a meter with its range and formatted value', () => {
    const meter = mount().getByRole('meter', { name: 'CPU usage' })
    expect(meter.getAttribute('aria-valuenow')).toBe('62')
    expect(meter.getAttribute('aria-valuemin')).toBe('0')
    expect(meter.getAttribute('aria-valuemax')).toBe('100')
    expect(meter.getAttribute('aria-valuetext')).toBe('62%')
  })

  it('keeps aria-valuenow inside the range and the real reading in aria-valuetext', () => {
    const over = mount({ value: 130 }).getByRole('meter', { name: 'CPU usage' })
    expect(over.getAttribute('aria-valuenow')).toBe('100')
    expect(over.getAttribute('aria-valuetext')).toMatch(/^130%/)
  })

  it('reads the shared ChartThreshold severity map: findings levels and neutral', () => {
    const view = mount({
      value: 50,
      thresholds: [
        { value: 0, severity: 'neutral', label: 'Idle' },
        { value: 40, severity: 'severity-high', label: 'High' }
      ]
    })
    expect(view.getByTestId('gauge-chart__arc').getAttribute('stroke')).toBe('var(--severity-high)')
    view.unmount()
    const idle = mount({
      value: 10,
      thresholds: [{ value: 0, severity: 'neutral', label: 'Idle' }]
    })
    expect(idle.getByTestId('gauge-chart__arc').getAttribute('stroke')).toBe('var(--chart-label)')
  })

  it('takes the color and name of the band the value falls in', () => {
    const view = mount({ value: 93, thresholds })
    const meter = view.getByRole('meter')
    expect(meter.getAttribute('data-severity')).toBe('danger')
    expect(meter.hasAttribute('data-status')).toBe(false)
    expect(meter.getAttribute('aria-valuetext')).toBe('93%, Critical')
    expect(view.getByTestId('gauge-chart__arc').getAttribute('stroke')).toBe(
      'var(--chart-status-danger)'
    )
    expect(view.getByTestId('gauge-chart__value').textContent).toContain('CPU usage, Critical')
    expect(meter.querySelectorAll('line')).toHaveLength(2)
  })

  it('fills the arc to the share of the range and clamps past the ends', async () => {
    const view = mount({ value: 150, min: 50, max: 100 })
    const arc = view.getByTestId('gauge-chart__arc')
    expect(arc.getAttribute('style')).toContain('--gauge-chart-dash: 100 100')
    await vi.waitFor(() => expect(arc.getAttribute('data-entered')).toBe('true'))
  })

  it('renders exactly one state at a time', () => {
    expect(mount({ loading: true }).getByTestId('gauge-chart__loading')).toBeTruthy()
    expect(
      mount({ error: 'Could not load CPU usage.' }).getByTestId('gauge-chart__error')
    ).toBeTruthy()
    const empty = mount({ value: null, emptyTitle: 'No reading yet' })
    expect(empty.getByTestId('gauge-chart__empty').textContent).toContain('No reading yet')
    expect(empty.queryByRole('meter')).toBeNull()
  })

  it('mirrors the dial under rtl so it fills from the start side', async () => {
    const view = mount({}, 'rtl')
    await vi.waitFor(() =>
      expect(view.getByRole('meter').querySelector('g')?.getAttribute('transform')).toContain(
        'scale(-1 1)'
      )
    )
  })

  it('has no a11y violations in the dial, empty and loading states', async () => {
    for (const props of [{ thresholds }, { value: null }, { loading: true }]) {
      const view = mount(props)
      await expectNoA11yViolations(view.container)
      view.unmount()
    }
  })

  it('sets a unit word in the sans text face, not the display figure face', async () => {
    const view = render(Sizes)
    const figures = view.getAllByTestId('gauge-chart__figure').map((el) => el.textContent?.trim())
    const units = view.getAllByTestId('gauge-chart__unit').map((el) => el.textContent?.trim())
    expect(figures.every((figure) => /^[\d.,]+$/.test(figure ?? ''))).toBe(true)
    expect(units.length).toBe(figures.length)
    expect(new Set(units)).toEqual(new Set(['ms']))
  })

  it.each([224, 288])(
    'grows the failed-load frame to its card at %ipx, so Try again is never clipped',
    async (width) => {
      const view = render({
        render: () =>
          h('div', { style: `width: ${width}px` }, [
            h(GaugeChart, {
              value: null,
              label: 'Cache hit ratio',
              error: 'The metrics service did not answer. Check your connection and try again.',
              onRetry: () => undefined
            })
          ])
      })
      const frame = view.getByTestId('gauge-chart__placeholder').getBoundingClientRect()
      const card = view.getByTestId('gauge-chart__error').getBoundingClientRect()
      const retry = view.getByRole('button', { name: 'Try again' }).getBoundingClientRect()
      expect(card.top).toBeGreaterThanOrEqual(frame.top)
      expect(card.bottom).toBeLessThanOrEqual(frame.bottom)
      expect(retry.bottom).toBeLessThanOrEqual(frame.bottom)
    }
  )

  it('keeps the small dial label on one line, clear of the arc', async () => {
    const view = render({
      render: () =>
        h('div', { style: 'width: 160px' }, [
          h(GaugeChart, { value: 38, max: 200, size: 'small', label: 'Edge latency, p50' })
        ])
    })
    const label = view.getByTestId('gauge-chart__label')
    const lineHeight = Number.parseFloat(getComputedStyle(label).lineHeight)
    expect(label.getBoundingClientRect().height).toBeLessThan(lineHeight * 1.5)
  })

  it('offers Try again in the Error example and draws the data once it is pressed', async () => {
    const view = render(ErrorExample)
    const retry = view.getByRole('button', { name: 'Try again' })
    expect(view.getByRole('alert').textContent).toContain('Could not load')
    await fireEvent.click(retry)
    expect(view.queryByRole('alert')).toBeNull()
    expect(view.queryByRole('button', { name: 'Try again' })).toBeNull()
  })

  it('renders the Sizes example as the whole scale, small to large', () => {
    const sizes = render(Sizes)
      .getAllByTestId('gauge-chart')
      .map((root) => root.getAttribute('data-size'))
    expect(sizes).toEqual(['small', 'medium', 'large'])
  })

  it('renders the Loading example as the loading dial, busy and named', () => {
    const view = render(Loading)
    const root = view.getByTestId('gauge-chart')
    expect(root.hasAttribute('data-loading')).toBe(true)
    expect(root.getAttribute('aria-busy')).toBe('true')
    expect(view.getByTestId('gauge-chart__loading')).toBeTruthy()
  })

  it('renders the Empty example as the empty dial with its description', () => {
    const view = render(Empty)
    expect(view.getByTestId('gauge-chart').hasAttribute('data-empty')).toBe(true)
    expect(view.getByTestId('gauge-chart__empty').textContent).toContain(
      'No request reached this application in the last hour.'
    )
    expect(view.queryByRole('meter')).toBeNull()
  })

  it('renders the Error example as the failed dial, never as empty', () => {
    const root = render(ErrorExample).getByTestId('gauge-chart')
    expect(root.hasAttribute('data-error')).toBe(true)
    expect(root.hasAttribute('data-empty')).toBe(false)
  })

  it('holds the previous reading and marks the gauge busy while refetching', () => {
    const view = render(Refetching)
    const root = view.getByTestId('gauge-chart')
    expect(root.hasAttribute('data-refetching')).toBe(true)
    expect(root.getAttribute('aria-busy')).toBe('true')
    expect(view.getByRole('meter').getAttribute('aria-valuenow')).toBe('74')
  })

  it('dims only the dial while refetching, so the text keeps its contrast', async () => {
    const view = render(Refetching)
    const root = view.getByTestId('gauge-chart')
    const svg = view.getByRole('meter').querySelector('svg')
    expect(getComputedStyle(root).opacity).toBe('1')
    expect(getComputedStyle(view.getByTestId('gauge-chart__value')).opacity).toBe('1')
    await vi.waitFor(() => expect(getComputedStyle(svg as SVGSVGElement).opacity).toBe('0.6'))
    await expectNoA11yViolations(view.container)
  })

  it('renders the Bands example in the color and name of the band the reading falls in', () => {
    const meter = render(Bands).getByRole('meter', { name: 'CPU usage' })
    expect(meter.getAttribute('data-severity')).toBe('warning')
    expect(meter.getAttribute('aria-valuetext')).toBe('74%, Busy')
  })

  it('isolates the scale ends, so a unit stays with its number in right-to-left', () => {
    const view = mount({ formatValue: (value: number) => `${value} ms` }, 'rtl')
    const ends = [...view.container.querySelectorAll('[aria-hidden="true"] > bdi')]
    expect(ends.map((end) => end.textContent)).toEqual(['0 ms', '100 ms'])
  })

  it('keeps the half ring behind a custom empty or error slot', () => {
    for (const [name, props] of [
      ['empty', { value: null }],
      ['error', { value: 40, error: 'Timed out' }]
    ] as const) {
      const view = render(GaugeChart, {
        props: { ariaLabel: 'Quota', ...props },
        slots: { [name]: '<p>Custom label</p>' }
      })
      expect(view.getByTestId('gauge-chart__placeholder-ghost')).toBeTruthy()
      expect(view.getByTestId('gauge-chart__placeholder-card').textContent).toBe('Custom label')
      expect(view.queryByRole('alert')).toBeNull()
      view.unmount()
    }
  })
})
