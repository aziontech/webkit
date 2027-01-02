import { cleanup, fireEvent, render, within } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, ref } from 'vue'

import Default from '../../../../examples/table/default.vue'
import Empty from '../../../../examples/table/empty.vue'
import ErrorExample from '../../../../examples/table/error.vue'
import LoadingExample from '../../../../examples/table/loading.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { hostable } from '../../../test/hostable'
import DataTableRoot from '../data-table/data-table.vue'
import Table from './index'
import tableSource from './table.vue?raw'
import TableBody from './table-body/table-body.vue'
import TableCaption from './table-caption/table-caption.vue'
import TableCell from './table-cell/table-cell.vue'
import TableFooter from './table-footer/table-footer.vue'
import TableHeadCell from './table-head-cell/table-head-cell.vue'
import TableHeader from './table-header/table-header.vue'
import TableRow from './table-row/table-row.vue'
import TableSortButton from './table-sort-button/table-sort-button.vue'
import TableToolbar from './table-toolbar/table-toolbar.vue'

const rows = [
  { id: '1', name: 'Charlie', status: 'Active' },
  { id: '2', name: 'Alpha', status: 'Inactive' },
  { id: '3', name: 'Bravo', status: 'Active' }
]

describe('Table', () => {
  describe('hand-composed', () => {
    describe('compound API (Object.assign dot-notation)', () => {
      it('attaches every public sub-component to the root compound', () => {
        // Grounded in index.ts: Object.assign(Table, { Header, Body, Footer,
        // Caption, Row, HeadCell, Cell, SortButton, Toolbar, Search }).
        expect(Table.Header).toBe(TableHeader)
        expect(Table.Body).toBe(TableBody)
        expect(Table.Footer).toBe(TableFooter)
        expect(Table.Caption).toBe(TableCaption)
        expect(Table.Row).toBe(TableRow)
        expect(Table.HeadCell).toBe(TableHeadCell)
        expect(Table.Cell).toBe(TableCell)
        expect(Table.SortButton).toBe(TableSortButton)
        expect(Table.Toolbar).toBe(TableToolbar)
      })

      it('attaches only the structural parts, so the compound loads no preset or toolbar control', () => {
        expect(
          Object.keys(Table)
            .filter((key) => /^[A-Z]/.test(key))
            .sort()
        ).toEqual([
          'Body',
          'Caption',
          'Cell',
          'Footer',
          'HeadCell',
          'Header',
          'Row',
          'SortButton',
          'Toolbar'
        ])
      })
    })

    describe('composition mode (hand-composed tree via sub-components)', () => {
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

      it('renders the composed tree with the semantic table roles', () => {
        const { getByRole, getAllByRole } = render(CompositionTree)

        // Root -> role=table; header/body -> rowgroup; each Row -> role=row.
        expect(getByRole('table')).toBeTruthy()
        expect(getAllByRole('rowgroup')).toHaveLength(2) // header + body
        // 1 header row + 3 body rows.
        expect(getAllByRole('row')).toHaveLength(4)
        expect(getAllByRole('columnheader')).toHaveLength(2)
      })

      it('renders cell content through the composed TableCell sub-components', () => {
        const { getAllByRole } = render(CompositionTree)

        const cells = getAllByRole('cell')
        // 3 rows x 2 cells.
        expect(cells).toHaveLength(6)
        expect(cells[0].textContent?.trim()).toBe('Charlie')
        expect(cells[1].textContent?.trim()).toBe('Active')
      })

      it('derives child testids from the root context (provide/inject)', () => {
        // TableInjectionKey.testId flows to descendants; each builds its own
        // BEM-suffixed id from `ctx.testId`.
        const { getByTestId, getAllByTestId } = render(CompositionTree)

        expect(getByTestId('table')).toBeTruthy()
        expect(getByTestId('table-header')).toBeTruthy()
        expect(getByTestId('table-body')).toBeTruthy()
        expect(getByTestId('table-caption')).toBeTruthy()
        expect(getAllByTestId('table-head-cell')).toHaveLength(2)
        expect(getAllByTestId('table-cell')).toHaveLength(6)
      })

      it('keeps the parts on their own test ids under a custom root testid', () => {
        const Custom = defineComponent({
          components: { Table, TableBody, TableRow, TableCell },
          setup: () => ({ items: rows.slice(0, 1) }),
          template: `
          <Table data-testid="my-table">
            <TableBody>
              <TableRow v-for="item in items" :key="item.id">
                <TableCell>{{ item.name }}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        `
        })
        const { getByTestId } = render(Custom)

        expect(getByTestId('my-table')).toBeTruthy()
        expect(getByTestId('table-body')).toBeTruthy()
        expect(getByTestId('table-cell')).toBeTruthy()
      })
    })
    describe('TableRow — selected state (composition)', () => {
      it('reflects the selected prop as data-state / aria-selected', () => {
        const Tree = defineComponent({
          components: { Table, TableBody, TableRow, TableCell },
          template: `
          <Table>
            <TableBody>
              <TableRow selected>
                <TableCell>picked</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>plain</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        `
        })
        const { getAllByRole } = render(Tree)

        const [selected, plain] = getAllByRole('row')
        expect(selected.getAttribute('data-state')).toBe('selected')
        expect(selected.getAttribute('aria-selected')).toBe('true')
        expect(plain.getAttribute('data-state')).toBe('unselected')
        expect(plain.getAttribute('aria-selected')).toBeNull()
      })
    })

    describe('TableHeadCell — sort affordance & event (composition)', () => {
      it('exposes aria-sort only when sortable and emits sort on the SortButton click', async () => {
        const Tree = defineComponent({
          components: { Table, TableHeader, TableRow, TableHeadCell },
          setup() {
            const direction = ref<'none' | 'ascending' | 'descending'>('none')
            const events: Array<'ascending' | 'descending'> = []
            const onSort = (d: 'ascending' | 'descending') => {
              events.push(d)
              direction.value = d
            }
            return { direction, onSort, events }
          },
          template: `
          <Table>
            <TableHeader>
              <TableRow>
                <TableHeadCell sortable :sort-direction="direction" @sort="onSort">
                  Name
                </TableHeadCell>
                <TableHeadCell>Status</TableHeadCell>
              </TableRow>
            </TableHeader>
          </Table>
        `
        })
        const { getAllByRole, getByRole } = render(Tree)

        const [sortableHead, plainHead] = getAllByRole('columnheader')
        // aria-sort present (none) on the sortable head, absent on the plain one.
        expect(sortableHead.getAttribute('aria-sort')).toBe('none')
        expect(plainHead.getAttribute('aria-sort')).toBeNull()
        expect(sortableHead.getAttribute('data-sortable')).toBe('true')

        // The SortButton (IconButton) is rendered inside the sortable head; from
        // 'none' the first toggle yields 'ascending'.
        expect(getByRole('table')).toBeTruthy()
        const button = within(sortableHead).getByRole('button', { name: 'Sort by Name' })
        await fireEvent.click(button)

        // The parent's @sort handler received 'ascending' and aria-sort updated.
        expect(sortableHead.getAttribute('aria-sort')).toBe('ascending')
        const sorted = within(sortableHead).getByRole('button', { name: 'Sort by Name' })
        expect(sorted).toHaveAccessibleDescription('Sorted ascending')
      })
    })

    describe('TableHeadCell — movable grip', () => {
      const mountHead = (movable: boolean, type: 'default' | 'action' = 'default') => {
        const sorts: string[] = []
        const starts: PointerEvent[] = []
        const keys: string[] = []
        const Tree = defineComponent({
          components: { Table, TableHeader, TableRow, TableHeadCell },
          setup: () => ({
            movable,
            type,
            onSort: (direction: string) => sorts.push(direction),
            onStart: (event: PointerEvent) => starts.push(event),
            onKey: (event: KeyboardEvent) => keys.push(event.key)
          }),
          template: `
          <Table>
            <TableHeader>
              <TableRow>
                <TableHeadCell sortable :movable="movable" :type="type" @sort="onSort" @move-start="onStart" @move-keydown="onKey">
                  Name
                </TableHeadCell>
              </TableRow>
            </TableHeader>
          </Table>
        `
        })
        const view = render(Tree)
        return { view, sorts, starts, keys }
      }
      const press = (pointerType: string, button = 0): PointerEvent =>
        new PointerEvent('pointerdown', { bubbles: true, button, pointerType })

      it('draws the grip before the label only when movable, and never on an action cell', async () => {
        const plain = mountHead(false)
        expect(plain.view.queryByTestId('table-head-cell__grip')).toBeNull()
        expect(plain.view.getByRole('columnheader').hasAttribute('data-movable')).toBe(false)
        cleanup()
        const action = mountHead(true, 'action')
        expect(action.view.queryByTestId('table-head-cell__grip')).toBeNull()
        cleanup()
        const { view } = mountHead(true)
        const head = view.getByRole('columnheader')
        const grip = await view.findByTestId('table-head-cell__grip')
        expect(head.getAttribute('data-movable')).toBe('true')
        expect(head.firstElementChild).toContainElement(grip)
        expect(grip).toHaveAccessibleName('Move Name')
        expect(grip).toHaveAccessibleDescription(
          'Drag, click for the move menu, or press Arrow Left or Arrow Right to move.'
        )
      })

      it('reports a mouse press and the move keys, and a click on it never sorts', async () => {
        const { view, sorts, starts, keys } = mountHead(true)
        const grip = await view.findByTestId('table-head-cell__grip')
        await fireEvent.click(grip)
        expect(sorts).toEqual([])
        grip.dispatchEvent(press('touch'))
        grip.dispatchEvent(press('mouse', 2))
        expect(starts).toEqual([])
        grip.dispatchEvent(press('mouse'))
        expect(starts.length).toBe(1)
        for (const key of ['ArrowLeft', 'ArrowRight', 'Home', 'End', 'ArrowDown', 'a'])
          await fireEvent.keyDown(grip, { key })
        expect(keys).toEqual(['ArrowLeft', 'ArrowRight', 'Home', 'End'])
      })

      it('always renders the sort button of a sortable column', () => {
        const { view } = mountHead(false)
        expect(view.getByRole('button', { name: 'Sort by Name' })).toBeTruthy()
      })
    })

    describe('TableHeadCell and TableCell — divided', () => {
      it('marks a divided head cell and body cell, and no other', () => {
        const { getAllByRole } = render(
          defineComponent({
            components: { Table, TableHeader, TableBody, TableRow, TableHeadCell, TableCell },
            template: `
              <Table>
                <TableHeader><TableRow>
                  <TableHeadCell divided>Name</TableHeadCell>
                  <TableHeadCell>Status</TableHeadCell>
                </TableRow></TableHeader>
                <TableBody><TableRow>
                  <TableCell divided>storefront</TableCell>
                  <TableCell>Live</TableCell>
                </TableRow></TableBody>
              </Table>`
          })
        )
        const [name, status] = getAllByRole('columnheader')
        expect(name?.getAttribute('data-divided')).toBe('true')
        expect(status?.hasAttribute('data-divided')).toBe(false)
        const [first, second] = getAllByRole('cell')
        expect(first?.getAttribute('data-divided')).toBe('true')
        expect(second?.hasAttribute('data-divided')).toBe(false)
      })
    })

    describe('TableHeadCell — one tab stop per sortable column (APG sortable table)', () => {
      it('keeps the header cell out of the tab order and names the sort button with the column', () => {
        const { getAllByRole } = render(
          defineComponent({
            components: { Table, TableHeader, TableRow, TableHeadCell },
            template: `
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHeadCell sortable sort-direction="none">Name</TableHeadCell>
                  <TableHeadCell>Status</TableHeadCell>
                </TableRow>
              </TableHeader>
            </Table>
          `
          })
        )
        const nameHead = getAllByRole('columnheader').find(
          (h) => within(h).queryByText('Name') !== null
        ) as HTMLElement
        expect(nameHead.hasAttribute('tabindex')).toBe(false)
        expect(nameHead.getAttribute('aria-sort')).toBe('none')
        const focusable = nameHead.querySelectorAll(
          'button, [tabindex]:not([tabindex="-1"]), a[href], input'
        )
        expect(focusable).toHaveLength(1)
        expect(within(nameHead).getByRole('button', { name: 'Sort by Name' })).toBe(focusable[0])
        expect((focusable[0] as HTMLElement).hasAttribute('aria-label')).toBe(false)
        expect(nameHead).toHaveAccessibleName('Name')
      })
    })

    describe('TableSortButton — direction glyph, aria-label & sort payload', () => {
      it('cycles ascending, descending, none and exposes the matching aria-label', async () => {
        const { getByRole, emitted, rerender } = render(TableSortButton, {
          props: { sortDirection: 'none' as const }
        })

        // sortDirection=none -> label "Sort column"; first click -> ascending.
        const btn = getByRole('button', { name: 'Sort column' })
        await fireEvent.click(btn)
        expect((emitted().sort as string[][])[0]).toEqual(['ascending'])

        // sortDirection=ascending -> label "Sorted ascending"; click -> descending.
        await rerender({ sortDirection: 'ascending' as const })
        const asc = getByRole('button', { name: 'Sorted ascending' })
        await fireEvent.click(asc)
        const sorts = emitted().sort as string[][]
        expect(sorts[sorts.length - 1]).toEqual(['descending'])

        // sortDirection=descending -> click -> none, so a sort can be cleared.
        await rerender({ sortDirection: 'descending' as const })
        await fireEvent.click(getByRole('button', { name: 'Sorted descending' }))
        expect(sorts[sorts.length - 1]).toEqual(['none'])
      })
    })

    describe('documented examples', () => {
      it('renders the Default story cleanly', () => {
        const { getByTestId, getAllByRole } = render(Default)

        expect(getByTestId('table')).toBeTruthy()
        // 1 header row + 5 body rows (the story slices the first five records).
        expect(getAllByRole('row')).toHaveLength(6)
      })
      it('never stacks a hand-composed table', () => {
        const { getByTestId } = render(Default)

        expect(getByTestId('table').hasAttribute('data-stacked')).toBe(false)
      })
    })
  })

  describe('root (markup only)', () => {
    it('loads no table engine: the root imports neither TanStack nor the data-driven parts', () => {
      expect(tableSource).not.toMatch(/@tanstack/)
      expect(tableSource).not.toMatch(/pagination\.vue|checkbox\.vue|utils\/csv/)
    })

    it('frames the toolbar band, the viewport and the footer around the composed table', async () => {
      const view = render(
        defineComponent({
          components: { Table, TableBody, TableRow, TableCell, TableFooter },
          template: `
          <Table density="compact" wrap-lines bordered aria-label="Domains">
            <template #title>Domains</template>
            <template #toolbar><button type="button">Refresh</button></template>
            <TableBody><TableRow><TableCell>acme-prod</TableCell></TableRow></TableBody>
            <template #footer><TableFooter>3 domains</TableFooter></template>
          </Table>
        `
        })
      )
      const root = view.getByTestId('table')
      expect(root.getAttribute('data-density')).toBe('compact')
      expect(root.hasAttribute('data-wrap')).toBe(true)
      expect(root.hasAttribute('data-bordered')).toBe(true)
      const table = view.getByRole('table', { name: 'Domains' })
      expect(root.hasAttribute('aria-label')).toBe(false)
      expect(table.contains(view.getByRole('button', { name: 'Refresh' }))).toBe(false)
      expect(table.contains(view.getByText('3 domains'))).toBe(false)
      expect(view.getByTestId('table__toolbar').textContent).toContain('Domains')
      await fireEvent.scroll(view.getByTestId('table__viewport'))
      await expectNoA11yViolations(view.container)
    })
  })
  describe('list states (CODE_QUALITY 3.7)', () => {
    const mount = (props: Record<string, unknown>, count: number) => {
      const events: string[] = []
      const view = render(
        defineComponent({
          components: { Table, TableBody, TableRow, TableCell, TableHeader, TableHeadCell },
          setup: () => ({
            props,
            list: rows.slice(0, count),
            onRetry: () => events.push('retry'),
            onLoadMore: () => events.push('load-more')
          }),
          template: `
          <Table aria-label="Domains" v-bind="props" @retry="onRetry" @load-more="onLoadMore">
            <TableHeader><TableRow><TableHeadCell>Name</TableHeadCell></TableRow></TableHeader>
            <TableBody>
              <TableRow v-for="row in list" :key="row.id"><TableCell>{{ row.name }}</TableCell></TableRow>
            </TableBody>
          </Table>
        `
        })
      )
      return { view, events }
    }

    it('renders nothing extra while the app sets no list state', () => {
      const { view } = mount({}, 0)
      expect(view.queryByTestId('table-body__state')).toBeNull()
      expect(view.container.querySelector('[data-slot="table-body-state"]')).toBeNull()
    })

    it('shows the empty state with the app title when the body has no rows', async () => {
      const { view } = mount({ emptyTitle: 'No domains yet', emptyDescription: 'Add one.' }, 0)
      expect(await view.findByText('No domains yet')).toBeTruthy()
      expect(view.getByText('Add one.')).toBeTruthy()
      await expectNoA11yViolations(view.container)
    })

    it('reads an empty filtered body as no match', async () => {
      const { view } = mount({ filtered: true, noMatch: 'No domains match' }, 0)
      expect(await view.findByText('No domains match')).toBeTruthy()
    })

    it('shows a failed load and emits retry from Try again', async () => {
      const { view, events } = mount({ error: 'Could not load the domains.' }, 0)
      expect(await view.findByText('Could not load the domains.')).toBeTruthy()
      await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
      expect(events).toEqual(['retry'])
    })

    it('marks the table busy while loading', () => {
      const { view } = mount({ loading: true }, 0)
      expect(view.getByRole('table').getAttribute('aria-busy')).toBe('true')
    })

    it('offers Load more after the rows and emits load-more', async () => {
      const { view, events } = mount({ moreRows: true }, 2)
      expect(view.getByText('Alpha')).toBeTruthy()
      await fireEvent.click(await view.findByRole('button', { name: 'Load more' }))
      expect(events).toEqual(['load-more'])
      await expectNoA11yViolations(view.container)
    })

    it('the Loading example marks the table busy under its header', async () => {
      const view = render(LoadingExample)
      expect(view.getByRole('table').getAttribute('aria-busy')).toBe('true')
      expect(view.getByRole('columnheader', { name: 'Name' })).toBeTruthy()
      await expectNoA11yViolations(view.container)
    })

    it('the Empty and Error examples render their states and recover', async () => {
      const empty = render(Empty)
      expect(await empty.findByText('No workloads yet')).toBeTruthy()
      await expectNoA11yViolations(empty.container)
      empty.unmount()
      const failed = render(ErrorExample)
      await fireEvent.click(await failed.findByRole('button', { name: 'Try again' }))
      expect(failed.getByText('Workload Alpha')).toBeTruthy()
      await expectNoA11yViolations(failed.container)
    })

    it('hides the state row while rows show and nothing is pending', () => {
      const { view } = mount({ emptyTitle: 'No domains yet' }, 2)
      const row = view.container.querySelector<HTMLElement>('[data-slot="table-body-state"]')!
      expect(row.hidden).toBe(true)
      expect(view.queryByText('No domains yet')).toBeNull()
    })
  })

  describe('cut-off text', () => {
    const CutOff = defineComponent({
      components: { Table, TableHeader, TableBody, TableRow, TableHeadCell, TableCell },
      template: `
        <Table aria-label="Records">
          <TableBody>
            <TableRow>
              <TableCell>
                <span class="truncate" data-testid="long" style="display:block;width:40px;overflow:hidden;white-space:nowrap">Points www at the origin server</span>
              </TableCell>
              <TableCell>
                <span class="truncate" data-testid="short" style="display:block;width:200px;overflow:hidden;white-space:nowrap">A</span>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>`
    })

    const hover = (el: HTMLElement) =>
      el.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }))

    it('shows the full text of a cut-off cell in a tooltip', async () => {
      const view = render(CutOff)
      const tooltipText = () => document.body.querySelector('[role="tooltip"]')?.textContent?.trim()
      for (let attempt = 0; attempt < 10 && !tooltipText(); attempt += 1) {
        hover(view.getByTestId('long'))
        await new Promise((resolve) => setTimeout(resolve, 350))
      }
      expect(tooltipText()).toBe('Points www at the origin server')
      expect(document.body.querySelector('[data-testid="table__truncated__panel"]')).not.toBeNull()
    })

    const touch = (el: HTMLElement, type: string) =>
      el.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType: 'touch' }))
    const panelText = () => document.body.querySelector('[role="tooltip"]')?.textContent?.trim()
    const ready = async (el: HTMLElement) => {
      await expect
        .poll(
          () => {
            const text = panelText()
            if (!text) hover(el)
            return text
          },
          { interval: 350, timeout: 5000 }
        )
        .toBeTruthy()
      touch(el, 'pointerdown')
      touch(el, 'pointerup')
      el.dispatchEvent(new PointerEvent('pointerout', { bubbles: true, pointerType: 'mouse' }))
      await expect.poll(panelText).toBeUndefined()
    }

    it('shows the full text on a tap', async () => {
      const long = render(CutOff).getByTestId('long')
      await ready(long)
      touch(long, 'pointerdown')
      touch(long, 'pointerup')
      long.click()
      await expect.poll(panelText).toBe('Points www at the origin server')
    })

    it('leaves the tap to a row that acts on it and shows the text on a press and hold', async () => {
      const view = render(hostable(DataTableRoot), {
        props: {
          data: [{ id: '1', name: 'Points www at the origin server' }],
          columns: [{ accessorKey: 'name', header: 'Name' }],
          onRowClick: () => {}
        },
        attrs: { style: 'width: 60px' }
      })
      const cell = (await view.findByText('Points www at the origin server')) as HTMLElement
      cell.style.cssText = 'display:block;width:40px;overflow:hidden;white-space:nowrap'
      cell.classList.add('truncate')
      await ready(cell)
      touch(cell, 'pointerdown')
      touch(cell, 'pointerup')
      cell.click()
      await new Promise((resolve) => setTimeout(resolve, 700))
      expect(panelText()).toBeUndefined()
      touch(cell, 'pointerdown')
      await expect.poll(panelText, { timeout: 2000 }).toBe('Points www at the origin server')
    })

    it('shows nothing for text that fits', async () => {
      const view = render(CutOff)
      hover(view.getByTestId('short'))
      await new Promise((resolve) => setTimeout(resolve, 400))
      expect(document.body.querySelector('[role="tooltip"]')).toBeNull()
    })
  })

  describe('states DataTable sets on the parts', () => {
    it('marks only the last resizable head cell data-row-end, and lifts no column at rest', async () => {
      const DataTable = hostable(DataTableRoot)
      const view = render(DataTable, {
        props: {
          data: rows,
          columns: [
            { accessorKey: 'name', header: 'Name' },
            { accessorKey: 'status', header: 'Status' },
            { id: 'actions', header: '', type: 'action' as const }
          ]
        }
      })
      const heads = await view.findAllByRole('columnheader')
      const headOf = (label: string) => heads.find((cell) => cell.textContent?.includes(label))
      expect(headOf('Status')?.hasAttribute('data-row-end')).toBe(true)
      expect(headOf('Name')?.hasAttribute('data-row-end')).toBe(false)
      expect(view.container.querySelectorAll('[data-row-end]')).toHaveLength(1)
      expect(view.container.querySelector('[data-column-dragging], [data-column-shift]')).toBeNull()
    })

    it('marks the last column a phone shows data-narrow-row-end', async () => {
      const view = render(hostable(DataTableRoot), {
        props: {
          data: rows,
          columns: [
            { accessorKey: 'name', header: 'Name' },
            { accessorKey: 'status', header: 'Status', narrow: false }
          ]
        }
      })
      const marked = await view.findAllByRole('columnheader', { name: /Name|Status/ })
      const narrow = marked.filter((cell) => cell.hasAttribute('data-narrow-row-end'))
      expect(narrow.map((cell) => cell.textContent)).toEqual([expect.stringContaining('Name')])
      expect(view.container.querySelector('[data-row-end]')?.textContent).toContain('Status')
    })
  })
})
