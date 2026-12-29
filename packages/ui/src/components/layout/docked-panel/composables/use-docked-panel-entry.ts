import { computed, type ComputedRef, inject, onScopeDispose, type Ref, watch } from 'vue'

import { useAppNavigation } from '../../../../composables/use-app-navigation'
import {
  type DockedPanelEntry,
  type DockedPanelsContext,
  type DockedPanelSide,
  DockedPanelsInjectionKey
} from '../injection-key'
import { closeOthersAt, createDockedPanels, floatingEndWidth } from '../lib/docked-panels'

export interface UseDockedPanelEntryOptions {
  open: Ref<boolean>
  pinned: Readonly<Ref<boolean>>
  side: Readonly<Ref<DockedPanelSide>>
  fullScreen: Ref<boolean>
  size: () => number
}

export interface UseDockedPanelEntryReturn {
  /** Whether another panel covers the layout. */
  covered: ComputedRef<boolean>
  /** Room a panel at the bottom leaves at its end for one that floats there. */
  endInset: ComputedRef<number>
}

export interface UseDockedPanelLayoutReturn {
  docked: DockedPanelsContext
  /** How the panel shows: beside the page, as a drawer, or not yet, before the layout is measured. */
  mode: ComputedRef<'docked' | 'drawer' | 'pending'>
}

export function useDockedPanelLayout(): UseDockedPanelLayoutReturn {
  const host = inject(DockedPanelsInjectionKey, null)
  const docked = host ?? createDockedPanels()
  const mode = computed(() => {
    if (!host) return 'drawer'
    if (!docked.width.value) return 'pending'
    return docked.compact.value ? 'drawer' : 'docked'
  })
  return { docked, mode }
}

export function useDockedPanelEntry(
  { docked, mode }: UseDockedPanelLayoutReturn,
  options: UseDockedPanelEntryOptions
): UseDockedPanelEntryReturn {
  const { open, pinned, side, fullScreen } = options
  const shows = () => open.value && mode.value === 'docked'
  const entry: DockedPanelEntry = {
    side: () => side.value,
    open: shows,
    pinned: () => pinned.value,
    fullScreen: () => fullScreen.value,
    size: options.size,
    close: () => {
      open.value = false
    }
  }

  docked.entries.value = [...docked.entries.value, entry]
  onScopeDispose(() => {
    docked.entries.value = docked.entries.value.filter((other) => other !== entry)
  })

  watch(
    [shows, side],
    ([showing]) => {
      if (showing) closeOthersAt(docked, entry)
    },
    { immediate: true }
  )

  watch(
    docked.compact,
    (compact) => {
      if (compact) open.value = false
    },
    { immediate: true, flush: 'sync' }
  )

  watch(open, (value) => {
    if (!value) fullScreen.value = false
  })

  const { currentPage } = useAppNavigation()
  watch(currentPage, (_page, previous) => {
    if (!previous) return
    fullScreen.value = false
    if (mode.value === 'drawer' || !pinned.value) open.value = false
  })

  return {
    covered: computed(() =>
      docked.entries.value.some((other) => other !== entry && other.open() && other.fullScreen())
    ),
    endInset: computed(() => (side.value === 'bottom' ? floatingEndWidth(docked) : 0))
  }
}
