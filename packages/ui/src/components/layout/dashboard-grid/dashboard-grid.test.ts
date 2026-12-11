import '../../../test/reflow.css'

import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import Default from '../../../../examples/dashboard-grid/default.vue'
import Editing from '../../../../examples/dashboard-grid/editing.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import ChartCard, {
  ChartCardContent,
  ChartCardDragHandle,
  ChartCardHeader,
  ChartCardResizeHandle,
  ChartCardTitle
} from '../../chart/chart-card/index'
import ConfigProvider from '../config-provider/config-provider.vue'
import DashboardGrid, {
  DashboardGridItem,
  type DashboardGridLayoutItem,
  useDashboardGridContext
} from './index'

const titles: Record<string, string> = {
  requests: 'Requests',
  regions: 'Regions',
  errors: 'Errors'
}

const initial = (): DashboardGridLayoutItem[] => [
  { id: 'requests', span: 8 },
  { id: 'regions', span: 4 },
  { id: 'errors', span: 6, height: 400 }
]

function mount(props: Record<string, unknown> = {}, start = initial()) {
  const layout = ref<DashboardGridLayoutItem[]>(start)
  const moves: unknown[] = []
  const resizes: unknown[] = []
  const triggers: Event[] = []
  const board = () =>
    h(
      DashboardGrid,
      {
        layout: layout.value,
        'onUpdate:layout': (next: DashboardGridLayoutItem[]) => {
          layout.value = next
        },
        onItemMove: (event: Event, payload: unknown) => {
          triggers.push(event)
          moves.push(payload)
        },
        onItemResize: (event: Event, payload: unknown) => {
          triggers.push(event)
          resizes.push(payload)
        },
        style: 'width: 1200px',
        ...props
      },
      {
        default: () =>
          layout.value.map((item) =>
            h(
              DashboardGridItem,
              { key: item.id, itemId: item.id, label: titles[item.id] },
              {
                default: () =>
                  h(ChartCard, null, {
                    default: () => [
                      h(ChartCardHeader, null, {
                        default: () => [
                          h(ChartCardDragHandle, { 'data-testid': `drag-${item.id}` }),
                          h(ChartCardTitle, null, { default: () => titles[item.id] })
                        ]
                      }),
                      h(ChartCardContent, null, { default: () => 'Plot' }),
                      h(ChartCardResizeHandle, { 'data-testid': `resize-${item.id}` })
                    ]
                  })
              }
            )
          )
      }
    )
  const view = render({ render: board })
  return { view, layout, moves, resizes, triggers }
}

const order = (layout: { value: DashboardGridLayoutItem[] }) => layout.value.map((item) => item.id)

const spoken = () => document.querySelector('[data-azion-announcer]')?.textContent?.trim()

