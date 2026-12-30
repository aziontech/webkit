import {
  computed,
  type ComputedRef,
  inject,
  onScopeDispose,
  type Ref,
  ref,
  watch,
  type WritableComputedRef
} from 'vue'

import { useAppNavigation } from '../../../../composables/use-app-navigation'
import {
  type DockedPanelEntry,
  type DockedPanelsContext,
  type DockedPanelSide,
  DockedPanelsInjectionKey
} from '../injection-key'
import { createDockedPanels, floatingEndWidth, makeRoomFor } from '../lib/docked-panels'

export interface UseDockedPanelEntryOptions {
  open: Ref<boolean>
  pinned: Readonly<Ref<boolean>>
  side: Readonly<Ref<DockedPanelSide>>
  fullScreen: Ref<boolean>
  size: () => number
}

export interface UseDockedPanelEntryReturn {
  /** Whether the reader sees the panel; writing it opens or closes the panel. */
  shown: WritableComputedRef<boolean>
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

interface PanelVisibility {
  shown: WritableComputedRef<boolean>
  close: () => void
  endFullScreen: () => void
  /** Leaves the page to the reader: hides a pinned panel on a narrow layout, closes any other. */
  stepAside: () => void
}

function usePanelVisibility(
  compact: Readonly<Ref<boolean>>,
  { open, pinned, fullScreen }: UseDockedPanelEntryOptions
): PanelVisibility {
  const hidden = ref(false)

  const close = () => {
    open.value = false
  }
  const endFullScreen = () => {
    fullScreen.value = false
  }
  const stepAside = () => {
    endFullScreen()
    if (compact.value && pinned.value) hidden.value = open.value
    else close()
  }

  watch(
    compact,
    (narrow) => {
      if (narrow) stepAside()
      else hidden.value = false
    },
    { immediate: true, flush: 'sync' }
  )

  watch(
    open,
    (value) => {
      if (value) return
      hidden.value = false
      endFullScreen()
    },
    { flush: 'sync' }
  )

  const shown = computed({
    get: () => open.value && !hidden.value,
    set: (show) => {
      hidden.value = false
      open.value = show
    }
  })

  return { shown, close, endFullScreen, stepAside }
}

export function useDockedPanelEntry(
  { docked, mode }: UseDockedPanelLayoutReturn,
  options: UseDockedPanelEntryOptions
): UseDockedPanelEntryReturn {
  const { open, pinned, side, fullScreen } = options
  const { shown, close, endFullScreen, stepAside } = usePanelVisibility(docked.compact, options)

  const entry: DockedPanelEntry = {
    side: () => side.value,
    open: () => open.value,
    docks: () => shown.value && mode.value === 'docked',
    pinned: () => pinned.value,
    fullScreen: () => fullScreen.value,
    size: options.size,
    close,
    endFullScreen
  }

  docked.entries.value = [...docked.entries.value, entry]
  onScopeDispose(() => {
    docked.entries.value = docked.entries.value.filter((other) => other !== entry)
  })

  const makeRoom = () => {
    if (shown.value && mode.value !== 'pending') makeRoomFor(docked, entry)
  }
  watch([shown, mode, side], makeRoom, { immediate: true })
  watch(fullScreen, (covers) => covers && makeRoom())

  const { currentPage } = useAppNavigation()
  watch(currentPage, (_page, previous) => {
    if (!previous) return
    endFullScreen()
    if (mode.value === 'drawer' || !pinned.value) stepAside()
  })

  return {
    shown,
    covered: computed(() =>
      docked.entries.value.some((other) => other !== entry && other.docks() && other.fullScreen())
    ),
    endInset: computed(() => (side.value === 'bottom' ? floatingEndWidth(docked) : 0))
  }
}
