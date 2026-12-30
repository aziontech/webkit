import type { TableColumn } from '@aziontech/ui/data-table'
import type { OverflowCountNoun } from '@aziontech/ui/table'
import type { FilteringProperty } from '@aziontech/ui/use-collection'

import type { NetworkListsCopy } from './view-network-lists.network-lists-copy'
import type { NetworkList, NetworkListType } from './view-network-lists.vue'

export type NetworkListRow = NetworkList & { typeLabel: string; statusLabel: string }

export const typeLabelOf = (copy: NetworkListsCopy, type: NetworkListType): string =>
  ({ 'ip-cidr': copy.typeIpCidr, asn: copy.typeAsn, countries: copy.typeCountries })[type]

export const statusLabelOf = (copy: NetworkListsCopy, active: boolean): string =>
  active ? copy.statusActive : copy.statusInactive

export const entryNounOf = (copy: NetworkListsCopy, type: NetworkListType): OverflowCountNoun =>
  ({
    'ip-cidr': { one: copy.addressOne, other: copy.addressOther },
    asn: { one: copy.asnOne, other: copy.asnOther },
    countries: { one: copy.countryOne, other: copy.countryOther }
  })[type]

export const networkListRowOf = (copy: NetworkListsCopy, list: NetworkList): NetworkListRow => ({
  ...list,
  typeLabel: typeLabelOf(copy, list.type),
  statusLabel: statusLabelOf(copy, list.active)
})

export const networkListColumns = (copy: NetworkListsCopy): TableColumn[] => [
  {
    accessorKey: 'name',
    header: copy.columnName,
    sortable: true,
    principal: true,
    hideable: false
  },
  { accessorKey: 'statusLabel', header: copy.columnStatus, sortable: true, minWidth: 104 },
  { accessorKey: 'id', header: copy.columnId, sortable: true, minWidth: 112 },
  { accessorKey: 'typeLabel', header: copy.columnType, sortable: true, minWidth: 104 },
  { accessorKey: 'entries', header: copy.columnEntries, grow: 2 },
  { accessorKey: 'modifiedAt', header: copy.columnModified, sortable: true, minWidth: 144 },
  { id: 'actions', type: 'action', hideable: false }
]

export const networkListProperties = (
  copy: NetworkListsCopy,
  editors: string[]
): FilteringProperty[] => [
  { key: 'name', label: copy.propertyName },
  {
    key: 'typeLabel',
    label: copy.propertyType,
    options: [copy.typeIpCidr, copy.typeAsn, copy.typeCountries].map((value) => ({ value }))
  },
  {
    key: 'statusLabel',
    label: copy.propertyStatus,
    options: [copy.statusActive, copy.statusInactive].map((value) => ({ value }))
  },
  {
    key: 'modifiedBy',
    label: copy.propertyModifiedBy,
    options: [...new Set(editors)].map((value) => ({ value }))
  }
]
