import './reflow.css'

import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { commands, page } from 'vitest/browser'
import type { Component } from 'vue'
import { defineComponent, h, nextTick } from 'vue'

import ScanResults from '../../blocks/dashboard/dashboard-scan-results/dashboard-scan-results.vue'
import RulesList from '../../blocks/view/view-rule-list/view-rule-list.vue'
import ViewTable from '../../blocks/view/view-table/variants/preview.vue'
import TicketList from '../../examples/countdown/ticket-list.vue'
import DataGridDefault from '../../examples/data-grid/default.vue'
import DataGridReadonly from '../../examples/data-grid/readonly.vue'
import DataGridRowSelection from '../../examples/data-grid/row-selection.vue'
import DataTableDefault from '../../examples/data-table/default.vue'
import DataTableFixedLayout from '../../examples/data-table/fixed-layout-with-column-sizes.vue'
import DataTableStickyColumn from '../../examples/data-table/sticky-column.vue'
import PropertyFilterCollection from '../../examples/property-filter/with-collection.vue'
import TableCellPresets from '../../examples/table/cell-presets.vue'
import TableDefault from '../../examples/table/default.vue'
import DataTableRoot from '../components/data/data-table/data-table.vue'
import type { TableColumn } from '../components/data/table/injection-key'
import { hostable } from './hostable'

const DataTable = hostable(DataTableRoot)

const rows = [
  { id: '1', name: 'production', origin: 'origin.example.com', region: 'us-east', requests: 137 },
  { id: '2', name: 'staging', origin: 'staging.example.com', region: 'eu-west', requests: 548 },
  { id: '3', name: 'docs-site', origin: 'docs.example.com', region: 'ap-south', requests: 822 }
]

const plainColumns: TableColumn[] = [
  { accessorKey: 'name', header: 'Name', principal: true, width: 160, minWidth: 160 },
  { accessorKey: 'origin', header: 'Origin', width: 200, minWidth: 200 },
  { accessorKey: 'region', header: 'Region', width: 120, minWidth: 120 },
  { accessorKey: 'requests', header: 'Requests', align: 'end', width: 120, minWidth: 120 }
]

const twoEndFrozen: TableColumn[] = [
  { accessorKey: 'name', header: 'Name', principal: true, width: 160, minWidth: 160 },
  { accessorKey: 'origin', header: 'Origin', width: 240, minWidth: 240 },
  { accessorKey: 'region', header: 'Region', width: 160, minWidth: 160 },
  { id: 'status', header: 'Status', width: 64, frozen: 'end' },
  { id: 'move', header: 'Move', width: 56, frozen: 'end' }
]

const settle = async (): Promise<void> => {
  await nextTick()
  await new Promise((done) => requestAnimationFrame(() => done(null)))
  await new Promise((done) => requestAnimationFrame(() => done(null)))
}

const mount = (child: () => ReturnType<typeof h>, dir: 'ltr' | 'rtl', width = 390) =>
  render(
    defineComponent({
      setup: () => () => h('div', { dir, style: { width: `${width}px` } }, [child()])
    })
  )

const shown = (el: Element | null): boolean => {
  if (!el) return false
  const style = getComputedStyle(el)
  return style.display !== 'none' && style.visibility !== 'hidden'
}

const parts = (container: Element, id: string) => ({
  scroll: container.querySelector<HTMLElement>(`[data-testid="${id}__scroll"]`)!,
  viewport: container.querySelector<HTMLElement>(`[data-testid="${id}__viewport"]`)!,
  start: container.querySelector<HTMLElement>(`[data-testid="${id}__fade-start"]`),
  end: container.querySelector<HTMLElement>(`[data-testid="${id}__fade-end"]`)
})

const cueOf = (cell: Element): HTMLElement =>
  cell.querySelector<HTMLElement>(':scope > [data-slot="table-frozen-cue"]')!

const endCue = (container: Element, id: string): DOMRect => {
  const { end } = parts(container, id)
  if (end) return end.getBoundingClientRect()
  return cueOf(
    container.querySelector('td[data-frozen="end"], th[data-frozen="end"]')!
  ).getBoundingClientRect()
}

