import type { TableColumn } from '@aziontech/ui/data-table'
import type { FilteringProperty } from '@aziontech/ui/use-collection'

import type { RevocationListsCopy } from './view-revocation-lists.revocation-lists-copy'
import { STATUS_OPTIONS, statusLabel } from './view-revocation-lists.revocation-status'
import type {
  RevocationList,
  RevocationListStatus,
  RevocationListValues
} from './view-revocation-lists.vue'

export type RevocationListRow = RevocationList & { status: RevocationListStatus }

export const revocationListColumns = (copy: RevocationListsCopy): TableColumn[] => [
  {
    accessorKey: 'name',
    header: copy.columnName,
    sortable: true,
    principal: true,
    hideable: false
  },
  { accessorKey: 'status', header: copy.columnStatus, sortable: true, minWidth: 128 },
  { accessorKey: 'issuer', header: copy.columnIssuer, sortable: true, grow: 2, narrow: false },
  {
    accessorKey: 'revokedCount',
    header: copy.columnRevoked,
    sortable: true,
    align: 'end',
    narrow: false
  },
  { accessorKey: 'usedBy', header: copy.columnUsedBy, minWidth: 112, narrow: false },
  {
    accessorKey: 'nextUpdate',
    header: copy.columnNextUpdate,
    sortable: true,
    minWidth: 104,
    narrow: false
  },
  { accessorKey: 'id', header: copy.columnId, minWidth: 80, narrow: false },
  { id: 'actions', type: 'action', hideable: false }
]

export const revocationListComparators: Record<
  string,
  (a: RevocationListRow, b: RevocationListRow) => number
> = {
  usedBy: (a, b) => a.usedBy.length - b.usedBy.length,
  status: (a, b) => STATUS_OPTIONS.indexOf(a.status) - STATUS_OPTIONS.indexOf(b.status)
}

export const sampleRowFrom = (
  values: RevocationListValues,
  modifiedAt: number,
  id: string,
  base?: RevocationList
): RevocationList => ({
  id: base?.id ?? id,
  name: values.name,
  issuer: values.issuer,
  lastUpdate: values.lastUpdate,
  nextUpdate: values.nextUpdate,
  revokedCount: values.revokedCount,
  usedBy: base?.usedBy ?? [],
  modifiedAt: new Date(modifiedAt),
  modifiedBy: 'Jane Doe'
})

export const revocationListProperties = (
  copy: RevocationListsCopy,
  serverMode: boolean
): FilteringProperty[] => [
  { key: 'name', label: copy.propertyName },
  { key: 'issuer', label: copy.propertyIssuer },
  ...(serverMode
    ? []
    : [
        {
          key: 'status',
          label: copy.propertyStatus,
          options: STATUS_OPTIONS.map((value) => ({ value, label: statusLabel(copy, value) }))
        }
      ])
]
