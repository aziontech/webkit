import { tabbableIn } from '../../../../utils/tabbable'

/**
 * Focuses the body row at `index` (0-based over the table's rows) inside the DataTable that holds
 * `from`: the row itself when row focus is on (`data-focus-row`), else its first control. Windowed
 * rows are matched by `aria-rowindex`. Returns false when that row is not rendered or has nothing
 * to focus.
 */
export function focusRowAt(from: HTMLElement, index: number): boolean {
  const root = from.closest('[data-slot="data-table"]')
  const rows = Array.from(
    root?.querySelectorAll<HTMLElement>('tbody [data-slot="table-row"]') ?? []
  )
  const windowed = rows.some((row) => row.hasAttribute('aria-rowindex'))
  const row = windowed
    ? rows.find((entry) => entry.getAttribute('aria-rowindex') === String(index + 2))
    : rows[index]
  if (!row) return false
  const target = row.hasAttribute('data-focus-row') ? row : tabbableIn(row)[0]
  target?.focus()
  return Boolean(target)
}
