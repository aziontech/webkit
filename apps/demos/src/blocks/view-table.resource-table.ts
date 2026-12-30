import type { CollectionControlsColumnGroup } from '@aziontech/ui/collection-controls'
import type { TableColumn } from '@aziontech/ui/data-table'
import type { TagSeverity } from '@aziontech/ui/tag'
import type { FilteringProperty } from '@aziontech/ui/use-collection'
import { type ResourceErrorInput, toResourceError } from '@aziontech/ui/utils/resource-error'

import type { TableCopy } from './view-table.table-copy'
import type { TableViewNoun, TableViewRow } from './view-table.vue'

type RowShape = readonly TableViewRow[] | undefined

const has = (rows: RowShape, key: keyof TableViewRow) =>
  !rows || rows.some((row) => row[key] !== undefined && row[key] !== '')

export const hasDomains = (rows: RowShape) => has(rows, 'domain')

const optional = <T>(on: boolean, item: T): T[] => (on ? [item] : [])

const optionsOf = (rows: RowShape, key: 'owner' | 'status') =>
  rows
    ? [...new Set(rows.map((row) => row[key]).filter((value) => value))].map((value) => ({
        value: String(value)
      }))
    : undefined

export const resourcePropertiesOf = (copy: TableCopy, rows: RowShape): FilteringProperty[] => [
  { key: 'name', label: copy.propertyName },
  ...optional(has(rows, 'owner'), {
    key: 'owner',
    label: copy.propertyAuthor,
    options: optionsOf(rows, 'owner')
  }),
  ...optional(has(rows, 'status'), {
    key: 'status',
    label: copy.propertyStatus,
    options: optionsOf(rows, 'status')
  }),
  ...optional(hasDomains(rows), { key: 'domain', label: copy.propertyDomain })
]

export const resourceColumnsOf = (copy: TableCopy, rows: RowShape): TableColumn[] => [
  {
    accessorKey: 'name',
    header: copy.columnName,
    sortable: true,
    principal: true,
    hideable: false
  },
  ...optional<TableColumn>(has(rows, 'status'), {
    accessorKey: 'status',
    header: copy.columnStatus,
    sortable: true,
    minWidth: 104
  }),
  { accessorKey: 'id', header: copy.columnId, minWidth: 80, narrow: false },
  ...optional<TableColumn>(hasDomains(rows), {
    accessorKey: 'domain',
    header: copy.columnDomains,
    grow: 2,
    minWidth: 304,
    narrow: false
  }),
  ...optional<TableColumn>(has(rows, 'modifiedAt'), {
    accessorKey: 'modifiedAt',
    header: copy.columnModified,
    sortable: true,
    minWidth: 144,
    narrow: false
  }),
  { id: 'actions', type: 'action', hideable: false }
]

export const nounKey = (plural: string) =>
  plural
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

export const resolveNoun = (noun: TableViewNoun | string, plural: string): TableViewNoun =>
  typeof noun === 'string'
    ? { singular: noun, plural: plural || `${noun}s` }
    : { singular: noun.singular, plural: plural || noun.plural }

export const moreDomains = (row: TableViewRow) =>
  (row.domains ?? []).slice(1).map((label) => ({ label, href: `https://${label}` }))

export const severityOf = (row: TableViewRow): TagSeverity =>
  row.statusSeverity ?? (row.status === 'Live' ? 'success' : 'neutral')

const GENERAL_COLUMNS = new Set([
  'name',
  'key',
  'id',
  'version',
  'description',
  'domain',
  'subject',
  'repository',
  'email'
])

const ACTIVITY_COLUMNS = new Set([
  'status',
  'state',
  'modifiedAt',
  'createdAt',
  'deployedAt',
  'expiresAt',
  'lastUsedAt'
])

const columnId = (column: TableColumn) => String(column.id ?? column.accessorKey ?? '')

export const columnGroupsOf = (
  copy: TableCopy,
  columns: readonly TableColumn[]
): CollectionControlsColumnGroup[] => {
  const ids = columns.map(columnId).filter((id) => id !== '')
  return [
    {
      id: 'general',
      label: copy.groupGeneral,
      columns: ids.filter((id) => GENERAL_COLUMNS.has(id))
    },
    {
      id: 'settings',
      label: copy.groupSettings,
      columns: ids.filter((id) => !GENERAL_COLUMNS.has(id) && !ACTIVITY_COLUMNS.has(id))
    },
    {
      id: 'activity',
      label: copy.groupActivity,
      columns: ids.filter((id) => ACTIVITY_COLUMNS.has(id))
    }
  ]
}

export const fetchFailureOf = (error: unknown, fallback: string): ResourceErrorInput => {
  if (!error) return ''
  const typed = toResourceError(error)
  return typed?.status === undefined ? fallback : typed
}