const scrollTo = async (viewport: HTMLElement, dir: 'ltr' | 'rtl', where: 'middle' | 'end') => {
  const max = viewport.scrollWidth - viewport.clientWidth
  const offset = where === 'end' ? max : Math.round(max / 2)
  viewport.scrollLeft = dir === 'rtl' ? -offset : offset
  viewport.dispatchEvent(new Event('scroll'))
  await settle()
}

const cases: { name: string; id: string; view: () => ReturnType<typeof h> }[] = [
  { name: 'Table', id: 'table', view: () => h(TableDefault as Component) },
  { name: 'DataGrid', id: 'data-grid', view: () => h(DataGridDefault as Component) },
  {
    name: 'DataTable without an actions column',
    id: 'data-table',
    view: () =>
      h(DataTable, { data: rows, columns: plainColumns, rowKey: 'id', ariaLabel: 'Workloads' })
  }
]

afterEach(async () => {
  await commands.emulateMedia({ forcedColors: null })
})

describe('a table that scrolls sideways shows a cue at the hidden edge', () => {
  describe.each(['ltr', 'rtl'] as const)('%s', (dir) => {
    it.each(cases)(
      '$name fades the inline end, then the start once scrolled',
      async ({ id, view }) => {
        const { container } = mount(view, dir, 320)
        await settle()
        const { scroll, viewport, start, end } = parts(container, id)
        expect(viewport.scrollWidth).toBeGreaterThan(viewport.clientWidth)

        expect(scroll.hasAttribute('data-overflow-end')).toBe(true)
        expect(shown(end)).toBe(true)
        expect(getComputedStyle(end!).backgroundImage).toContain('gradient')
        const box = scroll.getBoundingClientRect()
        end!.style.pointerEvents = 'auto'
        const fade = end!.getBoundingClientRect()
        if (dir === 'rtl') expect(fade.left).toBeCloseTo(box.left, 0)
        else expect(fade.right).toBeCloseTo(box.right, 0)
        expect(fade.width).toBeGreaterThanOrEqual(24)
        expect(fade.width).toBeLessThanOrEqual(viewport.clientWidth / 2)
        const fadeInner = dir === 'rtl' ? fade.right : fade.left
        const columnStarts = Array.from(
          viewport.querySelectorAll<HTMLElement>('th, [role=columnheader]'),
          (cell) => {
            const r = cell.getBoundingClientRect()
            return dir === 'rtl' ? r.right : r.left
          }
        )
        const onColumnStart = columnStarts.some((at) => Math.abs(at - fadeInner) <= 1)
        expect(onColumnStart || Math.round(fade.width) === 24).toBe(true)
        expect(shown(start)).toBe(false)

        await scrollTo(viewport, dir, 'middle')
        expect(scroll.hasAttribute('data-overflow-start')).toBe(true)
        expect(shown(start)).toBe(true)
        expect(shown(end)).toBe(true)

        await scrollTo(viewport, dir, 'end')
        expect(scroll.dataset['overflowEnd']).toBeUndefined()
        expect(shown(end)).toBe(false)
        expect(shown(start)).toBe(true)
      }
    )
  })

  it('shows no cue when every column fits', async () => {
    const { container } = mount(
      () =>
        h(DataTable, {
          data: rows,
          columns: plainColumns.slice(0, 2),
          rowKey: 'id',
          ariaLabel: 'Workloads'
        }),
      'ltr',
      1200
    )
    await settle()
    const { start, end } = parts(container, 'data-table')
    expect(shown(start)).toBe(false)
    expect(shown(end)).toBe(false)
  })

  it('carries the end cue in the frozen actions cells, so every row rule runs under them', async () => {
    const { container } = mount(() => h(TableCellPresets as Component), 'ltr')
    await settle()
    const { scroll, end } = parts(container, 'data-table')
    expect(scroll.hasAttribute('data-overflow-end')).toBe(true)
    expect(end).toBeNull()
    const rows = Array.from(container.querySelectorAll<HTMLElement>('tr, [role=row]'))
    const ruled = rows.filter(
      (row) => Number.parseFloat(getComputedStyle(row).borderBottomWidth) > 0
    )
    expect(ruled.length).toBeGreaterThan(1)
    for (const row of ruled) {
      const rule = getComputedStyle(row, '::before')
      expect(rule.position).toBe('absolute')
      expect(Number.parseFloat(rule.height)).toBeGreaterThan(0)
      expect(Number.parseFloat(rule.bottom)).toBeCloseTo(-Number.parseFloat(rule.height), 1)
      expect(rule.backgroundColor).toBe(getComputedStyle(row).borderBottomColor)
      for (const cell of row.querySelectorAll<HTMLElement>('[data-frozen="end"]')) {
        expect(getComputedStyle(cell).boxShadow).toContain(getComputedStyle(row).borderBottomColor)
      }
    }
    const last = container.querySelector<HTMLElement>('tbody > tr:last-child')!
    for (const cell of last.querySelectorAll<HTMLElement>('[data-frozen="end"]')) {
      expect(getComputedStyle(cell).boxShadow).not.toContain(
        getComputedStyle(ruled[0]!).borderBottomColor
      )
    }
  })

  it('keeps the scroll fades off an empty DataTable, so the empty state reads in full', async () => {
    const { container } = mount(
      () => h(DataTable, { data: [], columns: twoEndFrozen, rowKey: 'id', ariaLabel: 'Workloads' }),
      'ltr',
      320
    )
    await settle()
    const { scroll, start, end } = parts(container, 'data-table')
    expect(container.querySelector('[data-testid="data-table__empty"]')).toBeTruthy()
    expect(scroll.hasAttribute('data-overflow-end')).toBe(false)
    expect(shown(start)).toBe(false)
    expect(shown(end)).toBe(false)
  })

  it.each(['ltr', 'rtl'] as const)(
    "fades beside the frozen end columns in each row's own fill (%s)",
    async (dir) => {
      const { container } = mount(
        () =>
          h(DataTable, {
            data: rows,
            columns: twoEndFrozen,
            rowKey: 'id',
            ariaLabel: 'Rules',
            selectable: true,
            selectedKeys: ['2']
          }),
        dir
      )
      await settle()
      const { scroll, end } = parts(container, 'data-table')
      expect(scroll.hasAttribute('data-overflow-end')).toBe(true)
      expect(end).toBeNull()
      const frozen = Array.from(
        container.querySelectorAll<HTMLElement>(':is(th, [role=columnheader])[data-frozen="end"]')
      ).map((el) => el.getBoundingClientRect())
      const fade = endCue(container, 'data-table')
      if (dir === 'rtl') expect(fade.left).toBeCloseTo(Math.max(...frozen.map((r) => r.right)), 0)
      else expect(fade.right).toBeCloseTo(Math.min(...frozen.map((r) => r.left)), 0)
      for (const row of container.querySelectorAll<HTMLElement>('tbody tr')) {
        const cell = row.querySelector<HTMLElement>('td[data-frozen="end"]')!
        const cue = getComputedStyle(cueOf(cell))
        expect(cue.backgroundImage).toContain(getComputedStyle(cell).backgroundColor)
      }
      const fills = Array.from(
        container.querySelectorAll<HTMLElement>('tbody td[data-frozen="end"]'),
        (cell) => getComputedStyle(cell).backgroundColor
      )
      expect(new Set(fills).size).toBeGreaterThan(1)
    }
  )

  it('starts the DataGrid start fade after its frozen columns', async () => {
    const { container } = mount(() => h(DataGridRowSelection as Component), 'rtl', 320)
    await settle()
    const { scroll, viewport, start } = parts(container, 'data-grid')
    expect(viewport.scrollWidth).toBeGreaterThan(viewport.clientWidth)
    await scrollTo(viewport, 'rtl', 'middle')
    expect(shown(start)).toBe(true)
    const frozen = Array.from(
      container.querySelectorAll<HTMLElement>(':is(th, [role=columnheader])[data-frozen]')
    )
    const innerEdge = Math.min(...frozen.map((el) => el.getBoundingClientRect().left))
    expect(start!.getBoundingClientRect().right).toBeCloseTo(innerEdge, 0)
    expect(scroll.getBoundingClientRect().right).toBeGreaterThan(innerEdge)
  })

  it('keeps the fade under forced colors', async () => {
    await commands.emulateMedia({ forcedColors: 'active' })
    const { container } = mount(cases[2]!.view, 'ltr', 320)
    await settle()
    const { end } = parts(container, 'data-table')
    expect(shown(end)).toBe(true)
    expect(getComputedStyle(end!).backgroundImage).toContain('gradient')
  })
})

