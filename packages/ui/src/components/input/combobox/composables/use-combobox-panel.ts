import { computed, type ComputedRef, readonly, type Ref, ref } from 'vue'

import { useAnchoredPopover } from '../../../../composables/use-anchored-popover'
import { useOverlayLayer } from '../../../../composables/use-overlay-layer'

export interface UseComboboxPanelReturn {
  resolvedSide: Readonly<Ref<string>>
  resolvedAlign: Readonly<Ref<string>>
  panelSizing: ComputedRef<Array<Record<string, string>>>
  measureAnchor: () => void
}

export function useComboboxPanel(
  anchorEl: Ref<HTMLElement | null>,
  panelEl: Ref<HTMLElement | null>,
  expanded: ComputedRef<boolean>,
  onDismiss: () => void
): UseComboboxPanelReturn {
  const anchorWidth = ref(0)

  useOverlayLayer(expanded, { element: panelEl, transient: true })

  const { resolvedSide, resolvedAlign, panelStyle } = useAnchoredPopover({
    triggerRef: anchorEl,
    panelRef: panelEl,
    isOpen: expanded,
    side: 'bottom',
    align: 'start',
    sideOffset: 4,
    onDismiss
  })

  const panelSizing = computed(() => [panelStyle.value, { minWidth: `${anchorWidth.value}px` }])

  const measureAnchor = () => {
    anchorWidth.value = anchorEl.value?.offsetWidth ?? 0
  }

  return {
    resolvedSide: readonly(resolvedSide),
    resolvedAlign: readonly(resolvedAlign),
    panelSizing,
    measureAnchor
  }
}
