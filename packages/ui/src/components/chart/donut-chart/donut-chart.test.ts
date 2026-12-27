import '../../../test/reflow.css'

import { fireEvent, render, type RenderOptions } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { h } from 'vue'

import Refetching from '../../../../examples/donut-chart/refetching.vue'
import { announced } from '../../../test/announcer'
import { expectNoA11yViolations } from '../../../test/axe'
import { parkPointerForTest } from '../../../test/park-pointer'
import { takesKey } from '../../../test/takes-key'
import { type ChartSeries, normalizeSeries } from '../lib'
import DonutChart from './donut-chart.vue'
import { donutSlices } from './lib/donut-slices'

const countries: ChartSeries[] = [
  { id: 'br', name: 'Brazil', values: [48200] },
  { id: 'us', name: 'United States', values: [20000, 11600] },
  { id: 'de', name: 'Germany', values: [18900] }
]

const mount = (
  props: Record<string, unknown> = {},
  slots: RenderOptions<typeof DonutChart>['slots'] = {}
) =>
  render(DonutChart, {
    props: { series: countries, ariaLabel: 'Top WAF threat requests by country', ...props },
    slots
  })

describe('DonutChart', () => {
  afterEach(async () => {
    await page.viewport(414, 896)
  })

  it('renders the fallback data-testid and lets a consumer override it', () => {
    const fallback = mount()
    expect(fallback.getByTestId('donut-chart').tagName).toBe('FIGURE')
    fallback.unmount()
    expect(mount({ 'data-testid': 'countries' }).getByTestId('countries')).toBeTruthy()
  })

  it('keeps each legend value within one glance of its name on a wide container', async () => {
    await page.viewport(1400, 900)
    const { getByTestId, container } = render(() =>
      h('div', { style: 'width: 1280px' }, [
        h(DonutChart, { series: countries, ariaLabel: 'Top WAF threat requests by country' })
      ])
    )
    const probe = document.createElement('div')
    probe.style.width = 'var(--container-3xs)'
    container.appendChild(probe)
    const cap = probe.getBoundingClientRect().width
    expect(cap).toBeGreaterThan(0)
    expect(getByTestId('donut-chart__legend').getBoundingClientRect().width).toBeLessThanOrEqual(
      cap + 0.5
    )
  })

  it.each(['small', 'medium', 'large'] as const)(
    'stacks the %s legend under the ring on a phone, with every name in full',
    (size) => {
      const { getByTestId, getAllByTestId } = render(() =>
        h('div', { style: 'width: 356px' }, [
          h(DonutChart, {
            series: [...countries, { id: 'uk', name: 'United Kingdom', values: [9000] }],
            size,
            ariaLabel: 'Top WAF threat requests by country'
          })
        ])
      )
      const ring = getByTestId('donut-chart').querySelector('svg')!.getBoundingClientRect()
      expect(getByTestId('donut-chart__legend').getBoundingClientRect().top).toBeGreaterThanOrEqual(
        ring.bottom
      )
      for (const item of getAllByTestId('donut-chart__legend-item')) {
        const name = item.querySelector('.truncate') as HTMLElement
        expect(name.scrollWidth).toBeLessThanOrEqual(name.clientWidth)
      }
    }
  )

  it('maps type and size to data attributes', () => {
    const root = mount({ type: 'pie', size: 'large' }).getByTestId('donut-chart')
    expect(root.getAttribute('data-type')).toBe('pie')
    expect(root.getAttribute('data-size')).toBe('large')
  })

  it.each([
    ['small', 0.66 * 128],
    ['medium', 0.66 * 176],
    ['large', 0.66 * 240]
  ])(
    'fits the center value inside the hole of the %s ring on a wide screen',
    async (size, hole) => {
      await page.viewport(1280, 900)
      const view = mount({ size, series: [{ id: 'all', name: 'All', values: [126700] }] })
      await document.fonts.ready
      const value = view.getByTestId('donut-chart__center-value')
      expect(value.textContent).toBe('126.7K')
      expect(value.getBoundingClientRect().width).toBeLessThan(hole - 24)
    }
  )

  it('draws one slice per series, summing each series, in slot order', () => {
    const view = mount()
    const slices = view.getByTestId('donut-chart__ring').querySelectorAll('circle')
    expect([...slices].map((slice) => slice.getAttribute('stroke'))).toEqual([
      'var(--chart-series-1)',
      'var(--chart-series-2)',
      'var(--chart-series-3)'
    ])
    expect(view.getByTestId('donut-chart__center').textContent).toContain('98.7K')
    expect(view.getByTestId('donut-chart__center').textContent).toContain('Total')
  })

  it('folds slices past the cap into Other', () => {
    const many = Array.from({ length: 8 }, (_, index) => ({
      id: `c${index}`,
      name: `Country ${index + 1}`,
      values: [10 - index]
    }))
    const view = mount({ series: many })
    const strokes = [...view.getByTestId('donut-chart__ring').querySelectorAll('circle')].map(
      (slice) => slice.getAttribute('stroke')
    )
    expect(strokes).toHaveLength(7)
    expect(strokes.at(-1)).toBe('var(--chart-series-other)')
  })

  it('takes Escape only with a slice active and clears a keyboard reading when focus leaves', async () => {
    await parkPointerForTest()
    const view = mount()
    const ring = view.getByTestId('donut-chart__ring')
    ring.focus()
    expect(await takesKey(ring, 'Escape')).toBe(false)
    await fireEvent.keyDown(ring, { key: 'ArrowRight' })
    expect(await takesKey(ring, 'Escape')).toBe(true)
    await fireEvent.keyDown(ring, { key: 'ArrowRight' })
    expect(ring.querySelectorAll('[data-dimmed]')).toHaveLength(2)
    ring.blur()
    await vi.waitFor(() => expect(ring.querySelectorAll('[data-dimmed]')).toHaveLength(0))
  })

  it('dims no slice for an active index past the data', () => {
    const ring = mount({ activeIndex: 9 }).getByTestId('donut-chart__ring')
    expect(ring.querySelectorAll('[data-dimmed]')).toHaveLength(0)
  })

  it('swaps the center to the active slice and announces it', async () => {
    const view = mount()
    const ring = view.getByTestId('donut-chart__ring')
    ring.focus()
    await fireEvent.keyDown(ring, { key: 'ArrowRight' })
    expect(view.getByTestId('donut-chart__center').textContent).toContain('48.2K')
    expect(view.getByTestId('donut-chart__center').textContent).toContain('Brazil')
    expect(announced()).toContain('Brazil: 48.2K, 49%')
  })

  it('hands the center slot the total and the active series', () => {
    const view = mount(
      {},
      {
        center: ({ total }: { total: number }) =>
          h('span', { 'data-testid': 'custom-center' }, `sum ${total}`)
      }
    )
    expect(view.getByTestId('custom-center').textContent).toBe('sum 98700')
  })

  it('emits slice-click with the event first and the consumer series second', async () => {
    const view = mount()
    const first = view.getByTestId('donut-chart__ring').querySelector('circle') as Element
    await fireEvent.pointerEnter(first)
    await fireEvent.click(first)
    const clicks = view.emitted('slice-click') as unknown[][]
    expect(clicks).toHaveLength(1)
    expect(clicks[0]?.[0]).toBeInstanceOf(MouseEvent)
    expect(clicks[0]?.[1]).toEqual(countries[0])

    const ring = view.getByTestId('donut-chart__ring')
    await fireEvent.keyDown(ring, { key: 'End' })
    await fireEvent.keyDown(ring, { key: 'Enter' })
    expect((view.emitted('slice-click') as unknown[][])[1]?.[1]).toEqual(countries[2])
  })

  it('picks a slice on touch and keeps its reading until a tap outside', async () => {
    const view = mount()
    const slice = view.container.querySelector('[data-series="us"]')!
    const svg = slice.closest('svg')!
    const touch = { pointerType: 'touch' }
    await fireEvent.pointerEnter(slice, touch)
    await fireEvent.pointerDown(slice, touch)
    await fireEvent.pointerUp(slice, touch)
    await fireEvent.pointerLeave(svg, touch)
    await fireEvent.click(slice)
    expect((view.emitted('slice-click') as unknown[][])[0]?.[1]).toEqual(countries[1])
    expect(view.getByTestId('donut-chart__center').textContent).toContain('United States')
    await fireEvent.pointerDown(document.body, touch)
    expect(view.getByTestId('donut-chart__center').textContent).toContain('Total')
  })

  it('clears the slice when a mouse or a hovering pen leaves the ring', async () => {
    const view = mount()
    const slice = view.container.querySelector('[data-series="us"]')!
    for (const pointerType of ['mouse', 'pen']) {
      await fireEvent.pointerEnter(slice, { pointerType })
      expect(view.getByTestId('donut-chart__center').textContent).toContain('United States')
      await fireEvent.pointerLeave(slice.closest('svg')!, { pointerType })
      expect(view.getByTestId('donut-chart__center').textContent).toContain('Total')
    }
  })

  it('paints a mark for a slice under one percent', () => {
    const [large, small] = donutSlices(
      normalizeSeries([
        { id: 'hit', name: 'Hit', values: [9950] },
        { id: 'miss', name: 'Miss', values: [50] }
      ]),
      10_000
    )
    expect(Number.parseFloat(large!.dash)).toBeCloseTo(98.9)
    expect(Number.parseFloat(small!.dash)).toBeCloseTo(0.4)
  })

  it('keeps the ghost behind a custom empty or error slot', () => {
    for (const [name, props] of [
      ['empty', { series: [] }],
      ['error', { error: 'Timed out' }]
    ] as const) {
      const view = mount(props, { [name]: () => h('p', 'Custom label') })
      expect(view.getByTestId('donut-chart__placeholder-ghost')).toBeTruthy()
      expect(view.getByTestId('donut-chart__placeholder-card').textContent).toBe('Custom label')
      expect(view.queryByRole('alert')).toBeNull()
      view.unmount()
    }
  })

  it('hides a slice from the legend and keeps it listed', async () => {
    const view = mount()
    const items = view.getAllByTestId('donut-chart__legend-item')
    await fireEvent.click(items[0] as Element)
    expect(items[0]?.getAttribute('aria-pressed')).toBe('false')
    expect(view.getByTestId('donut-chart__ring').querySelectorAll('circle')).toHaveLength(2)
    expect(view.getAllByTestId('donut-chart__legend-item')).toHaveLength(3)
    const toggles = view.emitted('legend-toggle') as unknown[][]
    expect(toggles[0]?.[1]).toEqual(countries[0])
    expect(view.emitted('update:hiddenSeries')?.[0]).toEqual([['br']])
  })

  it('explains an empty range and offers the consumer actions', async () => {
    const view = mount(
      {
        series: [{ id: 'a', name: 'A', values: [0] }],
        size: 'large',
        emptyTitle: 'No threats match these filters',
        emptyDescription: 'Choose another country or widen the time range.'
      },
      { 'empty-actions': () => h('button', { type: 'button' }, 'Clear filters') }
    )
    expect(view.getByTestId('donut-chart__empty__description').textContent).toContain(
      'Choose another country'
    )
    expect(view.getByTestId('donut-chart__placeholder').getAttribute('data-shape')).toBe('donut')
    expect(
      view.getByTestId('donut-chart__empty__actions').querySelector('button')?.textContent
    ).toBe('Clear filters')
    await expectNoA11yViolations(view.container)
  })

  it('renders exactly one state at a time', () => {
    const loading = mount({ loading: true })
    expect(loading.getByTestId('donut-chart__loading')).toBeTruthy()
    expect(loading.queryByTestId('donut-chart__ring')).toBeNull()
    loading.unmount()

    const failed = mount({ error: 'Could not load this report' })
    expect(failed.getByTestId('donut-chart__error').textContent).toContain('Could not load')
    failed.unmount()

    const empty = mount({ series: [{ id: 'a', name: 'A', values: [0] }] })
    expect(empty.getByTestId('donut-chart__empty')).toBeTruthy()
    expect(empty.queryByTestId('donut-chart__empty__actions')).toBeNull()
    empty.unmount()

    const table = mount({ tableView: true })
    expect(table.getByTestId('donut-chart__table').querySelectorAll('tbody tr')).toHaveLength(3)
    expect(table.queryByTestId('donut-chart__ring')).toBeNull()
  })

  it('dims only the ring while refetching, so the text keeps its contrast', async () => {
    const view = render(Refetching)
    const root = view.getByTestId('donut-chart')
    expect(root.hasAttribute('data-refetching')).toBe(true)
    expect(root.getAttribute('aria-busy')).toBe('true')
    const ring = view.getByTestId('donut-chart__ring')
    const svg = ring.querySelector('svg') as SVGSVGElement
    await vi.waitFor(() => expect(getComputedStyle(svg).opacity).toBe('0.6'))
    const solid = [
      root,
      ring,
      view.getByTestId('donut-chart__center'),
      view.getByTestId('donut-chart__legend')
    ]
    expect(solid.map((element) => getComputedStyle(element).opacity)).toEqual(['1', '1', '1', '1'])
    await expectNoA11yViolations(view.container)
  })

  it('keeps a table twin of every slice', () => {
    const twin = mount().getByTestId('donut-chart__twin')
    expect(twin.querySelectorAll('tbody tr')).toHaveLength(3)
  })

  it('has no a11y violations in the ring, pie and table views', async () => {
    for (const props of [{}, { type: 'pie' }, { tableView: true }, { loading: true }]) {
      const view = mount(props)
      await expectNoA11yViolations(view.container)
      view.unmount()
    }
  })

  describe('table twin on devices', () => {
    it('clips the twin inside a visually hidden box so it adds no horizontal overflow', () => {
      const twin = mount().getByTestId('donut-chart__twin')

      expect(twin.parentElement?.className).toBe('sr-only')
    })
  })

  describe('right-to-left keys', () => {
    it('swaps ArrowLeft and ArrowRight under dir="rtl"', async () => {
      const view = render({
        render: () =>
          h('div', { dir: 'rtl' }, [h(DonutChart, { series: countries, ariaLabel: 'Countries' })])
      })
      const ring = view.getByTestId('donut-chart__ring')
      ring.focus()
      await fireEvent.keyDown(ring, { key: 'ArrowLeft' })
      expect(view.getByTestId('donut-chart__center').textContent).toContain('Brazil')
    })
  })

  it('offers Try again in the Error example and draws the ring once it is pressed', async () => {
    const { default: Example } = await import('../../../../examples/donut-chart/error.vue')
    const view = render(Example)
    expect(view.getByRole('alert').textContent).toContain('Could not load')
    await expectNoA11yViolations(view.container)
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.queryByRole('alert')).toBeNull()
    expect(view.getByTestId('donut-chart__ring')).toBeTruthy()
  })
  it.each([
    ['Default', () => import('../../../../examples/donut-chart/default.vue'), 'donut'],
    ['Pie', () => import('../../../../examples/donut-chart/pie.vue'), 'pie']
  ])('draws the type its name says in the %s example', async (_name, load, type) => {
    const view = render((await load()).default)
    expect(view.getByTestId('donut-chart').getAttribute('data-type')).toBe(type)
  })

  it('renders the whole size scale in the Sizes example', async () => {
    const { default: Example } = await import('../../../../examples/donut-chart/sizes.vue')
    const view = render(Example)
    const sizes = view.getAllByTestId('donut-chart').map((root) => root.getAttribute('data-size'))
    expect(sizes).toEqual(['small', 'medium', 'large'])
  })

  it.each([
    [
      'Empty',
      () => import('../../../../examples/donut-chart/empty.vue'),
      'No threats in this range',
      0
    ],
    [
      'NoMatch',
      () => import('../../../../examples/donut-chart/no-match.vue'),
      'No threats match these filters',
      1
    ]
  ])('shows the empty state in the %s example', async (_name, load, title, actions) => {
    const view = render((await load()).default)
    expect(view.getByTestId('donut-chart').hasAttribute('data-empty')).toBe(true)
    expect(view.getByTestId('donut-chart__empty__title').textContent).toContain(title)
    expect(view.queryAllByRole('button', { name: 'Clear filters' })).toHaveLength(actions)
  })
})
