import type { SchemaCopy } from './edit-schema.schema-copy'
import type { SchemaEditorRelation } from './edit-schema.vue'

export interface DraftColumn {
  key: string
  name: string
  type: string
  primaryKey: boolean
  defaultValue: string
}

export interface DraftTable {
  name: string
  columns: DraftColumn[]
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
    defaultValue = ''
  ): DraftColumn => ({
    key: `c-${(uid += 1)}`,
    name,
    type,
    primaryKey,
    defaultValue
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

export const relationErrorOf = (relation: SchemaEditorRelation, copy: SchemaCopy) => {
  const missing = (['column', 'table', 'references'] as const).find((key) => !relation[key])
  return missing ? { [missing]: copy.relationIncomplete } : undefined
}

export const relationIncomplete = (relation: SchemaEditorRelation) =>
  !relation.column || !relation.table || !relation.references

export const createdDescription = (copy: SchemaCopy, rows: number, relations: number) =>
  [rows ? copy.rowsImported(rows) : '', relations ? copy.foreignKeysAdded(relations) : '']
    .filter(Boolean)
    .join(' ') || undefined
