import './reflow.css'

import { fireEvent, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { commands, page, server } from 'vitest/browser'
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

describe.skipIf(server.browser !== 'chromium')('DataTable headers on a touch screen', () => {
  afterEach(async () => {
    await commands.emulateTouch(false)
    await page.viewport(414, 896)
  })

  it('shows every label whole beside the width button, the last column included', async () => {
    await commands.emulateTouch(true)
    await page.viewport(390, 844)
    const { heads } = mount(rows)
    await settle()
    const labels = heads().map((head) => head.querySelector<HTMLElement>(':scope > .truncate'))
    const widthButtons = heads().filter((head) =>
      head.querySelector('[data-slot="table-resize-menu"]')?.checkVisibility()
    )

    expect(widthButtons).toHaveLength(5)
    expect(
      labels
        .filter((label) => label && label.scrollWidth > label.clientWidth)
        .map((label) => label?.textContent)
    ).toEqual([])
  })
})

describe('DataTable density', () => {
  it.each([
    { density: 'comfortable' as const, header: 48, row: 48 },
    { density: 'compact' as const, header: 36, row: 36 }
  ])(
    'sizes the $density header and rows to one height and keeps the cell padding on the header',
    async ({ density, header, row }) => {
      const view = render(
        defineComponent({
          setup: () => () =>
            h('div', { style: { width: '1024px' } }, [
              h(DataTable, {
                data: rows,
                columns,
                rowKey: 'id',
                density,
                ariaLabel: 'Workloads'
              })
            ])
        })
      )
      await settle()
      const head = view.container.querySelector<HTMLElement>('th')!
      const cell = view.container.querySelector<HTMLElement>('tbody td')!
      expect(Math.round(head.getBoundingClientRect().height)).toBe(header)
      expect(Math.round(cell.getBoundingClientRect().height)).toBe(row)
      expect(getComputedStyle(head).paddingInlineStart).toBe(
        getComputedStyle(cell).paddingInlineStart
      )
    }
  )
})

describe('DataTable column move, sliding cells', () => {
  const sortable: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', sortable: true, movable: true },
    { accessorKey: 'status', header: 'Status', sortable: true, movable: true }
  ]

  it('slides a sortable header with the cells of its column', async () => {
    const view = render(
      defineComponent({
        setup: () => () =>
          h('div', { style: { width: '1024px' } }, [
            h(DataTable, { data: rows, columns: sortable, rowKey: 'id', ariaLabel: 'Workloads' })
          ])
      })
    )
    await settle()
    const head = view.container.querySelector<HTMLElement>('th[data-sortable]')!
    const cell = view.container.querySelector<HTMLElement>('tbody td')!
    head.setAttribute('data-column-shift', '')
    cell.setAttribute('data-column-shift', '')
    const sliding = getComputedStyle(cell)
    expect(sliding.transitionProperty).toContain('translate')
    expect(getComputedStyle(head).transitionProperty).toContain('translate')
    expect(getComputedStyle(head).transitionTimingFunction).toBe(sliding.transitionTimingFunction)
    expect(getComputedStyle(head).transitionDuration).toBe(sliding.transitionDuration)
  })
})

