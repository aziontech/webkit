import type { SchemaEditorColumn } from '../edit-schema.vue'

export const columnConstraints = (column: SchemaEditorColumn): string[] =>
  [
    column.primaryKey ? 'PRIMARY KEY' : '',
    column.notNull ? 'NOT NULL' : '',
    column.defaultValue ? `DEFAULT ${column.defaultValue}` : ''
  ].filter(Boolean)

export const tableDefinition = (columns: SchemaEditorColumn[]): string => {
  const keys = columns.filter((column) => column.primaryKey).map((column) => column.name)
  const composite = keys.length > 1
  const lines = columns.map((column) =>
    [
      column.name,
      column.type,
      ...columnConstraints({ ...column, primaryKey: column.primaryKey && !composite })
    ].join(' ')
  )
  return [...lines, ...(composite ? [`PRIMARY KEY (${keys.join(', ')})`] : [])].join(', ')
}
