import './reflow.css'

import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'

import Button from '../components/action/button/button.vue'
import DataTableRoot from '../components/data/data-table/data-table.vue'
import type { TableColumn } from '../components/data/table/injection-key'
import TableCellLink from '../components/data/table/table-cell-link/table-cell-link.vue'
import { hostable } from './hostable'

const DataTable = hostable(DataTableRoot)

const LONG_NAME = 'checkout-service-production-europe-west-primary-origin-with-a-very-long-name'

const rows = [
  { id: '1', name: LONG_NAME, cache: '7 days' },
  { id: '2', name: 'static-assets', cache: '30 days' }
]

const columns: TableColumn[] = [
  { accessorKey: 'name', header: 'Name', principal: true },
  { accessorKey: 'cache', header: 'Browser cache', minWidth: 140 }
]

const settle = async () => {
  await nextTick()
  await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))
}

const mount = (width: number, linked: boolean) =>
  render(
    defineComponent({
      setup: () => () =>
        h('div', { style: { width: `${width}px` } }, [
          h(
            DataTable,
            { data: rows, columns, rowKey: 'id', ariaLabel: 'Cache settings' },
            linked
              ? {
                  'cell-name': ({ row }: { row: (typeof rows)[number] }) =>
                    h(
                      Button,
                      { variant: 'link', class: 'min-w-0 max-w-full', title: row.name },
                      () => h('span', { class: 'truncate' }, row.name)
                    )
                }
              : {}
          )
        ])
    })
  )

describe('a long cell value in a narrow table', () => {
  it.each([
    { width: 390, linked: true },
    { width: 390, linked: false }
  ])(
    'ends in an ellipsis inside the visible table at $width px (link: $linked)',
    async ({ width, linked }) => {
      const { getAllByRole } = mount(width, linked)
      await settle()
      const table = getAllByRole('table')[0]!
      const cell = getAllByRole('cell').find((el) => el.textContent?.includes(LONG_NAME))!
      const text = Array.from(cell.querySelectorAll<HTMLElement>('.truncate')).find(
        (el) => el.textContent === LONG_NAME
      )!
      expect(cell.getBoundingClientRect().width).toBeLessThanOrEqual(
        table.getBoundingClientRect().width + 0.5
      )
      expect(getComputedStyle(text).textOverflow).toBe('ellipsis')
      expect(text.scrollWidth).toBeGreaterThan(text.clientWidth)
      expect(text.getBoundingClientRect().right).toBeLessThanOrEqual(
        cell.getBoundingClientRect().right + 0.5
      )
      if (linked)
        expect(cell.querySelector('[data-variant="link"]')?.getAttribute('title')).toBe(LONG_NAME)
    }
  )

  it('never widens the rows past a table whose other columns fit, so no column is pushed out of view', async () => {
    const { getAllByRole, getByTestId } = mount(600, false)
    await settle()
    const viewport = getByTestId('data-table__viewport')
    expect(viewport.scrollWidth).toBeLessThanOrEqual(viewport.clientWidth + 1)
    const header = getAllByRole('columnheader').find((el) => el.textContent?.includes('cache'))!
    expect(header.getBoundingClientRect().right).toBeLessThanOrEqual(
      viewport.getBoundingClientRect().right + 0.5
    )
    const cell = getAllByRole('cell').find((el) => el.textContent?.includes(LONG_NAME))!
    expect(cell.getBoundingClientRect().width).toBeGreaterThanOrEqual(192 - 0.5)
  })

  it('shows the whole value when the table has room for it', async () => {
    const { getAllByRole } = mount(1280, true)
    await settle()
    const cell = getAllByRole('cell').find((el) => el.textContent?.includes(LONG_NAME))!
    const text = cell.querySelector<HTMLElement>('.truncate')!
    expect(text.scrollWidth).toBeLessThanOrEqual(text.clientWidth)
  })
})

describe('a copyable link in a wide cell', () => {
  it('keeps the copy button right after the value and its +N count', async () => {
    const view = render(
      defineComponent({
        setup: () => () =>
          h('div', { style: { width: '900px' } }, [
            h(TableCellLink, {
              label: 'resource-01.example.com',
              href: 'https://resource-01.example.com',
              more: [{ label: 'www.example.com', href: 'https://www.example.com' }],
              copyable: true
            })
          ])
      })
    )
    await settle()
    const more = view.getByTestId('table-cell-link__more').getBoundingClientRect()
    const copy = view.getByTestId('table-cell-link__copy').getBoundingClientRect()
    expect(copy.left).toBeGreaterThanOrEqual(more.right)
    expect(copy.left - more.right).toBeLessThan(24)
  })
})

