import { readonly, type Ref, ref } from 'vue'

import type { ToastRegion } from '../lib/toast-layout'
import type { ToastPosition, ToastStore } from './use-toast-store'

export interface UseToastHoldsReturn {
  hoveredPosition: Readonly<Ref<ToastPosition | null>>
  onEnter: (position: ToastPosition) => void
  onLeave: () => void
  onFocusin: (position: ToastPosition) => void
  onFocusout: (event: FocusEvent) => void
  releaseStale: (regions: ToastRegion[]) => void
}

export function useToastHolds(store: ToastStore): UseToastHoldsReturn {
  const hoveredPosition = ref<ToastPosition | null>(null)
  const focusedPosition = ref<ToastPosition | null>(null)

  const resumeWhenFree = () => {
    if (hoveredPosition.value === null && focusedPosition.value === null) store.resume()
  }

  const onEnter = (position: ToastPosition) => {
    hoveredPosition.value = position
    store.pause()
  }

  const onLeave = () => {
    hoveredPosition.value = null
    resumeWhenFree()
  }

  const onFocusin = (position: ToastPosition) => {
    focusedPosition.value = position
    store.pause()
  }

  const onFocusout = (event: FocusEvent) => {
    const region = event.currentTarget
    const related = event.relatedTarget
    if (region instanceof Node && related instanceof Node && region.contains(related)) return
    focusedPosition.value = null
    resumeWhenFree()
  }

  const releaseStale = (regions: ToastRegion[]) => {
    let released = false
    const active = typeof document === 'undefined' ? null : document.activeElement
    if (focusedPosition.value !== null && !active?.closest('[data-toast-region]')) {
      focusedPosition.value = null
      released = true
    }
    const hovered = hoveredPosition.value
    if (hovered !== null && !regions.some((r) => r.position === hovered && r.live.length > 0)) {
      hoveredPosition.value = null
      released = true
    }
    if (released) resumeWhenFree()
  }

  return {
    hoveredPosition: readonly(hoveredPosition),
    onEnter,
    onLeave,
    onFocusin,
    onFocusout,
    releaseStale
  }
}