describe('two frozen end columns keep their own places', () => {
  it.each(['ltr', 'rtl'] as const)('%s at 390px', async (dir) => {
    const { container } = mount(
      () => h(DataTable, { data: rows, columns: twoEndFrozen, rowKey: 'id', ariaLabel: 'Rules' }),
      dir
    )
    await settle()
    const status = container.querySelector<HTMLElement>(
      ':is(th, [role=columnheader])[data-frozen="end"]'
    )!
    const heads = Array.from(
      container.querySelectorAll<HTMLElement>(':is(th, [role=columnheader])[data-frozen="end"]')
    )
    expect(heads).toHaveLength(2)
    const [first, second] = heads.map((el) => el.getBoundingClientRect())
    expect(status.style.insetInlineEnd).toBe('56px')
    expect(status.style.left).toBe('')
    expect(status.style.right).toBe('')
    if (dir === 'rtl') {
      expect(first!.left).toBeCloseTo(second!.right, 0)
      expect(second!.left).toBeCloseTo(
        container.querySelector('[data-testid="data-table__viewport"]')!.getBoundingClientRect()
          .left,
        0
      )
    } else {
      expect(first!.right).toBeCloseTo(second!.left, 0)
    }
    const switches = Array.from(container.querySelectorAll<HTMLElement>('td[data-frozen="end"]'))
    for (let i = 0; i + 1 < switches.length; i += 2) {
      const a = switches[i]!.getBoundingClientRect()
      const b = switches[i + 1]!.getBoundingClientRect()
      expect(Math.min(a.right, b.right) - Math.max(a.left, b.left)).toBeLessThanOrEqual(0.5)
    }
  })
})

