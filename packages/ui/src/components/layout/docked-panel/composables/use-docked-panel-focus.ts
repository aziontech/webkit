import { nextTick, onScopeDispose, type Ref, watch } from 'vue'

import { placeOf, tabbableNearPlace } from '../../../../utils/tabbable'
import { focusQuietly, focusRegion } from '../../app-layout/lib/focus-region'

export interface UseDockedPanelFocusOptions {
  open: Readonly<Ref<boolean>>
  /** The docked panel; null while it shows as a drawer, which moves the focus itself. */
  panelEl: Readonly<Ref<HTMLElement | null>>
  contentId: () => string
  /** Whether the panel covers the screen; its content reflows when this changes. */
  covers: Readonly<Ref<boolean>>
}

const focusedElement = (): HTMLElement | null => {
  const active = document.activeElement
  return active instanceof HTMLElement && active !== document.body ? active : null
}

export function useDockedPanelFocus(options: UseDockedPanelFocusOptions): void {
  let opener: HTMLElement | null = null
  let place: Range | null = null
  let frame = 0

  const enter = async () => {
    opener = focusedElement()
    place = placeOf(opener)
    await nextTick()
    await nextTick()
    const panel = options.panelEl.value
    if (options.open.value && panel && !panel.contains(focusedElement())) focusQuietly(panel)
  }

  const leave = async () => {
    const panel = options.panelEl.value
    if (!panel?.contains(focusedElement())) return
    await nextTick()
    const target = opener?.isConnected ? opener : tabbableNearPlace(place, panel)
    focusQuietly(target)
    const focused = focusedElement()
    if (focused && !panel.contains(focused)) return
    const content = document.getElementById(options.contentId())
    if (content) focusRegion(content)
  }

  const keep = async () => {
    const panel = options.panelEl.value
    if (!panel?.contains(focusedElement())) return
    await nextTick()
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        if (options.open.value && !focusedElement()) focusQuietly(panel)
      })
    })
  }

  onScopeDispose(() => frame && cancelAnimationFrame(frame))
  watch(options.covers, () => void keep())
  watch(options.open, (open) => void (open ? enter() : leave()))
}