describe('a link in a narrow cell', () => {
  const mountLink = (width: number) =>
    render(
      defineComponent({
        setup: () => () =>
          h('div', { 'data-testid': 'host', style: { width: `${width}px` } }, [
            h(TableCellLink, {
              label: LONG_NAME,
              href: `https://${LONG_NAME}.example.com`,
              icon: 'az az-github',
              description: `Owned by ${LONG_NAME}`,
              more: [{ label: 'www.example.com', href: 'https://www.example.com' }]
            })
          ])
      })
    )

  it.each([120, 200, 320])(
    'keeps the link, its label and its +N count inside a %i px cell',
    async (width) => {
      const view = mountLink(width)
      await settle()
      const host = view.getByTestId('host').getBoundingClientRect()
      const link = view.getByTestId('table-cell-link__link')
      const label = link.querySelector<HTMLElement>('.truncate')!
      const description = view.getByTestId('table-cell-link__description')
      const more = view.getByTestId('table-cell-link__more').getBoundingClientRect()
      for (const el of [link, label, description]) {
        expect(el.getBoundingClientRect().right).toBeLessThanOrEqual(host.right + 0.5)
      }
      expect(link.getBoundingClientRect().right).toBeLessThanOrEqual(more.left + 0.5)
      expect(more.right).toBeLessThanOrEqual(host.right + 0.5)
      expect(label.scrollWidth).toBeGreaterThan(label.clientWidth)
    }
  )

  it('shows the whole label when the cell has room for it', async () => {
    const view = mountLink(1280)
    await settle()
    const label = view.getByTestId('table-cell-link__link').querySelector<HTMLElement>('.truncate')!
    expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth)
  })
})

describe('a long value in a column with a minWidth', () => {
  const measuredColumns: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', principal: true, minWidth: 240 },
    { accessorKey: 'cache', header: 'Browser cache', minWidth: 140 }
  ]

  const mountMeasured = async (width: number) => {
    const view = render(
      defineComponent({
        setup: () => () =>
          h('div', { style: { width: `${width}px` } }, [
            h(DataTable, {
              data: rows,
              columns: measuredColumns,
              rowKey: 'id',
              ariaLabel: 'Cache settings'
            })
          ])
      })
    )
    await nextTick()
    await new Promise((resolve) => setTimeout(resolve, 200))
    const viewport = view.getByTestId('data-table__viewport')
    const heads = view.getAllByRole('columnheader')
    const nameText = Array.from(view.container.querySelectorAll<HTMLElement>('td .truncate')).find(
      (el) => el.textContent === LONG_NAME
    )!
    return { viewport, heads, nameText }
  }

  it('fits the table in its box and truncates the value when the content is wider', async () => {
    const { viewport, heads, nameText } = await mountMeasured(600)
    expect(viewport.scrollWidth).toBeLessThanOrEqual(viewport.clientWidth + 1)
    expect(heads.at(-1)!.getBoundingClientRect().right).toBeLessThanOrEqual(
      viewport.getBoundingClientRect().right + 0.5
    )
    expect(nameText.scrollWidth).toBeGreaterThan(nameText.clientWidth)
  })

  it('scrolls at the declared floors, never at the content width, when the floors do not fit', async () => {
    const { viewport, heads, nameText } = await mountMeasured(300)
    const row = heads[0]!.parentElement!.getBoundingClientRect().width
    expect(row).toBeGreaterThanOrEqual(380 - 0.5)
    expect(row).toBeLessThan(nameText.scrollWidth)
    expect(viewport.scrollWidth).toBeGreaterThan(viewport.clientWidth)
    expect(nameText.scrollWidth).toBeGreaterThan(nameText.clientWidth)
  })

  it('shows the whole value and ends the last column at the edge when the table has room', async () => {
    const { viewport, heads, nameText } = await mountMeasured(1600)
    expect(nameText.scrollWidth).toBeLessThanOrEqual(nameText.clientWidth)
    expect(
      Math.abs(heads.at(-1)!.getBoundingClientRect().right - viewport.getBoundingClientRect().right)
    ).toBeLessThanOrEqual(1)
  })
})
