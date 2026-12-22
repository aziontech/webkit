import { computed, type ComputedRef, type Ref, type Slots } from 'vue'

import { cn } from '../../../../utils/cn'
import {
  sidebarFooterBandClass,
  sidebarFooterRegionClass,
  sidebarFooterSlotClass,
  sidebarHeaderClass,
  sidebarInnerClass,
  sidebarRailClass,
  sidebarScrollClass
} from '../lib/sidebar-classes'
import type { UseSidebarModeReturn } from './use-sidebar-mode'

export interface UseSidebarClassesOptions {
  mode: UseSidebarModeReturn
  rail: Readonly<Ref<boolean>>
  resizable: () => boolean
  attrs: Record<string, unknown>
  slots: Slots
}

export interface UseSidebarClassesReturn {
  rootClass: ComputedRef<string>
  headerRegionClass: ComputedRef<string>
  innerClass: ComputedRef<string>
  footerRegionClass: ComputedRef<string>
  footerBandClass: () => string | undefined
  footerSlotClass: () => string | undefined
  scrollClass: () => string
}

export function useSidebarClasses(options: UseSidebarClassesOptions): UseSidebarClassesReturn {
  const { mode, rail, resizable, attrs, slots } = options
  const { iconMode, columnMode, trackMode, hasTrigger, railEnabled } = mode

  const rootClass = computed(() =>
    cn(
      'flex h-full min-h-0 w-full min-w-0 flex-col',
      'border-e border-(--border-muted) bg-(--bg-surface)',
      railEnabled.value
        ? sidebarRailClass(
            iconMode.value ? 'icon' : columnMode.value ? 'column' : null,
            resizable()
          )
        : undefined,
      attrs['class'] as string | undefined
    )
  )

  return {
    rootClass,
    headerRegionClass: computed(() => sidebarHeaderClass(rail.value)),
    innerClass: computed(() => sidebarInnerClass(trackMode.value)),
    footerRegionClass: computed(() => sidebarFooterRegionClass(hasTrigger.value)),
    footerBandClass: () =>
      sidebarFooterBandClass(hasTrigger.value, rail.value, Boolean(slots['footer'])),
    footerSlotClass: () => sidebarFooterSlotClass(hasTrigger.value, rail.value),
    scrollClass: () => sidebarScrollClass(Boolean(slots['header']))
  }
}
