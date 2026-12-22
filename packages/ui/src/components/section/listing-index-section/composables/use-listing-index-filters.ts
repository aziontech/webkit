import { computed, type ComputedRef, type Ref, watch } from 'vue'

import { useAnnouncer } from '../../../../composables/use-announcer/use-announcer'
import { useTranslate } from '../../../../composables/use-translate'
import * as en from '../../../../locales/en'
import { appliedFacets, filterRows } from '../lib/listing-index-rows'
import type {
  ListingIndexSectionFacet,
  ListingIndexSectionRow,
  ListingIndexSectionSort
} from '../listing-index-section.vue'

export interface ListingIndexFilterSource {
  readonly data: ListingIndexSectionRow[]
  readonly groups: string[]
  readonly facets: ListingIndexSectionFacet[]
  readonly sorts: ListingIndexSectionSort[]
  readonly filterLabel: string
}

export interface ListingIndexFilterState {
  query: Ref<string>
  sort: Ref<string>
  selected: Ref<Record<string, string>>
}

export interface UseListingIndexFiltersReturn {
  matches: ComputedRef<ListingIndexSectionRow[]>
  applied: ComputedRef<{ key: string; label: string }[]>
  filterButtonLabel: ComputedRef<string>
  updateFacet: (key: string, value: unknown) => void
  updateSort: (value: unknown) => void
  clearFilters: () => void
}

export function useListingIndexFilters(
  source: ListingIndexFilterSource,
  { query, sort, selected }: ListingIndexFilterState
): UseListingIndexFiltersReturn {
  const { t } = useTranslate({ listingIndexSection: en.listingIndexSection })

  const listable = computed(() => source.data.filter((row) => source.groups.includes(row.group)))

  const matches = computed(() =>
    filterRows(listable.value, selected.value, query.value, source.sorts, sort.value)
  )

  const { announce } = useAnnouncer()
  watch(
    [query, selected, sort],
    () => {
      announce(t('listingIndexSection.results', { count: matches.value.length }))
    },
    { deep: true }
  )

  const applied = computed(() => appliedFacets(source.facets, selected.value))

  const filterButtonLabel = computed(() => {
    const label = source.filterLabel || t('listingIndexSection.filters')
    return applied.value.length > 0
      ? t('listingIndexSection.filtersApplied', { label, count: applied.value.length })
      : label
  })

  const updateFacet = (key: string, value: unknown) => {
    selected.value[key] = typeof value === 'string' ? value : ''
  }

  const updateSort = (value: unknown) => {
    sort.value = typeof value === 'string' ? value : ''
  }

  const clearFilters = () => {
    query.value = ''
    source.facets.forEach((facet) => {
      selected.value[facet.id] = ''
    })
  }

  return {
    matches,
    applied,
    filterButtonLabel,
    updateFacet,
    updateSort,
    clearFilters
  }
}
