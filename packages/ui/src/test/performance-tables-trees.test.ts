import { describe, it } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import DataGridRoot from '../components/data/data-grid/data-grid.vue'
import DataTableRoot from '../components/data/data-table/data-table.vue'
import TableCellLink from '../components/data/table/table-cell-link/table-cell-link.vue'
import TableCellTags from '../components/data/table/table-cell-tags/table-cell-tags.vue'
import Tree from '../components/data/tree/tree.vue'
import { useCollection, type UseCollectionReturn } from '../composables/use-collection'
import { hostable } from './hostable'
import { calibrateBudgets, type Case, check, measure } from './performance-harness'

calibrateBudgets()

const DataGrid = hostable(DataGridRoot)

const DataTable = hostable(DataTableRoot)

function treeCase(expandAll = false): Case {
  const items = Array.from({ length: 50 }, (_, f) => ({
    id: `f${f}`,
    label: `folder-${f}`,
    icon: 'az az-folder',
    children: Array.from({ length: 99 }, (_, c) => ({
      id: `f${f}/c${c}`,
      label: `file-${c}.txt`,
      icon: 'az az-file',
      description: `${c} KB`
    }))
  }))
  const expanded = ref<string[]>(expandAll ? items.map((item) => item.id) : [])
  return {
    mount: () => ({
      render: () =>
        h(Tree, {
          items,
          openKeys: expanded.value,
          'onUpdate:openKeys': (v: string[]) => (expanded.value = v),
          ariaLabel: 'Objects'
        })
    }),
    update: () => {
      expanded.value = expandAll ? expanded.value.slice(1) : ['f0', 'f1']
    }
  }
}

function treeExpandedCase(): Case {
  const items = Array.from({ length: 20 }, (_, f) => ({
    id: `f${f}`,
    label: `folder-${f}`,
    icon: 'az az-folder',
    children: Array.from({ length: 49 }, (_, c) => ({
      id: `f${f}/c${c}`,
      label: `file-${c}.txt`,
      icon: 'az az-file',
      description: `${c} KB`
    }))
  }))
  const expanded = ref<string[]>(items.map((item) => item.id))
  return {
    mount: () => ({
      render: () =>
        h(Tree, {
          items,
          openKeys: expanded.value,
          'onUpdate:openKeys': (v: string[]) => (expanded.value = v),
          ariaLabel: 'Objects'
        })
    }),
    update: () => {
      expanded.value = []
    }
  }
}

function treeMultiSelectCase(): Case {
  const items = Array.from({ length: 50 }, (_, f) => ({
    id: `f${f}`,
    label: `folder-${f}`,
    icon: 'az az-folder',
    children: Array.from({ length: 99 }, (_, c) => ({
      id: `f${f}/c${c}`,
      label: `file-${c}.txt`,
      icon: 'az az-file'
    }))
  }))
  const ids = items.flatMap((folder) => [folder.id, ...folder.children.map((child) => child.id)])
  const selectedKeys = ref<string[]>([])
  return {
    mount: () => ({
      render: () =>
        h(Tree, {
          items,
          openKeys: ['f0', 'f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'f8', 'f9'],
          selectable: 'multiple',
          selectedKeys: selectedKeys.value,
          'onUpdate:selectedKeys': (v: string[]) => (selectedKeys.value = v),
          ariaLabel: 'Objects'
        })
    }),
    update: () => {
      selectedKeys.value = ids
    }
  }
}

function dataGridCase(): Case {
  const columns = Array.from({ length: 8 }, (_, i) => ({
    id: `c${i}`,
    header: `Column ${i}`,
    type: i % 2 ? ('number' as const) : ('text' as const)
  }))
  const rows = ref(
    Array.from({ length: 1000 }, (_, r) => ({
      id: String(r),
      ...Object.fromEntries(columns.map((c, i) => [c.id, i % 2 ? r * i : `Row ${r} ${i}`]))
    }))
  )
  return {
    mount: () => ({
      render: () =>
        h(DataGrid, {
          columns,
          modelValue: rows.value,
          'onUpdate:modelValue': (next: typeof rows.value) => (rows.value = next),
          ariaLabel: 'Grid',
          maxHeight: '480px'
        })
    }),
    update: async () => {
      for (let i = 0; i < 40; i++) {
        const cell = document.activeElement?.closest('[role="gridcell"]')
          ? (document.activeElement as HTMLElement)
          : document.body.querySelector<HTMLElement>('[role="gridcell"][tabindex="0"]')
        cell?.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: i % 4 === 3 ? 'ArrowRight' : 'ArrowDown',
            bubbles: true
          })
        )
        await nextTick()
      }
    }
  }
}

