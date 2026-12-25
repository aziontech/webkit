import {
  type FilteringProperty,
  matchesQuery,
  type PropertyFilterQuery
} from '@aziontech/ui/use-collection'
import { computed, type ComputedRef, type MaybeRefOrGetter, type Ref, toValue } from 'vue'

import type { RuleListCopy } from './view-rule-list.rule-list-copy'
import type { RuleListRule } from './view-rule-list.vue'

export interface UseRuleListFilterReturn {
  filterProperties: ComputedRef<FilteringProperty[]>
  searching: ComputedRef<boolean>
  clearFilters: () => void
  matches: (item: RuleListRule) => boolean
}

export const emptyRuleFilter = (text = ''): PropertyFilterQuery => ({
  tokens: text.trim() ? [{ operator: ':', value: text.trim() }] : [],
  operation: 'and'
})

export function useRuleListFilter(
  query: Ref<PropertyFilterQuery>,
  source: MaybeRefOrGetter<RuleListRule[]>,
  copy: MaybeRefOrGetter<RuleListCopy>,
  showStatus: MaybeRefOrGetter<boolean>
): UseRuleListFilterReturn {
  const clearFilters = () => {
    query.value = emptyRuleFilter()
  }
  const statusProperty = (text: RuleListCopy): FilteringProperty => ({
    key: 'status',
    label: text.fieldStatus,
    options: [
      { value: 'Active', label: text.active },
      { value: 'Inactive', label: text.inactive }
    ]
  })
  const filterProperties = computed<FilteringProperty[]>(() => {
    const text = toValue(copy)
    const authors = [...new Set(toValue(source).map((rule) => rule.author))]
    return [
      { key: 'name', label: text.fieldName },
      { key: 'description', label: text.fieldDescription },
      {
        key: 'author',
        label: text.fieldAuthor,
        options: authors
          .sort((a, b) => a.localeCompare(b))
          .map((value) => ({ value, label: value }))
      },
      ...(toValue(showStatus) ? [statusProperty(text)] : [])
    ]
  })
  const searching = computed(
    () =>
      query.value.tokens.length > 0 ||
      (query.value.groups ?? []).some((group) => group.tokens.length)
  )
  const matches = (item: RuleListRule) =>
    matchesQuery(
      { ...item, status: item.active ? 'Active' : 'Inactive' },
      query.value,
      filterProperties.value,
      ['name', 'description', 'author']
    )
  return { filterProperties, searching, clearFilters, matches }
}
