import '../../../test/reflow.css'

import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'

import SansExample from '../../../../examples/stat-tile/sans.vue'
import BesideCardExample from '../../../../examples/stat-tile-group/beside-card.vue'
import DefaultExample from '../../../../examples/stat-tile-group/default.vue'
import MissingDataExample from '../../../../examples/stat-tile-group/missing-data.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import StatTile from '../stat-tile/stat-tile.vue'
import StatTileGroup from './stat-tile-group.vue'

const Strip = (props: Record<string, unknown> = {}) =>
  defineComponent({
    setup: () => () =>
      h(StatTileGroup, props, {
        default: () => [
          h(StatTile, { label: 'Data transferred', value: 842, unit: 'GB', delta: 12.4 }),
          h(StatTile, { label: 'Requests / second', value: 1240, unit: '/s', delta: 3.8 })
        ]
      })
  })

describe('StatTileGroup', () => {
  it.each([
    [600, 3, true],
    [600, 4, false],
    [1000, 3, false]
  ])(
    'at %ipx with %i cells, lets an odd last cell span both columns (%s)',
    async (width, count, spans) => {
      const view = render(
        defineComponent({
          setup: () => () =>
            h('div', { style: `width: ${width}px` }, [
              h(StatTileGroup, null, {
                default: () =>
                  Array.from({ length: count }, (_, index) =>
                    h(StatTile, {
                      label: `Metric ${index}`,
                      value: index,
                      'data-testid': `t${index}`
                    })
                  )
              })
            ])
        })
      )
      const group = view.getByTestId('stat-tile-group').getBoundingClientRect()
      const last = view.getByTestId(`t${count - 1}`).getBoundingClientRect()
      const first = view.getByTestId('t0').getBoundingClientRect()
      if (spans) expect(last.width).toBeGreaterThan(group.width - 4)
      else expect(Math.abs(last.width - first.width)).toBeLessThan(2)
    }
  )

  it('gives a tile with no trend a placeholder band the row shows when a sibling draws one', () => {
    const view = render(
      defineComponent({
        setup: () => () =>
          h(StatTileGroup, null, {
            default: () => [
              h(StatTile, { label: 'Transactions', value: 15300, trend: [1, 3, 2, 5] }),
              h(StatTile, { label: 'Cautioned', value: 0, 'data-testid': 'cautioned' })
            ]
          })
      })
    )
    expect(view.getByTestId('stat-tile-group').className).toContain('group/stat-tile-group')
    const band = view.getByTestId('cautioned__empty')
    expect(band).toHaveAttribute('data-band', 'not-enough-data')
    expect(band).not.toHaveAttribute('data-band-shown')
    expect(band).toHaveAttribute('data-band-row')
    expect(view.getByTestId('stat-tile__sparkline')).toHaveAttribute('data-band-shown')
  })

  it.each([
    ['on its band when a sibling draws one', [1, 3, 2, 5], 0],
    ['beside the figure when no cell draws a band', [], 1]
  ])('marks a failed tile with no trend once, %s', (_name, trend, beside) => {
    const view = render(
      defineComponent({
        setup: () => () =>
          h(StatTileGroup, null, {
            default: () => [
              h(StatTile, { label: 'Transactions', value: 15300, trend }),
              h(StatTile, { label: 'Users', error: 'Timed out', 'data-testid': 'users' })
            ]
          })
      })
    )
    expect(view.queryAllByTestId('users__error-label')).toHaveLength(beside)
    expect(view.getByTestId('users__empty').hasAttribute('data-band-row')).toBe(beside === 0)
    expect(view.getByTestId('users__empty-label').textContent).toContain('Could Not Load')
  })

  it('renders the fallback data-testid and lets a consumer override it', () => {
    const fallback = render(Strip())
    expect(fallback.getByTestId('stat-tile-group')).toBeTruthy()
    expect(fallback.getByTestId('stat-tile-group__cells')).toBeTruthy()
    fallback.unmount()
    const custom = render(Strip({ 'data-testid': 'usage' }))
    expect(custom.getByTestId('usage')).toBeTruthy()
    expect(custom.getByTestId('usage__cells')).toBeTruthy()
  })

  it('is a group, named by ariaLabel when set', () => {
    const unnamed = render(Strip())
    const root = unnamed.getByTestId('stat-tile-group')
    expect(root).not.toHaveAttribute('aria-label')
    unnamed.unmount()
    const named = render(Strip({ ariaLabel: 'Usage' }))
    expect(named.getByRole('group', { name: 'Usage' })).toBeTruthy()
  })

  it('turns every StatTile inside it into a grouped cell, in slot order', () => {
    const view = render(Strip())
    const cells = view.getAllByTestId('stat-tile')
    expect(cells).toHaveLength(2)
    for (const cell of cells) expect(cell).toHaveAttribute('data-grouped')
    expect(
      cells.map(
        (cell) => cell.getAttribute('role') === 'group' && cell.getAttribute('aria-labelledby')
      )
    ).toEqual([expect.any(String), expect.any(String)])
    expect(view.queryAllByRole('region')).toHaveLength(0)
    expect(cells[0].textContent).toContain('Data transferred')
    expect(cells[1].textContent).toContain('Requests / second')
  })

  it('keeps each cell named and its delta readable', () => {
    const view = render(Strip())
    const [first] = view.getAllByTestId('stat-tile__delta-tag')
    expect(first.textContent).toContain('+12.4%')
    expect(view.getByRole('group', { name: 'Data transferred' })).toBeTruthy()
  })

  it('renders the Default example as four grouped cells under dir="rtl"', () => {
    const InRtl = defineComponent({
      setup: () => () => h('div', { dir: 'rtl' }, [h(DefaultExample)])
    })
    const view = render(InRtl)
    expect(view.getByRole('group', { name: 'Usage' })).toBeTruthy()
    const cells = view.getAllByTestId('stat-tile')
    expect(cells).toHaveLength(4)
    for (const cell of cells) expect(cell).toHaveAttribute('data-grouped')
  })

  it('has no axe violations in the Default example and the StatTile Sans example', async () => {
    const strip = render(DefaultExample)
    await expectNoA11yViolations(strip.container)
    strip.unmount()
    const sans = render(SansExample)
    await expectNoA11yViolations(sans.container)
  })

  it('renders the BesideCard example: the strip and its neighbour card share one row', async () => {
    const view = render(BesideCardExample)
    const group = view.getByRole('group', { name: 'Usage' })
    expect(group.parentElement).toBe(view.getByTestId('card').parentElement)
    expect(view.getAllByTestId('stat-tile')).toHaveLength(4)
    await expectNoA11yViolations(view.container)
  })

  it.each([
    ['default', DefaultExample],
    ['beside-card', BesideCardExample]
  ])('reads a falling Data offload as worse in the %s example', (_name, example) => {
    const view = render(example)
    const tile = view
      .getAllByTestId('stat-tile')
      .find((el) => el.textContent?.includes('Data offload'))!
    expect(tile.querySelector('[data-trend]')?.getAttribute('data-trend')).toBe('bad')
  })

  it('renders the MissingData example with a labelled placeholder band in every cell without history', () => {
    const view = render(MissingDataExample)
    const bands = view
      .getAllByTestId('stat-tile__empty')
      .map((band) => band.getAttribute('data-band'))
    expect(bands).toEqual(expect.arrayContaining(['not-enough-data', 'no-data', 'error']))
    expect(view.getAllByTestId('stat-tile__sparkline')).toHaveLength(2)
  })
})