describe('view/view-rule-list on a phone', () => {
  afterEach(async () => {
    await page.viewport(414, 896)
  })

  it.each(['ltr', 'rtl'] as const)(
    'keeps every on/off switch beside the Move column (%s)',
    async (dir) => {
      await page.viewport(390, 844)
      const { container } = mount(() => h(RulesList as Component), dir, 390)
      await settle()
      await settle()
      const rowsWithSwitch = Array.from(
        container.querySelectorAll<HTMLElement>('tr, [role=row]')
      ).filter((row) => row.querySelector('[role="switch"]'))
      expect(rowsWithSwitch.length).toBeGreaterThan(0)
      for (const row of rowsWithSwitch) {
        const ends = Array.from(row.querySelectorAll<HTMLElement>('td[data-frozen="end"]'))
        expect(ends).toHaveLength(2)
        const [status, move] = ends.map((el) => el.getBoundingClientRect())
        expect(
          Math.min(status!.right, move!.right) - Math.max(status!.left, move!.left)
        ).toBeLessThanOrEqual(0.5)
        const toggle = row.querySelector<HTMLElement>('[role="switch"]')!.getBoundingClientRect()
        const middle = (toggle.left + toggle.right) / 2
        expect(middle).toBeGreaterThan(status!.left)
        expect(middle).toBeLessThan(status!.right)
      }
    }
  )
})

