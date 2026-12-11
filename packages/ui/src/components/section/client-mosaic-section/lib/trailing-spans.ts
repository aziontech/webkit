export interface GridCellSize {
  width: number
  height: number
}

interface Placement extends GridCellSize {
  index: number
  row: number
}

function place(
  cells: GridCellSize[],
  columns: number
): { placements: Placement[]; rows: boolean[][] } {
  const rows: boolean[][] = []
  const free = (row: number, column: number, cell: GridCellSize) => {
    for (let r = row; r < row + cell.height; r += 1) {
      for (let c = column; c < column + cell.width; c += 1) if (rows[r]?.[c]) return false
    }
    return true
  }
  const placements: Placement[] = []
  let cursor = { row: 0, column: 0 }
  cells.forEach((cell, index) => {
    let { row, column } = cursor
    while (column + cell.width > columns || !free(row, column, cell)) {
      column += 1
      if (column + cell.width > columns) {
        column = 0
        row += 1
      }
    }
    for (let r = row; r < row + cell.height; r += 1) {
      rows[r] ??= []
      for (let c = column; c < column + cell.width; c += 1) rows[r]![c] = true
    }
    placements.push({ ...cell, index, row })
    cursor = { row, column: column + cell.width }
  })
  return { placements, rows }
}

function evenLastRow(placements: Placement[], rows: boolean[][], columns: number) {
  const spans = new Map<number, number>()
  const lastRow = rows.length - 1
  const last = placements.filter((placement) => placement.row === lastRow)
  const used = last.reduce((sum, placement) => sum + placement.width, 0)
  if (lastRow < 0 || used >= columns || last.some((placement) => placement.height > 1)) return spans
  if (rows[lastRow]!.filter(Boolean).length !== used) return spans
  for (let spare = columns - used, i = last.length - 1; spare > 0; spare -= 1) {
    const placement = last[i]!
    spans.set(placement.index, (spans.get(placement.index) ?? placement.width) + 1)
    i = i > 0 ? i - 1 : last.length - 1
  }
  return spans
}

function owners(placements: Placement[], spans: Map<number, number>, columns: number) {
  const grid: (Placement | undefined)[][] = []
  const column = (row: number, from: number, cell: GridCellSize) => {
    for (let c = from; c < columns; c += 1) {
      let free = true
      for (let r = row; r < row + cell.height; r += 1) if (grid[r]?.[c]) free = false
      if (free) return c
    }
    return 0
  }
  const cursor = { row: -1, column: 0 }
  placements.forEach((placement) => {
    const start = placement.row === cursor.row ? cursor.column : 0
    const at = column(placement.row, start, placement)
    const width = spans.get(placement.index) ?? placement.width
    for (let r = placement.row; r < placement.row + placement.height; r += 1) {
      grid[r] ??= []
      for (let c = at; c < at + width; c += 1) grid[r]![c] = placement
    }
    cursor.row = placement.row
    cursor.column = at + width
  })
  return grid
}

export function trailingSpans(cells: GridCellSize[], columns: number): Map<number, number> {
  const { placements, rows } = place(cells, columns)
  const spans = evenLastRow(placements, rows, columns)
  const grid = owners(placements, spans, columns)
  grid.forEach((row, rowIndex) => {
    for (let c = 1; c < columns; c += 1) {
      if (row[c]) continue
      const before = row[c - 1]
      if (!before || before.height > 1 || before.row !== rowIndex) continue
      spans.set(before.index, (spans.get(before.index) ?? before.width) + 1)
      row[c] = before
    }
  })
  return spans
}