describe('DataTable column resize inside its box', () => {
  const floored: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', minWidth: 140 },
    { accessorKey: 'status', header: 'Status', minWidth: 110 },
    { accessorKey: 'id', header: 'ID', sortable: false, minWidth: 80 },
    { accessorKey: 'editor', header: 'Last Editor', sortable: false, minWidth: 160 },
    { accessorKey: 'modified', header: 'Last Modified', minWidth: 150 },
    { id: 'actions', header: '', type: 'action', sortable: false }
  ]

  const mountWide = (columns: TableColumn[] = floored) => {
    const view = render(
      defineComponent({
        setup: () => () =>
          h('div', { style: { width: '900px' } }, [
            h(DataTable, { data: rows, columns, rowKey: 'id', ariaLabel: 'Workloads' })
          ])
      })
    )
    const viewport = () =>
      view.container.querySelector<HTMLElement>('[data-testid="data-table__viewport"]')!
    const heads = () => Array.from(view.container.querySelectorAll<HTMLElement>('th'))
    const widths = () => heads().map((head) => head.getBoundingClientRect().width)
    const drag = async (index: number, by: number) => {
      const handle = heads()[index]!.querySelector<HTMLElement>(
        '[data-slot="table-resize-handle"]'
      )!
      const x = handle.getBoundingClientRect().left
      await fireEvent.mouseDown(handle, { clientX: x })
      await fireEvent.mouseMove(document, { clientX: x + by / 2 })
      await fireEvent.mouseMove(document, { clientX: x + by })
      await fireEvent.mouseUp(document, { clientX: x + by })
      await settle()
    }
    return { viewport, widths, drag }
  }

  it('narrows the columns after the dragged one and keeps the divider under the pointer', async () => {
    const { viewport, widths, drag } = mountWide()
    await settle()
    const before = widths()
    await drag(1, 20)
    const after = widths()

    expect(Math.abs(after[0]! - before[0]!)).toBeLessThanOrEqual(1)
    expect(Math.abs(after[1]! - before[1]! - 20)).toBeLessThanOrEqual(1)
    expect(after.slice(2, 5).reduce((a, b) => a + b, 0)).toBeLessThan(
      before.slice(2, 5).reduce((a, b) => a + b, 0)
    )
    expect(viewport().scrollWidth).toBeLessThanOrEqual(viewport().clientWidth)
  })

  it('stops the drag when the columns after it reach their floors, so the table never scrolls', async () => {
    const { viewport, widths, drag } = mountWide()
    await settle()
    await drag(1, 800)
    const after = widths()

    expect(viewport().scrollWidth).toBeLessThanOrEqual(viewport().clientWidth)
    expect(after[2]).toBeGreaterThanOrEqual(80)
    expect(after[3]).toBeGreaterThanOrEqual(160)
    expect(after[4]).toBeGreaterThanOrEqual(150)
  })

  it('gives back a saved width that no longer fits, so saved widths never add a scroll', async () => {
    const saved = floored.map((column) =>
      column.accessorKey === 'status' ? { ...column, width: 600 } : column
    )
    const { viewport, widths } = mountWide(saved)
    await settle()
    const after = widths()

    expect(viewport().scrollWidth).toBeLessThanOrEqual(viewport().clientWidth)
    expect(after[1]).toBeLessThan(600)
    expect(after[1]).toBeGreaterThanOrEqual(110)
    expect(after[4]).toBeGreaterThanOrEqual(150)
  })
})

describe('DataTable column resize on a table wider than its box', () => {
  const mountNarrow = () => {
    const view = render(
      defineComponent({
        setup: () => () =>
          h('div', { style: { width: '390px' } }, [
            h(DataTable, { data: rows, columns: wide, rowKey: 'id', ariaLabel: 'Workloads' })
          ])
      })
    )
    const heads = () => Array.from(view.container.querySelectorAll<HTMLElement>('th'))
    const widths = () => heads().map((th) => Math.round(th.getBoundingClientRect().width))
    const drag = async (index: number, by: number) => {
      const handle = heads()[index]!.querySelector('[class*="cursor-col-resize"]')!
      const from = handle.getBoundingClientRect().left
      await fireEvent.mouseDown(handle, { clientX: from })
      if (by !== 0) await fireEvent.mouseMove(document, { clientX: from + by })
      await fireEvent.mouseUp(document)
      await settle()
    }
    return { widths, drag }
  }

  const wide: TableColumn[] = [
    { accessorKey: 'name', header: 'Name' },
    { accessorKey: 'status', header: 'Status', minWidth: 112 },
    { accessorKey: 'id', header: 'ID', minWidth: 96, sortable: false },
    { accessorKey: 'editor', header: 'Last Editor', sortable: false, grow: 2 },
    { accessorKey: 'modified', header: 'Last Modified', grow: 2 },
    { id: 'actions', header: '', type: 'action', sortable: false }
  ]

  it('widens the dragged column and leaves the others as they were', async () => {
    const { widths, drag } = mountNarrow()
    await settle()
    const before = widths()
    await drag(3, 60)
    const after = widths()

    expect(Math.abs(after[3]! - before[3]! - 60)).toBeLessThanOrEqual(2)
    for (const index of [0, 1, 2, 4])
      expect(Math.abs(after[index]! - before[index]!)).toBeLessThanOrEqual(2)
  })

  it('changes nothing when the divider is pressed without a drag', async () => {
    const { widths, drag } = mountNarrow()
    await settle()
    const before = widths()
    await drag(3, 0)

    expect(widths()).toEqual(before)
  })
})

