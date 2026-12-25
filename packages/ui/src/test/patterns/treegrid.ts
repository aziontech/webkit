import { active, definePattern, describeElement, isVisible, tabbables } from './harness'

export type TreegridPatternOptions = Record<string, never>

/**
 * The WAI-ARIA treegrid pattern (https://www.w3.org/WAI/ARIA/apg/patterns/treegrid/), with focus on
 * rows: a named `treegrid` with one tab stop; ArrowDown, ArrowUp, Home and End move between the
 * visible rows; the inline-end arrow expands a collapsed parent, then moves into the open row (to
 * its first child row or its first cell); the inline-start arrow collapses an expanded parent, and
 * on a child row moves to its parent.
 */
export const describeTreegridPattern = definePattern<TreegridPatternOptions>(
  'treegrid',
  '[role="treegrid"]',
  async (grid, ctx) => {
    if (!grid.hasAttribute('aria-label') && !grid.hasAttribute('aria-labelledby'))
      ctx.fail('treegrid-name', 'the treegrid has no aria-label or aria-labelledby')
    const visible = () =>
      Array.from(grid.querySelectorAll<HTMLElement>('[role="row"]')).filter(
        (row) => isVisible(row) && row.querySelector('[role="gridcell"], [role="rowheader"]')
      )
    const rows = visible()
    if (rows.length < 2) return ctx.fail('treegrid-rows', `found ${rows.length} rows`)
    for (const row of rows)
      if (!row.hasAttribute('aria-level'))
        ctx.fail('treegrid-level', `${describeElement(row)} has no aria-level`)
    const stops = tabbables(grid)
    if (stops.length !== 1)
      ctx.fail('treegrid-roving', `${stops.length} elements are in the tab sequence, expected 1`)

    const current = () =>
      (active() as HTMLElement | null)?.closest<HTMLElement>('[role="row"]') ?? null
    const level = (row: HTMLElement | null) => Number(row?.getAttribute('aria-level') ?? 0)
    ;(stops[0] ?? rows[0]!).focus()
    await ctx.press('{Home}')
    if (current() !== visible()[0])
      ctx.fail('treegrid-home', `Home focused ${describeElement(active())}`)
    await ctx.press('{ArrowDown}')
    if (current() !== visible()[1])
      ctx.fail('treegrid-down', `ArrowDown focused ${describeElement(active())}`)
    await ctx.press('{ArrowUp}')
    if (current() !== visible()[0])
      ctx.fail('treegrid-up', `ArrowUp focused ${describeElement(active())}`)
    await ctx.press('{End}')
    if (current() !== visible().at(-1))
      ctx.fail('treegrid-end', `End focused ${describeElement(active())}`)

    const parent = visible().find((row) => row.hasAttribute('aria-expanded'))
    if (!parent) return
    parent.focus()
    if (parent.getAttribute('aria-expanded') === 'true') {
      await ctx.press(`{${ctx.inlinePrevious}}`)
      if (parent.getAttribute('aria-expanded') !== 'false')
        return ctx.fail(
          'treegrid-collapse',
          `${ctx.inlinePrevious} did not collapse ${describeElement(parent)}`
        )
    }
    await ctx.press(`{${ctx.inlineNext}}`)
    if (parent.getAttribute('aria-expanded') !== 'true')
      return ctx.fail(
        'treegrid-expand',
        `${ctx.inlineNext} did not expand ${describeElement(parent)}`
      )
    if (current() !== parent)
      ctx.fail('treegrid-expand', `expanding moved focus to ${describeElement(active())}`)
    await ctx.press(`{${ctx.inlineNext}}`)
    const into = current()
    const inCell = into === parent && active() !== parent
    const child = into !== parent && level(into) === level(parent) + 1
    if (!inCell && !child)
      return ctx.fail(
        'treegrid-into',
        `${ctx.inlineNext} on an open row focused ${describeElement(active())}`
      )
    if (child) {
      await ctx.press(`{${ctx.inlinePrevious}}`)
      if (current() !== parent)
        ctx.fail(
          'treegrid-parent',
          `${ctx.inlinePrevious} on a child row focused ${describeElement(active())}`
        )
    }
  }
)
