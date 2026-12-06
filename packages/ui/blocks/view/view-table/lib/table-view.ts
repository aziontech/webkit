import type { TableColumn } from '@aziontech/ui/data-table'
import type { FilteringProperty } from '@aziontech/ui/use-collection'

import type { TableViewNoun, TableViewRow } from '../view-table.vue'

const has = (rows: readonly TableViewRow[], key: keyof TableViewRow) =>
  rows.some((row) => row[key] !== undefined && row[key] !== '')

export const hasDomains = (rows: readonly TableViewRow[]) => has(rows, 'domain')

const optional = (on: boolean, column: TableColumn): TableColumn[] => (on ? [column] : [])

export const defaultColumns = (rows: readonly TableViewRow[]): TableColumn[] => [
  { accessorKey: 'name', header: 'Name', sortable: true, principal: true, hideable: false },
  ...optional(has(rows, 'status'), {
    accessorKey: 'status',
    header: 'Status',
    sortable: true,
    minWidth: 104
  }),
  { accessorKey: 'id', header: 'ID', minWidth: 80, narrow: false },
  ...optional(hasDomains(rows), {
    accessorKey: 'domain',
    header: 'Domains',
    grow: 2,
    narrow: false
  }),
  ...optional(has(rows, 'modifiedAt'), {
    accessorKey: 'modifiedAt',
    header: 'Last modified',
    sortable: true,
    minWidth: 80,
    narrow: false
  }),
  { id: 'actions', type: 'action', hideable: false }
]

const optionsOf = (rows: readonly TableViewRow[], key: 'owner' | 'status') =>
  [...new Set(rows.map((row) => row[key]).filter((value) => value))].map((value) => ({
    value: String(value)
  }))

export const defaultProperties = (rows: readonly TableViewRow[]): FilteringProperty[] => [
  { key: 'name', label: 'Name' },
  ...(has(rows, 'owner')
    ? [{ key: 'owner', label: 'Author', options: optionsOf(rows, 'owner') }]
    : []),
  ...(has(rows, 'status')
    ? [{ key: 'status', label: 'Status', options: optionsOf(rows, 'status') }]
    : []),
  ...(hasDomains(rows) ? [{ key: 'domain', label: 'Domain' }] : [])
]

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

export const tableCopy = (noun: TableViewNoun, domains: boolean) => ({
  create: `Create ${noun.singular}`,
  filter: `Filter ${noun.plural}`,
  destination: capitalize(noun.plural),
  emptyTitle: `No ${noun.plural} yet`,
  emptyDescription: domains
    ? `Create a ${noun.singular} to start serving traffic on your domains.`
    : `Create a ${noun.singular} to get started.`,
  noMatchTitle: `No matching ${noun.plural}`,
  noMatchDescription: `No ${noun.singular} matches these filters.`,
  deleteTitle: `Delete ${noun.singular}`,
  deleteBody: domains
    ? `The selected ${noun.singular} will be deleted, along with its domains and settings.`
    : `The selected ${noun.singular} will be deleted, along with its settings.`
})

export type TableViewCopy = ReturnType<typeof tableCopy>