describe('DataTable with few columns fills its row', () => {
  const few: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', principal: true },
    { accessorKey: 'status', header: 'Status' },
    { accessorKey: 'editor', header: 'Last Editor' }
  ]

  const mountFew = (width: number) => {
    const box = ref(width)
    const view = render(
      defineComponent({
        setup: () => () =>
          h('div', { style: { width: `${box.value}px` } }, [
            h(DataTable, { data: rows, columns: few, rowKey: 'id', ariaLabel: 'Hosts' })
          ])
      })
    )
    const viewport = () =>
      view.container.querySelector<HTMLElement>('[data-testid="data-table__viewport"]')!
    const heads = () => Array.from(view.container.querySelectorAll<HTMLElement>('th'))
    const total = () => heads().reduce((sum, head) => sum + head.getBoundingClientRect().width, 0)
    const drag = async (index: number, by: number) => {
      const handle = heads()[index]!.querySelector<HTMLElement>(
        '[data-slot="table-resize-handle"]'
      )!
      const x = handle.getBoundingClientRect().left
      await fireEvent.mouseDown(handle, { clientX: x })
      await fireEvent.mouseMove(document, { clientX: x + by / 2 })
      await fireEvent.mouseMove(document, { clientX: x + by })
      await fireEvent.mouseUp(document, { clientX: x + by })
      await settle()
    }
    return { box, viewport, heads, total, drag }
  }

  it('keeps the row as wide as the table after every column is narrowed, and splits a wider box by width', async () => {
    const { box, viewport, heads, total, drag } = mountFew(1000)
    await settle()
    await drag(0, -300)
    await drag(1, -150)
    await drag(2, -150)

    expect(Math.abs(total() - viewport().clientWidth)).toBeLessThanOrEqual(1)
    const [name, status] = heads().map((head) => head.getBoundingClientRect().width)
    const ratio = name! / status!

    box.value = 1300
    await settle()
    const [wideName, wideStatus] = heads().map((head) => head.getBoundingClientRect().width)
    expect(Math.abs(total() - viewport().clientWidth)).toBeLessThanOrEqual(1)
    expect(Math.abs(wideName! / wideStatus! - ratio)).toBeLessThan(0.02)
    expect(viewport().scrollWidth).toBeLessThanOrEqual(viewport().clientWidth)
  })

  it('draws no handle on the table end edge while the table fits; the last column resizes from its start divider', async () => {
    const { viewport, heads, total, drag } = mountFew(1000)
    await settle()
    const handleOf = (index: number) =>
      heads()[index]!.querySelector<HTMLElement>('[data-slot="table-resize-handle"]')!
    expect(getComputedStyle(handleOf(2)).display).toBe('none')
    expect(getComputedStyle(handleOf(1)).display).not.toBe('none')

    const before = heads()[2]!.getBoundingClientRect()
    await drag(1, 120)
    const after = heads()[2]!.getBoundingClientRect()
    expect(Math.abs(after.left - before.left - 120)).toBeLessThanOrEqual(2)
    expect(after.width).toBeLessThan(before.width - 100)
    expect(Math.abs(total() - viewport().clientWidth)).toBeLessThanOrEqual(1)
  })

  it('moves a divider even when every column after it has a chosen width', async () => {
    const sized: TableColumn[] = [
      { accessorKey: 'name', header: 'Name', width: 400 },
      { accessorKey: 'status', header: 'Status', width: 300 },
      { accessorKey: 'id', header: 'ID', align: 'end', width: 300 }
    ]
    const view = render(
      defineComponent({
        setup: () => () =>
          h('div', { style: { width: '1000px' } }, [
            h(DataTable, { data: rows, columns: sized, rowKey: 'id', ariaLabel: 'Hosts' })
          ])
      })
    )
    await settle()
    const heads = () => Array.from(view.container.querySelectorAll<HTMLElement>('th'))
    const handle = heads()[1]!.querySelector<HTMLElement>('[data-slot="table-resize-handle"]')!
    const x = handle.getBoundingClientRect().left
    const before = heads()[2]!.getBoundingClientRect().width
    await fireEvent.mouseDown(handle, { clientX: x })
    await fireEvent.mouseMove(document, { clientX: x - 100 })
    await fireEvent.mouseUp(document, { clientX: x - 100 })
    await settle()
    expect(heads()[2]!.getBoundingClientRect().width).toBeGreaterThan(before + 90)
  })

  it('keeps the end-edge handle on a table that scrolls', async () => {
    const { box, viewport, heads } = mountFew(1000)
    await settle()
    box.value = 200
    await settle()
    expect(viewport().scrollWidth).toBeGreaterThan(viewport().clientWidth)
    const handle = heads()[2]!.querySelector<HTMLElement>('[data-slot="table-resize-handle"]')!
    expect(getComputedStyle(handle).display).not.toBe('none')
  })
})