describe('DashboardGrid', () => {
  it('attaches Item to the root for dot notation', () => {
    expect(DashboardGrid.Item).toBe(DashboardGridItem)
  })

  it('renders a named list with one item per entry and the fallback test ids', () => {
    const { view } = mount()
    const grid = view.getByTestId('dashboard-grid__grid')
    expect(grid.tagName).toBe('UL')
    expect(grid.getAttribute('aria-label')).toBe('Dashboard')
    expect(view.getAllByTestId('dashboard-grid-item')).toHaveLength(3)
    expect(view.getByTestId('dashboard-grid').className).toContain('@container/dashboard-grid')
    expect(view.getByTestId('dashboard-grid').getAttribute('data-slot')).toBe('dashboard-grid')
  })

  it('hides the handles until editing', async () => {
    const { view } = mount()
    expect(view.queryByTestId('drag-requests')).toBeNull()
    expect(view.queryByTestId('resize-requests')).toBeNull()
    view.unmount()
    const editing = mount({ editing: true })
    expect(editing.view.getByTestId('drag-requests')).toBeTruthy()
    expect(editing.view.getByTestId('dashboard-grid').hasAttribute('data-editing')).toBe(true)
  })

  it('sizes each item from its layout entry', () => {
    const { view } = mount()
    const [first, , third] = view.getAllByTestId('dashboard-grid-item')
    expect(first?.style.getPropertyValue('--dashboard-grid-item-span')).toBe('8')
    expect(third?.style.getPropertyValue('--dashboard-grid-item-height')).toBe('400px')
    expect(first?.offsetWidth).toBeGreaterThan(700)
  })

  it('moves an item from the keyboard, keeps focus on its handle and announces it', async () => {
    const { view, layout, moves, triggers } = mount({ editing: true })
    const handle = view.getByTestId('drag-requests')
    handle.focus()
    await fireEvent.keyDown(handle, { key: 'ArrowDown' })
    await nextTick()
    await nextTick()
    expect(order(layout)).toEqual(['regions', 'requests', 'errors'])
    expect(document.activeElement).toBe(view.getByTestId('drag-requests'))
    expect(spoken()).toBe('Requests moved to position 2 of 3.')
    expect(moves).toEqual([{ id: 'requests', from: 0, to: 1 }])
    expect(triggers[0]).toBeInstanceOf(KeyboardEvent)
    await fireEvent.keyDown(view.getByTestId('drag-requests'), { key: 'ArrowUp' })
    await fireEvent.keyDown(view.getByTestId('drag-requests'), { key: 'ArrowUp' })
    expect(order(layout)).toEqual(['requests', 'regions', 'errors'])
  })

  it('mirrors the arrow keys under rtl', async () => {
    const layout = ref<DashboardGridLayoutItem[]>(initial())
    const view = render({
      render: () =>
        h(
          ConfigProvider,
          { dir: 'rtl' },
          {
            default: () =>
              h(
                DashboardGrid,
                {
                  editing: true,
                  layout: layout.value,
                  'onUpdate:layout': (next: DashboardGridLayoutItem[]) => {
                    layout.value = next
                  }
                },
                {
                  default: () =>
                    layout.value.map((item) =>
                      h(
                        DashboardGridItem,
                        { key: item.id, itemId: item.id, label: titles[item.id] },
                        {
                          default: () =>
                            h(ChartCard, null, {
                              default: () => [
                                h(ChartCardHeader, null, {
                                  default: () => [
                                    h(ChartCardDragHandle, { 'data-testid': `drag-${item.id}` }),
                                    h(ChartCardTitle, null, { default: () => titles[item.id] })
                                  ]
                                })
                              ]
                            })
                        }
                      )
                    )
                }
              )
          }
        )
    })
    await fireEvent.keyDown(view.getByTestId('drag-requests'), { key: 'ArrowLeft' })
    expect(order(layout)).toEqual(['regions', 'requests', 'errors'])
  })

  it('resizes from the corner within the board bounds and announces it', async () => {
    const { view, layout, resizes } = mount({ editing: true, maxSpan: 10, minHeight: 280 })
    const corner = view.getByTestId('resize-requests')
    await fireEvent.keyDown(corner, { key: 'ArrowRight' })
    expect(layout.value[0]?.span).toBe(9)
    await fireEvent.keyDown(corner, { key: 'End' })
    await fireEvent.keyDown(corner, { key: 'ArrowRight' })
    expect(layout.value[0]?.span).toBe(10)
    expect(corner.getAttribute('aria-valuemax')).toBe('10')
    await fireEvent.keyDown(corner, { key: 'Home' })
    expect(layout.value[0]?.span).toBe(3)
    expect(spoken()).toBe('Requests resized to 3 of 12 columns.')
    const errors = view.getByTestId('resize-errors')
    await fireEvent.keyDown(errors, { key: 'ArrowUp' })
    await fireEvent.keyDown(errors, { key: 'ArrowUp' })
    await fireEvent.keyDown(errors, { key: 'ArrowUp' })
    await fireEvent.keyDown(errors, { key: 'ArrowUp' })
    await fireEvent.keyDown(errors, { key: 'ArrowUp' })
    await fireEvent.keyDown(errors, { key: 'ArrowUp' })
    expect(layout.value[2]?.height).toBe(280)
    expect(spoken()).toBe('Errors resized to 6 of 12 columns, 280 pixels tall.')
    expect(resizes.at(-1)).toEqual({ id: 'errors', span: 6, height: 280 })
  })

  it('reorders when a dragged card is dropped on another item', async () => {
    const { view, layout } = mount({ editing: true })
    const [first, , third] = view.getAllByTestId('dashboard-grid-item')
    await fireEvent.pointerDown(view.getByTestId('drag-requests'))
    const card = first?.querySelector('[data-testid="chart-card"]') as HTMLElement
    await fireEvent.dragStart(card)
    await fireEvent.dragOver(third as HTMLElement)
    expect(third?.hasAttribute('data-over')).toBe(true)
    expect(first?.hasAttribute('data-over')).toBe(false)
    await fireEvent.drop(third as HTMLElement)
    await fireEvent.dragEnd(card)
    expect(order(layout)).toEqual(['regions', 'errors', 'requests'])
  })

  it('ignores a drop when nothing is being dragged', async () => {
    const { view, layout } = mount({ editing: true })
    const [, second] = view.getAllByTestId('dashboard-grid-item')
    await fireEvent.drop(second as HTMLElement)
    expect(order(layout)).toEqual(['requests', 'regions', 'errors'])
  })

  it('lays out its columns in a wide container and collapses to one in a narrow one', () => {
    const wide = mount().view.getByTestId('dashboard-grid__grid')
    expect(getComputedStyle(wide).gridTemplateColumns.split(' ')).toHaveLength(12)
    const { view } = mount({ style: 'width: 360px' })
    const grid = view.getAllByTestId('dashboard-grid__grid').at(-1)!
    expect(getComputedStyle(grid).gridTemplateColumns.split(' ')).toHaveLength(1)
  })

  it('exports its context so an app can write its own part', () => {
    const EditingBadge = defineComponent({
      setup() {
        const board = useDashboardGridContext()
        return () => h('span', { 'data-testid': 'editing-badge' }, String(board.editing.value))
      }
    })
    expect(DashboardGrid.Item).toBe(DashboardGridItem)
    const view = render(() =>
      h(DashboardGrid, { layout: [], editing: true }, { default: () => h(EditingBadge) })
    )
    expect(view.getByTestId('editing-badge').textContent).toBe('true')
  })

  it('throws when an item renders outside a board', () => {
    expect(() => render(DashboardGridItem, { props: { itemId: 'x' } })).toThrow(
      'useDashboardGridContext must be used within <DashboardGrid>.'
    )
  })

  it('has no a11y violations, read-only and editing', async () => {
    for (const props of [{}, { editing: true }]) {
      const { view } = mount(props)
      await expectNoA11yViolations(view.container)
      view.unmount()
    }
  })

  it('the default example draws one frame per widget, never a card inside a card', async () => {
    const view = render(Default)
    await nextTick()
    const framed = (el: Element) => {
      const style = getComputedStyle(el)
      return parseFloat(style.borderTopWidth) > 0 && parseFloat(style.borderBottomWidth) > 0
    }
    const items = view.container.querySelectorAll('[data-testid="dashboard-grid-item"]')
    expect(items.length).toBeGreaterThan(0)
    for (const item of items) {
      const width = item.getBoundingClientRect().width
      const frames = [item, ...item.querySelectorAll('*')]
        .filter(framed)
        .filter((el) => el.getBoundingClientRect().width >= width * 0.8)
      expect(frames).toHaveLength(1)
    }
  })

  it.each([
    [390, false],
    [1280, true]
  ])('shows the editing span badge at %ipx only where spans apply', (width, visible) => {
    const box = document.body.appendChild(document.createElement('div'))
    box.style.width = `${width}px`
    const view = render(Editing, { container: box })
    expect(view.getByRole('button', { name: 'Done' })).toBeTruthy()
    const badges = view.getAllByText(/\d+\/12/)
    expect(badges.length).toBeGreaterThan(0)
    for (const badge of badges) expect(badge.checkVisibility()).toBe(visible)
    box.remove()
  })
})
