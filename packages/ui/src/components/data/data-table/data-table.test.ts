import userEvent from '@testing-library/user-event'
import { fireEvent, render, waitFor, within } from '@testing-library/vue'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import Default from '../../../../examples/data-table/default.vue'
import Densities from '../../../../examples/data-table/densities.vue'
import Empty from '../../../../examples/data-table/empty.vue'
import ErrorExample from '../../../../examples/data-table/error.vue'
import ExportExample from '../../../../examples/data-table/export.vue'
import FilterMenuExample from '../../../../examples/data-table/filter-menu.vue'
import Loading from '../../../../examples/data-table/loading.vue'
import LoadingRowCount from '../../../../examples/data-table/loading-row-count.vue'
import NoMatchExample from '../../../../examples/data-table/no-match.vue'
import SerializableState from '../../../../examples/data-table/serializable-state.vue'
import WithCheckboxes from '../../../../examples/data-table/with-checkboxes.vue'
import { useCollection } from '../../../composables/use-collection'
import { announced, clearAnnouncer } from '../../../test/announcer'
import { expectNoA11yViolations } from '../../../test/axe'
import { hostable } from '../../../test/hostable'
import { LOCALES } from '../../../test/locales'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import FilterMenu from '../filter-menu/index'
import { fromQuery } from '../table/filter-menu-bridge'
import Table from '../table/index'
import type { TableAppliedFilter } from '../table/injection-key'
import TableBody from '../table/table-body/table-body.vue'
import TableCaption from '../table/table-caption/table-caption.vue'
import TableCell from '../table/table-cell/table-cell.vue'
import TableExportButton from '../table/table-export-button/table-export-button.vue'
import TableFilter from '../table/table-filter/table-filter.vue'
import TableHeadCell from '../table/table-head-cell/table-head-cell.vue'
import TableHeader from '../table/table-header/table-header.vue'
import TableRefreshButton from '../table/table-refresh-button/table-refresh-button.vue'
import TableRow from '../table/table-row/table-row.vue'
import TableSearch from '../table/table-search/table-search.vue'
import DataTableRoot from './data-table.vue'
import DataTableEmpty from './data-table-empty/data-table-empty.vue'
import DataTablePagination from './data-table-pagination/data-table-pagination.vue'
import DataTableSkeleton from './data-table-skeleton/data-table-skeleton.vue'

const DataTable = hostable(DataTableRoot)

// A small, stable dataset used across data-driven tests.
const rows = [
  { id: '1', name: 'Charlie', status: 'Active' },
  { id: '2', name: 'Alpha', status: 'Inactive' },
  { id: '3', name: 'Bravo', status: 'Active' }
]

const columns = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'status', header: 'Status', sortable: false }
]

