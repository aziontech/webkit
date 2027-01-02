import { fireEvent, render } from '@testing-library/vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { h, ref } from 'vue'

import Empty from '../../../../examples/map-chart/empty.vue'
import ErrorExample from '../../../../examples/map-chart/error.vue'
import Loading from '../../../../examples/map-chart/loading.vue'
import Refetching from '../../../../examples/map-chart/refetching.vue'
import TableView from '../../../../examples/map-chart/table-view.vue'
import View from '../../../../examples/map-chart/view.vue'
import { announced } from '../../../test/announcer'
import { expectNoA11yViolations } from '../../../test/axe'
import { parkPointer } from '../../../test/park-pointer'
import { takesKey } from '../../../test/takes-key'
import { mapBubbles, mapItems, stagePosition } from './lib/map-geometry'
import MapChart from './map-chart.vue'
import { MAP_CHART_COUNTRIES } from './map-chart-countries'

const regions = [
  { id: 'BR', value: 48200 },
  { id: 'US', value: 31600 },
  { id: 'DE', value: 18900 },
  { id: 'ZZ', value: null }
]
const points = [
  { id: 'gru', name: 'São Paulo', lat: -23.5, lon: -46.6, value: 1200 },
  { id: 'fra', name: 'Frankfurt', lat: 50.1, lon: 8.7, value: 800 }
]

const mount = (props: Record<string, unknown> = {}) =>
  render({
    render: () =>
      h('div', { style: 'width: 640px' }, [
        h(MapChart, { regions, points, ariaLabel: 'Requests by country', ...props })
      ])
  })

const ready = (view: ReturnType<typeof render>) =>
  vi.waitFor(() =>
    expect(view.getByTestId('map-chart').getAttribute('data-geometry')).toBe('ready')
  )

