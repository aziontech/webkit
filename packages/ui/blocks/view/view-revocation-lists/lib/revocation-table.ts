import type { TableColumn } from '@aziontech/ui/data-table'
import type { FilteringProperty } from '@aziontech/ui/use-collection'

import type {
  RevocationList,
  RevocationListStatus,
  RevocationListValues
} from '../view-revocation-lists.vue'
import { STATUS_OPTIONS } from './revocation-status'

export type RevocationListRow = RevocationList & { status: RevocationListStatus }

export const REVOCATION_LIST_COLUMNS: TableColumn[] = [
  { accessorKey: 'name', header: 'Name', sortable: true, principal: true, hideable: false },
  { accessorKey: 'status', header: 'Status', sortable: true, minWidth: 128 },
  { accessorKey: 'issuer', header: 'Issuer', sortable: true, grow: 2, narrow: false },
  { accessorKey: 'revokedCount', header: 'Revoked', sortable: true, align: 'end', narrow: false },
  { accessorKey: 'usedBy', header: 'Used by', minWidth: 112, narrow: false },
  {
    accessorKey: 'nextUpdate',
    header: 'Next update',
    sortable: true,
    minWidth: 104,
    narrow: false
  },
  { accessorKey: 'id', header: 'ID', minWidth: 80, narrow: false },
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

export const revocationListProperties = (serverMode: boolean): FilteringProperty[] => [
  { key: 'name', label: 'Name' },
  { key: 'issuer', label: 'Issuer' },
  ...(serverMode
    ? []
    : [{ key: 'status', label: 'Status', options: STATUS_OPTIONS.map((value) => ({ value })) }])
]
