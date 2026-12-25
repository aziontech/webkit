import '../../../test/reflow.css'

import { fireEvent, render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { commands } from 'vitest/browser'
import { h } from 'vue'

import StackedLabels from '../../../../examples/data-table/stacked-labels.vue'
import StackedRows from '../../../../examples/data-table/stacked-rows.vue'
import { hostable } from '../../../test/hostable'
import Tag from '../../content/tag/tag.vue'
import DataTableRoot from './data-table.vue'

const DataTable = hostable(DataTableRoot)

const rows = [
  { id: '1', name: 'Charlie', status: 'Active' },
  { id: '2', name: 'Alpha', status: 'Inactive' },
  { id: '3', name: 'Bravo', status: 'Active' }
]

const columns = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'status', header: 'Status', sortable: false }
]

const hosts: HTMLElement[] = []

const hostOf = (width: number): HTMLElement => {
  const host = document.createElement('div')
  host.style.width = `${width}px`
  document.body.appendChild(host)
  hosts.push(host)
  return host
}

const mountIn = (width: number, props: Record<string, unknown> = {}) =>
  render(DataTable, { props: { columns, data: rows, ...props }, container: hostOf(width) })

const shown = (el: Element): boolean => getComputedStyle(el).display !== 'none'

const headHidden = (root: Element): boolean => {
  const head = root.querySelector('thead')!
  return getComputedStyle(head).position === 'absolute' && head.getBoundingClientRect().width <= 1
}

const bodyRowsOf = (root: Element): HTMLElement[] => [
  ...root.querySelectorAll<HTMLElement>('tbody tr')
]

afterEach(() => {
  for (const host of hosts.splice(0)) host.remove()
})

