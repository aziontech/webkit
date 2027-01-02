import '../../../test/reflow.css'

import { render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'

import SelectionBarDefault from '../../../../examples/selection-bar/default.vue'
import { hostable } from '../../../test/hostable'
import DataTableRoot from './data-table.vue'

const DataTable = hostable(DataTableRoot)

const rows = [
  { id: '1', path: '/assets/app.js', ttl: 3600 },
  { id: '2', path: '/orders', ttl: 300 }
]

const columns = [
  { accessorKey: 'path', header: 'Path' },
  { accessorKey: 'ttl', header: 'TTL (seconds)', align: 'end' as const }
]

const hosts: HTMLElement[] = []

const mount = (dir: 'ltr' | 'rtl', props: Record<string, unknown> = {}, width = 960) => {
  const host = document.createElement('div')
  host.dir = dir
  host.style.width = `${width}px`
  document.body.appendChild(host)
  hosts.push(host)
  return render(DataTable, { props: { columns, data: rows, ...props }, container: host })
}

const textBox = (el: Element): DOMRect => {
  const range = document.createRange()
  range.selectNodeContents(el)
  return range.getBoundingClientRect()
}

const headLabel = (root: Element, index: number): Element =>
  root.querySelectorAll('thead th')[index]!.querySelector('span.truncate, span')!

const bodyText = (root: Element, row: number, cell: number): Element =>
  root.querySelectorAll('tbody tr')[row]!.querySelectorAll('td')[cell]!.querySelector('span')!

afterEach(() => {
  for (const host of hosts.splice(0)) host.remove()
})

describe('DataTable', () => {
  describe('cell alignment', () => {
    for (const dir of ['ltr', 'rtl'] as const) {
      it(`puts plain cell text on the same edge as its header in ${dir}`, () => {
        const view = mount(dir)
        const root = view.container
        const startEdge = (box: DOMRect): number => (dir === 'rtl' ? box.right : box.left)
        const endEdge = (box: DOMRect): number => (dir === 'rtl' ? box.left : box.right)
        const td = root.querySelector('tbody td')!.getBoundingClientRect()
        const path = textBox(bodyText(root, 0, 0))
        expect(Math.abs(startEdge(path) - startEdge(td))).toBeLessThan(16)
        const ttlCell = root.querySelectorAll('tbody tr')[0]!.querySelectorAll('td')[1]!
        const ttl = textBox(bodyText(root, 0, 1))
        expect(Math.abs(endEdge(ttl) - endEdge(ttlCell.getBoundingClientRect()))).toBeLessThan(16)
        expect(bodyText(root, 0, 0).getAttribute('dir')).toBe('auto')
      })
    }

    it('cuts a long left-to-right value at its end on a right-to-left page', () => {
      const long = '/assets/very/long/path/to/a/bundle/that/cannot/fit/in/the/column/app.js'
      const view = mount('rtl', { data: [{ id: '1', path: long, ttl: 1 }] }, 360)
      const span = bodyText(view.container, 0, 0)
      expect(span.scrollWidth).toBeGreaterThan(span.clientWidth)
      expect(Math.abs(textBox(span).left - span.getBoundingClientRect().left)).toBeLessThan(2)
    })

    it('starts a compact header label on the same inline offset as its column text', () => {
      const view = mount('ltr', { density: 'compact' })
      const th = view.container.querySelector('thead th')!
      const td = view.container.querySelector('tbody td')!
      expect(getComputedStyle(th).paddingInlineStart).toBe(getComputedStyle(td).paddingInlineStart)
      expect(Math.round(textBox(headLabel(view.container, 0)).left)).toBe(
        Math.round(textBox(bodyText(view.container, 0, 0)).left)
      )
    })

    it('keeps a minWidth column header whole while the rows load', async () => {
      const view = mount('ltr', {
        data: [],
        loading: true,
        columns: [
          { accessorKey: 'path', header: 'Path' },
          { accessorKey: 'ttl', header: 'TTL (seconds)', minWidth: 80, sortable: true }
        ]
      })
      const label = (): HTMLElement =>
        Array.from(view.container.querySelectorAll<HTMLElement>('thead th span')).find(
          (span) => span.textContent?.trim() === 'TTL (seconds)'
        )!
      await waitFor(() => expect(label().scrollWidth).toBeLessThanOrEqual(label().clientWidth))
      expect(label().closest('th')!.getBoundingClientRect().width).toBeGreaterThan(80)
    })

    it('shows every size and date whole on a phone in the SelectionBar example', async () => {
      const host = document.createElement('div')
      host.style.width = '358px'
      document.body.appendChild(host)
      hosts.push(host)
      const view = render(SelectionBarDefault, { container: host })
      await waitFor(() => {
        const cut = Array.from(view.container.querySelectorAll<HTMLElement>('tbody td span'))
          .filter((span) => /[KM]B$|, 20\d\d$/.test(span.textContent?.trim() ?? ''))
          .map((span) => span.scrollWidth - span.clientWidth)
        expect(cut.length).toBeGreaterThanOrEqual(12)
        expect(Math.max(...cut)).toBeLessThanOrEqual(0)
      })
    })
  })
})
