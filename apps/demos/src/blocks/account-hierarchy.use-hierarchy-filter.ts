import {
  type FilteringProperty,
  matchesQuery,
  type PropertyFilterQuery
} from '@aziontech/ui/use-collection'
import { computed, type ComputedRef, type MaybeRefOrGetter, type Ref, toValue } from 'vue'

import type { HierarchyCopy } from './account-hierarchy.hierarchy-copy'
import { buildTree, pruneTree, type ResourceNode, typeLabel } from './account-hierarchy.hierarchy-model'
import type { AccountHierarchyResource } from './account-hierarchy.vue'

export interface UseHierarchyFilterReturn {
  /** The filter holds at least one token. */
  filtered: ComputedRef<boolean>
  /** The properties the filter offers. */
  properties: ComputedRef<FilteringProperty[]>
  /** The tree the table shows, pruned by the filter. */
  visibleTree: ComputedRef<ResourceNode[]>
}

export function useHierarchyFilter(
  items: Readonly<Ref<AccountHierarchyResource[]>>,
  query: Readonly<Ref<PropertyFilterQuery>>,
  copy: MaybeRefOrGetter<HierarchyCopy>
): UseHierarchyFilterReturn {
  const tree = computed<ResourceNode[]>(() => buildTree(items.value))
  const filtered = computed(
    () =>
      query.value.tokens.length > 0 ||
      (query.value.groups ?? []).some((group) => group.tokens.length > 0)
  )
  const properties = computed<FilteringProperty[]>(() => {
    const text = toValue(copy)
    return [
      { key: 'name', label: text.columnName },
      { key: 'id', label: text.columnId },
      {
        key: 'type',
        label: text.columnType,
        options: (['organization', 'group', 'workspace'] as const).map((value) => ({
          value,
          label: typeLabel(text, value)
        }))
      },
      {
        key: 'labels',
        label: text.propertyLabel,
        options: [...new Set(items.value.flatMap((item) => item.labels ?? []))]
          .sort((a, b) => a.localeCompare(b))
          .map((value) => ({ value }))
      }
    ]
  })
  const matches = (item: AccountHierarchyResource) =>
    matchesQuery(
      { ...item, typeLabel: typeLabel(toValue(copy), item.type) },
      query.value,
      properties.value,
      ['name', 'id', 'typeLabel', 'labels']
    )
  const visibleTree = computed<ResourceNode[]>(() =>
    filtered.value ? pruneTree(tree.value, matches) : tree.value
  )
  return { filtered, properties, visibleTree }
}
