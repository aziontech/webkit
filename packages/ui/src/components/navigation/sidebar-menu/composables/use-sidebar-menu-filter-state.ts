import { computed, type ComputedRef, type Ref, ref, type ShallowRef, shallowRef, watch } from 'vue'

import type { SidebarMenuGroupNode, SidebarMenuRowFilter } from '../injection-key'

export interface UseSidebarMenuFilterStateReturn {
  filterHost: ShallowRef<globalThis.HTMLElement | null>
  setFilterHost: (el: globalThis.HTMLElement | null) => void
  filterShown: ComputedRef<boolean>
  setFilterShown: (shown: boolean) => void
  query: ComputedRef<string>
  setQuery: (value: string) => void
  setRowFilter: (filter: SidebarMenuRowFilter | null) => void
  levelRows: (id: string, groups: SidebarMenuGroupNode[]) => SidebarMenuGroupNode[]
}

export function useSidebarMenuFilterState(
  path: Ref<string[]>,
  isCurrentLevel: (id: string) => boolean
): UseSidebarMenuFilterStateReturn {
  const filterHostEl = shallowRef<globalThis.HTMLElement | null>(null)
  const query = ref('')
  const filterShown = ref(false)
  const rowFilter = shallowRef<SidebarMenuRowFilter | null>(null)

  watch(path, () => (query.value = ''))

  return {
    filterHost: filterHostEl,
    setFilterHost: (el) => {
      filterHostEl.value = el
    },
    filterShown: computed(() => filterShown.value),
    setFilterShown: (shown) => {
      filterShown.value = shown
    },
    query: computed(() => query.value),
    setQuery: (value) => {
      query.value = value
    },
    setRowFilter: (filter) => {
      rowFilter.value = filter
    },
    levelRows: (id, groups) =>
      query.value && rowFilter.value && isCurrentLevel(id)
        ? rowFilter.value(groups, query.value)
        : groups
  }
}
