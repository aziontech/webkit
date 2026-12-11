import type { TableColumn } from '@aziontech/ui/data-table'
import {
  type CollectionFetchParams,
  type CollectionFetchResult,
  useCollection,
  type UseCollectionReturn
} from '@aziontech/ui/use-collection'
import { computed, type MaybeRefOrGetter, type Ref, toValue } from 'vue'

import type { RevocationListsCopy } from './view-revocation-lists.revocation-lists-copy'
import {
  revocationListColumns,
  revocationListComparators,
  revocationListProperties,
  type RevocationListRow
} from './view-revocation-lists.revocation-table'
import type { RevocationList } from './view-revocation-lists.vue'

export interface UseRevocationCollectionOptions {
  items: Ref<RevocationListRow[]>
  fetch?: (params: CollectionFetchParams) => Promise<CollectionFetchResult<RevocationList>>
  withStatus: (list: RevocationList) => RevocationListRow
  copy: MaybeRefOrGetter<RevocationListsCopy>
  defaultText: string
}

export function useRevocationCollection(
  options: UseRevocationCollectionOptions
): UseCollectionReturn<RevocationListRow, TableColumn> {
  const { fetch, withStatus, defaultText } = options
  const fetchRows = fetch
    ? (params: CollectionFetchParams) =>
        fetch(params).then((page) => ({ ...page, items: page.items.map(withStatus) }))
    : undefined
  return useCollection<RevocationListRow, TableColumn>({
    ...(fetchRows ? { fetch: fetchRows } : { items: options.items }),
    columns: computed(() => revocationListColumns(toValue(options.copy))),
    filtering: { fields: ['name', 'issuer', 'status', 'id'] },
    propertyFiltering: {
      properties: computed(() => revocationListProperties(toValue(options.copy), Boolean(fetch))),
      defaultQuery: {
        tokens: defaultText ? [{ operator: ':', value: defaultText }] : [],
        operation: 'and'
      }
    },
    sorting: { comparators: revocationListComparators },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: {
      storageKey: 'revocation-lists-table',
      defaults: { columns: [{ id: 'id', visible: false }] }
    },
    url: true
  })
}
