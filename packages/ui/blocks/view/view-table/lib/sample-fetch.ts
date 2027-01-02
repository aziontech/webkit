import {
  type CollectionExportParams,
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

function matching(
  records: TableViewResource[],
  params: CollectionExportParams | CollectionFetchParams
): TableViewResource[] {
  const found = records.filter(
    (record) =>
      matchesText(record, params.filteringText, FIELDS) &&
      matchesQuery(record, params.filter, PROPERTIES, FIELDS)
  )
  const [sort] = params.sort
  return sort ? [...found].sort((a, b) => compare(a, b, sort.id) * (sort.desc ? -1 : 1)) : found
}

export function sampleFetch(records: TableViewResource[]) {
  return async (
    params: CollectionFetchParams
  ): Promise<CollectionFetchResult<TableViewResource>> => {
    const sorted = matching(records, params)
    const start = (params.page - 1) * params.pageSize
    return { items: sorted.slice(start, start + params.pageSize), total: sorted.length }
  }
}

export function sampleExportAll(records: TableViewResource[]) {
  return async (params: CollectionExportParams): Promise<TableViewResource[]> =>
    matching(records, params)
}
