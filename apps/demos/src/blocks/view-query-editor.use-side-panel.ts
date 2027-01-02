import { onMounted, type Ref } from 'vue'

export interface UseSidePanelReturn {
  /** Closes the panel where it lies over the pane, below `md`. */
  closeOverlay: () => void
}

export function useSidePanel(open: Ref<boolean>): UseSidePanelReturn {
  const closeOverlay = () => {
    if (globalThis.matchMedia?.('(width < 48rem)').matches) open.value = false
  }
  onMounted(closeOverlay)
  return { closeOverlay }
}
