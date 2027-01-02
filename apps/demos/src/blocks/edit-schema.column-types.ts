import type { SchemaCopy } from './edit-schema.schema-copy'

interface ColumnType {
  value: string
  description: string
  glyph: string
}

type TypeKey = Exclude<
  keyof SchemaCopy & `type${string}`,
  'typeLabel' | 'typeChangedToast' | 'typeFailed'
>

const TYPE_ROWS: [value: string, key: TypeKey, glyph: string][] = [
  ['int2', 'typeInt2', '#'],
  ['int4', 'typeInt4', '#'],
  ['int8', 'typeInt8', '#'],
  ['float4', 'typeFloat4', '#'],
  ['float8', 'typeFloat8', '#'],
  ['numeric', 'typeNumeric', '#'],
  ['json', 'typeJson', '{}'],
  ['jsonb', 'typeJsonb', '{}'],
  ['text', 'typeText', 'T'],
  ['varchar', 'typeVarchar', 'T'],
  ['uuid', 'typeUuid', '#'],
  ['bool', 'typeBool', 'B'],
  ['date', 'typeDate', '@'],
  ['timestamp', 'typeTimestamp', '@'],
  ['timestamptz', 'typeTimestamptz', '@']
]

export const columnTypes = (copy: SchemaCopy): ColumnType[] =>
  TYPE_ROWS.map(([value, key, glyph]) => ({ value, description: copy[key], glyph }))

export const INTEGER_TYPES = ['int2', 'int4', 'int8']

export const onDeleteOptions = (copy: SchemaCopy) => [
  { value: 'NO ACTION', label: copy.onDeleteNoAction },
  { value: 'CASCADE', label: copy.onDeleteCascade },
  { value: 'SET NULL', label: copy.onDeleteSetNull }
]

export const glyphOf = (value: string) => TYPE_ROWS.find((row) => row[0] === value)?.[2] ?? '#'

export const filterTypes = (copy: SchemaCopy, query: string) => {
  const types = columnTypes(copy)
  const term = query.trim().toLowerCase()
  if (!term) return types
  return types.filter(
    (type) => type.value.includes(term) || type.description.toLowerCase().includes(term)
  )
}