describe('DataTable short-value columns keep their content width', () => {
  const mountShort = (columns: TableColumn[]) => {
    const view = render(
      defineComponent({
        setup: () => () =>
          h('div', { style: { width: '1200px' } }, [
            h(DataTable, { data: rows, columns, rowKey: 'id', ariaLabel: 'Zones' })
          ])
      })
    )
    const viewport = () =>
      view.container.querySelector<HTMLElement>('[data-testid="data-table__viewport"]')!
    const heads = () => Array.from(view.container.querySelectorAll<HTMLElement>('th'))
    const widthOf = (index: number) => heads()[index]!.getBoundingClientRect().width
    const total = () => heads().reduce((sum, head) => sum + head.getBoundingClientRect().width, 0)
    const drag = async (index: number, by: number) => {
      const handle = heads()[index]!.querySelector<HTMLElement>(
        '[data-slot="table-resize-handle"]'
      )!
      const x = handle.getBoundingClientRect().left
      await fireEvent.mouseDown(handle, { clientX: x })
      await fireEvent.mouseMove(document, { clientX: x + by / 2 })
      await fireEvent.mouseMove(document, { clientX: x + by })
      await fireEvent.mouseUp(document, { clientX: x + by })
      await settle()
    }
    return { viewport, widthOf, total, drag }
  }

  it('gives the spare width to the columns that can grow when every column declares a floor', async () => {
    const { viewport, widthOf, total } = mountShort([
      { accessorKey: 'name', header: 'Name', principal: true, minWidth: 160 },
      { accessorKey: 'editor', header: 'Last Editor', minWidth: 120, grow: 1 },
      { accessorKey: 'id', header: 'Records', align: 'end', minWidth: 64 },
      { accessorKey: 'status', header: 'Status', minWidth: 96 }
    ])
    await settle()

    expect(widthOf(2)).toBeLessThan(110)
    expect(widthOf(3)).toBeLessThan(240)
    expect(widthOf(0)).toBeGreaterThan(widthOf(1))
    expect(Math.abs(total() - viewport().clientWidth)).toBeLessThanOrEqual(1)
  })

  it('fills the row from the short values once the principal column reaches its cap', async () => {
    const { viewport, total } = mountShort([
      { accessorKey: 'name', header: 'Name', principal: true, minWidth: 160 },
      { accessorKey: 'id', header: 'Records', align: 'end', minWidth: 64 },
      { accessorKey: 'status', header: 'Status', minWidth: 96 }
    ])
    await settle()

    expect(Math.abs(total() - viewport().clientWidth)).toBeLessThanOrEqual(1)
  })

  it('fills the row the same way when the capped principal column declares no floor', async () => {
    const { viewport, widthOf, total, drag } = mountShort([
      { accessorKey: 'name', header: 'Name' },
      { accessorKey: 'status', header: 'Status', minWidth: 96 },
      { accessorKey: 'id', header: 'Requests', align: 'end' }
    ])
    await settle()

    expect(Math.abs(widthOf(0) - viewport().clientWidth / 2)).toBeLessThanOrEqual(1)
    expect(Math.abs(total() - viewport().clientWidth)).toBeLessThanOrEqual(1)
    const requests = widthOf(2)
    await drag(0, -100)
    expect(widthOf(0)).toBeLessThan(viewport().clientWidth / 2 - 90)
    expect(widthOf(2)).toBeGreaterThanOrEqual(requests - 1)
  })

  it('gives a short value nothing while the principal column is under its cap', async () => {
    const { viewport, widthOf, total } = mountShort([
      { accessorKey: 'name', header: 'Name', principal: true, grow: 3 },
      { accessorKey: 'status', header: 'Status', minWidth: 640 }
    ])
    await settle()

    expect(widthOf(1)).toBeLessThanOrEqual(641)
    expect(Math.abs(total() - viewport().clientWidth)).toBeLessThanOrEqual(1)
  })

  it('gives the width a drag frees to the text columns, not to a short value', async () => {
    const { widthOf, drag } = mountShort([
      { accessorKey: 'name', header: 'Name', principal: true },
      { accessorKey: 'editor', header: 'Last Editor' },
      { accessorKey: 'id', header: 'Records', align: 'end', minWidth: 64 },
      { accessorKey: 'status', header: 'Status', minWidth: 96 }
    ])
    await settle()
    const records = widthOf(2)
    const editor = widthOf(1)
    await drag(0, -200)

    expect(widthOf(2) - records).toBeLessThanOrEqual(2)
    expect(widthOf(1)).toBeGreaterThan(editor + 190)
  })
})

