export const RESIZE_FALLBACK_MIN_WIDTH = 40

const HIDDEN_CLONE_STYLE: [string, string][] = [
  ['position', 'absolute'],
  ['left', '0'],
  ['top', '0'],
  ['flex', 'none'],
  ['width', 'max-content'],
  ['max-width', 'none'],
  ['min-width', '0'],
  ['contain', 'none'],
  ['visibility', 'hidden'],
  ['pointer-events', 'none']
]

const contentClone = (cellEl: HTMLElement): HTMLElement => {
  const clone = cellEl.cloneNode(true) as HTMLElement
  clone.removeAttribute('data-grow')
  clone.removeAttribute('data-frozen')
  clone.removeAttribute('data-row-end')
  clone.removeAttribute('data-narrow-row-end')
  clone.querySelectorAll('[role="separator"]').forEach((handle) => handle.remove())
  for (const [name, value] of HIDDEN_CLONE_STYLE) clone.style.setProperty(name, value, 'important')
  return clone
}

const columnCells = (headEl: HTMLElement, tableEl: HTMLElement | null): HTMLElement[] => {
  const row = headEl.closest('tr') as HTMLElement | null
  const colIndex = row ? Array.from(row.children).indexOf(headEl) : -1
  if (!tableEl || colIndex < 0) return [headEl]
  return Array.from(tableEl.querySelectorAll<HTMLElement>('tr'))
    .map((r) => r.children[colIndex])
    .filter((c): c is HTMLElement => c instanceof globalThis.HTMLElement)
}

export interface ContentWidthRequest {
  cells: HTMLElement[]
  headOnly: boolean
}

export const contentWidths = (requests: ContentWidthRequest[], read?: () => void): number[][] => {
  const sources = requests.map(({ cells, headOnly }) =>
    cells.map((headEl) => {
      const tableEl = headEl.closest('table') as HTMLElement | null
      return { tableEl, cells: headOnly ? [headEl] : columnCells(headEl, tableEl) }
    })
  )
  const clones = sources.map((columns) =>
    columns.map((column) => {
      const copies = column.cells.map(contentClone)
      ;(column.tableEl ?? globalThis.document.body).append(...copies)
      return copies
    })
  )
  read?.()
  const widths = clones.map((columns) =>
    columns.map(
      (copies) =>
        Math.ceil(Math.max(0, ...copies.map((c) => c.getBoundingClientRect().width))) ||
        RESIZE_FALLBACK_MIN_WIDTH
    )
  )
  for (const copy of clones.flat(2)) copy.remove()
  return widths
}

export const columnContentMinWidth = (headEl: HTMLElement): number =>
  contentWidths([{ cells: [headEl], headOnly: false }])[0]?.[0] ?? RESIZE_FALLBACK_MIN_WIDTH
