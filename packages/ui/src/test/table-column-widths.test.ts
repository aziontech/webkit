import './reflow.css'

import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import DataTableRoot from '../components/data/data-table/data-table.vue'
import type { TableColumn } from '../components/data/table/injection-key'
import { hostable } from './hostable'

const DataTable = hostable(DataTableRoot)

type Row = { id: string; name: string; status: string; editor: string; modified: string }

const rows: Row[] = [
  {
    id: '1001',
    name: 'Workload Alpha checkout',
    status: 'Active and serving traffic',
    editor: 'jane.doe@example.com',
    modified: 'Jan 1, 2026, 09:00 AM'
  }
]

const columns: TableColumn[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'status', header: 'Status' },
  { accessorKey: 'id', header: 'ID', sortable: false },
  { accessorKey: 'editor', header: 'Last Editor', sortable: false, grow: 2 },
  { accessorKey: 'modified', header: 'Last Modified', grow: 2 },
  { id: 'actions', header: '', type: 'action', sortable: false }
]

const settle = async () => {
  await nextTick()
  await new Promise((resolve) => setTimeout(resolve, 150))
}

const mount = (initial: Row[], loading = false) => {
  const data = ref<Row[]>(initial)
  const busy = ref(loading)
  const view = render(
    defineComponent({
      setup: () => () =>
        h('div', { style: { width: '390px' } }, [
          h(DataTable, {
            data: data.value,
            loading: busy.value,
            columns,
            rowKey: 'id',
            sortable: true,
            ariaLabel: 'Workloads'
          })
        ])
    })
  )
  const heads = () => Array.from(view.container.querySelectorAll<HTMLElement>('th'))
  const widths = () => heads().map((head) => Math.round(head.getBoundingClientRect().width))
  return { data, busy, heads, widths }
}

const visuallyHidden = (element: HTMLElement): boolean =>
  getComputedStyle(element).clipPath.startsWith('inset(50%')

const clipped = (head: HTMLElement): boolean =>
  [head, ...Array.from(head.querySelectorAll<HTMLElement>('*'))].some(
    (element) => !visuallyHidden(element) && element.scrollWidth > element.clientWidth + 1
  )

describe('DataTable column widths at 390px', () => {
  it.each([
    { state: 'empty', initial: [] as Row[], loading: false },
    { state: 'loading', initial: [] as Row[], loading: true }
  ])('shows every header label whole when the table is $state', async ({ initial, loading }) => {
    const { heads } = mount(initial, loading)
    await settle()

    expect(
      heads()
        .filter(clipped)
        .map((head) => head.textContent?.trim())
    ).toEqual([])
  })

  it('keeps the loaded column widths while it reloads and when it empties', async () => {
    const { data, busy, widths } = mount(rows)
    await settle()
    const loaded = widths()

    busy.value = true
    await settle()
    expect(widths()).toEqual(loaded)

    busy.value = false
    data.value = []
    await settle()
    expect(widths()).toEqual(loaded)

    data.value = rows
    await settle()
    expect(widths()).toEqual(loaded)
  })
})
