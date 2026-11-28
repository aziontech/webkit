import {
  accessibleName,
  active,
  definePattern,
  describeElement,
  isDisabled,
  isVisible,
  tabbables,
  waitFor
} from './harness'

export interface GridPatternOptions {
  trigger?: string
  corners?: boolean
  start?: string
}

const CELL = '[role="gridcell"], [role="columnheader"], [role="rowheader"]'

export const describeGridPattern = definePattern<GridPatternOptions>(
  'grid',
  ':container',
  async (root, ctx, options) => {
    if (options.trigger) {
      const trigger = root.querySelector<HTMLElement>(options.trigger)
      if (!trigger) return ctx.fail('grid-trigger', `no element matches ${options.trigger}`)
      trigger.focus()
      await ctx.press('{Enter}')
    }
    const columnOf = (row: HTMLElement, c: HTMLElement): number => {
      const index = Number(c.getAttribute('aria-colindex'))
      if (index) return index - 1
      let child: Element = c
      while (child.parentElement && child.parentElement !== row) child = child.parentElement
      return Array.from(row.children).indexOf(child)
    }
    const cellsOf = (row: HTMLElement) =>
      Array.from(row.querySelectorAll<HTMLElement>(CELL)).filter(
        (c) => c.closest('[role="row"]') === row && isVisible(c)
      )
    const grid = await waitFor(() =>
      Array.from(
        (options.trigger ? document : root).querySelectorAll<HTMLElement>('[role="grid"]')
      ).find(isVisible)
    )
    if (!grid) return ctx.fail('grid-root', 'no visible role="grid"')
    if (
      !accessibleName(grid) ||
      !(grid.hasAttribute('aria-label') || grid.hasAttribute('aria-labelledby'))
    )
      ctx.fail('grid-name', 'the grid has no aria-label or aria-labelledby')
    const currentGrid = () =>
      (active() as HTMLElement | null)?.closest<HTMLElement>('[role="grid"]') ?? grid
    const rowsOf = () =>
      Array.from(currentGrid().querySelectorAll<HTMLElement>('[role="row"]')).filter(
        (row) => isVisible(row) && cellsOf(row).length > 0
      )
    const rows = rowsOf()
    if (rows.length < 2) return ctx.fail('grid-rows', `found ${rows.length} rows`)
    const stops = tabbables(grid)
    if (stops.length !== 1)
      ctx.fail(
        'grid-roving',
        `${stops.length} elements in the grid are in the tab sequence, expected 1`
      )

    const cell = () => (active() as HTMLElement | null)?.closest<HTMLElement>(CELL) ?? null
    const position = () => {
      const c = cell()
      const row = c?.closest<HTMLElement>('[role="row"]')
      return row && c ? { row: rowsOf().indexOf(row), column: columnOf(row, c) } : null
    }
    const cellAt = (p: { row: number; column: number }) => {
      const row = rowsOf()[p.row]
      return row ? (cellsOf(row).find((c) => columnOf(row, c) === p.column) ?? null) : null
    }
    const start = options.start ? grid.querySelector<HTMLElement>(options.start) : stops[0]
    if (!start) return ctx.fail('grid-start', 'no focusable cell to start from')
    if (!grid.contains(active())) start.focus()
    const from = position()
    if (!from)
      return ctx.fail('grid-focus', `focus is on ${describeElement(active())}, not in a cell`)
    const move = async (
      key: string,
      expect: (p: { row: number; column: number }) => { row: number; column: number },
      rule: string
    ) => {
      const before = position()
      if (!before) return
      const want = expect(before)
      const target = cellAt(want)
      if (
        target &&
        (isDisabled(target) || target.querySelector('[disabled], [aria-disabled="true"]'))
      )
        return
      const from = currentGrid()
      await ctx.press(`{${key}}`)
      const after = position()
      const paged = currentGrid() !== from
      if (!after || (!paged && after.row !== want.row) || after.column !== want.column)
        ctx.fail(
          rule,
          `${key} from row ${before.row} column ${before.column} focused ${after ? `row ${after.row} column ${after.column}` : describeElement(active())}, expected row ${want.row} column ${want.column}`
        )
    }
    const columns = (row: number) => {
      const current = rowsOf()[row]
      return current ? Math.max(...cellsOf(current).map((c) => columnOf(current, c))) + 1 : 0
    }
    const firstColumn = (row: number) => {
      const current = rowsOf()[row]
      return current ? Math.min(...cellsOf(current).map((c) => columnOf(current, c))) : 0
    }
    if (cellAt({ row: from.row, column: from.column + 1 })) {
      await move(ctx.inlineNext, (p) => ({ row: p.row, column: p.column + 1 }), 'grid-next-cell')
      await move(
        ctx.inlinePrevious,
        (p) => ({ row: p.row, column: p.column - 1 }),
        'grid-previous-cell'
      )
    }
    if (cellAt({ row: from.row + 1, column: from.column })) {
      await move('ArrowDown', (p) => ({ row: p.row + 1, column: p.column }), 'grid-down')
      await move('ArrowUp', (p) => ({ row: p.row - 1, column: p.column }), 'grid-up')
    }
    await move('End', (p) => ({ row: p.row, column: columns(p.row) - 1 }), 'grid-end')
    await move('Home', (p) => ({ row: p.row, column: firstColumn(p.row) }), 'grid-home')
    if (options.corners !== false) {
      await move(
        'Control>}{End}{/Control',
        () => ({ row: rowsOf().length - 1, column: columns(rowsOf().length - 1) - 1 }),
        'grid-last-cell'
      )
      await move(
        'Control>}{Home}{/Control',
        () => ({ row: 0, column: firstColumn(0) }),
        'grid-first-cell'
      )
    }
  }
)