function tableCase(n: number, virtual: boolean, change: 'sort' | 'filter' | 'select-all'): Case {
  const statuses = ['Live', 'Inactive', 'Pending']
  const items = Array.from({ length: n }, (_, i) => ({
    id: String(i),
    name: `resource-${String(i).padStart(5, '0')}`,
    domain: `resource-${i}.example.com`,
    status: statuses[i % 3],
    owner: `owner-${i % 40}`,
    requests: (i * 7919) % 100_000
  }))
  const columns = [
    { accessorKey: 'name', header: 'Name', sortable: true },
    { accessorKey: 'domain', header: 'Domain' },
    { accessorKey: 'status', header: 'Status', sortable: true },
    { accessorKey: 'owner', header: 'Owner' },
    { accessorKey: 'requests', header: 'Requests', sortable: true, align: 'end' as const }
  ]
  let collection: UseCollectionReturn<(typeof items)[number], (typeof columns)[number]> | null =
    null
  const Host = defineComponent({
    setup() {
      const current = useCollection({ items, columns, selection: {} })
      collection = current
      return () =>
        h('div', { style: 'width:1024px' }, [
          h(DataTable, {
            ...current.tableProps.value,
            virtual,
            maxHeight: virtual ? '640px' : '',
            stackable: false
          })
        ])
    }
  })
  return {
    mount: () => Host,
    update: () => {
      if (change === 'sort') collection?.setSorting([{ id: 'requests', desc: true }])
      else if (change === 'select-all') collection?.selectAllMatching()
      else collection?.setFilteringText('resource-0001')
    }
  }
}

function tablePresetsCase(): Case {
  const data = Array.from({ length: 1000 }, (_, i) => ({
    id: String(i),
    name: `resource-${i}`,
    tags: ['production', 'edge', `team-${i % 7}`, 'cache'],
    requests: (i * 7919) % 100_000
  }))
  const columns = [
    { accessorKey: 'name', header: 'Name', sortable: true },
    { accessorKey: 'tags', header: 'Tags' },
    { accessorKey: 'requests', header: 'Requests', sortable: true }
  ]
  const sorting = ref<{ id: string; desc: boolean }[]>([])
  return {
    mount: () => ({
      render: () =>
        h('div', { style: 'width:1024px' }, [
          h(
            DataTable,
            {
              data,
              columns,
              stackable: false,
              sorting: sorting.value,
              'onUpdate:sorting': (v: { id: string; desc: boolean }[]) => (sorting.value = v)
            },
            {
              'cell-name': ({ row }: { row: { name: string } }) =>
                h(TableCellLink, { label: row.name, href: 'https://app.example.com/' }),
              'cell-tags': ({ row }: { row: { tags: string[] } }) =>
                h(TableCellTags, { items: row.tags })
            }
          )
        ])
    }),
    update: () => {
      sorting.value = [{ id: 'requests', desc: true }]
    }
  }
}

describe('runtime budgets (perf-budgets.json)', { timeout: 60_000 }, () => {
  it('Tree with 5k nodes, collapsed: mount 50 folders and expand two', async () => {
    check('tree-5k-collapsed', await measure(() => treeCase()))
  })
  it('Tree with 5k nodes all expanded: collapse one folder', async () => {
    check('tree-5k-expanded', await measure(() => treeCase(true)))
  })
  it('Tree with 1k nodes all expanded: mount and collapse all', async () => {
    check('tree-1k-expanded', await measure(treeExpandedCase))
  })
  it('Tree with 5k nodes, 1k visible: select all in multi-select', async () => {
    check('tree-5k-multi-select', await measure(treeMultiSelectCase))
  })
  it('Table with 1k rows under useCollection, first 50 rendered lazily: mount and sort', async () => {
    check('table-1k-lazy-50', await measure(() => tableCase(1000, false, 'sort')))
  })
  it('Table with 10k virtual rows under useCollection: mount and sort', async () => {
    check('table-10k-virtual', await measure(() => tableCase(10_000, true, 'sort')))
  })
  it('Table with 10k virtual rows under useCollection: filter', async () => {
    check('table-10k-virtual-filter', await measure(() => tableCase(10_000, true, 'filter')))
  })
  it('Table with 10k virtual rows under useCollection: select every matching row', async () => {
    check(
      'table-10k-virtual-select-all',
      await measure(() => tableCase(10_000, true, 'select-all'))
    )
  })
  it('DataGrid with 1k rows x 8 columns: mount and 40 cursor moves', async () => {
    check('data-grid-1k', await measure(dataGridCase))
  })
  it('Table with 1k rows of preset cells, first 50 rendered lazily: mount and sort', async () => {
    check('table-1k-presets-lazy-50', await measure(tablePresetsCase))
  })
})