describe('DataTable sort button on an end-aligned column', () => {
  it('sits right before the label, with the label on the end edge over the figures', async () => {
    const columns: TableColumn[] = [
      { accessorKey: 'name', header: 'Name', principal: true, sortable: true },
      { accessorKey: 'id', header: 'Requests', align: 'end', sortable: true }
    ]
    const view = render(
      defineComponent({
        setup: () => () =>
          h('div', { style: { width: '900px' } }, [
            h(DataTable, { data: rows, columns, rowKey: 'id', ariaLabel: 'Hosts' })
          ])
      })
    )
    await settle()
    const head = Array.from(view.container.querySelectorAll<HTMLElement>('th'))[1]!
    const label = head.querySelector<HTMLElement>('span[id]')!.getBoundingClientRect()
    const sort = head.querySelector<HTMLElement>('button')!.getBoundingClientRect()
    const cell = head.getBoundingClientRect()

    expect(label.left - sort.right).toBeLessThanOrEqual(12)
    expect(sort.right).toBeLessThanOrEqual(label.left)
    expect(cell.right - label.right).toBeLessThanOrEqual(16)
    const viewport = view.getByTestId('data-table__viewport').getBoundingClientRect()
    expect(Math.abs(viewport.right - cell.right)).toBeLessThanOrEqual(1)
  })
})