describe('DataTable', () => {
  describe('stacked layout', () => {
    it('keeps the scrolling grid on a phone by default, as the console does', () => {
      const view = mountIn(320)
      expect(view.queryByTestId('data-table__stacked-label')).toBeNull()
      expect(headHidden(view.container)).toBe(false)
    })

    it('draws cards on a phone from the first frame, before the table measures itself', () => {
      const view = mountIn(320, { stackable: true })
      const labels = view.getAllByTestId('data-table__stacked-label')
      expect(labels).toHaveLength(rows.length)
      expect(labels.every(shown)).toBe(true)
      expect(labels[0]?.textContent).toBe('Status')
      expect(labels[0]?.getAttribute('aria-hidden')).toBe('true')
      expect(headHidden(view.container)).toBe(true)
      for (const row of bodyRowsOf(view.container)) {
        expect(getComputedStyle(row).flexWrap).toBe('wrap')
        expect(getComputedStyle(row).borderInlineStartWidth).toBe('0px')
      }
      expect(view.getAllByRole('columnheader').map((cell) => cell.textContent?.trim())).toEqual([
        'Name',
        'Status'
      ])
    })

    it('keeps the grid in a wide box when stackable', () => {
      const view = mountIn(1024, { stackable: true })
      const labels = view.getAllByTestId('data-table__stacked-label')
      expect(labels.some(shown)).toBe(false)
      expect(headHidden(view.container)).toBe(false)
      for (const row of bodyRowsOf(view.container)) {
        expect(getComputedStyle(row).flexWrap).toBe('nowrap')
      }
    })

    it('switches between the grid and the cards when the box resizes, without a remount', async () => {
      const view = mountIn(1024, { stackable: true })
      const label = view.getAllByTestId('data-table__stacked-label')[0]!
      expect(shown(label)).toBe(false)
      hosts[0]!.style.width = '320px'
      expect(shown(label)).toBe(true)
      await waitFor(() =>
        expect(view.getByTestId('data-table').hasAttribute('data-stacked')).toBe(true)
      )
      expect(view.getAllByTestId('data-table__stacked-label')[0]).toBe(label)
    })

    it('lets the principal cell of a stacked row run to the card edge', () => {
      const principalColumns = columns.map((column, index) =>
        index === 0 ? { ...column, principal: true } : column
      )
      const view = mountIn(320, { stackable: true, columns: principalColumns })
      const first = within(bodyRowsOf(view.container)[0]!).getAllByRole('cell')[0]!
      expect(getComputedStyle(first).maxWidth).toBe('none')
    })

    it('gives a fixed-width column its width in the grid and the full line in a card', () => {
      const fixed = columns.map((column, index) =>
        index === 1 ? { ...column, width: 120 } : column
      )
      const wide = mountIn(1024, { stackable: true, columns: fixed })
      const wideCell = within(bodyRowsOf(wide.container)[0]!).getAllByRole('cell')[1]!
      expect(Math.round(wideCell.getBoundingClientRect().width)).toBe(120)
      wide.unmount()

      const narrow = mountIn(320, { stackable: true, columns: fixed })
      const row = bodyRowsOf(narrow.container)[0]!
      const narrowCell = within(row).getAllByRole('cell')[1]!
      expect(Math.round(narrowCell.getBoundingClientRect().width)).toBe(
        Math.round(row.getBoundingClientRect().width)
      )
    })

    it('drops a narrow: false field from a stacked card below --container-sm', () => {
      const narrowColumns = columns.map((column, index) =>
        index === 1 ? { ...column, narrow: false } : column
      )
      const view = mountIn(320, { stackable: true, columns: narrowColumns })
      for (const row of bodyRowsOf(view.container)) {
        const cells = [...row.querySelectorAll('td')]
        expect(shown(cells[1]!)).toBe(false)
        expect(shown(cells[0]!)).toBe(true)
      }
    })

    it('renders the StackedRows example as cards', () => {
      const view = render(StackedRows, { container: hostOf(360) })
      expect(view.getAllByTestId('data-table__stacked-label').every(shown)).toBe(true)
      expect(headHidden(view.container)).toBe(true)
    })

    it('puts a label above its full-width value, hides it, and drops a hidden line with no value', () => {
      const view = render(StackedLabels, { container: hostOf(360) })
      const [first, , last] = bodyRowsOf(view.container)
      const [name, type, description, scope] = within(first!).getAllByRole('cell')
      const label = within(scope!).getByTestId('data-table__stacked-label')
      expect(within(first!).getAllByTestId('data-table__stacked-label')).toEqual([label])
      expect(label.textContent).toBe('Where it applies')
      const value = label.nextElementSibling!
      expect(value.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        label.getBoundingClientRect().bottom
      )
      expect(Math.round(value.getBoundingClientRect().left)).toBe(
        Math.round(label.getBoundingClientRect().left)
      )
      const tops = [name, type, description, scope].map((cell) => cell!.getBoundingClientRect().top)
      expect(tops).toEqual([...tops].sort((a, b) => a - b))
      expect(new Set(tops).size).toBe(4)
      const empty = last!.querySelectorAll('td')[2]!
      expect(empty.hasAttribute('data-blank')).toBe(true)
      expect(empty.getBoundingClientRect().height).toBeLessThanOrEqual(1)
      expect(within(last!).getAllByRole('cell')).toHaveLength(4)
      expect(view.getAllByRole('columnheader').map((cell) => cell.textContent?.trim())).toEqual([
        'Setting',
        'Type',
        'Description',
        'Where it applies'
      ])
    })

    it('keeps the size of a tag in a line, and drops only a missing field, never a slot column', () => {
      const view = render(DataTable, {
        props: {
          stackable: true,
          data: [{ id: '1', name: 'Charlie', status: 'Active' }],
          columns: [
            columns[0],
            { ...columns[1], stackedLabel: 'above' },
            { accessorKey: 'note', header: 'Note', stackedLabel: 'hidden' },
            { id: 'link', header: 'Link', stackedLabel: 'hidden' }
          ]
        },
        slots: {
          'cell-status': () => h(Tag, { label: 'Active' }),
          'cell-link': () => 'Open'
        },
        container: hostOf(360)
      })
      expect(view.getByTestId('tag').getBoundingClientRect().width).toBeLessThan(120)
      const cells = bodyRowsOf(view.container)[0]!.querySelectorAll('td')
      expect([...cells].map((cell) => cell.hasAttribute('data-blank'))).toEqual([
        false,
        false,
        true,
        false
      ])
    })

    it('keeps an empty value and no label in the grid whatever stackedLabel says', () => {
      const view = mountIn(1024, {
        stackable: true,
        data: [{ id: '1', name: 'Charlie', status: '' }],
        columns: [columns[0], { ...columns[1], stackedLabel: 'hidden' }]
      })
      const cell = bodyRowsOf(view.container)[0]!.querySelectorAll('td')[1]!
      expect(shown(cell)).toBe(true)
      expect(view.queryByTestId('data-table__stacked-label')).toBeNull()
    })

    it('serves cards in the server markup on a phone and the grid on a desktop', async () => {
      const rendered = await commands.renderOnServer('examples/data-table/stacked-rows.vue')
      expect(rendered.error).toBeNull()

      const phone = hostOf(320)
      phone.innerHTML = rendered.html
      const phoneLabels = [...phone.querySelectorAll('[data-testid="data-table__stacked-label"]')]
      expect(phoneLabels.length).toBeGreaterThan(0)
      expect(phoneLabels.every(shown)).toBe(true)
      expect(headHidden(phone)).toBe(true)

      const desktop = hostOf(1024)
      desktop.innerHTML = rendered.html
      ;(desktop.firstElementChild as HTMLElement).style.maxWidth = 'none'
      const desktopLabels = [
        ...desktop.querySelectorAll('[data-testid="data-table__stacked-label"]')
      ]
      expect(desktopLabels.some(shown)).toBe(false)
      expect(headHidden(desktop)).toBe(false)
    })
  })

  describe('select-all above stacked rows', () => {
    it('shows a labelled select-all that selects the page', async () => {
      const view = mountIn(320, { selectable: true, stackable: true })
      const bar = view.getByTestId('data-table__stacked-select-all')
      expect(shown(bar)).toBe(true)
      const box = within(bar).getByLabelText('Select all rows')
      expect(view.getAllByRole('checkbox', { name: 'Select all rows' })).toHaveLength(1)
      await fireEvent.click(box)
      const emitted = view.emitted('update:selectedKeys') as string[][][]
      expect(emitted.at(-1)?.[0]).toEqual(['1', '2', '3'])
    })

    it('keeps the select-all in the header of the grid', () => {
      const view = mountIn(1024, { selectable: true, stackable: true })
      expect(shown(view.getByTestId('data-table__stacked-select-all'))).toBe(false)
      const boxes = view.getAllByRole('checkbox', { name: 'Select all rows' })
      expect(boxes).toHaveLength(1)
      expect(boxes[0]!.closest('thead')).not.toBeNull()
    })

    it('renders no stacked select-all when the table is not stackable', () => {
      const view = mountIn(320, { selectable: true })
      expect(view.queryByTestId('data-table__stacked-select-all')).toBeNull()
      expect(view.getAllByRole('checkbox', { name: 'Select all rows' })).toHaveLength(1)
    })
  })
})
