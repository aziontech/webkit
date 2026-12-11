import type { TableColumn } from '@aziontech/ui/data-table'
import type { FilteringProperty } from '@aziontech/ui/use-collection'

import type { TableCopy } from './table-view.table-copy'

export const resourcePropertiesOf = (
  copy: TableCopy,
  owners: string[] | undefined
): FilteringProperty[] => [
  { key: 'name', label: copy.propertyName },
  {
    key: 'owner',
    label: copy.propertyAuthor,
    options: owners ? [...new Set(owners)].map((value) => ({ value })) : undefined
  },
  {
    key: 'status',
    label: copy.propertyStatus,
    options: [{ value: 'Live' }, { value: 'Inactive' }]
  },
  { key: 'domain', label: copy.propertyDomain }
]

export const resourceColumnsOf = (copy: TableCopy): TableColumn[] => [
  {
    accessorKey: 'name',
    header: copy.columnName,
    sortable: true,
    principal: true,
    hideable: false
  },
  { accessorKey: 'status', header: copy.columnStatus, sortable: true, minWidth: 104 },
  { accessorKey: 'id', header: copy.columnId, minWidth: 80, narrow: false },
  { accessorKey: 'domain', header: copy.columnDomains, grow: 2, narrow: false },
  {
    accessorKey: 'modifiedAt',
    header: copy.columnModified,
    sortable: true,
    minWidth: 80,
    narrow: false
  },
  { id: 'actions', type: 'action', hideable: false }
]
