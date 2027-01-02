import '../../../test/reflow.css'

import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { commands, page, server, userEvent } from 'vitest/browser'
import { defineComponent, h, nextTick } from 'vue'

import Table from './index'
import TableBody from './table-body/table-body.vue'
import TableCell from './table-cell/table-cell.vue'
import TableHeadCell from './table-head-cell/table-head-cell.vue'
import TableHeader from './table-header/table-header.vue'
import TableRow from './table-row/table-row.vue'

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

const settle = async () => {
  await nextTick()
  await frame()
  await frame()
}

function hitSpan(el: Element, axis: 'x' | 'y') {
  const box = el.getBoundingClientRect()
  const cx = box.left + box.width / 2
  const cy = box.top + box.height / 2
  const at = (d: number) => {
    const found =
      axis === 'y' ? document.elementFromPoint(cx, cy + d) : document.elementFromPoint(cx + d, cy)
    return found !== null && el.contains(found)
  }
  let before = 0
  while (before < 40 && at(-(before + 1))) before += 1
  let after = 0
  while (after < 40 && at(after + 1)) after += 1
  return before + after + 1
}

const noop = () => {}

const SortableHeader = (density: 'comfortable' | 'compact') =>
  defineComponent({
    components: { Table, TableHeader, TableBody, TableRow, TableHeadCell, TableCell },
    setup: () => ({ density, noop }),
    template: `
      <div style="width: 360px">
        <Table>
          <TableHeader :density="density">
            <TableRow>
              <TableHeadCell sortable resizable :resize-handler="noop">Name</TableHeadCell>
              <TableHeadCell sortable resizable :resize-handler="noop">Status</TableHeadCell>
              <TableHeadCell sortable>Region</TableHeadCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>Acme</TableCell>
              <TableCell>Active</TableCell>
              <TableCell>US</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    `
  })

const FrozenHeader = defineComponent({
  components: { Table, TableHeader, TableBody, TableRow, TableHeadCell, TableCell },
  setup: () => ({ noop }),
  template: `
    <div style="width: 360px">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHeadCell sortable frozen="start" style="min-width: 220px">Key</TableHeadCell>
            <TableHeadCell sortable resizable :resize-handler="noop" style="min-width: 260px">Value</TableHeadCell>
            <TableHeadCell sortable resizable :resize-handler="noop" style="min-width: 260px">Scope</TableHeadCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell frozen="start" style="min-width: 220px">checkout_v2</TableCell>
            <TableCell style="min-width: 260px">https://api.example.com</TableCell>
            <TableCell style="min-width: 260px">Production</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  `
})

const sortButtons = (root: Element) =>
  Array.from(root.querySelectorAll<HTMLElement>('[data-testid="table-sort-button"]'))

const resizeHandles = (root: Element) =>
  Array.from(root.querySelectorAll<HTMLElement>('[data-slot="table-resize-handle"]'))

afterEach(async () => {
  await commands.emulateTouch(false)
  await page.viewport(414, 896)
})

describe('Table', () => {
  describe('Table head cell on a fine pointer (styled)', () => {
    it('keeps the compact header 36px tall with the body cell inline padding', async () => {
      const view = render(SortableHeader('compact'))
      await settle()
      const cells = view.getAllByTestId('table-head-cell')
      for (const cell of cells) {
        expect(Math.round(cell.getBoundingClientRect().height)).toBe(36)
        expect(getComputedStyle(cell).paddingInlineEnd).toBe('12px')
      }
    })
  })

  describe.skipIf(server.browser !== 'chromium')(
    'Table head cell on a touch screen (styled)',
    () => {
      const touch = async () => {
        await commands.emulateTouch(true)
        await page.viewport(390, 844)
      }

      it.each(['comfortable', 'compact'] as const)(
        'a %s sort button answers a tap across 44 x 44, and no neighbour or resize handle covers it',
        async (density) => {
          await touch()
          expect(matchMedia('(pointer: coarse)').matches).toBe(true)
          const view = render(SortableHeader(density))
          await settle()
          const buttons = sortButtons(view.container)
          expect(buttons).toHaveLength(3)
          for (const button of buttons) {
            button.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' })
            await settle()
            expect(button.getBoundingClientRect().width).toBeLessThan(44)
            expect(hitSpan(button, 'x')).toBeGreaterThanOrEqual(44)
            expect(hitSpan(button, 'y')).toBeGreaterThanOrEqual(44)
          }
        }
      )

      it('scrolls a sort button clear of a frozen column, so the column never covers its hit area', async () => {
        await touch()
        const view = render(FrozenHeader)
        await settle()
        const buttons = sortButtons(view.container)
        expect(buttons).toHaveLength(3)
        for (const button of buttons.slice(1)) {
          button.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' })
          await settle()
          expect(hitSpan(button, 'x')).toBeGreaterThanOrEqual(44)
          expect(hitSpan(button, 'y')).toBeGreaterThanOrEqual(44)
        }
      })

      it('keeps every resize handle reachable beside the sort button', async () => {
        await touch()
        const view = render(SortableHeader('compact'))
        await settle()
        const handles = resizeHandles(view.container)
        expect(handles).toHaveLength(2)
        for (const handle of handles) {
          const box = handle.getBoundingClientRect()
          expect(box.width).toBe(8)
          expect(
            document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)
          ).toBe(handle)
        }
      })

      it('shows a 44 x 44 width button in a resizable header, and a tap on it opens the steps', async () => {
        await touch()
        const steps: (number | undefined)[] = []
        const view = render(() =>
          h(Table, null, () =>
            h(TableHeader, null, () =>
              h(TableRow, null, () =>
                h(
                  TableHeadCell,
                  {
                    sortable: true,
                    resizable: true,
                    resizeHandler: (_event: Event, step?: number) => steps.push(step)
                  },
                  () => 'Name'
                )
              )
            )
          )
        )
        await settle()
        const button = view.getByRole('button', { name: 'Column width Name' })
        expect(hitSpan(button, 'x')).toBeGreaterThanOrEqual(44)
        expect(hitSpan(button, 'y')).toBeGreaterThanOrEqual(44)
        for (const sort of sortButtons(view.container))
          expect(hitSpan(sort, 'x')).toBeGreaterThanOrEqual(44)
        await userEvent.click(button)
        await userEvent.click(page.getByRole('menuitem', { name: 'Wider' }))
        await userEvent.click(page.getByRole('menuitem', { name: 'Narrower' }))
        expect(steps).toEqual([48, -48])
      })
    }
  )
})
