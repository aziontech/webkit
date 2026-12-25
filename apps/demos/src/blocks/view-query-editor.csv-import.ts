import { splitCsvLine } from '@aziontech/ui/utils/csv'

import type { QueryEditorCopy } from './view-query-editor.query-editor-copy'
import type { QueryEditorColumn } from './view-query-editor.types'

export interface ImportFile {
  name: string
  size: number
  type: string
}

export interface ImportRow {
  line: number
  cells: Record<string, string>
}

export type TypeCheck = [
  test: (value: string) => boolean,
  expected: 'expectWholeNumber' | 'expectNumber' | 'expectBoolean' | 'expectDate'
]

export const SKIP = '__skip'

const TYPE_CHECKS: Record<string, TypeCheck> = {
  int2: [(value) => /^-?\d+$/.test(value), 'expectWholeNumber'],
  int4: [(value) => /^-?\d+$/.test(value), 'expectWholeNumber'],
  int8: [(value) => /^-?\d+$/.test(value), 'expectWholeNumber'],
  numeric: [(value) => /^-?\d+(\.\d+)?$/.test(value), 'expectNumber'],
  bool: [(value) => /^(true|false|t|f|1|0)$/i.test(value), 'expectBoolean'],
  timestamptz: [
    (value) =>
      /^\d{4}-\d{2}-\d{2}([ T]\d{2}:\d{2}(:\d{2})?.*)?$/.test(value) &&
      !Number.isNaN(Date.parse(value.replace(' ', 'T'))),
    'expectDate'
  ]
}

/** A CSV whose header names every column and that holds rows, or why it does not. */
export type ParsedCsv = { headers: string[]; rows: ImportRow[] } | { error: string }

export function parseCsv(text: string, copy: QueryEditorCopy): ParsedCsv {
  const lines = text.split(/\r?\n/).filter((line) => line.trim())
  const [headerLine] = lines
  const headers = headerLine ? splitCsvLine(headerLine) : []
  if (!headers.length || headers.some((header) => !header)) return { error: copy.csvHeaderMissing }
  if (lines.length < 2) return { error: copy.csvNoRows }
  const rows = lines.slice(1).map((line, index) => ({
    line: index + 2,
    cells: Object.fromEntries(splitCsvLine(line).map((value, cell) => [headers[cell], value]))
  }))
  return { headers, rows }
}

/** One CSV row checked against the table columns it maps to. */
export interface CheckedRow {
  line: number
  values: Record<string, string | null>
  problems: string[]
}

export function checkRows(
  rows: ImportRow[],
  headers: string[],
  targetOf: (header: string) => QueryEditorColumn | null,
  copy: QueryEditorCopy
): CheckedRow[] {
  return rows.map((row) => {
    const values: Record<string, string | null> = {}
    const problems: string[] = []
    for (const header of headers) {
      const column = targetOf(header)
      if (!column) continue
      const raw = row.cells[header] ?? ''
      if (raw === '') {
        if (column.notNull) problems.push(copy.valueEmpty(column.name))
        values[column.name] = null
        continue
      }
      const check = TYPE_CHECKS[column.type]
      if (check && !check[0](raw))
        problems.push(copy.valueWrongType(column.name, raw, copy[check[1]], column.type))
      values[column.name] = raw
    }
    return { line: row.line, values, problems }
  })
}
