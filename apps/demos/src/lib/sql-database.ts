import { computed, ref } from 'vue'

import type {
  SchemaEditorColumn,
  SchemaEditorNewTable,
  SchemaEditorTable
} from '../blocks/edit-schema.vue'
import {
  sampleHistory,
  sampleSql,
  sampleTablesWithEvents
} from '../blocks/view-query-editor.sample'
import type {
  QueryEditorColumn,
  QueryEditorHistoryEntry,
  QueryEditorRow,
  QueryEditorTable
} from '../blocks/view-query-editor.types'

export interface SqlColumn extends QueryEditorColumn {
  defaultValue: string
}

export interface SqlTable extends QueryEditorTable {
  columns: SqlColumn[]
}

export type SqlValue = string | number | null
export type SqlValues = Record<string, SqlValue>

const DEFAULTS: Record<string, string> = { 'customers.created_at': 'now()' }
const NUMERIC = /^(?:int|bigint|smallint|serial|real|float|double|numeric|decimal)/i

let keys = 0
const nextKey = (prefix: string) => `${prefix}-new-${(keys += 1)}`

export const sqlTables = ref<SqlTable[]>(
  sampleTablesWithEvents.map((table) => ({
    ...table,
    columns: table.columns.map((column) => ({
      ...column,
      defaultValue: DEFAULTS[`${table.name}.${column.name}`] ?? ''
    })),
    rows: table.rows.map((row) => ({ ...row }))
  }))
)
export const sqlHistory = ref<QueryEditorHistoryEntry[]>([...sampleHistory])
export const sqlDraft = ref(sampleSql)
export const sqlOpenTable = ref<string | null>(null)

export const schemaTables = computed<SchemaEditorTable[]>(() =>
  sqlTables.value.map((table) => ({
    name: table.name,
    columns: table.columns.map(({ id: _id, ...column }) => column),
    rowCount: table.rows.length
  }))
)

export function findSqlTable(name: string): SqlTable | undefined {
  return sqlTables.value.find((table) => table.name.toLowerCase() === name.toLowerCase())
}

export function addHistory(sql: string): void {
  sqlHistory.value = [{ id: nextKey('query'), sql }, ...sqlHistory.value]
}

export function typedValue(column: SqlColumn, value: SqlValue): SqlValue {
  if (value === null || typeof value === 'number' || !NUMERIC.test(column.type)) return value
  const number = Number(value)
  return value.trim() && Number.isFinite(number) ? number : value
}

const timestamp = () => new Date().toISOString().slice(0, 19).replace('T', ' ')

function defaultOf(table: SqlTable, column: SqlColumn): SqlValue {
  if (/^(?:now\(\)|current_timestamp)$/i.test(column.defaultValue)) return timestamp()
  if (column.defaultValue)
    return typedValue(column, column.defaultValue.replace(/^'([\s\S]*)'$/, '$1'))
  if (!column.primaryKey || !NUMERIC.test(column.type)) return null
  return Math.max(0, ...table.rows.map((row) => Number(row[column.name]) || 0)) + 1
}

export function insertRow(table: SqlTable, values: SqlValues): void {
  const row: QueryEditorRow = { __k: nextKey('row') }
  for (const column of table.columns) {
    const value = values[column.name]
    row[column.name] = value === undefined ? defaultOf(table, column) : typedValue(column, value)
  }
  const missing = table.columns.find((column) => column.notNull && row[column.name] === null)
  if (missing) throw new Error(`NOT NULL constraint failed: ${table.name}.${missing.name}`)
  table.rows = [...table.rows, row]
}

export function insertFormRow(name: string, values: Record<string, string>): void {
  const table = findSqlTable(name)
  if (!table) return
  insertRow(table, Object.fromEntries(Object.entries(values).filter(([, value]) => value.trim())))
}

export function createTable(name: string, columns: SchemaEditorColumn[]): SqlTable {
  const table: SqlTable = {
    id: nextKey('table'),
    name,
    columns: columns.map((column) => ({ ...column, id: nextKey('column') })),
    rows: []
  }
  sqlTables.value = [...sqlTables.value, table]
  return findSqlTable(name) ?? table
}

export function createFormTable({ name, columns, rows }: SchemaEditorNewTable): void {
  const table = createTable(name, columns)
  table.rows = rows.map((values) => ({
    __k: nextKey('row'),
    ...Object.fromEntries(
      table.columns.map((column) => [column.name, typedValue(column, values[column.name] || null)])
    )
  }))
}

export function addColumn(name: string, column: SchemaEditorColumn): void {
  const table = findSqlTable(name)
  if (!table) return
  const added: SqlColumn = { ...column, id: nextKey('column') }
  table.columns = [...table.columns, added]
  table.rows = table.rows.map((row) => ({
    ...row,
    [added.name]: added.defaultValue ? defaultOf(table, added) : null
  }))
}

export function changeColumnType(name: string, column: string, type: string): void {
  const table = findSqlTable(name)
  if (!table) return
  table.columns = table.columns.map((item) => (item.name === column ? { ...item, type } : item))
}

export function deleteRows(name: string, rowKeys?: Set<string>): void {
  const table = findSqlTable(name)
  if (table) table.rows = rowKeys ? table.rows.filter((row) => !rowKeys.has(row.__k)) : []
}

export function dropTable(name: string): void {
  sqlTables.value = sqlTables.value.filter((table) => table.name !== name)
}