describe('a fade never covers content that is fully visible', () => {
  it.each([
    { extra: 3, fade: 0 },
    { extra: 10, fade: 10 },
    { extra: 200, fade: 24 }
  ])('a $extra px overflow draws a $fade px fade', async ({ extra, fade }) => {
    const columns: TableColumn[] = [
      { accessorKey: 'name', header: 'Name', principal: true, width: 200, minWidth: 200 },
      { accessorKey: 'region', header: 'Region', width: 200 + extra, minWidth: 200 + extra }
    ]
    const { container } = mount(
      () => h(DataTable, { data: rows, columns, rowKey: 'id', ariaLabel: 'Workloads' }),
      'ltr',
      400
    )
    await settle()
    const { viewport, end } = parts(container, 'data-table')
    expect(viewport.scrollWidth - viewport.clientWidth).toBe(extra)
    expect(shown(end)).toBe(fade > 0)
    if (fade) expect(end!.getBoundingClientRect().width).toBe(fade)
  })

  describe('blocks whose tables fit at 1280', () => {
    afterEach(async () => {
      await page.viewport(414, 896)
    })

    it.each([
      { name: 'dashboard/dashboard-scan-results', view: ScanResults },
      { name: 'view/view-table', view: ViewTable },
      { name: 'view/view-rule-list', view: RulesList }
    ])('$name shows no fade', async ({ view }) => {
      await page.viewport(1280, 900)
      const { container } = render(view as Component)
      await settle()
      await settle()
      const fades = Array.from(
        container.querySelectorAll<HTMLElement>(
          '[data-testid$="__fade-start"], [data-testid$="__fade-end"]'
        )
      )
      expect(fades.length).toBeGreaterThan(0)
      for (const fade of fades) expect(shown(fade), fade.dataset['testid']).toBe(false)
    })
  })
})

const endEdge = (viewport: HTMLElement, dir: 'ltr' | 'rtl'): number => {
  const box = viewport.getBoundingClientRect()
  const inner =
    dir === 'rtl'
      ? box.left + viewport.clientLeft
      : box.left + viewport.clientLeft + viewport.clientWidth
  const frozen = Array.from(
    viewport.querySelectorAll<HTMLElement>(':is(th, [role=columnheader])[data-frozen="end"]')
  ).map((el) => el.getBoundingClientRect())
  if (frozen.length === 0) return inner
  return dir === 'rtl'
    ? Math.max(...frozen.map((r) => r.right))
    : Math.min(...frozen.map((r) => r.left))
}

describe('a column cut at the end edge never shows a partial value', () => {
  it.each([
    { name: 'data-grid/row-selection', id: 'data-grid', view: DataGridRowSelection },
    { name: 'data-grid/readonly', id: 'data-grid', view: DataGridReadonly },
    { name: 'data-table/default', id: 'data-table', view: DataTableDefault },
    {
      name: 'data-table/fixed-layout-with-column-sizes',
      id: 'data-table',
      view: DataTableFixedLayout
    },
    { name: 'property-filter/with-collection', id: 'data-table', view: PropertyFilterCollection },
    { name: 'table/cell-presets', id: 'data-table', view: TableCellPresets }
  ])('$name at 320 and 390', async ({ id, view }) => {
    for (const pageDir of ['ltr', 'rtl'] as const) {
      for (const width of [320, 390]) {
        const { container, unmount } = mount(() => h(view as Component), pageDir, width)
        await settle()
        const { viewport } = parts(container, id)
        const dir = getComputedStyle(viewport).direction === 'rtl' ? 'rtl' : 'ltr'
        const edge = endEdge(viewport, dir)
        const fade = endCue(container, id)
        const covered = dir === 'rtl' ? fade.right : fade.left
        for (const head of viewport.querySelectorAll<HTMLElement>('th, [role=columnheader]')) {
          if (head.dataset['frozen']) continue
          const r = head.getBoundingClientRect()
          if (r.left >= edge - 0.5 || r.right <= edge + 0.5) continue
          const slice = dir === 'rtl' ? r.right - edge : edge - r.left
          const label = `${head.textContent?.trim()} ${dir} ${width}`
          const endAligned = head.matches('[data-align=end], :has(> [data-align=end])')
          if (endAligned || slice < r.width / 2) {
            const detail = `${label} fade=${fade.left}..${fade.right} head=${r.left}..${r.right} edge=${edge}`
            if (dir === 'rtl') expect(covered, detail).toBeGreaterThanOrEqual(r.right - 1)
            else expect(covered, detail).toBeLessThanOrEqual(r.left + 1)
            if (id === 'data-table') {
              const headFade = container.querySelector<HTMLElement>(
                '[data-testid="data-table__fade-end-head"]'
              )!
              headFade.style.pointerEvents = 'auto'
              const x = dir === 'rtl' ? (edge + r.right) / 2 : (r.left + edge) / 2
              const top = document.elementFromPoint(x, r.top + r.height / 2)
              headFade.style.pointerEvents = ''
              expect(top, `${detail} header shows`).toBe(headFade)
            }
          }
        }
        unmount()
      }
    }
  })

  it('keeps the Status column in view on a phone in the data-table examples', async () => {
    for (const width of [320, 390]) {
      const { container, unmount } = mount(() => h(DataTableDefault as Component), 'ltr', width)
      await settle()
      const { viewport } = parts(container, 'data-table')
      const status = Array.from(
        viewport.querySelectorAll<HTMLElement>('th, [role=columnheader]')
      ).find((el) => el.textContent?.includes('Status'))!
      expect(status.getBoundingClientRect().right).toBeLessThanOrEqual(
        endEdge(viewport, 'ltr') + 0.5
      )
      unmount()
    }
  })
})

