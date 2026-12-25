import type { SchemaCopy } from './edit-schema.schema-copy'
import type { SchemaEditorNewTable, SchemaEditorRelation } from './edit-schema.vue'

export interface DraftColumn {
  key: string
  name: string
  type: string
  primaryKey: boolean
  defaultValue: string
  /** The CSV header the column was read from; empty for a column added by hand. */
  source: string
}

export interface DraftTable {
  name: string
  columns: DraftColumn[]
  /** The foreign keys; while drafted, `column` holds the key of the draft column, so a rename follows. */
  relations: SchemaEditorRelation[]
}

export const columnDefinition = (copy: SchemaCopy) => [
  { key: 'name', label: copy.columnNameHeader, required: true },
  { key: 'type', label: copy.columnTypeHeader },
  { key: 'defaultValue', label: copy.columnDefaultHeader },
  { key: 'primaryKey', label: copy.columnPrimaryHeader }
]

export const relationDefinition = (copy: SchemaCopy) => [
  { key: 'column', label: copy.relationColumnHeader, required: true },
  { key: 'table', label: copy.relationTableHeader, required: true },
  { key: 'references', label: copy.relationReferencesHeader, required: true },
  { key: 'onDelete', label: copy.relationOnDeleteHeader }
]

export const createDraftIds = () => {
  let uid = 0
  const newColumn = (
    name = '',
    type = 'text',
    primaryKey = false,
    defaultValue = '',
    source = ''
  ): DraftColumn => ({
    key: `c-${(uid += 1)}`,
    name,
    type,
    primaryKey,
    defaultValue,
    source
  })
  const newRelation = (): SchemaEditorRelation => ({
    key: `fk-${(uid += 1)}`,
    column: '',
    table: '',
    references: '',
    onDelete: 'NO ACTION'
  })
  const blankTable = (): DraftTable => ({
    name: '',
    columns: [
      newColumn('id', 'int8', true),
      newColumn('created_at', 'timestamptz', false, 'now()')
    ],
    relations: []
  })
  return { newColumn, newRelation, blankTable }
}

export const duplicateNamesOf = (columns: DraftColumn[]) => {
  const seen = new Map<string, number>()
  for (const column of columns) {
    const name = column.name.trim().toLowerCase()
    seen.set(name, (seen.get(name) ?? 0) + 1)
  }
  return new Set([...seen].filter(([, count]) => count > 1).map(([name]) => name))
}

export const tableNameProblem = (name: string, copy: SchemaCopy) => {
  if (!name.trim()) return copy.fieldRequired
  if (!/^[a-z_][a-z0-9_]*$/i.test(name.trim())) return copy.tableNameInvalid
  return ''
}

const missingCell = (relation: SchemaEditorRelation, columns: DraftColumn[]) => {
  if (!columns.some((column) => column.key === relation.column)) return 'column'
  return (['table', 'references'] as const).find((key) => !relation[key])
}

export const relationErrorOf = (
  relation: SchemaEditorRelation,
  columns: DraftColumn[],
  copy: SchemaCopy
) => {
  const missing = missingCell(relation, columns)
  return missing ? { [missing]: copy.relationIncomplete } : undefined
}

export const relationIncomplete = (relation: SchemaEditorRelation, columns: DraftColumn[]) =>
  missingCell(relation, columns) !== undefined

export const relationsByKey = (
  relations: SchemaEditorRelation[],
  columns: DraftColumn[]
): SchemaEditorRelation[] =>
  relations.map((relation) => ({
    ...relation,
    column: columns.find((column) => column.name.trim() === relation.column)?.key ?? ''
  }))

export const relationsByName = (
  relations: SchemaEditorRelation[],
  columns: DraftColumn[]
): SchemaEditorRelation[] =>
  relations.map((relation) => ({
    ...relation,
    column: columns.find((column) => column.key === relation.column)?.name.trim() ?? ''
  }))

export const rowsByName = (
  rows: readonly Readonly<Record<string, string>>[],
  columns: DraftColumn[]
): SchemaEditorNewTable['rows'] =>
  rows.map((row) =>
    Object.fromEntries(
      columns.flatMap((column) => {
        const value = column.source ? row[column.source] : undefined
        return value === undefined ? [] : [[column.name.trim(), value]]
      })
    )
  )

export const createdDescription = (copy: SchemaCopy, rows: number, relations: number) =>
  [rows ? copy.rowsImported(rows) : '', relations ? copy.foreignKeysAdded(relations) : '']
    .filter(Boolean)
    .join(' ') || undefined
