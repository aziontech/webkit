import { computed, type Ref } from 'vue'

import { useElementListener } from '../../../../composables/use-element-listener'
import { stack } from '../../../../composables/use-overlay-layer/lib/overlay-stack'

export interface UseDockedPanelEscapeOptions {
  panelEl: Readonly<Ref<HTMLElement | null>>
  /** The content of the drawer the panel becomes on a compact layout. */
  drawerEl: Readonly<Ref<HTMLElement | null>>
  /** Whether the panel covers the screen now. */
  covers: Readonly<Ref<boolean>>
  fullScreen: Ref<boolean>
  pinned: Readonly<Ref<boolean>>
  close: () => void
}

export function useDockedPanelEscape(options: UseDockedPanelEscapeOptions): void {
  const target = computed(
    () =>
      options.panelEl.value ??
      options.drawerEl.value?.closest<HTMLElement>('[role="dialog"]') ??
      null
  )

  useElementListener(target, 'keydown', (event) => {
    if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return
    const top = stack[stack.length - 1]
    if (top && !top.element()?.contains(options.drawerEl.value)) return
    if (options.covers.value) options.fullScreen.value = false
    else if (options.panelEl.value && !options.pinned.value) options.close()
    else return
    event.preventDefault()
  })
}
