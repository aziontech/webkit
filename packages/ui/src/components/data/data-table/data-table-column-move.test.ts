import { cleanup, fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { defineComponent, h, ref } from 'vue'

import ColumnLines from '../../../../examples/data-table/column-lines.vue'
import MovableColumns from '../../../../examples/data-table/movable-columns.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { hostable } from '../../../test/hostable'
import { LOCALES } from '../../../test/locales'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import type { TableColumn } from '../table/injection-key'
import DataTableRoot from './data-table.vue'

const DataTable = hostable(DataTableRoot)

type Row = { id: string; name: string; status: string; region: string; owner: string }
type Move = { id: string; from: number; to: number; order: string[] }

const rows: Row[] = [
  { id: 'a', name: 'Alpha', status: 'Active', region: 'East', owner: 'Jane Doe' },
  { id: 'b', name: 'Bravo', status: 'Paused', region: 'West', owner: 'John Smith' }
]

const seedColumns = (): TableColumn[] => [
  { accessorKey: 'name', header: 'Name', frozen: 'start', width: 160, movable: true },
  { accessorKey: 'status', header: 'Status', movable: true, sortable: true },
  { accessorKey: 'region', header: 'Region', movable: true },
  { accessorKey: 'owner', header: 'Owner', movable: true },
  { id: 'actions', header: '', type: 'action', movable: true }
]

const headIds = (): string[] =>
  Array.from(document.querySelectorAll<HTMLElement>('th[data-column-id]')).map(
    (head) => head.getAttribute('data-column-id') ?? ''
  )
const headOf = (id: string): HTMLElement =>
  document.querySelector<HTMLElement>(`th[data-column-id="${id}"]`) as HTMLElement
const gripOf = (id: string): HTMLElement | null =>
  headOf(id).querySelector<HTMLElement>('[data-column-grip]')
const firstRowText = (): string[] =>
  Array.from(document.querySelectorAll('tbody tr')[0]?.children ?? []).map(
    (cell) => cell.textContent?.trim() ?? ''
  )
const announced = (): string => document.querySelector('[data-azion-announcer]')?.textContent ?? ''

const pointer = (type: string, clientX: number, pointerType = 'mouse'): PointerEvent =>
  new PointerEvent(type, {
    bubbles: true,
    cancelable: true,
    button: 0,
    buttons: type === 'pointerup' ? 0 : 1,
    clientX,
    pointerType
  })
const press = async (grip: HTMLElement, clientX: number): Promise<void> => {
  grip.dispatchEvent(pointer('pointerdown', clientX))
  await waitFor(() => expect(document.body.style.userSelect).toBe('none'))
}
const centerOf = (el: HTMLElement): number => {
  const box = el.getBoundingClientRect()
  return box.left + box.width / 2
}

const mountTable = (extra: Record<string, unknown> = {}) => {
  const columns = ref<TableColumn[]>(seedColumns())
  const sorting = ref<{ id: string; desc: boolean }[]>([])
  const moves: Move[] = []
  const Host = defineComponent({
    setup: () => () =>
      h(DataTable, {
        data: rows,
        columns: columns.value,
        rowKey: 'id',
        stackable: false,
        sorting: sorting.value,
        'onUpdate:sorting': (next: { id: string; desc: boolean }[]) => (sorting.value = next),
        onColumnMove: (_event: Event, column: Move) => moves.push(column),
        ...extra
      })
  })
  const view = render(Host)
  return { view, columns, sorting, moves }
}

beforeAll(async () => {
  mountTable()
  await waitFor(() => expect(gripOf('status')).not.toBeNull())
  cleanup()
})

afterEach(() => {
  cleanup()
  document.documentElement.removeAttribute('dir')
  document.querySelector('[data-azion-announcer]')?.replaceChildren()
})

describe('DataTable', () => {
  describe('movable columns', () => {
    it('draws a named grip on movable columns only, never on a frozen or action column', () => {
      mountTable()
      expect(gripOf('name')).toBeNull()
      expect(gripOf('actions')).toBeNull()
      const grip = gripOf('status') as HTMLElement
      expect(grip.tagName).toBe('BUTTON')
      expect(grip).toHaveAccessibleName('Move Status')
      expect(grip).toHaveAccessibleDescription(
        'Drag, click for the move menu, or press Arrow Left or Arrow Right to move.'
      )
      expect(headOf('status').getAttribute('data-movable')).toBe('true')
      expect(headOf('name').hasAttribute('data-movable')).toBe(false)
    })

    it('draws no grip while a column does not set movable', () => {
      mountTable({ columns: [{ accessorKey: 'name', header: 'Name' }] })
      expect(document.querySelector('[data-column-grip]')).toBeNull()
    })

    it('moves a column one place with Arrow Right, keeps focus on its grip and announces it', async () => {
      const { moves } = mountTable()
      const grip = gripOf('status') as HTMLElement
      grip.focus()
      await fireEvent.keyDown(grip, { key: 'ArrowRight' })
      await waitFor(() =>
        expect(headIds()).toEqual(['name', 'region', 'status', 'owner', 'actions'])
      )
      expect(firstRowText().slice(0, 4)).toEqual(['Alpha', 'East', 'Active', 'Jane Doe'])
      expect(moves).toEqual([
        { id: 'status', from: 1, to: 2, order: ['name', 'region', 'status', 'owner', 'actions'] }
      ])
      await waitFor(() => expect(document.activeElement).toBe(gripOf('status')))
      expect(announced()).toBe('Moved Status to position 3 of 5.')
    })

    it('stops at the ends of the run of movable columns', async () => {
      const { moves } = mountTable()
      await fireEvent.keyDown(gripOf('status') as HTMLElement, { key: 'ArrowLeft' })
      await fireEvent.keyDown(gripOf('owner') as HTMLElement, { key: 'ArrowRight' })
      expect(moves).toEqual([])
      expect(headIds()).toEqual(['name', 'status', 'region', 'owner', 'actions'])
    })

    it('moves to the first and last place of the run with Home and End', async () => {
      const { moves } = mountTable()
      await fireEvent.keyDown(gripOf('owner') as HTMLElement, { key: 'Home' })
      await waitFor(() =>
        expect(headIds()).toEqual(['name', 'owner', 'status', 'region', 'actions'])
      )
      await fireEvent.keyDown(gripOf('owner') as HTMLElement, { key: 'End' })
      await waitFor(() =>
        expect(headIds()).toEqual(['name', 'status', 'region', 'owner', 'actions'])
      )
      expect(moves.map((move) => [move.from, move.to])).toEqual([
        [3, 1],
        [1, 3]
      ])
    })

    it('reads Arrow Left as the inline end under rtl', async () => {
      document.documentElement.setAttribute('dir', 'rtl')
      mountTable()
      await fireEvent.keyDown(gripOf('status') as HTMLElement, { key: 'ArrowLeft' })
      await waitFor(() =>
        expect(headIds()).toEqual(['name', 'region', 'status', 'owner', 'actions'])
      )
    })

    it('does not sort when the grip is clicked', async () => {
      const { sorting } = mountTable()
      await fireEvent.click(gripOf('status') as HTMLElement)
      expect(sorting.value).toEqual([])
    })

    it('lifts the column on a drag, drops it past its neighbour and emits the new order', async () => {
      const { moves, sorting } = mountTable()
      const grip = gripOf('status') as HTMLElement
      const table = grip.closest('table') as HTMLElement
      const start = centerOf(grip)
      await press(grip, start)
      const travel = centerOf(headOf('region')) - centerOf(headOf('status')) + 2
      window.dispatchEvent(pointer('pointermove', start + 2))
      expect(table.hasAttribute('data-column-drag')).toBe(false)
      window.dispatchEvent(pointer('pointermove', start + travel))
      expect(table.hasAttribute('data-column-drag')).toBe(true)
      expect(headOf('status').hasAttribute('data-column-dragging')).toBe(true)
      expect(document.querySelectorAll('td[data-column-dragging]').length).toBe(rows.length)
      expect(headOf('region').hasAttribute('data-column-shift')).toBe(true)
      const slot = document.querySelector('[data-column-slot]') as HTMLElement
      expect(slot.getAttribute('aria-hidden')).toBe('true')
      window.dispatchEvent(pointer('pointerup', start + travel))
      await waitFor(() =>
        expect(headIds()).toEqual(['name', 'region', 'status', 'owner', 'actions'])
      )
      await waitFor(() => expect(table.hasAttribute('data-column-drag')).toBe(false))
      expect(document.querySelector('[data-column-slot]')).toBeNull()
      expect(document.querySelector('[data-column-dragging], [data-column-shift]')).toBeNull()
      expect(headOf('status').style.translate).toBe('')
      expect(moves.map((move) => [move.id, move.from, move.to])).toEqual([['status', 1, 2]])
      expect(announced()).toBe('Moved Status to position 3 of 5.')
      await new Promise((resolve) => setTimeout(resolve, 0))
      await fireEvent.click(headOf('status'))
      expect(sorting.value).toEqual([{ id: 'status', desc: false }])
    })

    it('swallows the click that ends a drag, so the drop never sorts', async () => {
      const { sorting } = mountTable()
      const grip = gripOf('status') as HTMLElement
      const start = centerOf(grip)
      await press(grip, start)
      window.dispatchEvent(pointer('pointermove', start + 40))
      window.dispatchEvent(pointer('pointerup', start + 40))
      headOf('status').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
      await waitFor(() =>
        expect((grip.closest('table') as HTMLElement).hasAttribute('data-column-drag')).toBe(false)
      )
      expect(sorting.value).toEqual([])
    })

    it('returns the column and announces the cancel on Escape', async () => {
      const { moves } = mountTable()
      const grip = gripOf('status') as HTMLElement
      const table = grip.closest('table') as HTMLElement
      const start = centerOf(grip)
      await press(grip, start)
      window.dispatchEvent(pointer('pointermove', start + 400))
      expect(table.hasAttribute('data-column-drag')).toBe(true)
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
      await waitFor(() => expect(table.hasAttribute('data-column-drag')).toBe(false))
      expect(moves).toEqual([])
      expect(headIds()).toEqual(['name', 'status', 'region', 'owner', 'actions'])
      expect(announced()).toBe('Move cancelled.')
    })

    it('never starts a drag from a touch', () => {
      mountTable()
      const grip = gripOf('status') as HTMLElement
      const start = centerOf(grip)
      grip.dispatchEvent(pointer('pointerdown', start, 'touch'))
      window.dispatchEvent(pointer('pointermove', start + 200, 'touch'))
      expect((grip.closest('table') as HTMLElement).hasAttribute('data-column-drag')).toBe(false)
    })

    it('follows columns again once the app passes another order', async () => {
      const { columns } = mountTable()
      await fireEvent.keyDown(gripOf('status') as HTMLElement, { key: 'End' })
      await waitFor(() =>
        expect(headIds()).toEqual(['name', 'region', 'owner', 'status', 'actions'])
      )
      const [name, status, region, owner, actions] = seedColumns()
      columns.value = [name, owner, region, status, actions] as TableColumn[]
      await waitFor(() =>
        expect(headIds()).toEqual(['name', 'owner', 'region', 'status', 'actions'])
      )
    })

    it('names the grip and announces the move in the active locale', async () => {
      render(
        defineComponent({
          setup: () => () =>
            h(
              ConfigProvider,
              { locale: 'pt-BR', catalogs: LOCALES },
              { default: () => h(DataTable, { data: rows, columns: seedColumns(), rowKey: 'id' }) }
            )
        })
      )
      const grip = gripOf('status') as HTMLElement
      expect(grip).toHaveAccessibleName('Mover Status')
      await fireEvent.keyDown(grip, { key: 'ArrowRight' })
      await waitFor(() => expect(announced()).toBe('Status movida para a posição 3 de 5.'))
    })
  })

  describe('divided columns', () => {
    const dividedOf = (selector: string): boolean[] =>
      Array.from(document.querySelectorAll<HTMLElement>(selector)).map((cell) =>
        cell.hasAttribute('data-divided')
      )

    it('rules the header and every row of a divided column, and the selection cells beside them', () => {
      mountTable({
        selectable: true,
        columns: [
          { accessorKey: 'name', header: 'Name', divided: true },
          { accessorKey: 'status', header: 'Status' },
          { id: 'actions', header: '', type: 'action' }
        ]
      })
      expect(dividedOf('thead th')).toEqual([true, true, false, false])
      expect(dividedOf('tbody tr:first-child td')).toEqual([true, true, false, false])
    })

    it('rules every column of the Column Lines example and has no a11y violations', async () => {
      const { container } = render(ColumnLines)
      expect(dividedOf('thead th')).toEqual([true, true, true, true])
      expect(dividedOf('tbody tr:first-child td')).toEqual([true, true, true, true])
      await expectNoA11yViolations(container)
    })

    it('draws no column line while no column sets divided', () => {
      mountTable({ selectable: true })
      expect(document.querySelector('[data-divided]')).toBeNull()
    })
  })

  describe('Movable Columns example', () => {
    it('passes the dropped order back through columns and has no a11y violations', async () => {
      const { container } = render(MovableColumns)
      expect(gripOf('name')).toBeNull()
      await fireEvent.keyDown(gripOf('status') as HTMLElement, { key: 'ArrowRight' })
      await waitFor(() => expect(headIds()).toEqual(['name', 'id', 'status', 'editor', 'modified']))
      expect(container.textContent).toContain(
        'Column order: Name, ID, Status, Last Editor, Last Modified'
      )
      await expectNoA11yViolations(container)
    })
  })
})
