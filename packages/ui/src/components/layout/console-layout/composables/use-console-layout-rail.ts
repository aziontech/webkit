import { computed, type ComputedRef, type Ref, ref, watch, type WritableComputedRef } from 'vue'

import { useDockedPanelsHost } from '../../docked-panel/composables/use-docked-panels'
import { pinnedEndWidth } from '../../docked-panel/lib/docked-panels'

export interface UseConsoleLayoutRailReturn {
  /** Whether the navigation shows: the reader's choice, or closed while a pinned panel leaves no room. */
  railOpen: WritableComputedRef<boolean>
  /** Whether a pinned panel leaves the console too narrow for the open navigation. */
  narrow: ComputedRef<boolean>
}

export function useConsoleLayoutRail(
  navigationOpen: Ref<boolean>,
  currentPage: Readonly<Ref<string>>,
  roomForNavigation: number
): UseConsoleLayoutRailReturn {
  const docked = useDockedPanelsHost()
  const narrow = computed(() => {
    const taken = pinnedEndWidth(docked)
    return taken > 0 && docked.width.value - taken < roomForNavigation
  })
  const openWhileNarrow = ref(false)
  watch([narrow, currentPage], () => (openWhileNarrow.value = false))

  const railOpen = computed({
    get: () => (narrow.value ? openWhileNarrow.value : navigationOpen.value),
    set: (open: boolean) => {
      if (narrow.value) openWhileNarrow.value = open
      else navigationOpen.value = open
    }
  })

  return { railOpen, narrow }
}
