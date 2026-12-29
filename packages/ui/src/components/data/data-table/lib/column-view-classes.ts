import type { DataTableColumnView, DataTableHeader } from '../injection-key'
import { metaOf, type TableColumnMeta } from './column-meta'
import {
  STACKED_CELL_CLASS,
  STACKED_LINES_ROW_CLASS,
  STACKED_ROW_CLASS
} from './data-table-classes'

const STACKED_FIELD_CLASS =
  '@max-lg/table:order-1 @max-lg/table:basis-full! @max-lg/table:min-h-(--height-control-md)! @max-lg/table:justify-start! ' +
  '@max-lg/table:text-start! @max-lg/table:whitespace-normal @max-lg/table:static! ' +
  '@max-lg/table:before:hidden! @max-lg/table:after:hidden!'
const STACKED_LINE_CLASS =
  '@max-lg/table:order-1 @max-lg/table:basis-full! @max-lg/table:min-h-0! @max-lg/table:max-w-none! @max-lg/table:flex-col ' +
  '@max-lg/table:items-start @max-lg/table:gap-(--spacing-2xs) @max-lg/table:py-0! @max-lg/table:text-start! @max-lg/table:whitespace-normal ' +
  '@max-lg/table:static! @max-lg/table:before:hidden! @max-lg/table:after:hidden! @max-lg/table:data-blank:sr-only!'
const STACKED_LEAD_CLASS = '@max-lg/table:min-h-0! @max-lg/table:py-0!'
const STACKED_PRINCIPAL_CLASS = `${STACKED_CELL_CLASS} @max-lg/table:max-w-none!`
const GRID_CLASSES = {
  '--data-table-cell-flex': '@lg/table:flex-(--data-table-cell-flex)!',
  '--data-table-cell-width': '@lg/table:w-(--data-table-cell-width)!',
  '--data-table-cell-min-width': '@lg/table:min-w-(--data-table-cell-min-width)!',
  '--data-table-cell-contain': '@lg/table:[contain:var(--data-table-cell-contain)]'
} as const
const GRID_VARIABLES = [
  ['flex', '--data-table-cell-flex'],
  ['width', '--data-table-cell-width'],
  ['minWidth', '--data-table-cell-min-width'],
  ['contain', '--data-table-cell-contain']
] as const
const NARROW_HIDDEN_CLASS = '@max-sm/table:hidden'
const NARROW_SOLE_CLASS = '@max-sm/table:max-w-none!'

const NARROW_SUMMARY_MAX_LINES = 2

export const narrowSummaryLinesOf = (headers: DataTableHeader[]): number => {
  const metas = headers.map((header) => metaOf(header.column))
  if (!metas.some((meta) => meta.principal)) return 0
  const hidden = metas.filter((meta) => meta.narrow === false && meta.type !== 'action').length
  return Math.min(hidden, NARROW_SUMMARY_MAX_LINES)
}

export const narrowSoleColumnOf = (headers: DataTableHeader[]): string | null => {
  const index = headers.findIndex((header) => metaOf(header.column).principal)
  if (index < 0) return null
  const rest = headers.slice(index + 1).map((header) => metaOf(header.column))
  const hidesTheRest =
    rest.some((meta) => meta.narrow === false) &&
    rest.every((meta) => meta.narrow === false || meta.type === 'action')
  return hidesTheRest ? headers[index]!.column.id : null
}

export const narrowColumnIdsOf = (headers: DataTableHeader[]): Set<string> =>
  new Set(
    headers
      .filter((header) => metaOf(header.column).narrow !== false)
      .map((header) => header.column.id)
  )

const stacksLines = (headers: DataTableHeader[]): boolean =>
  headers.some(({ column }) => (metaOf(column).stackedLabel ?? 'leading') !== 'leading')

export const stackedRowClassOf = (headers: DataTableHeader[]): string =>
  stacksLines(headers) ? STACKED_LINES_ROW_CLASS : STACKED_ROW_CLASS

export const stackedClassOf = (
  stackedField: boolean,
  headers: DataTableHeader[],
  meta: TableColumnMeta,
  style: Record<string, string> | undefined
): string => {
  const base = stackedField
    ? (meta.stackedLabel ?? 'leading') === 'leading'
      ? STACKED_FIELD_CLASS
      : STACKED_LINE_CLASS
    : meta.principal
      ? `${STACKED_PRINCIPAL_CLASS}${stacksLines(headers) ? ` ${STACKED_LEAD_CLASS}` : ''}`
      : STACKED_CELL_CLASS
  const grid = Object.entries(GRID_CLASSES)
    .filter(([variable]) => style?.[variable] != null)
    .map(([, utility]) => ` ${utility}`)
    .join('')
  return `${base}${grid}`
}

export const gridVariablesOf = (style: Record<string, string>): void => {
  for (const [property, variable] of GRID_VARIABLES) {
    const value = style[property]
    if (value == null) continue
    style[variable] = value.replace(/\s*!important$/, '')
    delete style[property]
  }
}

export const gridClassOf = (meta: TableColumnMeta, sole: boolean): string | undefined =>
  meta.narrow === false ? NARROW_HIDDEN_CLASS : sole ? NARROW_SOLE_CLASS : undefined

export const EMPTY_VIEW: DataTableColumnView = {
  type: 'default',
  grow: 1,
  align: 'start',
  frozen: undefined,
  style: undefined,
  cellClass: undefined,
  stackedField: false,
  stackedLabel: 'leading',
  principal: false,
  divided: false
}
