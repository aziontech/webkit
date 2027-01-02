import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'
import { h } from 'vue'

import CountUp from '../../../../examples/stat-tile/count-up.vue'
import Default from '../../../../examples/stat-tile/default.vue'
import Empty from '../../../../examples/stat-tile/empty.vue'
import ErrorExample from '../../../../examples/stat-tile/error.vue'
import FlatDelta from '../../../../examples/stat-tile/flat-delta.vue'
import GoodDelta from '../../../../examples/stat-tile/good-delta.vue'
import Loading from '../../../../examples/stat-tile/loading.vue'
import NotEnoughData from '../../../../examples/stat-tile/not-enough-data.vue'
import Sans from '../../../../examples/stat-tile/sans.vue'
import WithoutDelta from '../../../../examples/stat-tile/without-delta.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import ChartCard from '../chart-card/index'
import StatTile from './stat-tile.vue'

const mount = (props: Record<string, unknown> = {}) =>
  render(StatTile, {
    props: { label: 'Blocked threats', value: 48210, ...props }
  })

describe('StatTile', () => {
  it('renders the fallback data-testid and lets a consumer override it', () => {
    const fallback = mount()
    expect(fallback.getByTestId('stat-tile').getAttribute('role')).toBe('group')
    fallback.unmount()
    expect(mount({ 'data-testid': 'kpi' }).getByTestId('kpi')).toBeTruthy()
  })

  it('names the tile by its label', () => {
    const view = mount()
    const root = view.getByTestId('stat-tile')
    const label = document.getElementById(root.getAttribute('aria-labelledby') ?? '')
    expect(label?.textContent).toContain('Blocked threats')
  })

  it('reaches the formatted value and exposes it to assistive tech', async () => {
    const view = mount()
    await vi.waitFor(() =>
      expect(view.getByTestId('stat-tile__value').textContent).toContain('48.2K')
    )
    expect(view.getByText('48.2K', { selector: '.sr-only' })).toBeTruthy()
  })

  it('reads the unit after the figure, muted and announced with the value', async () => {
    const view = mount({ value: 842, unit: 'GB' })
    expect(view.getByTestId('stat-tile__unit').textContent?.trim()).toBe('GB')
    await vi.waitFor(() => expect(view.getByText('842 GB', { selector: '.sr-only' })).toBeTruthy())
  })

  it('renders a dash over the no-data band for a missing value', () => {
    const view = mount({ value: null, unit: 'GB', trend: [1, 2, 3] })
    expect(view.getByTestId('stat-tile__value').textContent?.trim()).toBe('–')
    expect(view.queryByTestId('stat-tile__unit')).toBeNull()
    expect(view.getByText('No value', { selector: '.sr-only' })).toBeTruthy()
    expect(view.getByTestId('stat-tile__empty').textContent).toContain('No Data')
    expect(view.queryByTestId('stat-tile__sparkline')).toBeNull()
  })

  it('shows a chartless null tile as a dash at its own height, with no band', () => {
    const view = mount({ value: null })
    expect(view.getByTestId('stat-tile__value').textContent?.trim()).toBe('–')
    expect(view.getByText('No value', { selector: '.sr-only' })).toBeTruthy()
    expect(view.queryByTestId('stat-tile__empty')).toBeNull()
  })

  it('draws a gray placeholder curve, never the trend, in the no-data band', () => {
    const view = mount({ value: null, trend: [1, 2, 3] })
    const band = view.getByTestId('stat-tile__empty')
    expect(band.getAttribute('data-band')).toBe('no-data')
    expect(view.getByTestId('stat-tile__placeholder').getAttribute('aria-hidden')).toBeNull()
    expect(
      view.getByTestId('stat-tile__placeholder').querySelector('svg')?.getAttribute('aria-hidden')
    ).toBe('true')
    expect(view.getByTestId('stat-tile__empty-label').textContent).toContain('No Data')
  })

  it('draws the placeholder curve with Not Enough Data when the trend has under two points', () => {
    const view = mount({ trend: [null, 4, null] })
    expect(view.queryByTestId('stat-tile__sparkline')).toBeNull()
    expect(view.getByTestId('stat-tile__empty')).toHaveAttribute('data-band', 'not-enough-data')
    expect(view.getByTestId('stat-tile__empty')).toHaveAttribute('data-band-shown')
    expect(view.getByTestId('stat-tile__empty-label').textContent).toContain('Not Enough Data')
  })

  it('keeps the band while loading when the tile has a trend, with no label', () => {
    const view = mount({ loading: true, trend: [] as number[] })
    expect(view.queryByTestId('stat-tile__empty')).toBeNull()
    view.unmount()
    const held = mount({ loading: true, trend: [null, null, null] })
    expect(held.getByTestId('stat-tile__empty')).toHaveAttribute('data-band', 'loading')
    expect(held.getByTestId('stat-tile__placeholder')).toBeTruthy()
    expect(held.queryByTestId('stat-tile__empty-label')).toBeNull()
  })

  it('reads a rise as good, and as bad when inverse', () => {
    const good = mount({ delta: 12.4, deltaLabel: 'vs previous 24 hours' })
    const rise = good.getByTestId('stat-tile__delta')
    expect(rise.querySelector('[data-trend]')?.getAttribute('data-trend')).toBe('good')
    expect(rise.textContent).toContain('+12.4%')
    expect(rise.textContent).not.toContain('+12.40%')
    expect(rise.textContent).toContain('better')
    expect(rise.textContent).toContain('vs previous 24 hours')
    expect(good.getByTestId('stat-tile__delta-tag').getAttribute('data-severity')).toBe('success')
    good.unmount()

    const bad = mount({ delta: 12.4, inverse: true })
    const worse = bad.getByTestId('stat-tile__delta')
    expect(worse.querySelector('[data-trend]')?.getAttribute('data-trend')).toBe('bad')
    expect(worse.textContent).toContain('worse')
    expect(bad.getByTestId('stat-tile__delta-tag').getAttribute('data-severity')).toBe('danger')
    bad.unmount()

    const flat = mount({ delta: 0.001 })
    expect(
      flat.getByTestId('stat-tile__delta').querySelector('[data-trend]')?.getAttribute('data-trend')
    ).toBe('flat')
  })

  it('prints the delta with at most two decimals and no trailing zeros', () => {
    const cases: [number, string][] = [
      [3, '+3%'],
      [3.8, '+3.8%'],
      [-1.5, '-1.5%'],
      [2.456, '+2.46%'],
      [0.001, '0%']
    ]
    for (const [delta, text] of cases) {
      const view = mount({ delta })
      const tag = view.getByTestId('stat-tile__delta-tag')
      expect(tag.textContent?.replace('\u2212', '-')).toContain(text)
      view.unmount()
    }
  })

  it('prints a points delta as pp and reads it as percentage points', () => {
    const view = mount({ delta: 1.25, deltaUnit: 'points' })
    const tag = view.getByTestId('stat-tile__delta-tag')
    const shown = tag.querySelector('span[dir="ltr"]')
    expect(shown?.getAttribute('aria-hidden')).toBe('true')
    expect(shown?.textContent?.trim()).toBe('+1.25 pp')
    expect(tag.textContent).toContain('+1.25 percentage points')
    expect(tag.textContent).not.toContain('%')
    expect(tag.getAttribute('data-trend')).toBe('good')
  })

  it('maps variant to data-variant, mono by default', () => {
    const mono = mount()
    expect(mono.getByTestId('stat-tile')).toHaveAttribute('data-variant', 'mono')
    mono.unmount()
    const sans = mount({ variant: 'sans', unit: 'M', value: 48.2 })
    expect(sans.getByTestId('stat-tile')).toHaveAttribute('data-variant', 'sans')
    expect(sans.getByTestId('stat-tile__unit').textContent?.trim()).toBe('M')
  })

  it('is not grouped outside a StatTileGroup', () => {
    expect(mount().getByTestId('stat-tile')).not.toHaveAttribute('data-grouped')
  })

  it('hides the delta and the sparkline when they have no data', () => {
    const view = mount()
    expect(view.queryByTestId('stat-tile__delta')).toBeNull()
    expect(view.queryByTestId('stat-tile__sparkline')).toBeNull()
    expect(view.queryByTestId('stat-tile__empty')).toBeNull()
  })

  it('draws a sparkline from the trend', () => {
    const view = mount({ trend: [1, 3, 2, 5, 4] })
    const spark = view.getByTestId('stat-tile__sparkline')
    expect(spark.getAttribute('data-type')).toBe('area')
    expect(spark.querySelectorAll('path').length).toBeGreaterThan(0)
  })

  it('says it could not load, never No Data, when the value failed to load', () => {
    const view = mount({
      value: 48210,
      delta: 4,
      trend: [1, 2, 3],
      error: 'The request timed out.'
    })
    const root = view.getByTestId('stat-tile')
    expect(root.hasAttribute('data-error')).toBe(true)
    expect(view.getByTestId('stat-tile__value').textContent?.trim()).toBe('–')
    expect(view.getByTestId('stat-tile__empty-label').textContent).toContain('Could Not Load')
    expect(view.getByTestId('stat-tile__empty')).toHaveAttribute('data-band', 'error')
    expect(view.getByTestId('stat-tile__empty-label').getAttribute('data-severity')).toBe('neutral')
    expect(view.getByTestId('stat-tile__empty').textContent).not.toContain('No Data')
    expect(view.queryByTestId('stat-tile__delta')).toBeNull()
    expect(view.queryByTestId('stat-tile__sparkline')).toBeNull()
    expect(root.textContent).toContain('The request timed out.')
  })

  it('keeps a tile with no trend at its height on error, with the tag in the delta slot', () => {
    const view = mount({ value: 48210, delta: 4, error: 'The request timed out.' })
    expect(view.getByTestId('stat-tile__error-label').textContent).toContain('Could Not Load')
    expect(view.queryByTestId('stat-tile__empty')).toBeNull()
    expect(view.queryByTestId('stat-tile__delta')).toBeNull()
  })

  it('lays the loading lines out in the figure row', () => {
    const view = mount({ loading: true, deltaLabel: 'vs last week' })
    const loading = view.getByTestId('stat-tile__loading')
    expect(loading.parentElement?.querySelectorAll('[data-testid="skeleton"]').length).toBe(1)
  })

  it('keeps the Skeleton while loading even with an error set', () => {
    const view = mount({ loading: true, error: 'The request timed out.' })
    expect(view.getByTestId('stat-tile__loading')).toBeTruthy()
    expect(view.getByTestId('stat-tile').hasAttribute('data-error')).toBe(false)
  })

  it('renders Skeleton lines while loading', () => {
    const view = mount({ loading: true })
    expect(view.getByTestId('stat-tile__loading')).toBeTruthy()
    expect(view.queryByTestId('stat-tile__value')).toBeNull()
    expect(view.getByTestId('stat-tile').getAttribute('aria-busy')).toBe('true')
  })

  it('reserves the delta line and the sparkline while loading, so the tile keeps its loaded shape', () => {
    const skeletons = (props: Record<string, unknown>) => {
      const view = mount({ loading: true, ...props })
      const count = view
        .getByTestId('stat-tile')
        .querySelectorAll('[data-testid="stat-tile__loading"], [data-testid="skeleton"]').length
      view.unmount()
      return count
    }
    expect(skeletons({})).toBe(1)
    expect(skeletons({ deltaLabel: 'vs last week' })).toBe(2)
    const view = mount({ loading: true, deltaLabel: 'vs last week', trend: [1, 2, 3] })
    expect(view.getByTestId('stat-tile__empty')).toHaveAttribute('data-band', 'loading')
    expect(view.getByTestId('stat-tile__empty')).toHaveAttribute('data-band-shown')
    expect(view.queryByTestId('stat-tile__sparkline')).toBeNull()
  })

  it('has no a11y violations with and without a delta', async () => {
    for (const props of [
      {},
      { delta: -3.2, unit: 'ms', trend: [3, 2, 1] },
      { value: null },
      { error: 'The request timed out.' },
      { loading: true }
    ]) {
      const view = mount(props)
      await expectNoA11yViolations(view.container)
      view.unmount()
    }
  })

  describe('on devices', () => {
    it('is a named container that tightens its padding in a very narrow tile', () => {
      const view = mount()
      const root = view.getByTestId('stat-tile')

      expect(root.className).toContain('@container/stat-tile')
      expect(root.firstElementChild?.className).toContain('@max-3xs/stat-tile:p-(--spacing-sm)')
    })
  })

  it('keeps the figure, its unit and the signed delta in left-to-right order under rtl', () => {
    const view = render({
      render: () =>
        h('div', { dir: 'rtl' }, [
          h(StatTile, { label: 'Data transferred', value: 110, unit: 'GB', delta: 10.5 })
        ])
    })
    const run = view.getByTestId('stat-tile__value').closest('[dir]')
    expect(run?.getAttribute('dir')).toBe('ltr')
    expect(run?.contains(view.getByTestId('stat-tile__unit'))).toBe(true)
    const signed = view.getByTestId('stat-tile__delta-tag').querySelector('[dir="ltr"]')
    expect(signed?.textContent).toMatch(/^\+10\.5/)
  })

  it('shows the failed load of the Error example with and without a trend', async () => {
    const view = render(ErrorExample)
    const [plain, charted] = view.getAllByTestId('stat-tile')
    for (const tile of [plain, charted]) {
      expect(tile?.textContent).toContain('Could not load. The metrics service timed out.')
      expect(tile?.textContent).not.toContain('No Data')
    }
    expect(plain?.querySelector('[data-testid="stat-tile__error-label"]')).not.toBeNull()
    expect(charted?.querySelector('[data-testid="stat-tile__sparkline"]')).toBeNull()
    expect(charted?.querySelector('[data-testid="stat-tile__empty"]')?.textContent).toContain(
      'Could Not Load'
    )
    await expectNoA11yViolations(view.container)
  })

  describe('StatTile misplaced inside a ChartCard', () => {
    it('still draws one frame: the card owns it (A5-F05-4 keeps tiles out of cards)', () => {
      const view = render({
        render: () =>
          h(ChartCard, null, {
            default: () =>
              h(
                ChartCard.Content,
                { padded: false },
                { default: () => h(StatTile, { label: 'Requests', value: 1 }) }
              )
          })
      })
      const tiles = view.getAllByTestId('stat-tile')
      expect(tiles.length).toBeGreaterThan(0)
      for (const tile of tiles) expect(tile.hasAttribute('data-carded')).toBe(true)
      const alone = render(StatTile, { props: { label: 'Requests', value: 1 } })
      expect(alone.getAllByTestId('stat-tile').at(-1)?.hasAttribute('data-carded')).toBe(false)
    })
  })

  it.each([
    ['Default', Default, 'mono'],
    ['Sans', Sans, 'sans']
  ] as const)('renders the %s example in its variant', (_name, example, variant) => {
    expect(render(example).getByTestId('stat-tile')).toHaveAttribute('data-variant', variant)
  })

  it.each([
    ['Default', Default, 'bad', 'danger'],
    ['GoodDelta', GoodDelta, 'good', 'success'],
    ['FlatDelta', FlatDelta, 'flat', 'neutral']
  ] as const)('renders the %s example with a %s delta', (_name, example, trend, severity) => {
    const view = render(example)
    const tag = view.getByTestId('stat-tile__delta-tag')
    expect(tag.getAttribute('data-trend')).toBe(trend)
    expect(tag.getAttribute('data-severity')).toBe(severity)
  })

  it('renders the WithoutDelta example with the figure alone', () => {
    const view = render(WithoutDelta)
    expect(view.queryByTestId('stat-tile__delta')).toBeNull()
    expect(view.queryByTestId('stat-tile__empty')).toBeNull()
  })

  it('renders the Loading example busy, with Skeleton lines', () => {
    const root = render(Loading).getByTestId('stat-tile')
    expect(root).toHaveAttribute('data-loading')
    expect(root).toHaveAttribute('aria-busy', 'true')
  })

  it('renders the Empty example as a dash, the charted tile over the No Data band', () => {
    const view = render(Empty)
    const values = view.getAllByTestId('stat-tile__value').map((el) => el.textContent?.trim())
    expect(values).toEqual(['–', '–'])
    expect(view.getAllByTestId('stat-tile__empty')).toHaveLength(1)
    expect(view.getByTestId('stat-tile__empty')).toHaveAttribute('data-band', 'no-data')
  })

  it('renders the NotEnoughData example with the Not Enough Data band', () => {
    const view = render(NotEnoughData)
    expect(view.getByTestId('stat-tile__empty')).toHaveAttribute('data-band', 'not-enough-data')
    expect(view.getByTestId('stat-tile__empty-label').textContent).toContain('Not Enough Data')
  })

  it('counts the CountUp example to the new value when Refresh is pressed', async () => {
    const view = render(CountUp)
    await fireEvent.click(view.getByRole('button', { name: 'Refresh' }))
    await vi.waitFor(() => expect(view.getByText(/52\.4K/, { selector: '.sr-only' })).toBeTruthy())
  })
})
