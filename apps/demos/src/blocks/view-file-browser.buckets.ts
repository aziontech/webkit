import type { TableColumn } from '@aziontech/ui/data-table'
import type { FilteringProperty } from '@aziontech/ui/use-collection'

import type { BucketListCopy } from './view-file-browser.bucket-list-copy'

/** One bucket of the bucket list. */
export interface StorageBucket {
  /** The bucket name, unique in the account; the row key. */
  name: string
  /** Bytes the bucket's files take. */
  bytes: number
  /** Where the bucket stores its files, as the console names the region. */
  region: string
  /** When the bucket was created, an ISO 8601 string. */
  createdAt: string
}

export const bucketPropertiesOf = (
  copy: BucketListCopy,
  buckets: StorageBucket[]
): FilteringProperty[] => [
  { key: 'name', label: copy.propertyName },
  {
    key: 'region',
    label: copy.propertyRegion,
    options: [...new Set(buckets.map((bucket) => bucket.region))].sort().map((value) => ({ value }))
  }
]

export const bucketColumnsOf = (copy: BucketListCopy): TableColumn[] => [
  {
    accessorKey: 'name',
    header: copy.columnName,
    sortable: true,
    principal: true,
    hideable: false,
    grow: 2
  },
  { accessorKey: 'bytes', header: copy.columnSize, sortable: true, minWidth: 96 },
  { accessorKey: 'region', header: copy.columnRegion, sortable: true, minWidth: 176 },
  { accessorKey: 'createdAt', header: copy.columnCreated, sortable: true, minWidth: 120 },
  { id: 'actions', type: 'action', hideable: false }
]
