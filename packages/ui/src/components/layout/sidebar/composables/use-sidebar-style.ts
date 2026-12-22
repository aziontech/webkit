import { computed, type ComputedRef, type Ref } from 'vue'

import { SIDEBAR_ICON_RAIL_TOKEN } from './use-sidebar-rail'

export interface UseSidebarStyleOptions {
  width: Readonly<Ref<number | null>>
  minWidthToken: () => string
  maxWidthToken: () => string
  enabled: Readonly<Ref<boolean>>
  iconMode: Readonly<Ref<boolean>>
  trackStyle: Readonly<Ref<Record<string, string | undefined>>>
}

export type UseSidebarStyleReturn = ComputedRef<Record<string, string | undefined>>

export function useSidebarStyle(options: UseSidebarStyleOptions): UseSidebarStyleReturn {
  const { width, minWidthToken, maxWidthToken, enabled, iconMode, trackStyle } = options

  const cssVars = computed(() => {
    if (!enabled.value) return {}
    return {
      '--sidebar-width': width.value == null ? undefined : `${width.value}px`,
      '--sidebar-min-width': `var(${minWidthToken()})`,
      '--sidebar-max-width': `var(${maxWidthToken()})`,
      '--sidebar-rail-width': iconMode.value
        ? `calc(var(${SIDEBAR_ICON_RAIL_TOKEN}) + 1px)`
        : undefined
    }
  })

  return computed(() => ({ ...cssVars.value, ...trackStyle.value }))
}
