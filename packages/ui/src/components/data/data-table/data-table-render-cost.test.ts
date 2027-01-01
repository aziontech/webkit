import '../../../test/reflow.css'

import { render } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { h, nextTick, reactive, type VNodeChild } from 'vue'

import { hostable } from '../../../test/hostable'
import type { TableColumn } from '../table/injection-key'
import DataTableRoot from './data-table.vue'

const DataTable = hostable(DataTableRoot)

const ROWS = Array.from({ length: 20 }, (_, i) => ({
  id: `w${i}`,
  name: `Workload ${i}`,
  domains: 20 - i,
  region: `Region ${i % 3}`
}))

const columnsOf = (region: Partial<TableColumn> = {}): TableColumn[] => [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'domains', header: 'Domains', align: 'end' },
  { id: 'region', accessorKey: 'region', header: 'Region', ...region }
]

const frame = (): Promise<void> => new Promise((done) => requestAnimationFrame(() => done()))

const settle = async (): Promise<void> => {
  for (let i = 0; i < 4; i++) {
    await nextTick()
    await frame()
  }
}

type CellScope = { value: unknown }
type NameCell = (scope: CellScope) => VNodeChild

const mount = async (props: Record<string, unknown> = {}, nameCell?: NameCell) => {
  const updated: string[] = []
  const state = reactive<{ props: Record<string, unknown>; slots: Record<string, unknown> }>({
    props: { data: ROWS, columns: columnsOf(), ...props },
    slots: nameCell ? { 'cell-name': nameCell } : {}
  })
  const view = render(
    { render: () => h(DataTable, { ...state.props }, { ...state.slots, $stable: false }) },
    {
      global: {
        mixins: [
          {
            beforeUpdate() {
              updated.push(this.$options.name ?? '')
            }
          }
        ]
      }
    }
  )
  await settle()
  return { view, state, updated }
}

describe('DataTable', () => {
  describe('render cost', () => {
    it('renders the content of a cell once while the column widths settle, and not again on a sort', async () => {
      const nameCell = vi.fn(({ value }: CellScope) => h('b', String(value)))
      const { view } = await mount({ sortable: true }, nameCell)
      expect(view.getAllByRole('columnheader')[0]?.style.minWidth).not.toBe('')
      expect(nameCell).toHaveBeenCalledTimes(ROWS.length)

      await userEvent.click(view.getByRole('button', { name: /^Sort by Domains/ }))
      await settle()
      expect(view.getAllByRole('row')[1]?.textContent).toContain('Workload 19')
      expect(nameCell).toHaveBeenCalledTimes(ROWS.length)
    })

    it('renders the cells again when their slot changes', async () => {
      const { view, state } = await mount({}, ({ value }) => h('b', `Before ${value}`))
      state.slots = { 'cell-name': ({ value }: CellScope) => h('b', `After ${value}`) }
      await settle()
      expect(view.getByText('After Workload 0')).toBeTruthy()
      expect(view.queryByText('Before Workload 0')).toBeNull()
    })

    it('updates no cell for a new columns array with the same columns', async () => {
      const { state, updated } = await mount()
      updated.length = 0
      state.props = { ...state.props, columns: columnsOf() }
      await settle()
      expect(updated).toContain('DataTable')
      expect(updated.filter((name) => name === 'TableCell')).toHaveLength(0)
    })

    it('shows the new label of a stacked column that keeps its id', async () => {
      const { view, state } = await mount({ stackable: true })
      state.props = {
        ...state.props,
        columns: columnsOf({ label: 'Edge region' })
      }
      await settle()
      const cell = view.getAllByRole('row')[1]?.querySelectorAll('td')[2]
      expect(cell?.textContent).toBe('Edge regionRegion 0')
    })

    it('lays the root out as a block, so a change elsewhere on the page never restyles the rows', async () => {
      const plain = await mount()
      const root = plain.view.getByTestId('data-table')
      expect(getComputedStyle(root).display).toBe('flow-root')
      plain.state.props = { ...plain.state.props, maxHeight: '200px' }
      await settle()
      expect(getComputedStyle(root).display).toBe('flex')
      plain.state.props = { ...plain.state.props, maxHeight: '', data: [] }
      await settle()
      expect(getComputedStyle(root).display).toBe('flex')
    })

    it('stretches the content of the footer slot to the table width', async () => {
      const { view, state } = await mount()
      state.slots = { footer: () => h('a', { href: '#all', style: 'display:inline-flex' }, 'All') }
      await settle()
      const link = view.getByRole('link', { name: 'All' })
      expect(link.offsetWidth).toBe(view.getByTestId('data-table').clientWidth)
    })
  })
})
