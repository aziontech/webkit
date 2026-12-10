import {
  type CollectionFetchParams,
  type CollectionFetchResult,
  matchesQuery,
  matchesText
} from '@aziontech/ui/use-collection'

import type { TableViewResource } from '../view-table.vue'

const FIELDS = ['name', 'id', 'domain', 'owner', 'status']
const PROPERTIES = ['name', 'owner', 'status', 'domain'].map((key) => ({ key, label: key }))

function compare(a: TableViewResource, b: TableViewResource, id: string): number {
  const left = a[id as keyof TableViewResource]
  const right = b[id as keyof TableViewResource]
  if (left instanceof Date && right instanceof Date) return left.getTime() - right.getTime()
  return String(left).localeCompare(String(right))
}

export function sampleFetch(records: TableViewResource[]) {
  return async (
    params: CollectionFetchParams
  ): Promise<CollectionFetchResult<TableViewResource>> => {
    const matching = records.filter(
      (record) =>
        matchesText(record, params.filteringText, FIELDS) &&
        matchesQuery(record, params.filter, PROPERTIES, FIELDS)
    )
    const [sort] = params.sort
    const sorted = sort
      ? [...matching].sort((a, b) => compare(a, b, sort.id) * (sort.desc ? -1 : 1))
      : matching
    const start = (params.page - 1) * params.pageSize
    return { items: sorted.slice(start, start + params.pageSize), total: matching.length }
  }
}
