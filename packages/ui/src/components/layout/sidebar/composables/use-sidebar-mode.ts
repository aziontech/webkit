import { computed, type ComputedRef } from 'vue'

import type { SidebarCollapsible } from '../sidebar.vue'

export interface UseSidebarModeReturn {
  collapseMode: ComputedRef<SidebarCollapsible | null>
  iconMode: ComputedRef<boolean>
  columnMode: ComputedRef<boolean>
  trackMode: ComputedRef<boolean>
  hasTrigger: ComputedRef<boolean>
  railEnabled: ComputedRef<boolean>
  leavesLayout: ComputedRef<boolean>
}

export function useSidebarMode(
  props: Readonly<{ collapsible: boolean | SidebarCollapsible; resizable: boolean }>
): UseSidebarModeReturn {
  const collapseMode = computed<SidebarCollapsible | null>(() => {
    if (props.collapsible === 'icon' || props.collapsible === 'column') return props.collapsible
    return props.collapsible ? 'offcanvas' : null
  })
  const iconMode = computed(() => collapseMode.value === 'icon')
  const columnMode = computed(() => collapseMode.value === 'column')
  const trackMode = computed(() => iconMode.value || columnMode.value)
  const hasTrigger = computed(() => collapseMode.value !== null && !columnMode.value)
  const railEnabled = computed(() => props.resizable || collapseMode.value !== null)
  const leavesLayout = computed(() => railEnabled.value && !trackMode.value)

  return { collapseMode, iconMode, columnMode, trackMode, hasTrigger, railEnabled, leavesLayout }
}