describe('the column floors of the examples hold their values', () => {
  const cutValues = (container: Element, columns: string[]): string[] => {
    const heads = Array.from(
      container.querySelectorAll('thead th'),
      (el) => el.textContent?.trim() ?? ''
    )
    return Array.from(container.querySelectorAll('tbody tr')).flatMap((row) =>
      columns.flatMap((column) => {
        const cell = row.children[heads.findIndex((head) => head.startsWith(column))]!
        return [cell, ...cell.querySelectorAll('*')]
          .filter((el) => getComputedStyle(el).textOverflow === 'ellipsis')
          .filter((el) => el.scrollWidth > el.clientWidth)
          .map((el) => `${column}: ${el.textContent?.trim()}`)
      })
    )
  }

  it.each([
    { name: 'default', view: DataTableDefault, columns: ['Name', 'Status'] },
    {
      name: 'fixed-layout-with-column-sizes',
      view: DataTableFixedLayout,
      columns: ['Name', 'Status', 'ID', 'Last Editor', 'Last Modified']
    },
    {
      name: 'sticky-column',
      view: DataTableStickyColumn,
      columns: ['Name', 'Status', 'ID', 'Protocol', 'Last Editor', 'Created', 'Last Modified']
    }
  ])('$name cuts no value at 358, 565 or 1200', async ({ view, columns }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      for (const width of [358, 565, 1200]) {
        const { container, unmount } = mount(() => h(view as Component), dir, width)
        await settle()
        expect(cutValues(container, columns), `${dir} ${width}`).toEqual([])
        unmount()
      }
    }
  })

  it('scrolls the sticky-column example under its pinned columns on a desktop', async () => {
    const { container } = mount(() => h(DataTableStickyColumn as Component), 'ltr', 1200)
    await settle()
    const { viewport } = parts(container, 'data-table')
    expect(viewport.scrollWidth).toBeGreaterThan(viewport.clientWidth)
  })

  it('keeps the countdown tag inside its cell padding on a phone', async () => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const { container, unmount } = mount(() => h(TicketList as Component), dir, 358)
      await settle()
      const tags = Array.from(container.querySelectorAll('[data-testid="countdown"]'))
      expect(tags).toHaveLength(4)
      for (const tag of tags) {
        const cell = tag.closest('td')!
        const padding = Number.parseFloat(getComputedStyle(cell).paddingInlineEnd)
        const box = cell.getBoundingClientRect()
        const r = tag.getBoundingClientRect()
        const slack = dir === 'rtl' ? r.left - box.left : box.right - r.right
        expect(slack, `${dir} ${tag.textContent}`).toBeGreaterThanOrEqual(padding - 0.5)
      }
      unmount()
    }
  })
})