describe('DataTable', () => {
  it('isolates the direction of plain cell text, so an email truncates from its end in right-to-left', () => {
    const { container } = render(Default, { attrs: { dir: 'rtl' } })
    const texts = container.querySelectorAll<HTMLElement>('td > span.truncate')
    expect(texts.length).toBeGreaterThan(0)
    for (const text of texts) expect(text.getAttribute('dir')).toBe('auto')
  })

  describe('frame and accessibility', () => {
    // A realistic composed tree wired through the dot-notation sub-components.
    const CompositionTree = defineComponent({
      components: {
        Table,
        TableHeader,
        TableRow,
        TableHeadCell,
        TableBody,
        TableCell,
        TableCaption
      },
      setup: () => ({ items: rows }),
      template: `
        <Table>
          <TableCaption>My caption</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHeadCell principal>Name</TableHeadCell>
              <TableHeadCell>Status</TableHeadCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="item in items" :key="item.id">
              <TableCell principal>{{ item.name }}</TableCell>
              <TableCell>{{ item.status }}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      `
    })
    it('keeps the toolbar, scroll viewport, empty state and pagination outside role="table"', async () => {
      const view = render(DataTable, {
        attrs: { 'aria-label': 'Domains' },
        props: {
          data: Array.from({ length: 12 }, (_, i) => ({ id: String(i), name: `Row ${i}` })),
          columns: [{ accessorKey: 'name', header: 'Name' }],
          selectable: true
        },
        slots: {
          toolbar: '<button type="button">Refresh</button>',
          pagination: () => h(DataTablePagination, { pageSize: 5 })
        }
      })
      const table = view.getByRole('table')
      expect(table.getAttribute('aria-label')).toBe('Domains')
      expect(view.getByTestId('data-table').hasAttribute('aria-label')).toBe(false)
      expect(table.contains(view.getByTestId('data-table__viewport'))).toBe(false)
      expect(table.contains(view.getByRole('navigation'))).toBe(false)
      expect(table.contains(view.getByText('Refresh'))).toBe(false)
      await expectNoA11yViolations(view.container)

      const empty = render(DataTable, {
        props: { data: [], columns: [{ accessorKey: 'name', header: 'Name' }] }
      })
      const emptyTable = empty.getAllByRole('table').at(-1) as HTMLElement
      expect(emptyTable.contains(empty.getByTestId('data-table__empty'))).toBe(false)
      await expectNoA11yViolations(empty.container)
    })

    describe('accessibility — the table owns only its caption and row groups', () => {
      it('keeps the toolbar, the focusable viewport and the footer outside role=table', () => {
        const { getByRole, getByTestId } = render(DataTable, {
          props: { data: rows, columns, 'aria-label': 'Domains' },
          slots: {
            toolbar: '<button type="button">Refresh</button>',
            caption: 'Three domains',
            pagination: () => h(DataTablePagination, { pageSize: 2 })
          }
        })

        const table = getByRole('table', { name: 'Domains' })
        expect(table).toBe(getByTestId('data-table__table'))
        expect(getByTestId('data-table').hasAttribute('aria-label')).toBe(false)
        expect(table.contains(getByTestId('data-table__viewport'))).toBe(false)
        expect(table.contains(getByTestId('data-table-pagination'))).toBe(false)
        expect(table.contains(getByRole('button', { name: 'Refresh' }))).toBe(false)
        expect(getByTestId('data-table-pagination').getAttribute('role')).toBeNull()
      })

      it('is named by its caption unless the consumer names it', async () => {
        // A composed caption registers while it mounts, after the table's
        // first render; the data-driven caption names the table from the start.
        const composed = render(CompositionTree)
        const caption = composed.getByTestId('table-caption')
        expect(caption.hasAttribute('role')).toBe(false)
        expect(await composed.findByRole('table', { name: 'My caption' })).toBeTruthy()
        composed.unmount()

        const captioned = render(DataTable, {
          props: { data: rows, columns },
          slots: { caption: 'Three domains' }
        })
        expect(captioned.getByRole('table', { name: 'Three domains' })).toBeTruthy()
        captioned.unmount()

        const named = render(DataTable, {
          props: { data: rows, columns, 'aria-label': 'Domains' },
          slots: { caption: 'Three domains' }
        })
        expect(named.getByRole('table', { name: 'Domains' })).toBeTruthy()
      })

      it('has no a11y violations: composed, data-driven with toolbar, caption and pagination, and empty', async () => {
        const composed = render(CompositionTree)
        await expectNoA11yViolations(composed.container)
        composed.unmount()

        const narrow = render(
          defineComponent({
            components: { DataTable, DataTablePagination, Table },
            setup: () => ({ rows, columns }),
            template: `
            <div style="width: 240px">
              <DataTable :data="rows" :columns="columns" aria-label="Domains">
                <template #toolbar><button type="button">Refresh</button></template>
                <template #caption>Three domains</template>
                <template #pagination><DataTablePagination :page-size="2" /></template>
              </DataTable>
            </div>
          `
          })
        )
        await expectNoA11yViolations(narrow.container)
        narrow.unmount()

        const empty = render(DataTable, { props: { data: [], columns, 'aria-label': 'Domains' } })
        await expectNoA11yViolations(empty.container)
      })
    })
  })

  describe('data-driven mode (data + columns render through sub-components)', () => {
    it('renders one row per record plus the header, through the primitives', () => {
      const { getAllByRole, getByTestId } = render(DataTable, {
        props: { data: rows, columns }
      })

      // Root role=table; header + body rowgroups.
      expect(getByTestId('data-table')).toBeTruthy()
      // 1 header row + 3 body rows.
      expect(getAllByRole('row')).toHaveLength(4)
      // Header labels rendered as columnheaders.
      const heads = getAllByRole('columnheader')
      expect(heads.map((h) => h.textContent?.trim())).toContain('Name')
      expect(heads.map((h) => h.textContent?.trim())).toContain('Status')
      // Body cells carry the record values.
      const cellText = getAllByRole('cell').map((c) => c.textContent?.trim())
      expect(cellText).toContain('Charlie')
      expect(cellText).toContain('Inactive')
    })

    it('sets data-bordered only when bordered is true', () => {
      const flush = render(DataTable, { props: { data: rows, columns } })
      expect(flush.getByTestId('data-table').hasAttribute('data-bordered')).toBe(false)
      flush.unmount()

      const framed = render(DataTable, { props: { data: rows, columns, bordered: true } })
      expect(framed.getByTestId('data-table').hasAttribute('data-bordered')).toBe(true)
    })

    it('renders the default empty state when data is empty', () => {
      const { getByTestId, queryByRole } = render(DataTable, {
        props: { data: [], columns }
      })

      // rows.length === 0 -> a presentation block, not a body row.
      expect(getByTestId('data-table__empty')).toBeTruthy()
      // No body rows rendered (only the header row exists).
      const rowsFound = queryByRole('row')
      // header row still present
      expect(rowsFound).toBeTruthy()
      expect(getByTestId('data-table__empty').textContent).toContain('No data yet')
    })

    it('sets data-empty on the root and the scroll frame only while a state replaces the rows', async () => {
      const view = render(DataTable, { props: { data: [], columns } })
      expect(view.getByTestId('data-table').hasAttribute('data-empty')).toBe(true)
      expect(view.getByTestId('data-table__scroll').hasAttribute('data-empty')).toBe(true)

      await view.rerender({ data: [], columns, loading: true })
      expect(view.getByTestId('data-table').hasAttribute('data-empty')).toBe(false)

      await view.rerender({ data: rows, columns, loading: false, error: 'Request failed' })
      expect(view.getByTestId('data-table').hasAttribute('data-empty')).toBe(true)

      await view.rerender({ data: rows, columns, loading: false, error: '' })
      expect(view.getByTestId('data-table').hasAttribute('data-empty')).toBe(false)
      expect(view.getByTestId('data-table__scroll').hasAttribute('data-empty')).toBe(false)
    })

    it('emits row-click with the original record when an inert row is clicked', async () => {
      const { getAllByRole, emitted } = render(DataTable, {
        props: { data: rows, columns }
      })

      // Body rows are rows 1..3 (index 0 is the header row).
      const bodyRow = getAllByRole('row')[1]
      await fireEvent.click(bodyRow)

      const events = emitted()['row-click'] as unknown[][]
      expect(events).toBeTruthy()
      // row-click emits (event, row): the originating MouseEvent, then the record.
      expect(events[0][0]).toBeInstanceOf(MouseEvent)
      expect(events[0][1]).toEqual(rows[0])
    })

    it('emits update:sorting when a sortable header is toggled', async () => {
      const { getAllByRole, emitted } = render(DataTable, {
        props: { data: rows, columns, sortable: true }
      })

      // The Name column is sortable (sortable global true, Status opted out).
      const nameHead = getAllByRole('columnheader').find(
        (h) => within(h).queryByText('Name') !== null
      ) as HTMLElement
      expect(nameHead.getAttribute('data-sortable')).toBe('true')

      const sortBtn = within(nameHead).getByRole('button', { name: /^Sort by/ })
      await fireEvent.click(sortBtn)

      const events = emitted()['update:sorting'] as unknown[][]
      expect(events).toBeTruthy()
      // First toggle -> ascending sort on the `name` column.
      const latest = events[events.length - 1][0] as Array<{ id: string; desc: boolean }>
      expect(latest).toEqual([{ id: 'name', desc: false }])
    })

    it('announces a new sort direction through the page announcer', async () => {
      clearAnnouncer()
      const { getAllByRole } = render(DataTable, {
        props: { data: rows, columns, sortable: true }
      })
      expect(announced()).toBe('')
      const nameHead = getAllByRole('columnheader').find(
        (h) => within(h).queryByText('Name') !== null
      ) as HTMLElement
      const sortBtn = within(nameHead).getByRole('button', { name: /^Sort by/ })
      await fireEvent.click(sortBtn)
      expect(announced()).toBe('Sorted ascending')
      await fireEvent.click(sortBtn)
      expect(announced()).toBe('Sorted descending')
      await fireEvent.click(sortBtn)
      expect(announced()).toBe('Sort cleared')
      clearAnnouncer()
    })

    it('clears the sort on the third toggle, so a sort is never one-way', async () => {
      const { getAllByRole, emitted } = render(DataTable, {
        props: { data: rows, columns, sortable: true }
      })
      const nameHead = getAllByRole('columnheader').find(
        (h) => within(h).queryByText('Name') !== null
      ) as HTMLElement
      const sortBtn = within(nameHead).getByRole('button', { name: /^Sort by/ })
      await fireEvent.click(sortBtn)
      await fireEvent.click(sortBtn)
      await fireEvent.click(sortBtn)
      const events = emitted()['update:sorting'] as unknown[][]
      expect(events.map((event) => event[0])).toEqual([
        [{ id: 'name', desc: false }],
        [{ id: 'name', desc: true }],
        []
      ])
      expect(nameHead.getAttribute('aria-sort')).toBe('none')
    })

    it('does not render a sort button on a column that opts out of sorting', () => {
      const { getAllByRole } = render(DataTable, {
        props: { data: rows, columns, sortable: true }
      })

      const statusHead = getAllByRole('columnheader').find(
        (h) => within(h).queryByText('Status') !== null
      ) as HTMLElement
      // Status column set sortable: false.
      expect(statusHead.getAttribute('data-sortable')).toBeNull()
      expect(within(statusHead).queryByRole('button', { name: /^Sort by/ })).toBeNull()
    })
  })

  describe('row selection (data-driven) — checkbox column + update:selectedKeys', () => {
    it('adds a leading select-all header checkbox and a checkbox per row', () => {
      const { getByLabelText, getAllByLabelText } = render(DataTable, {
        props: { data: rows, columns, selectable: true, rowKey: 'id' }
      })

      expect(getByLabelText('Select all rows')).toBeTruthy()
      expect(getAllByLabelText(/^Select row /)).toHaveLength(3)
      expect(getByLabelText('Select row Charlie')).toBeTruthy()
    })

    it('emits update:selectedKeys keyed by rowKey when a row checkbox is toggled', async () => {
      const { getAllByLabelText, emitted } = render(DataTable, {
        props: { data: rows, columns, selectable: true, rowKey: 'id' }
      })

      // Toggle the first row's checkbox (getRowId uses rowKey='id' -> '1').
      await fireEvent.click(getAllByLabelText(/^Select row /)[0])

      const events = emitted()['update:selectedKeys'] as unknown[][]
      expect(events).toBeTruthy()
      expect(events[events.length - 1][0]).toEqual(['1'])
    })

    it('announces the selected row count through the page announcer', async () => {
      clearAnnouncer()
      const { getByLabelText, getAllByLabelText } = render(DataTable, {
        props: { data: rows, columns, selectable: true, rowKey: 'id' }
      })
      expect(announced()).toBe('')
      await fireEvent.click(getAllByLabelText(/^Select row /)[0])
      expect(announced()).toBe('1 row selected')
      await fireEvent.click(getByLabelText('Select all rows'))
      expect(announced()).toBe('3 rows selected')
      clearAnnouncer()
    })

    it('select-all toggles every row via update:selectedKeys', async () => {
      const { getByLabelText, emitted } = render(DataTable, {
        props: { data: rows, columns, selectable: true, rowKey: 'id' }
      })

      await fireEvent.click(getByLabelText('Select all rows'))

      const events = emitted()['update:selectedKeys'] as unknown[][]
      const latest = events[events.length - 1][0] as string[]
      expect(latest).toEqual(['1', '2', '3'])
    })

    it('selectOnRowClick toggles selection when an inert row is clicked', async () => {
      const { getAllByRole, emitted } = render(DataTable, {
        props: {
          data: rows,
          columns,
          selectable: true,
          selectOnRowClick: true,
          rowKey: 'id'
        }
      })

      const bodyRow = getAllByRole('row')[1]
      await fireEvent.click(bodyRow)

      // Both the selection change and row-click fire on the inert click.
      const selection = emitted()['update:selectedKeys'] as unknown[][]
      expect(selection[selection.length - 1][0]).toEqual(['1'])
      expect(emitted()['row-click']).toBeTruthy()
    })

    it('rowSelectable leaves a rejected row without a checkbox, row click or select-all', async () => {
      const { getAllByLabelText, getByLabelText, getAllByRole, emitted } = render(DataTable, {
        props: {
          data: rows,
          columns,
          selectable: true,
          selectOnRowClick: true,
          rowKey: 'id',
          rowSelectable: (row: Record<string, unknown>) => row.id !== '1' && row.id !== 1
        }
      })

      expect(getAllByLabelText(/^Select row /)).toHaveLength(2)
      await fireEvent.click(getAllByRole('row')[1])
      expect(emitted()['update:selectedKeys']).toBeUndefined()
      expect(emitted()['row-click']).toBeTruthy()

      await fireEvent.click(getByLabelText('Select all rows'))
      const events = emitted()['update:selectedKeys'] as unknown[][]
      expect(events[events.length - 1][0]).toEqual(['2', '3'])
      expect(getByLabelText('Select all rows')).toBeChecked()
    })
  })

  describe('v-model round-trip (controlled selectedKeys)', () => {
    it('reflects a controlled selectedKeys prop as the selected row surface', async () => {
      const { getAllByRole, rerender } = render(DataTable, {
        props: { data: rows, columns, selectable: true, rowKey: 'id', selectedKeys: [] }
      })

      // Initially nothing selected.
      let bodyRows = getAllByRole('row').slice(1)
      expect(bodyRows.every((r) => r.getAttribute('data-state') === 'unselected')).toBe(true)

      // Controlled update: select row '2'.
      await rerender({
        data: rows,
        columns,
        selectable: true,
        rowKey: 'id',
        selectedKeys: ['2']
      })

      bodyRows = getAllByRole('row').slice(1)
      // Second body row (id '2') is now selected.
      expect(bodyRows[1].getAttribute('data-state')).toBe('selected')
      expect(bodyRows[1].getAttribute('aria-selected')).toBe('true')
      expect(bodyRows[0].getAttribute('data-state')).toBe('unselected')
    })
  })

  describe('data-driven slot scopes (typed by defineSlots)', () => {
    it('passes row and value to cell slots, column to header slots, and the selection to toolbar', async () => {
      const Tree = defineComponent({
        components: { DataTable, Table },
        setup: () => ({ rows, columns }),
        template: `
          <DataTable :data="rows" :columns="columns" selectable>
            <template #toolbar="{ selectedCount, selectedRows, clearSelection, loading, table }">
              <button type="button" data-testid="scope-toolbar" @click="clearSelection">
                {{ selectedCount }}|{{ selectedRows.map((row) => row.id).join(',') }}|{{ loading }}|{{ Boolean(table) }}
              </button>
            </template>
            <template #header-name="{ column }"><span data-testid="scope-header">{{ column.id }}</span></template>
            <template #cell-name="{ row, value }"><span data-testid="scope-cell">{{ row.id }}:{{ value }}</span></template>
          </DataTable>
        `
      })
      const { getByTestId, getAllByTestId, getAllByRole } = render(Tree)

      expect(getByTestId('scope-header').textContent).toBe('name')
      expect(getAllByTestId('scope-cell').map((cell) => cell.textContent)).toEqual([
        '1:Charlie',
        '2:Alpha',
        '3:Bravo'
      ])
      expect(getByTestId('scope-toolbar').textContent?.trim()).toBe('0||false|true')

      const [, firstRowCheckbox] = getAllByRole('checkbox')
      await fireEvent.click(firstRowCheckbox)
      await waitFor(() =>
        expect(getByTestId('scope-toolbar').textContent?.trim()).toBe('1|1|false|true')
      )
      await fireEvent.click(getByTestId('scope-toolbar'))
      await waitFor(() =>
        expect(getByTestId('scope-toolbar').textContent?.trim()).toBe('0||false|true')
      )
    })
  })

  describe('keyboard rows', () => {
    const bodyRows = () =>
      Array.from(document.body.querySelectorAll<HTMLElement>('[data-focus-row]'))
    const key = (target: HTMLElement, init: ConstructorParameters<typeof KeyboardEvent>[1]) =>
      target.dispatchEvent(
        new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init })
      )

    it('keeps body rows out of the tab order without a row listener', () => {
      render(DataTable, { props: { data: rows, columns } })
      expect(bodyRows()).toHaveLength(0)
    })

    it('moves with the arrows and opens the row on Enter', async () => {
      const onRowClick = vi.fn()
      render(DataTable, { props: { data: rows, columns, rowKey: 'id' }, attrs: { onRowClick } })
      await nextTick()
      const list = bodyRows()
      expect(list.map((row) => row.tabIndex)).toEqual([0, -1, -1])
      list[0]!.focus()
      key(list[0]!, { key: 'ArrowDown' })
      await waitFor(() => expect(document.activeElement).toBe(bodyRows()[1]))
      key(bodyRows()[1]!, { key: 'End' })
      await waitFor(() => expect(document.activeElement).toBe(bodyRows()[2]))
      key(bodyRows()[2]!, { key: 'Enter' })
      expect(onRowClick).toHaveBeenCalledTimes(1)
      expect(onRowClick.mock.calls[0]![0]).toBeInstanceOf(KeyboardEvent)
      expect(onRowClick.mock.calls[0]![1]).toEqual(rows[2])
    })

    const GridHost = defineComponent({
      components: { DataTable },
      setup: () => ({ rows, columns }),
      template: `<DataTable :data="rows" :columns="columns" row-key="id" @row-remove="() => {}">
          <template #cell-name="{ value }"><a href="#row">{{ value }}</a><button type="button">Copy</button></template>
        </DataTable>`
    })
    const controlsOf = (row: HTMLElement) =>
      Array.from(row.querySelectorAll<HTMLElement>('a, button'))

    it('once focused, keeps every cell control out of the Tab order, so the table is one stop', async () => {
      render(GridHost)
      await nextTick()
      bodyRows()[0]!.focus()
      for (const row of bodyRows())
        await waitFor(() => expect(controlsOf(row).map((el) => el.tabIndex)).toEqual([-1, -1]))
    })

    it('moves into the cell controls with Arrow Right or F2, between them with the arrows, and out with Escape', async () => {
      render(GridHost)
      await nextTick()
      const [first, second] = bodyRows()
      first!.focus()
      key(first!, { key: 'ArrowRight' })
      expect(document.activeElement).toBe(controlsOf(first!)[0])
      key(controlsOf(first!)[0]!, { key: 'ArrowRight' })
      expect(document.activeElement).toBe(controlsOf(first!)[1])
      key(controlsOf(first!)[1]!, { key: 'ArrowDown' })
      expect(document.activeElement).toBe(controlsOf(second!)[1])
      key(controlsOf(second!)[1]!, { key: 'Escape' })
      expect(document.activeElement).toBe(second)
      key(second!, { key: 'F2' })
      expect(document.activeElement).toBe(controlsOf(second!)[0])
      key(controlsOf(second!)[0]!, { key: 'ArrowLeft' })
      expect(document.activeElement).toBe(second)
    })

    it('enters the cell controls on Enter when the row has no row-click', async () => {
      render(GridHost)
      await nextTick()
      const first = bodyRows()[0]!
      first.focus()
      key(first, { key: 'Enter' })
      expect(document.activeElement).toBe(controlsOf(first)[0])
    })

    it('selects on Space and asks to remove on Delete, never with a modifier', async () => {
      const onRowRemove = vi.fn()
      const selected = ref<string[]>([])
      const Host = defineComponent({
        components: { DataTable },
        setup: () => ({ rows, columns, selected, onRowRemove }),
        template: `<DataTable :data="rows" :columns="columns" row-key="id" selectable v-model:selected-keys="selected" @row-remove="onRowRemove" />`
      })
      render(Host)
      await nextTick()
      const first = bodyRows()[0]!
      first.focus()
      key(first, { key: ' ' })
      await waitFor(() => expect(selected.value).toEqual(['1']))
      key(first, { key: 'Delete', metaKey: true })
      expect(onRowRemove).not.toHaveBeenCalled()
      key(first, { key: 'Delete' })
      key(first, { key: 'Backspace' })
      expect(onRowRemove).toHaveBeenCalledTimes(2)
      expect(onRowRemove.mock.calls[0]![1]).toEqual(rows[0])
    })

    it('moves focus to the next row, then the previous row, then the table after a delete', async () => {
      const data = ref(rows.map((row) => ({ ...row })))
      const remove = (_event: KeyboardEvent, row: { id: string }) => {
        data.value = data.value.filter((item) => item.id !== row.id)
      }
      const Host = defineComponent({
        components: { DataTable },
        setup: () => ({ data, columns, remove }),
        template: `<DataTable :data="data" :columns="columns" row-key="id" @row-remove="remove" />`
      })
      const { getByTestId } = render(Host)
      await nextTick()
      bodyRows()[1]!.focus()
      key(bodyRows()[1]!, { key: 'Delete' })
      await waitFor(() => expect(document.activeElement?.textContent).toContain('Bravo'))
      key(document.activeElement as HTMLElement, { key: 'Delete' })
      await waitFor(() => expect(document.activeElement?.textContent).toContain('Charlie'))
      key(document.activeElement as HTMLElement, { key: 'Delete' })
      await waitFor(() => {
        expect(document.activeElement).not.toBe(document.body)
        expect(getByTestId('data-table').contains(document.activeElement)).toBe(true)
      })
    })

    it('leaves focus alone when the person moved it elsewhere', async () => {
      const data = ref(rows.map((row) => ({ ...row })))
      const Host = defineComponent({
        components: { DataTable },
        setup: () => ({ data, columns }),
        template: `<div><button type="button" data-testid="elsewhere">Elsewhere</button><DataTable :data="data" :columns="columns" row-key="id" @row-click="() => {}" /></div>`
      })
      const { getByTestId } = render(Host)
      await nextTick()
      bodyRows()[0]!.focus()
      getByTestId('elsewhere').focus()
      data.value = data.value.slice(1)
      await new Promise((resolve) => setTimeout(resolve, 50))
      expect(document.activeElement).toBe(getByTestId('elsewhere'))
    })
  })

  describe('TableSearch — context-aware global filter (provide/inject)', () => {
    it('reads and drives the injected table global filter, emitting update:globalFilter', async () => {
      // TableSearch sits in the toolbar slot; it reads ctx.table (data-driven)
      // and calls setGlobalFilter, which flows back out as update:globalFilter.
      const Tree = defineComponent({
        components: { DataTable, Table, TableSearch },
        setup: () => ({ rows, columns }),
        template: `
          <DataTable :data="rows" :columns="columns">
            <template #toolbar>
              <TableSearch placeholder="Find" />
            </template>
          </DataTable>
        `
      })
      const { getByTestId } = render(Tree)

      // TableSearch forwards its testid down to the Input native input.
      const input = getByTestId('table-search') as HTMLInputElement
      expect(input.getAttribute('placeholder')).toBe('Find')

      // Typing drives the injected global filter through setGlobalFilter.
      await fireEvent.update(input, 'Alpha')

      // The value round-trips back out of the injected filter state.
      expect(input.value).toBe('Alpha')
      // The filter narrows the visible rows: only 'Alpha' remains.
      const table = getByTestId('data-table')
      const bodyCells = within(table)
        .getAllByRole('cell')
        .map((c) => c.textContent?.trim())
      expect(bodyCells).toContain('Alpha')
      expect(bodyCells).not.toContain('Charlie')
    })

    it('filters by its v-model from the first render and writes the typed text back', async () => {
      const search = ref('Alpha')
      const Tree = defineComponent({
        components: { DataTable, TableSearch },
        setup: () => ({ rows, columns, search }),
        template: `
          <DataTable :data="rows" :columns="columns">
            <template #toolbar><TableSearch v-model="search" /></template>
          </DataTable>
        `
      })
      const view = render(Tree)
      expect(view.getAllByRole('row')).toHaveLength(2)
      await fireEvent.update(view.getByTestId('table-search') as HTMLInputElement, 'Bravo')
      expect(search.value).toBe('Bravo')
      expect(view.getByText('Bravo')).toBeTruthy()
      search.value = ''
      await nextTick()
      await nextTick()
      expect(view.getAllByRole('row')).toHaveLength(rows.length + 1)
    })

    it('focuses the search on / from the page, but not while typing in a field', async () => {
      const Tree = defineComponent({
        components: { DataTable, Table, TableSearch },
        setup: () => ({ rows, columns }),
        template: `
          <div>
            <input aria-label="Other" data-testid="other" />
            <DataTable :data="rows" :columns="columns">
              <template #toolbar>
                <TableSearch />
              </template>
            </DataTable>
          </div>
        `
      })
      const { getByTestId } = render(Tree)
      await nextTick()
      const other = getByTestId('other')
      other.focus()
      other.dispatchEvent(
        new KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true })
      )
      expect(document.activeElement).toBe(other)
      other.blur()
      document.body.dispatchEvent(
        new KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true })
      )
      expect(document.activeElement).toBe(getByTestId('table-search'))
    })

    // `size` is bound BEFORE v-bind="$attrs" on the inner Input, so the
    // default is a default rather than a hard-code. Bound after, it would
    // clobber the consumer's value and a search field could never sit level
    // with a row of large toolbar controls.
    it('defaults to the medium field, level with the toolbar buttons, but lets a consumer override the size', () => {
      const treeWith = (attrs: string) =>
        defineComponent({
          components: { DataTable, Table, TableSearch },
          setup: () => ({ rows, columns }),
          template: `
            <DataTable :data="rows" :columns="columns">
              <template #toolbar>
                <TableSearch ${attrs} />
              </template>
            </DataTable>
          `
        })

      const bare = render(treeWith(''))
      const defaulted = within(bare.container as HTMLElement).getByTestId('table-search')
      expect(defaulted.closest('[data-size]')?.getAttribute('data-size')).toBe('medium')

      const overridden = render(treeWith('size="large"'))
      const large = within(overridden.container as HTMLElement).getByTestId('table-search')
      expect(large.closest('[data-size]')?.getAttribute('data-size')).toBe('large')
    })
  })

  describe('minWidth columns — measured once per column, applied to header and body', () => {
    // The declared number is a FLOOR: the column resolves to the larger of it and
    // the widest of its own header and rendered cells. These assertions read the
    // inline width our own measurement writes — not a computed style derived from a
    // utility class — so they are meaningless unless the measurement actually ran.
    const inlineWidth = (el: Element): number | null => {
      const px = /width:\s*(\d+(?:\.\d+)?)px/.exec(el.getAttribute('style') ?? '')
      return px ? Number(px[1]) : null
    }

    it('resolves ONE width for the column — the header and every body cell agree', async () => {
      const { getAllByRole } = render(DataTable, {
        props: {
          data: rows,
          columns: [
            { accessorKey: 'name', header: 'Name' },
            { accessorKey: 'status', header: 'Status', minWidth: 40 }
          ]
        }
      })

      await waitFor(() => {
        const head = getAllByRole('columnheader')[1]
        expect(inlineWidth(head)).not.toBeNull()
      })

      const resolved = inlineWidth(getAllByRole('columnheader')[1])
      expect(resolved).toBeGreaterThanOrEqual(40)
      // Every body cell in that column carries the same width — the invariant a
      // per-cell `min-width` would break (each row sizing to its own content).
      const statusCells = getAllByRole('row')
        .slice(1)
        .map((row) => row.children[1] as HTMLElement)
      expect(statusCells).toHaveLength(3)
      for (const cell of statusCells) expect(inlineWidth(cell)).toBe(resolved)
    })

    it('grows past the floor when the content is wider, and never below it', async () => {
      const long = 'Cross-Site Scripting (XSS) and several more threat types'
      const { getAllByRole } = render(DataTable, {
        props: {
          data: [{ id: '1', name: 'One', status: long }],
          columns: [
            { accessorKey: 'name', header: 'Name' },
            { accessorKey: 'status', header: 'Status', minWidth: 8 }
          ]
        }
      })

      expect(inlineWidth(getAllByRole('columnheader')[1])).not.toBeNull()
      await waitFor(() => {
        expect(inlineWidth(getAllByRole('columnheader')[1])).toBeGreaterThan(8)
      })
      const resolved = inlineWidth(getAllByRole('columnheader')[1]) as number
      expect(resolved).toBeGreaterThan(8)
      expect(inlineWidth(getAllByRole('row')[1].children[1])).toBe(resolved)
    })

    it('holds a column at its floor before the first measurement, so loading rows keep the loaded columns', async () => {
      const { getAllByRole } = render(DataTable, {
        props: {
          data: [],
          loading: true,
          columns: [
            { accessorKey: 'name', header: 'Name' },
            { accessorKey: 'status', header: 'Status', minWidth: 140 }
          ]
        }
      })
      const skeletonRow = getAllByRole('row').at(-1)!
      expect(inlineWidth(skeletonRow.children[1])).toBe(140)
    })

    it('lets an explicit width win over the floor, and leaves other columns flexible', async () => {
      const { getAllByRole } = render(DataTable, {
        props: {
          data: rows,
          columns: [
            { accessorKey: 'name', header: 'Name' },
            { accessorKey: 'status', header: 'Status', minWidth: 40, width: 123 }
          ]
        }
      })

      await waitFor(() => {
        expect(getAllByRole('columnheader')[1]!.style.flexBasis).toBe('123px')
      })
      expect(parseFloat(getAllByRole('columnheader')[1]!.style.minWidth)).toBeLessThanOrEqual(123)
      // A column that declares neither stays flex-distributed (no inline width).
      expect(inlineWidth(getAllByRole('columnheader')[0])).toBeNull()
    })
  })

  describe('every column measured — the columns share the rest of the row', () => {
    it('gives the spare width to the principal column and keeps a short value at its content width', async () => {
      const { getAllByRole } = render(DataTable, {
        props: {
          data: rows,
          columns: [
            { accessorKey: 'name', header: 'Name', principal: true, minWidth: 120 },
            { accessorKey: 'status', header: 'Status', minWidth: 80 }
          ]
        }
      })

      await waitFor(() => {
        expect(getAllByRole('columnheader')[0].style.flexGrow).toBe('2000')
      })
      const [name, status] = getAllByRole('columnheader')
      expect(status.style.flexGrow).toBe('1')
      expect(parseFloat(name.style.minWidth)).toBeGreaterThanOrEqual(120)
      expect(name.style.flexShrink).toBe('1')
      expect(name.style.contain).toBe('inline-size')
      expect(getAllByRole('row')[1].children[0].getAttribute('style')).toBe(
        name.getAttribute('style')
      )
    })

    it('grows a measured column that declares grow beside a short value', async () => {
      const { getAllByRole } = render(DataTable, {
        props: {
          data: rows,
          columns: [
            { accessorKey: 'name', header: 'Name', principal: true, minWidth: 120 },
            { accessorKey: 'status', header: 'Status', minWidth: 80, grow: 1 },
            { accessorKey: 'id', header: 'Records', minWidth: 64, align: 'end' }
          ]
        }
      })

      await waitFor(() => {
        expect(getAllByRole('columnheader')[0].style.flexGrow).toBe('2000')
      })
      const [, status, records] = getAllByRole('columnheader')
      expect(status.style.flexGrow).toBe('1000')
      expect(records.style.flexGrow).toBe('1')
    })

    it('treats an end-aligned column as a short value without a minWidth', async () => {
      const { getAllByRole } = render(DataTable, {
        props: {
          data: rows,
          columns: [
            { accessorKey: 'name', header: 'Name', principal: true, minWidth: 120 },
            { accessorKey: 'id', header: 'Records', align: 'end' }
          ]
        }
      })

      await waitFor(() => {
        expect(getAllByRole('columnheader')[1].style.flexBasis).not.toBe('')
      })
      const [name, records] = getAllByRole('columnheader')
      expect(name.style.flexGrow).toBe('2000')
      expect(records.style.flexGrow).toBe('1')
    })

    it('lets short values fill the row when no other column is shown', async () => {
      const { getAllByRole } = render(DataTable, {
        props: {
          data: rows,
          columns: [
            { accessorKey: 'name', header: 'Name', principal: true, minWidth: 120 },
            { accessorKey: 'status', header: 'Status', minWidth: 80 },
            { accessorKey: 'id', header: 'Records', minWidth: 64, align: 'end' }
          ],
          columnVisibility: { name: false }
        }
      })

      await waitFor(() => {
        expect(getAllByRole('columnheader')[0].style.flexBasis).not.toBe('')
      })
      const [status, records] = getAllByRole('columnheader')
      expect(status.style.flexGrow).toBe('1')
      expect(records.style.flexGrow).toBe('1')
    })

    it('keeps a measured column from growing when another column already grows, and lets it shrink to its floor', async () => {
      const { getAllByRole } = render(DataTable, {
        props: {
          data: rows,
          columns: [
            { accessorKey: 'name', header: 'Name' },
            { accessorKey: 'status', header: 'Status', minWidth: 80 },
            { accessorKey: 'id', header: 'Editor' }
          ]
        }
      })

      await waitFor(() => {
        expect(getAllByRole('columnheader')[1].style.flexBasis).not.toBe('')
      })
      const status = getAllByRole('columnheader')[1]
      expect(status.style.flexGrow).toBe('0')
      expect(status.style.flexShrink).toBe('1')
      expect(parseFloat(status.style.minWidth)).toBeGreaterThanOrEqual(80)
      expect(status.style.width).toBe('')
    })
  })

  describe('every column has a width — the columns share the rest of the row by their widths', () => {
    it('grows every column from its width in proportion to it', async () => {
      const { getAllByRole } = render(DataTable, {
        props: {
          data: rows,
          columns: [
            { accessorKey: 'name', header: 'Name', principal: true, width: 200 },
            { accessorKey: 'status', header: 'Status', width: 120 }
          ]
        }
      })

      await waitFor(() => {
        expect(getAllByRole('columnheader')[0].style.flexGrow).toBe('200')
      })
      const [name, status] = getAllByRole('columnheader')
      expect(name.style.flexBasis).toBe('200px')
      expect(name.style.flexShrink).toBe('1')
      expect(status.style.flexGrow).toBe('120')
      expect(status.style.flexBasis).toBe('120px')
      expect(status.style.flexShrink).toBe('1')
      expect(status.style.width).toBe('')
    })

    it('leaves every width fixed when another column can grow', async () => {
      const { getAllByRole } = render(DataTable, {
        props: {
          data: rows,
          columns: [
            { accessorKey: 'name', header: 'Name', principal: true, width: 200 },
            { accessorKey: 'status', header: 'Status' }
          ]
        }
      })

      await waitFor(() => {
        expect(getAllByRole('columnheader')[0].style.flexBasis).toBe('200px')
      })
      expect(getAllByRole('columnheader')[0].style.flexGrow).toBe('0')
    })
  })

  describe('the principal column takes the largest share', () => {
    const growOf = (header: HTMLElement): string | null => header.getAttribute('data-grow')

    it('defaults the principal column to grow 2 and the others to 1', () => {
      const { getAllByRole } = render(DataTable, {
        props: {
          data: rows,
          columns: [
            { accessorKey: 'name', header: 'Name', principal: true },
            { accessorKey: 'status', header: 'Status' }
          ]
        }
      })

      expect(getAllByRole('columnheader').map(growOf)).toEqual(['2', '1'])
    })

    it('raises the principal column to grow 3 when another column grows 2', () => {
      const { getAllByRole } = render(DataTable, {
        props: {
          data: rows,
          columns: [
            { accessorKey: 'name', header: 'Name', principal: true },
            { accessorKey: 'status', header: 'Status', grow: 2 }
          ]
        }
      })

      expect(getAllByRole('columnheader').map(growOf)).toEqual(['3', '2'])
    })

    it('keeps a grow the principal column declares', () => {
      const { getAllByRole } = render(DataTable, {
        props: {
          data: rows,
          columns: [
            { accessorKey: 'name', header: 'Name', principal: true, grow: 2 },
            { accessorKey: 'status', header: 'Status', grow: 2 }
          ]
        }
      })

      expect(getAllByRole('columnheader').map(growOf)).toEqual(['2', '2'])
    })
  })

  describe('a width narrower than the header label', () => {
    it('draws the column at least as wide as its header label', async () => {
      const { getAllByRole } = render(DataTable, {
        props: {
          data: rows,
          columns: [
            { accessorKey: 'name', header: 'Name', principal: true },
            { accessorKey: 'status', header: 'Status', width: 4 }
          ]
        }
      })

      await waitFor(() => {
        expect(parseFloat(getAllByRole('columnheader')[1].style.flexBasis)).toBeGreaterThan(4)
      })
    })
  })

  describe('column resize — on by default, widths written when a drag ends', () => {
    const handles = (container: Element): HTMLElement[] =>
      Array.from(
        container.querySelectorAll<HTMLElement>(
          'th > span[aria-hidden="true"][class*="cursor-col-resize"]'
        )
      )

    const drag = async (handle: HTMLElement, by: number): Promise<void> => {
      const x = handle.getBoundingClientRect().left
      await fireEvent.mouseDown(handle, { clientX: x })
      await fireEvent.mouseMove(document, { clientX: x + by / 2 })
      await fireEvent.mouseMove(document, { clientX: x + by })
      await fireEvent.mouseUp(document, { clientX: x + by })
    }

    const resizeColumns = [
      { accessorKey: 'name', header: 'Name' },
      { accessorKey: 'status', header: 'Status' },
      { id: 'actions', header: '', type: 'action' as const }
    ]

    it('names the action column header for screen readers when it has no header text', async () => {
      const { container } = render(DataTable, { props: { data: rows, columns: resizeColumns } })
      const actionHead = Array.from(container.querySelectorAll('th')).at(-1)!
      expect(actionHead.textContent?.trim()).toBe('Actions')
      expect(actionHead.querySelector('.sr-only')).not.toBeNull()
      await expectNoA11yViolations(container as HTMLElement)
    })

    it('puts a handle on every column but the action column, and none where resizable is false', () => {
      const all = render(DataTable, { props: { data: rows, columns: resizeColumns } })
      expect(handles(all.container)).toHaveLength(2)
      all.unmount()

      const optedOut = render(DataTable, {
        props: {
          data: rows,
          columns: [
            { accessorKey: 'name', header: 'Name' },
            { ...columns[1], resizable: false }
          ]
        }
      })
      expect(handles(optedOut.container)).toHaveLength(1)
    })

    it('emits column-resize once, when the drag ends, with the dragged column and its width', async () => {
      const onResize = vi.fn()
      const { container } = render(DataTable, {
        props: { data: rows, columns: resizeColumns, onColumnResize: onResize }
      })
      const [nameHandle] = handles(container)
      const x = nameHandle!.getBoundingClientRect().left
      await fireEvent.mouseDown(nameHandle!, { clientX: x })
      await fireEvent.mouseMove(document, { clientX: x + 60 })
      expect(onResize).not.toHaveBeenCalled()
      await fireEvent.mouseUp(document, { clientX: x + 60 })
      expect(onResize).toHaveBeenCalledTimes(1)
      const [event, column] = onResize.mock.calls[0] as [Event, { id: string; width: number }]
      expect(event.type).toBe('mouseup')
      expect(column.id).toBe('name')
      expect(column.width).toBeGreaterThan(0)
    })

    it('keeps the columns before the dragged one fixed and lets the ones after it share the row', async () => {
      const { container, getAllByRole } = render(DataTable, {
        props: {
          data: rows,
          columns: [
            { accessorKey: 'id', header: 'ID' },
            { accessorKey: 'name', header: 'Name' },
            { accessorKey: 'status', header: 'Status' },
            { id: 'actions', header: '', type: 'action' as const }
          ]
        }
      })
      await drag(handles(container)[1]!, 30)
      const [id, name, status] = getAllByRole('columnheader').map((head) => head.style)
      expect(id!.flex).toMatch(/^0 1 \d+px/)
      expect(name!.flex).toMatch(/^0 1 \d+px/)
      expect(status!.flex).toMatch(/^1 1 \d+px/)
      expect(status!.width).toBe('')

      await drag(handles(container)[0]!, 20)
      const [, nameAfter] = getAllByRole('columnheader').map((head) => head.style)
      expect(nameAfter!.flex).toMatch(/^0 1 \d+px/)
    })

    it('ends the drag when the browser cancels the touch', async () => {
      const onResize = vi.fn()
      const { container } = render(DataTable, {
        props: { data: rows, columns: resizeColumns, onColumnResize: onResize }
      })
      const handle = handles(container)[0]!
      const x = handle.getBoundingClientRect().left
      const touch = (type: string, clientX?: number): Event => {
        const event = new Event(type, { bubbles: true, cancelable: true })
        return Object.assign(event, { touches: clientX === undefined ? [] : [{ clientX }] })
      }
      handle.dispatchEvent(touch('touchstart', x))
      document.dispatchEvent(touch('touchmove', x - 20))
      document.dispatchEvent(touch('touchcancel'))
      expect(onResize).toHaveBeenCalledTimes(1)
      const swipe = touch('touchmove', x - 80)
      document.dispatchEvent(swipe)
      document.dispatchEvent(touch('touchend'))
      expect(swipe.defaultPrevented).toBe(false)
      expect(onResize).toHaveBeenCalledTimes(1)
    })

    it('follows the pointer in right-to-left, where the divider sits on the left edge', async () => {
      const onResize = vi.fn()
      const { container } = render(DataTable, {
        props: { data: rows, columns: resizeColumns, onColumnResize: onResize }
      })
      container.setAttribute('dir', 'rtl')
      const width = (): number => container.querySelector('th')!.getBoundingClientRect().width
      const start = width()
      await drag(handles(container)[0]!, 40)
      const narrowed = onResize.mock.lastCall![1].width as number
      await drag(handles(container)[0]!, -30)
      const widened = onResize.mock.lastCall![1].width as number
      expect(narrowed).toBeLessThanOrEqual(Math.round(start))
      expect(widened).toBeGreaterThan(narrowed)
    })

    describe('widths the app passes back', () => {
      const passBack = async (base: number | undefined) => {
        const saved = ref<Record<string, number>>({})
        const Host = defineComponent({
          setup: () => () =>
            h(DataTable, {
              data: rows,
              columns: resizeColumns.map((column) => {
                const width =
                  saved.value[column.accessorKey ?? ''] ??
                  (column.accessorKey === 'name' ? base : undefined)
                return width === undefined ? column : { ...column, width }
              }),
              onColumnResize: (_event: Event, column: { id: string; width: number }) => {
                saved.value = { ...saved.value, [column.id]: column.width }
              }
            })
        })
        const view = render(Host)
        const flex = (): string => view.getAllByRole('columnheader')[0]!.style.flex
        await nextTick()
        const before = flex()
        await drag(handles(view.container)[0]!, 37)
        const width = saved.value['name'] ?? 0
        expect(flex()).toContain(`${width}px`)
        return { saved, flex, before, width }
      }

      it('lets go of a dragged width when the app resets the column', async () => {
        const { saved, flex, width } = await passBack(undefined)
        saved.value = {}
        await waitFor(() => expect(flex()).not.toContain(`${width}px`))
      })

      it('goes back to the width the column declares when the app resets it', async () => {
        const { saved, flex, width } = await passBack(300)
        expect(width).not.toBe(300)
        saved.value = {}
        await waitFor(() => expect(flex()).toContain('300px'))
      })
    })

    it('keeps a dragged width for the session when the app passes none back', async () => {
      const onResize = vi.fn()
      const view = render(DataTable, {
        props: { data: rows, columns: resizeColumns, onColumnResize: onResize }
      })
      await drag(handles(view.container)[0]!, 37)
      const { width } = onResize.mock.lastCall![1] as { width: number }
      await view.rerender({ columns: resizeColumns.map((column) => ({ ...column })) })
      expect(view.getAllByRole('columnheader')[0]!.style.flex).toContain(`${width}px`)
    })

    it('emits nothing for a click on the handle that does not move', async () => {
      const onResize = vi.fn()
      const { container } = render(DataTable, {
        props: { data: rows, columns: resizeColumns, onColumnResize: onResize }
      })
      const handle = handles(container)[0]!
      await fireEvent.mouseDown(handle, { clientX: 10 })
      await fireEvent.mouseUp(document, { clientX: 10 })
      expect(onResize).not.toHaveBeenCalled()
    })

    it('round-trips through useCollection: the stored width comes back as the column width', async () => {
      const data: Record<string, string> = {}
      const storage = {
        getItem: (key: string) => data[key] ?? null,
        setItem: (key: string, value: string) => {
          data[key] = value
        }
      }
      const Host = defineComponent({
        setup() {
          const { tableProps } = useCollection({
            items: rows,
            columns: resizeColumns,
            preferences: { storageKey: 'resize-prefs', storage }
          })
          return () => h(DataTable, { ...tableProps.value, 'data-testid': 'resize' })
        }
      })
      const first = render(Host)
      await drag(handles(first.container)[1]!, 40)
      const saved = JSON.parse(data['resize-prefs'] ?? '{}') as {
        columnWidths?: Record<string, number>
      }
      expect(Object.keys(saved.columnWidths ?? {})).toEqual(['status'])
      const width = saved.columnWidths?.status ?? 0
      first.unmount()

      const again = render(Host)
      await waitFor(() => {
        const head = again.getAllByRole('columnheader')[1]!
        expect(head.getAttribute('style') ?? '').toContain(`${width}px`)
      })
    })
  })

  describe('documented examples', () => {
    it('renders the Default (data-driven) story with rows', () => {
      const { getByTestId, getAllByRole } = render(Default)

      expect(getByTestId('data-table')).toBeTruthy()
      // Header row + at least one body row.
      expect(getAllByRole('row').length).toBeGreaterThan(1)
    })

    it('renders the WithCheckboxes story with a selection column', () => {
      const { getByLabelText } = render(WithCheckboxes)

      expect(getByLabelText('Select all rows')).toBeTruthy()
    })

    it('renders the Empty story with the empty state and a way to create the first row', () => {
      const { getByTestId, getByRole } = render(Empty)

      expect(getByTestId('data-table__empty').textContent).toContain('No workloads yet')
      expect(getByRole('button', { name: 'Create workload' })).toBeTruthy()
    })
  })

  describe('first render', () => {
    it('shows rows it has at mount at once, so server-rendered rows never fade out and back', async () => {
      const view = render(DataTable, { props: { data: rows, columns } })
      const body = view.getAllByRole('rowgroup').at(-1)!
      expect(body.classList.contains('opacity-0')).toBe(false)
      await nextTick()
      expect(body.classList.contains('opacity-0')).toBe(false)
    })
  })

  describe('stacked rows in a narrow box', () => {
    const mountIn = (width: number, props: Record<string, unknown> = {}) => {
      const host = document.createElement('div')
      host.style.width = `${width}px`
      document.body.appendChild(host)
      return render(DataTable, { props: { columns, data: rows, ...props }, container: host })
    }

    it('drops a narrow: false column from the header, the rows and the skeleton below --container-sm', async () => {
      const narrowColumns = columns.map((column, index) =>
        index === 1 ? { ...column, narrow: false } : column
      )
      const view = mountIn(320, { columns: narrowColumns })
      await waitFor(() => expect(view.getAllByRole('row').length).toBe(rows.length + 1))
      const [nameHead, statusHead] = view.getAllByRole('columnheader')
      expect(statusHead?.classList.contains('@max-sm/table:hidden')).toBe(true)
      expect(nameHead?.classList.contains('@max-sm/table:hidden')).toBe(false)
      const bodyRows = view.getAllByRole('row').slice(1)
      for (const row of bodyRows) {
        const cells = within(row).getAllByRole('cell')
        expect(cells[1]?.classList.contains('@max-sm/table:hidden')).toBe(true)
        expect(cells[0]?.classList.contains('@max-sm/table:hidden')).toBe(false)
      }
      await view.rerender({ columns: narrowColumns, data: rows, loading: true })
      await waitFor(() =>
        expect(view.container.querySelector('td [data-testid="skeleton"]')).toBeTruthy()
      )
      const skeletonRow = view.container
        .querySelector('td [data-testid="skeleton"]')!
        .closest('tr') as HTMLElement
      const skeletonCells = within(skeletonRow).getAllByRole('cell')
      expect(skeletonCells[1]?.classList.contains('@max-sm/table:hidden')).toBe(true)
    })

    it('gives the principal loading cell the summary lines of the narrow: false columns', async () => {
      const narrowColumns = columns.map((column, index) =>
        index === 1 ? { ...column, narrow: false } : column
      )
      const view = mountIn(320, { columns: narrowColumns, loading: true })
      await waitFor(() =>
        expect(view.getAllByTestId('data-table__loading-summary').length).toBeGreaterThan(0)
      )
      const summary = view.getAllByTestId('data-table__loading-summary')[0]!
      expect(summary.classList.contains('@max-sm/table:flex')).toBe(true)
      expect(summary.querySelectorAll('[data-testid="skeleton"]')).toHaveLength(1)
      await view.rerender({ columns, data: rows, loading: true })
      await waitFor(() => expect(view.queryByTestId('data-table__loading-summary')).toBeNull())
    })

    it('leaves the summary lines out of the loading cell with showSummary off', async () => {
      const narrowColumns = columns.map((column, index) =>
        index === 1 ? { ...column, narrow: false } : column
      )
      const host = document.createElement('div')
      document.body.appendChild(host)
      const view = render(DataTable, {
        props: { columns: narrowColumns, data: [], loading: true },
        slots: { loading: () => h(DataTableSkeleton, { rows: 2, showSummary: false }) },
        container: host
      })
      await waitFor(() =>
        expect(view.container.querySelectorAll('td [data-testid="skeleton"]').length).toBe(4)
      )
      expect(view.queryByTestId('data-table__loading-summary')).toBeNull()
    })
  })

  describe('density, wrapped lines and stripes', () => {
    it('reflects the preferences on the root and the rows', () => {
      const { getByTestId, getAllByRole } = render(DataTable, {
        props: { columns, data: rows, density: 'compact', wrapLines: true, striped: true }
      })
      const root = getByTestId('data-table')
      expect(root.getAttribute('data-density')).toBe('compact')
      expect(root.hasAttribute('data-wrap')).toBe(true)
      const bodyRows = getAllByRole('row').slice(1)
      expect(bodyRows[1]?.className).toContain('[--table-row-bg:var(--bg-surface-overlay)]')
      expect(bodyRows[1]?.className).toContain('dark:[--table-row-bg:var(--bg-surface-raised)]')
      expect(bodyRows[0]?.className).not.toContain('[--table-row-bg:var(--bg-surface-overlay)]')
    })

    it('renders the Densities example with one table per density, in scale order', async () => {
      const { getAllByTestId, container } = render(Densities)
      const densities = getAllByTestId('data-table').map((root) =>
        root.getAttribute('data-density')
      )
      expect(densities).toEqual(['comfortable', 'compact'])
      await expectNoA11yViolations(container)
    })
  })

  describe('virtual rows', () => {
    const many = Array.from({ length: 10000 }, (_, i) => ({
      id: String(i),
      name: `row-${i}`,
      status: i % 2 ? 'Active' : 'Inactive'
    }))

    it('mounts 10k rows fast and renders only the rows in view', async () => {
      const host = document.createElement('div')
      host.style.width = '1024px'
      document.body.appendChild(host)
      const started = performance.now()
      const view = render(DataTable, {
        props: { columns, data: many, virtual: true, maxHeight: '480px' },
        container: host
      })
      const elapsed = performance.now() - started
      expect(elapsed).toBeLessThan(1000)
      const rendered = view.getAllByRole('row').length - 1
      expect(rendered).toBeGreaterThan(5)
      expect(rendered).toBeLessThan(60)
      expect(view.getByTestId('data-table__table').getAttribute('aria-rowcount')).toBe('10001')

      const viewport = view.getByTestId('data-table__viewport')
      viewport.style.maxHeight = '480px'
      viewport.style.overflow = 'auto'
      viewport.scrollTop = 48 * 5000
      viewport.dispatchEvent(new Event('scroll'))
      await waitFor(() => expect(view.getByText('row-5000')).toBeTruthy())
      const row = view.getByText('row-5000').closest('tr') as HTMLElement
      expect(Number(row.getAttribute('aria-rowindex'))).toBe(5002)
      expect(view.getAllByRole('row').length).toBeLessThan(60)
    })

    it('under manual sorting, filtering and pagination selects and exports every row while rendering only the window', async () => {
      const host = document.createElement('div')
      host.style.width = '1024px'
      document.body.appendChild(host)
      const selection = ref<string[]>([])
      const exported = vi.fn()
      const tableEl = ref<{ exportCsv: (o?: object) => Promise<void> } | null>(null)
      const view = render(
        defineComponent({
          setup: () => () =>
            h(DataTable, {
              ref: tableEl,
              columns,
              data: many,
              virtual: true,
              maxHeight: '480px',
              selectable: true,
              manualSorting: true,
              manualFiltering: true,
              manualPagination: true,
              selectedKeys: selection.value,
              'onUpdate:selectedKeys': (value: string[]) => (selection.value = value),
              onExport: exported
            })
        }),
        { container: host }
      )
      expect(view.getAllByRole('row').length - 1).toBeLessThan(60)
      expect(view.getByTestId('data-table__table').getAttribute('aria-rowcount')).toBe('10001')

      await fireEvent.click(view.getByLabelText('Select all rows'))
      await nextTick()
      expect(selection.value).toHaveLength(10000)
      expect(selection.value).toContain('9999')

      selection.value = selection.value.filter((key) => key !== '42')
      await nextTick()
      await fireEvent.click(view.getByLabelText('Select all rows'))
      await nextTick()
      expect(selection.value).toHaveLength(10000)

      await fireEvent.click(view.getByLabelText('Select all rows'))
      await nextTick()
      expect(selection.value).toHaveLength(0)

      await tableEl.value?.exportCsv({ scope: 'all' })
      expect(exported).toHaveBeenCalledTimes(1)
      expect((exported.mock.calls[0][0] as Event).type).toBe('export')
      expect((exported.mock.calls[0][1] as unknown[]).length).toBe(10000)
      view.unmount()
      host.remove()
    })

    it('measures rows of mixed heights and keeps the rows in view still while scrolling', async () => {
      const long = 'wrapped text that runs over several lines '.repeat(6)
      const mixed = Array.from({ length: 2000 }, (_, i) => ({
        id: String(i),
        name: `row-${i}`,
        status: i % 3 === 0 ? long : 'Active'
      }))
      const host = document.createElement('div')
      host.style.width = '640px'
      document.body.appendChild(host)
      const preflight = document.createElement('style')
      preflight.textContent = 'table { border-collapse: collapse }'
      host.appendChild(preflight)
      const view = render(DataTable, {
        props: { columns, data: mixed, virtual: true, wrapLines: true, maxHeight: '480px' },
        container: host
      })
      const viewport = view.getByTestId('data-table__viewport')
      viewport.style.maxHeight = '480px'
      viewport.style.overflow = 'auto'
      const frames = async (n = 3) => {
        for (let i = 0; i < n; i++) await new Promise((r) => requestAnimationFrame(() => r(null)))
        await nextTick()
      }
      const bodyRows = () => Array.from(viewport.querySelectorAll<HTMLElement>('tr[aria-rowindex]'))
      await frames()
      const heights = new Set(bodyRows().map((row) => row.offsetHeight))
      expect(heights.size).toBeGreaterThan(1)

      viewport.scrollTop = 30_000
      viewport.dispatchEvent(new Event('scroll'))
      await frames(6)
      const top = viewport.getBoundingClientRect().top
      const anchor = bodyRows().find((row) => row.getBoundingClientRect().top >= top) as HTMLElement
      const anchorIndex = anchor.getAttribute('aria-rowindex')
      const before = anchor.getBoundingClientRect().top

      viewport.scrollTop -= 400
      viewport.dispatchEvent(new Event('scroll'))
      await frames(6)
      const same = bodyRows().find((row) => row.getAttribute('aria-rowindex') === anchorIndex)
      expect(same).toBeTruthy()
      expect(
        Math.abs((same as HTMLElement).getBoundingClientRect().top - (before + 400))
      ).toBeLessThan(2)
      const rendered = bodyRows()
      expect(rendered[0].getBoundingClientRect().top).toBeLessThanOrEqual(top)
      expect(rendered.at(-1)?.getBoundingClientRect().bottom).toBeGreaterThanOrEqual(top + 480)

      viewport.scrollTop = viewport.scrollHeight
      viewport.dispatchEvent(new Event('scroll'))
      await frames(8)
      viewport.scrollTop = viewport.scrollHeight
      viewport.dispatchEvent(new Event('scroll'))
      await frames(4)
      const last = bodyRows().at(-1) as HTMLElement
      expect(last.getAttribute('aria-rowindex')).toBe('2001')
      expect(last.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        viewport.getBoundingClientRect().bottom + 1
      )
    })
  })

  describe('long lists without virtual', () => {
    const many = Array.from({ length: 1000 }, (_, i) => ({
      id: String(i),
      name: `row-${i}`,
      status: 'Active'
    }))

    it('renders the first rows and mounts the rest as they near the viewport', async () => {
      const host = document.createElement('div')
      host.style.width = '1024px'
      document.body.appendChild(host)
      const view = render(DataTable, { props: { columns, data: many }, container: host })
      const rendered = () => view.getAllByRole('row').length - 1
      expect(rendered()).toBeLessThan(100)
      expect(view.getByTestId('data-table__table').getAttribute('aria-rowcount')).toBe('1001')
      const gap = view.getByTestId('data-table__lazy-rows')
      expect(gap.offsetHeight).toBeGreaterThan(40 * 900)
      gap.scrollIntoView()
      await waitFor(() => expect(rendered()).toBeGreaterThan(100))
      window.scrollTo(0, document.documentElement.scrollHeight)
      await waitFor(() => expect(view.getByText('row-999')).toBeTruthy(), { timeout: 4000 })
      await waitFor(() => expect(view.queryByTestId('data-table__lazy-rows')).toBeNull())
      expect(view.getByTestId('data-table__table').hasAttribute('aria-rowcount')).toBe(false)
      window.scrollTo(0, 0)
    })

    it('drops back to the rows in reach when the data or the sort changes at the top', async () => {
      const host = document.createElement('div')
      host.style.width = '1024px'
      document.body.appendChild(host)
      const view = render(DataTable, { props: { columns, data: many }, container: host })
      const rendered = () => view.getAllByRole('row').length - 1
      window.scrollTo(0, document.documentElement.scrollHeight)
      await waitFor(() => expect(view.getByText('row-999')).toBeTruthy(), { timeout: 4000 })
      window.scrollTo(0, 0)
      await view.rerender({ columns, data: [...many].reverse() })
      await waitFor(() => expect(rendered()).toBeLessThan(200))
      expect(view.getByTestId('data-table__lazy-rows')).toBeTruthy()
      await view.rerender({ columns, data: many, sorting: [{ id: 'name', desc: true }] })
      expect(rendered()).toBeLessThan(200)
    })

    it('renders every row of a short list at once', () => {
      const view = render(DataTable, { props: { columns, data: many.slice(0, 200) } })
      expect(view.getAllByRole('row')).toHaveLength(201)
      expect(view.queryByTestId('data-table__lazy-rows')).toBeNull()
    })
  })

  describe('with useCollection', () => {
    const Harness = (mode: 'client' | 'server') =>
      defineComponent({
        setup() {
          const data = Array.from({ length: 30 }, (_, i) => ({
            id: String(i + 1),
            name: `item-${String(i + 1).padStart(2, '0')}`,
            status: i % 2 ? 'Active' : 'Inactive'
          }))
          const collection = useCollection({
            ...(mode === 'client'
              ? { items: data }
              : {
                  fetch: async ({
                    page,
                    pageSize,
                    sort
                  }: {
                    page: number
                    pageSize: number
                    sort: { id: string; desc: boolean }[]
                  }) => {
                    const sorted = sort[0]?.desc ? [...data].reverse() : data
                    return {
                      items: sorted.slice((page - 1) * pageSize, page * pageSize),
                      total: data.length
                    }
                  }
                }),
            columns: [
              { accessorKey: 'name', header: 'Name', sortable: true },
              { accessorKey: 'status', header: 'Status' }
            ],
            pagination: { pageSize: 10 },
            selection: {}
          })
          return () =>
            h(
              DataTable,
              { ...collection.tableProps.value, 'data-testid': 'coll' },
              {
                pagination: () =>
                  h(DataTablePagination, { ...collection.paginationProps.value, manual: true })
              }
            )
        }
      })

    it.each(['client', 'server'] as const)('pages and sorts in %s mode', async (mode) => {
      const host = document.createElement('div')
      host.style.width = '1024px'
      document.body.appendChild(host)
      const view = render(Harness(mode), { container: host })
      await waitFor(() => expect(view.getByText('item-01')).toBeTruthy())
      expect(view.getAllByRole('row')).toHaveLength(11)
      await fireEvent.click(view.getByRole('button', { name: 'Next page' }))
      await waitFor(() => expect(view.getByText('item-11')).toBeTruthy())
      expect(view.queryByText('item-01')).toBeNull()
    })

    const exportHarness = (
      mode: 'client' | 'server',
      onExport: (event: Event, rows: unknown[]) => void
    ) =>
      defineComponent({
        setup() {
          const data = Array.from({ length: 30 }, (_, i) => ({
            id: String(i + 1),
            name: `item-${String(i + 1).padStart(2, '0')}`,
            status: i % 2 ? 'Active' : 'Inactive'
          }))
          const matches = (text: string) => data.filter((item) => item.name.includes(text))
          const collection = useCollection({
            ...(mode === 'client'
              ? { items: data }
              : {
                  fetch: async ({ page, pageSize, filteringText }) => {
                    const found = matches(filteringText)
                    return {
                      items: found.slice((page - 1) * pageSize, page * pageSize),
                      total: found.length
                    }
                  },
                  exportAll: async ({ filteringText, scope }) =>
                    scope === 'all' ? data : matches(filteringText)
                }),
            columns: [
              { accessorKey: 'name', header: 'Name' },
              { accessorKey: 'status', header: 'Status' }
            ],
            filtering: { debounce: 0 },
            pagination: { pageSize: 10 }
          })
          collection.setFilteringText('1')
          return () =>
            h(
              DataTable,
              { ...collection.tableProps.value, onExport },
              {
                toolbar: () => h(TableExportButton, { rows: collection.exportItems }),
                pagination: () =>
                  h(DataTablePagination, { ...collection.paginationProps.value, manual: true })
              }
            )
        }
      })

    it.each(['client', 'server'] as const)(
      'exports every match, not only the page, in %s mode',
      async (mode) => {
        const onExport = vi.fn()
        const host = document.createElement('div')
        host.style.width = '1024px'
        document.body.appendChild(host)
        const view = render(exportHarness(mode, onExport), { container: host })
        await waitFor(() => expect(view.getByText('item-10')).toBeTruthy())
        await fireEvent.click(view.getByTestId('table-export-button'))
        await waitFor(() => expect(onExport).toHaveBeenCalled())
        expect(onExport.mock.calls[0][0]).toBeInstanceOf(Event)
        const exported = onExport.mock.calls[0][1] as { name: string }[]
        expect(exported.map((row) => row.name)).toEqual([
          'item-01',
          ...Array.from({ length: 10 }, (_, i) => `item-1${i}`),
          'item-21'
        ])
        expect(view.getAllByRole('row')).toHaveLength(11)
      }
    )
  })

  describe('export', () => {
    it('downloads the rows the caller passes and the visible columns', async () => {
      const created: string[] = []
      const createObjectURL = vi
        .spyOn(URL, 'createObjectURL')
        .mockImplementation((blob: Blob | MediaSource) => {
          void (blob as Blob).text().then((text) => created.push(text))
          return 'blob:test'
        })
      const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
      const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
      const tableEl = ref<{ exportCsv: (o?: object) => Promise<void> } | null>(null)
      render(
        defineComponent({
          setup: () => () =>
            h(DataTable, {
              ref: tableEl,
              columns: [
                { id: 'label', accessorKey: 'name', header: 'Name' },
                { accessorKey: 'status', header: 'Status' }
              ],
              data: rows
            })
        })
      )
      await tableEl.value?.exportCsv({ rows: [{ id: '9', name: 'Zulu', status: 'Active' }] })
      await waitFor(() => expect(created).toHaveLength(1))
      expect(created[0]).toBe('Name,Status\r\nZulu,Active')
      createObjectURL.mockRestore()
      revoke.mockRestore()
      click.mockRestore()
    })
  })

  it.each([
    ['en', 'Actions'],
    ['pt-BR', 'Ações'],
    ['es', 'Acciones']
  ])(
    'names the row-actions column header in %s, so axe finds no empty header',
    async (locale, name) => {
      const view = render(
        defineComponent({
          setup: () => () =>
            h(
              ConfigProvider,
              { locale, catalogs: LOCALES },
              {
                default: () =>
                  h(
                    DataTable,
                    { data: rows, columns: [...columns, { id: 'actions', type: 'action' }] },
                    { 'cell-actions': () => h('button', { type: 'button' }, 'Edit') }
                  )
              }
            )
        })
      )
      expect(view.getByRole('columnheader', { name })).toBeTruthy()
      await expectNoA11yViolations(view.container)
    }
  )

  it('renames the memoised row checkboxes when the locale changes at runtime', async () => {
    const locale = ref('en')
    const view = render(
      defineComponent({
        setup: () => () =>
          h(
            ConfigProvider,
            { locale: locale.value, catalogs: LOCALES },
            { default: () => h(DataTable, { data: rows, columns, selectable: true }) }
          )
      })
    )
    expect(view.getByRole('checkbox', { name: 'Select row Charlie' })).toBeTruthy()
    locale.value = 'es'
    await nextTick()
    await nextTick()
    expect(view.getByRole('checkbox', { name: 'Seleccionar la fila Charlie' })).toBeTruthy()
  })

  it('wires the Default example: a row click opens the workload route and Delete asks first', async () => {
    const view = render(Default)
    await fireEvent.click(view.getByText('Workload Bravo').closest('tr') as HTMLElement)
    expect(view.getByTestId('data-table-default-route').textContent).toContain('/workloads/1002')
    expect(view.getAllByRole('row')).toHaveLength(4)
    await userEvent.click(view.getByRole('button', { name: 'Actions for Workload Bravo' }))
    await userEvent.click(await within(document.body).findByRole('menuitem', { name: /Delete/ }))
    const dialog = await within(document.body).findByRole('alertdialog')
    expect(view.getAllByRole('row')).toHaveLength(4)
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete workload' }))
    await waitFor(() => expect(view.getAllByRole('row')).toHaveLength(3))
    expect(view.queryByText('Workload Bravo')).toBeNull()
  })

  describe('export order', () => {
    const exported = async (props: Record<string, unknown>): Promise<string> => {
      const created: string[] = []
      const createObjectURL = vi
        .spyOn(URL, 'createObjectURL')
        .mockImplementation((blob: Blob | MediaSource) => {
          void (blob as Blob).text().then((text) => created.push(text))
          return 'blob:test'
        })
      const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
      const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
      const tableEl = ref<{ exportCsv: (o?: object) => Promise<void> } | null>(null)
      const view = render(
        defineComponent({
          setup: () => () =>
            h(DataTable, {
              ref: tableEl,
              columns: [{ accessorKey: 'name', header: 'Name' }],
              ...props
            })
        })
      )
      await tableEl.value?.exportCsv()
      await waitFor(() => expect(created).toHaveLength(1))
      createObjectURL.mockRestore()
      revoke.mockRestore()
      click.mockRestore()
      view.unmount()
      return created[0] ?? ''
    }

    it('exports the filtered scope in the sort order the table shows', async () => {
      // Sorting applies only to a sortable column; the table shows (and exports) the data order otherwise.
      const csv = await exported({
        data: rows,
        sortable: true,
        sorting: [{ id: 'name', desc: false }]
      })
      expect(csv).toBe('Name\r\nAlpha\r\nBravo\r\nCharlie')
    })

    it('exports a tree with its child rows after their parent', async () => {
      const tree = [
        { id: 'p', name: 'Parent', children: [{ id: 'c', name: 'Child' }] },
        { id: 'q', name: 'Other' }
      ]
      const csv = await exported({
        data: tree,
        getSubRows: (row: { children?: unknown[] }) => row.children
      })
      expect(csv).toBe('Name\r\nParent\r\nChild\r\nOther')
    })
  })

  describe('slot presence', () => {
    it('names the table by a v-if caption slot that appears and disappears after mount', async () => {
      const shown = ref(false)
      const { getByTestId, queryByTestId } = render({
        components: { DataTable, Table },
        setup: () => ({ shown, rows, columns }),
        template: `<DataTable :data="rows" :columns="columns"><template v-if="shown" #caption><span data-testid="probe">Three domains</span></template></DataTable>`
      })
      const table = getByTestId('data-table__table')
      expect(queryByTestId('table-caption')).toBeNull()
      expect(table.hasAttribute('aria-labelledby')).toBe(false)

      shown.value = true
      await nextTick()
      const caption = getByTestId('table-caption')
      expect(queryByTestId('probe')).not.toBeNull()
      expect(table.getAttribute('aria-labelledby')).toBe(caption.id)

      shown.value = false
      await nextTick()
      expect(queryByTestId('table-caption')).toBeNull()
      expect(queryByTestId('probe')).toBeNull()
      expect(table.hasAttribute('aria-labelledby')).toBe(false)
    })
  })

  it('reads a typed boolean filter in any case', () => {
    const fields = [{ id: 'enabled', label: 'Enabled', type: 'boolean' as const }]
    const typed = (value: string) =>
      fromQuery(
        { tokens: [{ propertyKey: 'enabled', operator: '=', value }], operation: 'and' },
        [],
        fields
      )[0]?.value
    expect([typed('True'), typed('true'), typed('False')]).toEqual([true, true, false])
  })

  describe('filter events carry the DOM event first', () => {
    beforeAll(async () => {
      await Promise.all([
        import('../property-filter/property-filter.vue'),
        import('../filter-menu/filter-menu.vue')
      ])
    })

    const filterFields = [
      {
        id: 'status',
        label: 'Status',
        type: 'select' as const,
        options: [
          { label: 'Active', value: 'Active' },
          { label: 'Inactive', value: 'Inactive' }
        ]
      },
      { id: 'name', label: 'Name', type: 'text' as const }
    ]
    const applied = { field: 'status', operator: 'eq' as const, value: 'Active' }
    const models: unknown[][] = []
    const renderFiltered = (type: 'menu' | 'property' = 'menu') =>
      render(DataTable, {
        props: {
          data: rows,
          columns: [
            { accessorKey: 'name', header: 'Name' },
            { accessorKey: 'status', header: 'Status' }
          ],
          rowKey: 'id',
          ariaLabel: 'People'
        },
        slots: {
          toolbar: () =>
            h(TableFilter, {
              type,
              fields: filterFields,
              modelValue: [applied],
              'onUpdate:modelValue': (next?: unknown[]) => models.push(next ?? [])
            }),
          filters: () => h(FilterMenu.ChipGroup)
        }
      })
    const chipRemove = async (view: ReturnType<typeof renderFiltered>): Promise<HTMLElement> => {
      const chip = await view.findByTestId('filter-menu-chip-group__chip-status')
      return [...chip.querySelectorAll<HTMLElement>('button')].at(-1) as HTMLElement
    }

    it('emits filter-remove as (event, filter) from a pointer click on the chip', async () => {
      const view = renderFiltered()
      await userEvent.click(await chipRemove(view))
      const payload = view.emitted()['filter-remove']?.[0] as unknown[]
      expect(payload[0]).toBeInstanceOf(MouseEvent)
      expect(payload[1]).toEqual(applied)
    })

    it('emits filter-remove as (event, filter) from the keyboard', async () => {
      const view = renderFiltered()
      ;(await chipRemove(view)).focus()
      await userEvent.keyboard('{Enter}')
      const payload = view.emitted()['filter-remove']?.[0] as unknown[]
      expect(payload[0]).toBeInstanceOf(Event)
      expect(payload[1]).toEqual(applied)
    })

    it('renders the applied filters as PropertyFilter tokens with type="property", AND only', async () => {
      const view = renderFiltered('property')
      const field = await view.findByTestId('table-filter')
      await waitFor(() => {
        expect(field.textContent).toContain('Active')
        expect(view.getAllByRole('row')).toHaveLength(3)
      })
      expect(view.queryByTestId('table-filter__operation')).toBeNull()
    })

    it('emits filter-apply as (event, filters) when a property token is removed', async () => {
      const view = renderFiltered('property')
      const field = await view.findByTestId('table-filter')
      await waitFor(() => expect(field.textContent).toContain('Active'))
      const remove = within(field).getAllByRole('button', { name: /^Remove/ })[0] as HTMLElement
      await userEvent.click(remove)
      const payload = view.emitted()['filter-apply']?.at(-1) as unknown[]
      expect(payload[0]).toBeInstanceOf(Event)
      expect(payload[1]).toEqual([])
      expect(models.at(-1)).toEqual([])
    })
  })

  describe('TableFilter (menu) and FilterMenu.ChipGroup in a DataTable', () => {
    const panel = (): HTMLElement | null =>
      document.body.querySelector<HTMLElement>('[data-testid="table-filter__panel"]')
    const menuTrigger = (): HTMLButtonElement =>
      document.body.querySelector<HTMLButtonElement>(
        '[data-testid="table-filter__trigger"] button'
      )!
    const option = (value: string): HTMLElement =>
      document.body.querySelector<HTMLElement>(`[data-testid="table-filter__option-${value}"]`)!
    const visibleNames = (container: HTMLElement): string[] =>
      [...container.querySelectorAll('tr')]
        .slice(1)
        .map((row) => row.querySelector('td, [role="gridcell"]')?.textContent?.trim() ?? '')

    const settle = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 10))
    const ready = (): Promise<void> =>
      waitFor(
        () => {
          expect(menuTrigger()).toBeTruthy()
          expect(
            document.body.querySelector('[data-testid^="filter-menu-chip-group"]')
          ).toBeTruthy()
        },
        { timeout: 3000 }
      )

    const openField = async (id: string): Promise<void> => {
      await settle()
      await fireEvent.click(menuTrigger())
      await waitFor(() => expect(panel()).not.toBeNull(), { timeout: 3000 })
      await fireEvent.click(
        document.body.querySelector<HTMLElement>(`[data-testid="table-filter__field-${id}"]`)!
      )
      await waitFor(() =>
        expect(panel()?.querySelector(`[data-level="values:${id}"]`)).not.toBeNull()
      )
    }

    it('renders the menu over the table filter fields with the applied count and the chips', async () => {
      const { getByTestId } = render(FilterMenuExample)
      await ready()
      expect(menuTrigger().getAttribute('aria-label')).toBe('Filter, 1 applied')
      expect(getByTestId('table-filter__count')).toMatchTextContent('1')
      const chip = getByTestId('filter-menu-chip-group__chip-region')
      expect(chip).toMatchTextContent('Region')
      expect(chip).toMatchTextContent('us-east')
      expect(chip).toMatchTextContent('+1')
    })

    it('filters the rows client-side from the menu picks', async () => {
      const { container } = render(FilterMenuExample)
      await ready()
      await waitFor(() =>
        expect(visibleNames(container as HTMLElement)).toEqual([
          'storefront',
          'docs-portal',
          'checkout-api'
        ])
      )
      await openField('status')
      await fireEvent.click(option('Active'))
      await waitFor(() =>
        expect(visibleNames(container as HTMLElement)).toEqual(['storefront', 'docs-portal'])
      )
    })

    it('writes in, eq, within and between filters with the event first on apply', async () => {
      const filters = ref<TableAppliedFilter[]>([])
      const applies: unknown[][] = []
      render(
        defineComponent({
          setup: () => () =>
            h(
              DataTable,
              {
                data: [{ id: '1', name: 'storefront', status: 'Active', modified: '2026-11-02' }],
                columns: [
                  { accessorKey: 'name', header: 'Name' },
                  { accessorKey: 'status', header: 'Status' }
                ],
                rowKey: 'id',
                onFilterApply: (...args: unknown[]) => applies.push(args)
              },
              {
                toolbar: () =>
                  h(TableFilter, {
                    modelValue: filters.value,
                    fields: [
                      {
                        id: 'status',
                        label: 'Status',
                        type: 'select',
                        options: [{ label: 'Active', value: 'Active' }]
                      },
                      { id: 'modified', label: 'Last modified', type: 'date' },
                      { id: 'name', label: 'Name', type: 'text' }
                    ],
                    'onUpdate:modelValue': (next?: TableAppliedFilter[]) =>
                      (filters.value = next ?? [])
                  })
              }
            )
        })
      )
      await waitFor(() => expect(menuTrigger()).toBeTruthy())
      await settle()
      await fireEvent.click(menuTrigger())
      await waitFor(() => expect(panel()).not.toBeNull(), { timeout: 3000 })
      expect(document.body.querySelector('[data-testid="table-filter__field-name"]')).toBeNull()
      await fireEvent.click(
        document.body.querySelector<HTMLElement>('[data-testid="table-filter__field-status"]')!
      )
      await waitFor(() => expect(option('Active')).toBeTruthy())
      await fireEvent.click(option('Active'))
      expect(filters.value).toEqual([
        { field: 'status', operator: 'eq', value: 'Active', label: 'Status: Active' }
      ])
      expect(applies.at(-1)?.[0]).toBeInstanceOf(Event)
      await waitFor(() => expect(panel()?.querySelector('[data-level="fields"]')).not.toBeNull())
      await fireEvent.click(
        document.body.querySelector<HTMLElement>('[data-testid="table-filter__field-modified"]')!
      )
      await waitFor(() => expect(option('30d')).toBeTruthy())
      await fireEvent.click(option('30d'))
      expect(filters.value).toContainEqual({
        field: 'modified',
        operator: 'within',
        value: '30d',
        label: 'Last modified: Last 30 days'
      })
    })

    it('reopens the menu at the chip field and removes the field filter from its chip', async () => {
      const { getByTestId, queryByTestId } = render(FilterMenuExample)
      await ready()
      const chip = getByTestId('filter-menu-chip-group__chip-region')
      await settle()
      await fireEvent.click(chip.querySelector<HTMLElement>('[role="button"], button') ?? chip)
      await waitFor(() =>
        expect(panel()?.querySelector('[data-level="values:region"]')).not.toBeNull()
      )
      const remove = [
        ...getByTestId('filter-menu-chip-group__chip-region').querySelectorAll<HTMLElement>(
          'button'
        )
      ].at(-1)!
      remove.focus()
      await fireEvent.click(remove)
      await waitFor(() => expect(queryByTestId('filter-menu-chip-group__chip-region')).toBeNull())
      await waitFor(() => expect(document.activeElement).toBe(menuTrigger()))
      expect(menuTrigger().getAttribute('aria-label')).toBe('Filter')
    })

    it('has no axe violations', async () => {
      const { container } = render(FilterMenuExample)
      await ready()
      await expectNoA11yViolations(container)
    })
  })

  describe('CollectionPreferences in a DataTable toolbar', () => {
    const panel = (): HTMLElement | null =>
      document.body.querySelector<HTMLElement>('[data-testid="collection-preferences__columns"]')
    const headers = (container: HTMLElement): string[] =>
      [...container.querySelectorAll('th')].map((cell) => cell.textContent?.trim() ?? '')
    const open = async (view: ReturnType<typeof render>): Promise<HTMLElement> => {
      await new Promise((resolve) => setTimeout(resolve, 10))
      await fireEvent.click(view.getByTestId('collection-preferences__trigger'))
      await waitFor(() => expect(panel()).not.toBeNull(), { timeout: 3000 })
      return panel() as HTMLElement
    }

    it('lists the table columns with the locked one and writes visibility back on Confirm', async () => {
      const view = render(FilterMenuExample)
      await waitFor(() => expect(headers(view.container as HTMLElement)).toContain('Status'))
      const columns = await open(view)
      const rows = within(columns).getAllByTestId('collection-preferences__column')
      expect(rows.map((row) => row.textContent)).toEqual(
        expect.arrayContaining([expect.stringContaining('Name'), expect.stringContaining('Status')])
      )
      const locked = columns.querySelector('[data-locked]')
      expect(locked?.textContent).toContain('Name')
      const status = rows.find((row) => row.textContent?.includes('Status')) as HTMLElement
      await userEvent.click(within(status).getByRole('switch'))
      await userEvent.click(within(document.body).getByTestId('collection-preferences__confirm'))
      await waitFor(() => expect(headers(view.container as HTMLElement)).not.toContain('Status'))
      expect(headers(view.container as HTMLElement)).toContain('Name')
      expect(view.emitted()).toBeTruthy()
    })

    it('has no axe violations with the panel open', async () => {
      const view = render(FilterMenuExample)
      const columns = await open(view)
      await expectNoA11yViolations(columns.closest('[role="dialog"]') as HTMLElement)
    })
  })

  describe('density, page sizes and data states', () => {
    const headCells = (container: HTMLElement) =>
      Array.from(container.querySelectorAll<HTMLElement>('th'))

    it('compacts the header with density', () => {
      const dense = render(DataTable, { props: { columns, data: rows, density: 'compact' } })
      expect(
        headCells(dense.container as HTMLElement).every((cell) => cell.hasAttribute('data-compact'))
      ).toBe(true)
      dense.unmount()
      const roomy = render(DataTable, { props: { columns, data: rows } })
      expect(
        headCells(roomy.container as HTMLElement).some((cell) => cell.hasAttribute('data-compact'))
      ).toBe(false)
    })

    const paged = (pagination: Record<string, unknown>, table: Record<string, unknown> = {}) => {
      const events = { page: [] as number[], pageSize: [] as number[] }
      const tableProps = ref<Record<string, unknown>>({ columns, ...table })
      const pagingProps = ref<Record<string, unknown>>(pagination)
      const view = render(
        defineComponent({
          components: { DataTable, DataTablePagination },
          setup: () => ({ tableProps, pagingProps, events }),
          template: `
            <DataTable v-bind="tableProps">
              <template #pagination>
                <DataTablePagination
                  v-bind="pagingProps"
                  @update:page="(page) => events.page.push(page)"
                  @update:page-size="(size) => events.pageSize.push(size)"
                />
              </template>
            </DataTable>
          `
        })
      )
      return { view, events, tableProps, pagingProps }
    }
    const numbered = (count: number) =>
      Array.from({ length: count }, (_, i) => ({
        id: String(i),
        name: `Row ${i}`,
        status: 'Active'
      }))

    it('offers pageSizeOptions in the footer, 10 to 100 by default', () => {
      const sizes = (container: HTMLElement) =>
        Array.from(container.querySelectorAll('option')).map((option) => option.value)
      const next = paged({ pageSizeOptions: [5, 15], pageSize: 5 }, { data: numbered(30) })
      expect(sizes(next.view.container as HTMLElement)).toEqual(['5', '15'])
      next.view.unmount()
      const standard = paged({}, { data: numbered(30) })
      expect(sizes(standard.view.container as HTMLElement)).toEqual(['10', '25', '50', '100'])
    })

    it('renders the page and page size the part names from the first render', () => {
      const { view } = paged({ page: 2, pageSize: 5 }, { data: numbered(12) })
      expect(view.getAllByRole('row')).toHaveLength(6)
      expect(view.getByText('Row 5')).toBeTruthy()
      expect(view.queryByText('Row 4')).toBeNull()
      expect(view.getByTestId('data-table-pagination')).toBeTruthy()
    })

    it('renders one page from the first render with the default page, sortable or not', () => {
      for (const sortable of [true, false]) {
        const { view } = paged({}, { data: numbered(13), sortable })
        expect(view.getAllByRole('row')).toHaveLength(11)
        expect(view.getByText('Row 9')).toBeTruthy()
        expect(view.queryByText('Row 10')).toBeNull()
        view.unmount()
      }
    })

    it('renders every row without a pagination part', () => {
      const view = render(DataTable, { props: { columns, data: numbered(30) } })
      expect(view.getAllByRole('row')).toHaveLength(31)
      expect(view.queryByTestId('data-table-pagination')).toBeNull()
    })

    it('draws the bar under the viewport and before the footer slot, with the part attributes', async () => {
      const shown = ref<boolean>(true)
      const view = render(
        defineComponent({
          components: { DataTable, DataTablePagination },
          setup: () => ({ data: numbered(12), columns, shown }),
          template: `
            <DataTable :data="data" :columns="columns">
              <template v-if="shown" #pagination>
                <DataTablePagination :page-size="5" data-testid="pager" class="mt-0" />
              </template>
              <template #footer><p>Totals</p></template>
            </DataTable>
          `
        })
      )
      const bar = view.getByTestId('pager')
      expect(bar.getAttribute('data-slot')).toBe('data-table-pagination')
      expect(bar.classList.contains('mt-0')).toBe(true)
      const after = (a: Node, b: Node) =>
        Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)
      expect(after(view.getByTestId('data-table__viewport'), bar)).toBe(true)
      expect(after(bar, view.getByText('Totals'))).toBe(true)
      expect(view.getAllByRole('row')).toHaveLength(6)
      shown.value = false
      await nextTick()
      expect(view.queryByTestId('pager')).toBeNull()
      expect(view.getAllByRole('row')).toHaveLength(13)
    })

    it('moves pages through the footer and emits a 1-based update:page', async () => {
      const { view, events } = paged({ pageSize: 5 }, { data: numbered(12) })
      await fireEvent.click(view.getByRole('button', { name: 'Next page' }))
      expect(events.page.at(-1)).toBe(2)
      expect(view.getByText('Row 5')).toBeTruthy()
      expect(view.queryByText('Row 0')).toBeNull()
    })

    it('shows the page a controlled v-model:page names and returns to page 1 on a new page size', async () => {
      const { view, events, pagingProps } = paged({ pageSize: 5, page: 3 }, { data: numbered(12) })
      expect(view.getByText('Row 10')).toBeTruthy()
      expect(view.queryByText('Row 0')).toBeNull()
      pagingProps.value = { pageSize: 10, page: 3 }
      await nextTick()
      await nextTick()
      expect(events.page.at(-1)).toBe(1)
    })

    it('renders data as one page and reports only the page under manual', async () => {
      const { view, events } = paged(
        { manual: true, total: 40, pageSize: 5 },
        { data: numbered(5) }
      )
      expect(view.getAllByRole('row')).toHaveLength(6)
      expect(view.getByTestId('data-table-pagination').textContent).toMatch(/of 40/)
      await fireEvent.click(view.getByRole('button', { name: 'Next page' }))
      expect(events.page.at(-1)).toBe(2)
      expect(view.getByText('Row 0')).toBeTruthy()
    })

    it('keeps the page when data changes: a removed row or a reorder on page 2 stays on page 2', async () => {
      const { view, events, tableProps } = paged({ pageSize: 5 }, { data: numbered(12) })
      await fireEvent.click(view.getByRole('button', { name: 'Next page' }))
      expect(events.page.at(-1)).toBe(2)
      tableProps.value = { columns, data: numbered(12).filter((row) => row.id !== '6') }
      await nextTick()
      await nextTick()
      expect(events.page.at(-1)).toBe(2)
      expect(view.getByText('Row 7')).toBeTruthy()
      expect(view.queryByText('Row 0')).toBeNull()
      tableProps.value = { columns, data: [...numbered(12)].reverse() }
      await nextTick()
      await nextTick()
      expect(events.page.at(-1)).toBe(2)
      expect(view.getByText('Row 6')).toBeTruthy()
    })

    it('clamps the page to the last one when the rows shrink below it', async () => {
      const { view, events, tableProps } = paged({ pageSize: 5, page: 3 }, { data: numbered(12) })
      expect(view.getByText('Row 10')).toBeTruthy()
      tableProps.value = { columns, data: numbered(7) }
      await nextTick()
      await nextTick()
      expect(events.page.at(-1)).toBe(2)
      expect(view.getByText('Row 5')).toBeTruthy()
    })

    it('returns to page 1 on a new sort', async () => {
      const { view, events } = paged({ pageSize: 5 }, { data: numbered(12), sortable: true })
      await fireEvent.click(view.getByRole('button', { name: 'Next page' }))
      expect(events.page.at(-1)).toBe(2)
      const nameHead = view
        .getAllByRole('columnheader')
        .find((head) => within(head).queryByText('Name') !== null) as HTMLElement
      await fireEvent.click(within(nameHead).getByRole('button', { name: /^Sort by/ }))
      await nextTick()
      expect(events.page.at(-1)).toBe(1)
    })

    it('renders skeleton rows with aria-busy and ignores row clicks while loading', async () => {
      const view = render(DataTable, { props: { columns, data: rows, loading: true } })
      expect(view.container.querySelector('[aria-busy="true"]')).toBeTruthy()
      expect(view.queryByText('Charlie')).toBeNull()
      const body = view.getAllByRole('row').slice(1)
      if (body[0]) await fireEvent.click(body[0])
      expect(view.emitted()['row-click']).toBeUndefined()
    })

    it('draws at most 10 skeleton rows while the first page of 25 loads', () => {
      const { view } = paged({ pageSize: 25 }, { data: [], loading: true })
      expect(view.getAllByRole('row').slice(1)).toHaveLength(10)
    })

    it('draws one skeleton row per row it holds while loading, so a short preview list keeps its height', () => {
      const view = render(DataTable, {
        props: { columns, data: rows.slice(0, 3), loading: true }
      })
      expect(view.getAllByRole('row').slice(1)).toHaveLength(3)
    })

    const withSkeleton = (skeleton: Record<string, unknown>, table: Record<string, unknown>) => {
      const tableProps = ref<Record<string, unknown>>({ columns, ...table })
      const view = render(
        defineComponent({
          components: { DataTable, DataTableSkeleton },
          setup: () => ({ tableProps, skeleton }),
          template: `
            <DataTable v-bind="tableProps">
              <template #loading>
                <DataTableSkeleton v-bind="skeleton" />
              </template>
            </DataTable>
          `
        })
      )
      return { view, tableProps }
    }

    it('draws the rows DataTableSkeleton names while the first rows load', () => {
      const { view } = withSkeleton({ rows: 3 }, { data: [], loading: true })
      const body = view.getByTestId('data-table-skeleton')
      expect(body.getAttribute('data-slot')).toBe('data-table-skeleton')
      expect(within(body).getAllByRole('row')).toHaveLength(3)
      expect(view.container.querySelector('[aria-busy="true"]')).toBeTruthy()
    })

    it('keeps one skeleton row per row it holds on a reload, whatever DataTableSkeleton names', () => {
      const { view } = withSkeleton({ rows: 6 }, { data: rows, loading: true })
      expect(within(view.getByTestId('data-table-skeleton')).getAllByRole('row')).toHaveLength(3)
    })

    it('falls back to the page size capped at 10 when DataTableSkeleton names no rows', () => {
      const { view } = withSkeleton({}, { data: [], loading: true })
      expect(within(view.getByTestId('data-table-skeleton')).getAllByRole('row')).toHaveLength(10)
    })

    it('ignores a DataTableSkeleton row count that is not a finite number above 0', () => {
      for (const count of [Number.POSITIVE_INFINITY, Number.NaN, -2, 0.5]) {
        const { view } = withSkeleton({ rows: count }, { data: [], loading: true })
        expect(within(view.getByTestId('data-table-skeleton')).getAllByRole('row')).toHaveLength(10)
        view.unmount()
      }
    })

    it('lets a consumer data-testid win on DataTableSkeleton and draws nothing once loaded', async () => {
      const { view, tableProps } = withSkeleton(
        { rows: 2, 'data-testid': 'domains-skeleton' },
        { data: [], loading: true }
      )
      expect(within(view.getByTestId('domains-skeleton')).getAllByRole('row')).toHaveLength(2)
      tableProps.value = { columns, data: rows, loading: false }
      await nextTick()
      expect(view.queryByTestId('domains-skeleton')).toBeNull()
      expect(view.getByText('Charlie')).toBeTruthy()
    })

    it('renders the LoadingRowCount example with three skeleton rows and no a11y violations', async () => {
      const view = render(LoadingRowCount)
      expect(within(view.getByTestId('data-table-skeleton')).getAllByRole('row')).toHaveLength(3)
      await expectNoA11yViolations(view.container)
    })

    it('states no row count while the first page loads, and hides only the count on a known total', async () => {
      const { view, tableProps } = paged({}, { data: [], loading: true })
      const footer = view.getByTestId('data-table-pagination')
      expect(footer.textContent).not.toMatch(/Showing/)
      expect(view.getByTestId('data-table-pagination__loading')).toBeTruthy()
      expect(view.queryByRole('navigation')).toBeNull()
      tableProps.value = { columns, data: rows, loading: false }
      await nextTick()
      expect(view.getByTestId('data-table-pagination').textContent).toMatch(/Showing 1 to/)
      tableProps.value = { columns, data: rows, loading: true }
      await nextTick()
      expect(view.getByRole('navigation')).toBeTruthy()
      expect(view.getByTestId('data-table-pagination').textContent).not.toMatch(/Showing/)
    })

    it('draws no pagination bar once the rows are empty or no row matches', async () => {
      const empty = paged({}, { data: [] })
      expect(empty.view.queryByTestId('data-table-pagination')).toBeNull()
      empty.view.unmount()
      const search = ref('zzzz')
      const view = render(
        defineComponent({
          components: { DataTable, DataTablePagination, TableSearch },
          setup: () => ({ rows, columns, search }),
          template: `
            <DataTable :data="rows" :columns="columns">
              <template #toolbar><TableSearch v-model="search" /></template>
              <template #pagination><DataTablePagination /></template>
            </DataTable>
          `
        })
      )
      expect(view.queryByTestId('data-table-pagination')).toBeNull()
      expect(view.queryByText(/Showing 0 to 0/)).toBeNull()
      search.value = ''
      await nextTick()
      await nextTick()
      expect(view.getByTestId('data-table-pagination').textContent).toMatch(/Showing 1 to 3/)
    })

    it('shows the error in an alert in place of the rows, and the error slot replaces it', () => {
      const view = render(DataTable, {
        props: { columns, data: rows, error: 'The service did not answer.' }
      })
      const alert = view.getByRole('alert')
      expect(alert.textContent).toContain('Could not load the data')
      expect(alert.textContent).toContain('The service did not answer.')
      expect(view.queryByText('Charlie')).toBeNull()
      view.unmount()
      const custom = render(DataTable, {
        props: { columns, data: [], error: 'Timeout' },
        slots: { error: ({ message }: { message: string }) => h('p', `Custom: ${message}`) }
      })
      expect(custom.getByRole('alert').textContent).toBe('Custom: Timeout')
      expect(custom.queryByTestId('data-table__empty')).toBeNull()
    })

    it('marks the default error as danger and offers Try again only when refresh is bound', async () => {
      const plain = render(DataTable, { props: { columns, data: [], error: 'Timeout' } })
      expect(plain.getAllByRole('alert')).toHaveLength(1)
      expect(plain.getByRole('alert').getAttribute('data-severity')).toBe('danger')
      expect(plain.queryByRole('button', { name: 'Try again' })).toBeNull()
      plain.unmount()
      const refreshes: unknown[][] = []
      const view = render(DataTable, {
        props: {
          columns,
          data: [],
          error: 'Timeout',
          onRefresh: (...args: unknown[]) => refreshes.push(args)
        }
      })
      await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
      expect(refreshes).toHaveLength(1)
      expect(refreshes[0][0]).toBeInstanceOf(MouseEvent)
    })

    it('says no rows match a search, apart from the empty state, and clears it', async () => {
      const view = render(
        defineComponent({
          setup: () => () =>
            h(DataTable, { columns, data: rows }, { toolbar: () => h(TableSearch) })
        })
      )
      expect(
        view.container.querySelector('[data-testid="data-table-empty"][data-type="no-match"]')
      ).toBeNull()
      await fireEvent.update(view.getByTestId('table-search') as HTMLInputElement, 'zzz')
      const noMatch = view.container.querySelector(
        '[data-testid="data-table-empty"][data-type="no-match"]'
      )!
      expect(noMatch.getAttribute('data-slot')).toBe('list-state')
      expect(noMatch.querySelector('[role="status"]')).toBeNull()
      await waitFor(() =>
        expect(noMatch.textContent).toContain('No rows match the search or filters.')
      )
      expect(noMatch.textContent).toContain('No matching rows')
      expect(view.queryByText('No data yet')).toBeNull()
      await fireEvent.click(view.getByRole('button', { name: 'Clear filters' }))
      await nextTick()
      expect(
        view.container.querySelector('[data-testid="data-table-empty"][data-type="no-match"]')
      ).toBeNull()
      expect(view.getByText('Charlie')).toBeTruthy()
      expect((view.getByTestId('table-search') as HTMLInputElement).value).toBe('')
    })

    it('lets the empty slot own the no-match case too', async () => {
      const view = render(
        defineComponent({
          setup: () => () =>
            h(
              DataTable,
              { columns, data: rows },
              { toolbar: () => h(TableSearch), empty: () => h('p', 'Nothing here') }
            )
        })
      )
      await fireEvent.update(view.getByTestId('table-search') as HTMLInputElement, 'zzz')
      expect(view.getByText('Nothing here')).toBeTruthy()
      expect(
        view.container.querySelector('[data-testid="data-table-empty"][data-type="no-match"]')
      ).toBeNull()
    })

    it('round-trips getSnapshot and setSnapshot', async () => {
      const tableEl = ref<{
        getSnapshot: () => { sorting: unknown[]; page: number; pageSize: number }
        setSnapshot: (next: {
          sorting?: { id: string; desc: boolean }[]
          page?: number
          pageSize?: number
        }) => void
      } | null>(null)
      render(
        defineComponent({
          setup: () => () =>
            h(DataTable, {
              ref: tableEl,
              columns: [{ accessorKey: 'name', header: 'Name', sortable: true }],
              data: rows,
              sortable: true
            })
        })
      )
      expect(tableEl.value?.getSnapshot().sorting).toEqual([])
      expect(tableEl.value?.getSnapshot().page).toBe(1)
      expect(tableEl.value?.getSnapshot().pageSize).toBe(10)
      tableEl.value?.setSnapshot({ sorting: [{ id: 'name', desc: true }] })
      await nextTick()
      expect(tableEl.value?.getSnapshot().sorting).toEqual([{ id: 'name', desc: true }])
      tableEl.value?.setSnapshot({ page: 2, pageSize: 25 })
      await nextTick()
      expect(tableEl.value?.getSnapshot().page).toBe(2)
      expect(tableEl.value?.getSnapshot().pageSize).toBe(25)
    })

    it('emits refresh from TableRefreshButton through the root', async () => {
      const refreshes: unknown[][] = []
      const view = render(
        defineComponent({
          setup: () => () =>
            h(
              DataTable,
              { columns, data: rows, onRefresh: (...args: unknown[]) => refreshes.push(args) },
              { toolbar: () => h(TableRefreshButton) }
            )
        })
      )
      await fireEvent.click(view.getByRole('button', { name: /refresh/i }))
      expect(refreshes).toHaveLength(1)
      expect(refreshes[0][0]).toBeInstanceOf(MouseEvent)
    })

    it('spins TableRefreshButton while the table loads and blocks a second press', async () => {
      const refreshes: unknown[][] = []
      const view = render(
        defineComponent({
          setup: () => () =>
            h(
              DataTable,
              {
                columns,
                data: rows,
                loading: true,
                onRefresh: (...args: unknown[]) => refreshes.push(args)
              },
              { toolbar: () => h(TableRefreshButton) }
            )
        })
      )
      const button = view.getByRole('button', { name: /refresh/i })
      expect(button.getAttribute('aria-busy')).toBe('true')
      expect(view.getByTestId('table-refresh-button__loading')).toBeTruthy()
      await fireEvent.click(button)
      expect(refreshes).toHaveLength(0)
    })

    it('names TableSearch from the locale catalog and an ariaLabel', () => {
      const view = render(
        defineComponent({
          setup: () => () =>
            h(DataTable, { columns, data: rows }, { toolbar: () => h(TableSearch) })
        })
      )
      expect(view.getByRole('textbox', { name: 'Search the table' })).toBeTruthy()
      view.unmount()
      const named = render(
        defineComponent({
          setup: () => () =>
            h(
              DataTable,
              { columns, data: rows },
              { toolbar: () => h(TableSearch, { 'aria-label': 'Search domains' }) }
            )
        })
      )
      expect(named.getByRole('textbox', { name: 'Search domains' })).toBeTruthy()
    })
  })

  describe('state examples', () => {
    it('render their state and have no axe violations', async () => {
      for (const example of [
        Loading,
        ErrorExample,
        NoMatchExample,
        ExportExample,
        SerializableState
      ]) {
        const view = render(example)
        await nextTick()
        await expectNoA11yViolations(view.container)
        view.unmount()
      }
    })

    it('retries the Error example into loading and clears the NoMatch example', async () => {
      const failed = render(ErrorExample)
      await fireEvent.click(failed.getByRole('button', { name: 'Try again' }))
      await nextTick()
      expect(failed.queryByRole('alert')).toBeNull()
      expect(failed.getByTestId('data-table__table').getAttribute('aria-busy')).toBe('true')
      failed.unmount()
      const filtered = render(NoMatchExample)
      expect(await filtered.findByText('No workloads match your search')).toBeTruthy()
      await fireEvent.click(filtered.getByRole('button', { name: 'Clear filters' }))
      await nextTick()
      expect(filtered.getByText('acme-store')).toBeTruthy()
    })

    it('emits retry from Try again, and refresh only when nothing listens to retry', async () => {
      const both = { retry: 0, refresh: 0 }
      const view = render(DataTable, {
        props: {
          columns,
          data: [],
          error: 'Could not load.',
          onRetry: () => both.retry++,
          onRefresh: () => both.refresh++
        }
      })
      await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
      expect(both).toEqual({ retry: 1, refresh: 0 })
      view.unmount()
      const legacy = { refresh: 0 }
      const only = render(DataTable, {
        props: { columns, data: [], error: 'Could not load.', onRefresh: () => legacy.refresh++ }
      })
      await fireEvent.click(only.getByRole('button', { name: 'Try again' }))
      expect(legacy.refresh).toBe(1)
    })

    it('takes the empty texts from DataTableEmpty in the empty slot', async () => {
      const view = render(
        defineComponent({
          setup: () => () =>
            h(
              DataTable,
              { columns, data: [] },
              {
                empty: () =>
                  h(DataTableEmpty, {
                    emptyTitle: 'No workloads yet',
                    emptyDescription: 'Create one to start.'
                  })
              }
            )
        })
      )
      const empty = view.getByTestId('data-table-empty')
      expect(empty.getAttribute('data-type')).toBe('empty')
      expect(empty.textContent).toContain('No workloads yet')
      expect(empty.textContent).toContain('Create one to start.')
      await expectNoA11yViolations(view.container)
    })

    it('announces a failed load and an empty table through the page live region', async () => {
      clearAnnouncer()
      const state = ref({ loading: true, error: '' })
      render(
        defineComponent({
          setup: () => () => h(DataTable, { columns, data: [], ...state.value })
        })
      )
      expect(announced()).toBe('Loading')
      state.value = { loading: false, error: 'Could not load.' }
      await nextTick()
      expect(announced()).toBe('Could not load.')
      state.value = { loading: false, error: '' }
      await nextTick()
      expect(announced()).toBe('No data yet')
      clearAnnouncer()
    })

    it('speaks the words a DataTableEmpty in the empty slot shows, not the catalog', async () => {
      clearAnnouncer()
      const data = ref<typeof rows>(rows)
      const view = render(
        defineComponent({
          setup: () => () =>
            h(
              DataTable,
              { columns, data: data.value },
              {
                toolbar: () => h(TableSearch),
                empty: () =>
                  h(DataTableEmpty, {
                    emptyTitle: 'No workloads yet',
                    noMatch: 'No workloads match your search'
                  })
              }
            )
        })
      )
      await fireEvent.update(view.getByTestId('table-search') as HTMLInputElement, 'zzz')
      await nextTick()
      expect(
        await within(view.container as HTMLElement).findByText('No workloads match your search')
      ).toBeTruthy()
      expect(announced()).toBe('No workloads match your search')
      await fireEvent.update(view.getByTestId('table-search') as HTMLInputElement, '')
      await nextTick()
      data.value = []
      await nextTick()
      await nextTick()
      expect(announced()).toBe('No workloads yet')
      clearAnnouncer()
    })

    it('saves and restores the view in the SerializableState example', async () => {
      const view = render(SerializableState)
      await fireEvent.click(view.getByRole('button', { name: 'Save view' }))
      expect(view.getByRole('button', { name: 'Restore view' }).hasAttribute('disabled')).toBe(
        false
      )
    })
  })

  describe('DataTable examples name each row control after its row', () => {
    it.each([
      ['default', Default],
      ['with-checkboxes', WithCheckboxes]
    ])('%s gives every row actions button its own name', (_name, example) => {
      const { getAllByRole } = render(example)
      const names = getAllByRole('button')
        .map((button) => button.getAttribute('aria-label') ?? '')
        .filter((name) => name.startsWith('Actions for'))
      expect(names).toEqual([
        'Actions for Workload Alpha',
        'Actions for Workload Bravo',
        'Actions for Workload Charlie'
      ])
    })
  })
})