describe('MapChart', () => {
  beforeEach(() => parkPointer())

  it('renders the fallback data-testid and lets a consumer override it', () => {
    const view = mount()
    expect(view.getByTestId('map-chart').tagName).toBe('FIGURE')
    view.unmount()
    expect(mount({ 'data-testid': 'geo' }).getByTestId('geo')).toBeTruthy()
  })

  it('loads the country shapes lazily and shades each country by its bin', async () => {
    const view = mount()
    await ready(view)
    const plot = view.getByTestId('map-chart__plot')
    expect(plot.querySelector('[data-region="BR"]')?.getAttribute('data-bin')).toBe('4')
    expect(plot.querySelector('[data-region="DE"]')?.getAttribute('data-bin')).toBe('0')
    expect(plot.querySelector('[data-region="ZZ"]')).toBeNull()
    expect(view.getByTestId('map-chart__legend').textContent).toContain('48.2K')
  })

  it('keys every shape by a current ISO 3166-1 alpha-2 code', () => {
    const retired = [
      'BU',
      'CS',
      'DD',
      'DY',
      'FX',
      'HV',
      'NH',
      'RH',
      'SU',
      'TP',
      'UK',
      'VD',
      'YD',
      'YU',
      'ZR'
    ]
    const ids = Object.keys(MAP_CHART_COUNTRIES)
    expect(ids.filter((id) => !/^[A-Z]{2}$/.test(id) || retired.includes(id))).toEqual([])
    expect(ids).toEqual(expect.arrayContaining(['FR', 'GB', 'RU', 'BJ', 'BF', 'RS']))
  })

  it('shades France, the United Kingdom and Russia from their ISO codes', async () => {
    const view = mount({
      regions: [
        { id: 'FR', value: 900 },
        { id: 'GB', value: 500 },
        { id: 'RU', value: 100 }
      ],
      points: []
    })
    await ready(view)
    const plot = view.getByTestId('map-chart__plot')
    for (const id of ['FR', 'GB', 'RU'])
      expect(plot.querySelector(`[data-region="${id}"]`)).toBeTruthy()
    await fireEvent.keyDown(plot, { key: 'ArrowRight' })
    expect(view.getByTestId('map-chart__tooltip').textContent).toContain('France')
  })

  it('draws no tooltip and dims nothing for a place outside the framed view', async () => {
    const view = mount({
      view: 'europe',
      regions: [
        { id: 'US', value: 900 },
        { id: 'DE', value: 100 }
      ],
      points: []
    })
    await ready(view)
    const plot = view.getByTestId('map-chart__plot')
    await vi.waitFor(() => expect(plot.getBoundingClientRect().height).toBeGreaterThan(0))
    const germany = plot.querySelector('[data-region="DE"]')
    await fireEvent.keyDown(plot, { key: 'ArrowRight' })
    expect(announced()).toBe('United States: 900')
    expect(view.queryByTestId('map-chart__tooltip')).toBeNull()
    expect(germany?.hasAttribute('data-dimmed')).toBe(false)
    await fireEvent.keyDown(plot, { key: 'ArrowRight' })
    expect(view.getByTestId('map-chart__tooltip').textContent).toContain('Germany')
  })

  it('anchors a country that is partly in the framed view on the part that shows', async () => {
    const view = mount({ view: 'europe', regions: [{ id: 'RU', value: 900 }], points: [] })
    await ready(view)
    const plot = view.getByTestId('map-chart__plot')
    await fireEvent.keyDown(plot, { key: 'ArrowRight' })
    const tooltip = await vi.waitFor(() => view.getByTestId('map-chart__tooltip'))
    const [x = -1, y = -1] = tooltip.style.translate.split(' ').map(Number.parseFloat)
    expect(x).toBeGreaterThan(0)
    expect(x).toBeLessThanOrEqual(plot.offsetWidth)
    expect(y).toBeGreaterThanOrEqual(0)
    expect(y).toBeLessThanOrEqual(plot.offsetHeight)
  })

  it('draws one bubble per location, larger for the larger value', () => {
    const plot = mount().getByTestId('map-chart__plot')
    const gru = Number(plot.querySelector('[data-point="gru"]')?.getAttribute('r'))
    const fra = Number(plot.querySelector('[data-point="fra"]')?.getAttribute('r'))
    expect(gru).toBeGreaterThan(fra)
  })

  it('walks regions then locations by value from the keyboard and announces each', async () => {
    const onRegion = vi.fn()
    const onPoint = vi.fn()
    const view = mount({ onRegionClick: onRegion, onPointClick: onPoint })
    await ready(view)
    const plot = view.getByTestId('map-chart__plot')
    plot.focus()
    await fireEvent.keyDown(plot, { key: 'ArrowRight' })
    expect(announced()).toBe('Brazil: 48.2K')
    await vi.waitFor(() =>
      expect(view.getByTestId('map-chart__tooltip').textContent).toContain('Brazil')
    )
    await fireEvent.keyDown(plot, { key: 'Enter' })
    expect(onRegion.mock.calls[0]?.[1]).toEqual(regions[0])
    await fireEvent.keyDown(plot, { key: 'End' })
    expect(announced()).toBe('Frankfurt: 800')
    await fireEvent.keyDown(plot, { key: ' ' })
    expect(onPoint.mock.calls[0]?.[1]).toEqual(points[1])
    await fireEvent.keyDown(plot, { key: 'Escape' })
  })

  it('emits region-click and point-click with the mouse event first on click', async () => {
    const onRegion = vi.fn()
    const onPoint = vi.fn()
    const ids: Array<string | null> = []
    const view = mount({
      onRegionClick: onRegion,
      onPointClick: onPoint,
      'onUpdate:activeKey': (id: string | null) => ids.push(id)
    })
    await ready(view)
    const plot = view.getByTestId('map-chart__plot')
    await fireEvent.click(plot.querySelector('[data-region="US"]') as Element)
    expect(onRegion).toHaveBeenCalledTimes(1)
    expect(onRegion.mock.calls[0]?.[0]).toBeInstanceOf(MouseEvent)
    expect(onRegion.mock.calls[0]?.[1]).toEqual(regions[1])
    await fireEvent.click(plot.querySelector('[data-point="gru"]') as Element)
    expect(onPoint).toHaveBeenCalledTimes(1)
    expect(onPoint.mock.calls[0]?.[0]).toBeInstanceOf(MouseEvent)
    expect(onPoint.mock.calls[0]?.[1]).toEqual(points[0])
    expect(ids).toEqual(['US', 'gru'])
  })

  it('round-trips v-model:activeKey from the keyboard and from the parent', async () => {
    const active = ref<string | null>('fra')
    const onPoint = vi.fn()
    const view = render({
      render: () =>
        h('div', { style: 'width: 640px; pointer-events: none' }, [
          h(MapChart, {
            regions,
            points,
            ariaLabel: 'Requests by country',
            activeKey: active.value,
            'onUpdate:activeKey': (id: string | null) => {
              active.value = id
            },
            onPointClick: onPoint
          })
        ])
    })
    await ready(view)
    const plot = view.getByTestId('map-chart__plot')
    await vi.waitFor(() =>
      expect(view.getByTestId('map-chart__tooltip').textContent).toContain('Frankfurt')
    )
    plot.focus()
    await fireEvent.keyDown(plot, { key: 'Enter' })
    expect(onPoint.mock.calls[0]?.[0]).toBeInstanceOf(KeyboardEvent)
    expect(onPoint.mock.calls[0]?.[1]).toEqual(points[1])
    await fireEvent.keyDown(plot, { key: 'Home' })
    expect(active.value).toBe('BR')
    await fireEvent.keyDown(plot, { key: 'Escape' })
    expect(active.value).toBeNull()
  })

  it('keeps the tooltip of a bubble only while part of its circle shows', () => {
    const [large, small] = mapBubbles(points)
    const items = mapItems([], [points[0]!, { ...points[0]!, id: 'low', value: 0 }], null, () => '')
    const beside = { x: large!.x + 20, y: large!.y - 50, width: 100, height: 100 }
    expect(small!.r).toBeLessThan(large!.r)
    expect(stagePosition(items[0]!, null, beside, 100, 100)?.x).toBe(0)
    expect(stagePosition(items[1]!, null, beside, 100, 100)).toBeNull()
  })

  it('takes Escape only with a place active and clears a keyboard reading when focus leaves', async () => {
    const view = mount()
    await ready(view)
    const plot = view.getByTestId('map-chart__plot')
    const root = view.getByTestId('map-chart')
    plot.focus()
    expect(await takesKey(plot, 'Escape')).toBe(false)
    await fireEvent.keyDown(plot, { key: 'ArrowRight' })
    expect(await takesKey(plot, 'Escape')).toBe(true)
    await fireEvent.keyDown(plot, { key: 'ArrowRight' })
    expect(root.hasAttribute('data-active')).toBe(true)
    plot.blur()
    await vi.waitFor(() => expect(root.hasAttribute('data-active')).toBe(false))
  })

  it('dims nothing for an active key that is not on the map', async () => {
    const view = mount({ activeKey: 'gone' })
    await ready(view)
    expect(view.getByTestId('map-chart').hasAttribute('data-active')).toBe(false)
    expect(view.container.querySelectorAll('[data-dimmed]')).toHaveLength(0)
  })

  it('keeps a table twin and shows it in table view', () => {
    const twin = mount().getByTestId('map-chart__twin')
    expect(twin.querySelectorAll('tbody tr')).toHaveLength(5)
    const table = mount({ tableView: true }).getByTestId('map-chart__table')
    expect(table.textContent).toContain('United States')
    expect(table.textContent).toContain('São Paulo')
  })

  it('reads values as percentages or bytes from valueFormat, and a custom formatValue wins', () => {
    const percent = mount({ tableView: true, valueFormat: 'percent', points: [] })
    expect(percent.getByTestId('map-chart__table').textContent).toContain('48,200%')
    percent.unmount()
    const bytes = mount({ tableView: true, valueFormat: 'bytes', points: [] })
    expect(bytes.getByTestId('map-chart__table').textContent).toContain('48.2 kB')
    bytes.unmount()
    const custom = mount({
      tableView: true,
      valueFormat: 'bytes',
      points: [],
      formatValue: (value: number) => `${value} req`
    })
    expect(custom.getByTestId('map-chart__table').textContent).toContain('48200 req')
  })

  it('renders exactly one state at a time', () => {
    expect(mount({ loading: true }).getByTestId('map-chart__loading')).toBeTruthy()
    expect(mount({ error: 'Could not load the map.' }).getByTestId('map-chart__error')).toBeTruthy()
    expect(mount({ regions: [], points: [] }).getByTestId('map-chart__empty')).toBeTruthy()
  })

  it('keeps the geography unmirrored under rtl', async () => {
    const view = render({
      render: () =>
        h('div', { dir: 'rtl', style: 'width: 640px' }, [
          h(MapChart, { points, ariaLabel: 'PoPs' })
        ])
    })
    const plot = view.getByTestId('map-chart__plot')
    const gru = Number(plot.querySelector('[data-point="gru"]')?.getAttribute('cx'))
    const fra = Number(plot.querySelector('[data-point="fra"]')?.getAttribute('cx'))
    expect(fra).toBeGreaterThan(gru)
  })

  it('has no a11y violations in the map, table and empty views', async () => {
    for (const props of [{}, { tableView: true }, { regions: [], points: [] }]) {
      const view = mount(props)
      await expectNoA11yViolations(view.container)
      view.unmount()
    }
  })

  it('offers Try again in the Error example and draws the data once it is pressed', async () => {
    const view = render(ErrorExample)
    const retry = view.getByRole('button', { name: 'Try again' })
    expect(view.getByRole('alert').textContent).toContain('Could not load')
    await fireEvent.click(retry)
    expect(view.queryByRole('alert')).toBeNull()
    expect(view.queryByRole('button', { name: 'Try again' })).toBeNull()
  })

  it('renders the Loading example as the loading map', () => {
    const view = render(Loading)
    expect(view.getByTestId('map-chart').hasAttribute('data-loading')).toBe(true)
    expect(view.getByTestId('map-chart__loading')).toBeTruthy()
  })

  it('renders the Empty example as the empty map with its description', () => {
    const view = render(Empty)
    expect(view.getByTestId('map-chart').hasAttribute('data-empty')).toBe(true)
    expect(view.getByTestId('map-chart__empty').textContent).toContain(
      'No request matched the filters in this range.'
    )
  })

  it('renders the Error example as the failed map, never as empty', () => {
    const root = render(ErrorExample).getByTestId('map-chart')
    expect(root.hasAttribute('data-error')).toBe(true)
    expect(root.hasAttribute('data-empty')).toBe(false)
  })

  it('holds the previous render and marks the map busy while refetching', async () => {
    const view = render(Refetching)
    const root = view.getByTestId('map-chart')
    expect(root.hasAttribute('data-refetching')).toBe(true)
    expect(root.getAttribute('aria-busy')).toBe('true')
    expect(root.hasAttribute('data-loading')).toBe(false)
    expect(view.getByTestId('map-chart__plot')).toBeTruthy()
    await expectNoA11yViolations(view.container)
  })

  it('dims only the map SVG while refetching, never the legend text', () => {
    const root = render(Refetching).getByTestId('map-chart')
    expect(root.classList.contains('data-[refetching]:[&_svg]:opacity-60')).toBe(true)
    expect(root.classList.contains('data-[refetching]:opacity-60')).toBe(false)
  })

  it('renders the TableView example as the data table in place of the map', () => {
    const view = render(TableView)
    expect(view.getByTestId('map-chart').hasAttribute('data-table-view')).toBe(true)
    expect(view.getByTestId('map-chart__table').textContent).toContain('Brazil')
  })

  it('renders the View example framed on South America', () => {
    expect(render(View).getByTestId('map-chart').getAttribute('data-view')).toBe('south-america')
  })
})
