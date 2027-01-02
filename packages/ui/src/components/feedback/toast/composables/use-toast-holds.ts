import { computed, onScopeDispose, type Ref, ref } from 'vue'

import type { ToastRegion } from '../lib/toast-layout'
import type { ToastPosition, ToastStore } from './use-toast-store'

export interface UseToastHoldsReturn {
  isHeld: (position: ToastPosition) => boolean
  focusedId: Readonly<Ref<string | null>>
  onEnter: (position: ToastPosition) => void
  onLeave: () => void
  onFocusin: (position: ToastPosition, event?: FocusEvent) => void
  onFocusout: (event: FocusEvent) => void
  releaseStale: (regions: ToastRegion[]) => void
}

const toastIdAt = (target: EventTarget | null | undefined): string | null => {
  const card = target instanceof Element ? target.closest<HTMLElement>('[data-toast-id]') : null
  return card?.dataset['toastId'] ?? null
}

export function useToastHolds(store: ToastStore): UseToastHoldsReturn {
  const hoveredPosition = ref<ToastPosition | null>(null)
  const focused = ref<{ position: ToastPosition; id: string | null } | null>(null)

  const isHeld = (position: ToastPosition) =>
    hoveredPosition.value === position || focused.value?.position === position

  const isFree = () => hoveredPosition.value === null && focused.value === null

  const resumeWhenFree = () => {
    if (isFree()) store.resume()
  }

  const onEnter = (position: ToastPosition) => {
    hoveredPosition.value = position
    store.pause()
  }

  const onLeave = () => {
    hoveredPosition.value = null
    resumeWhenFree()
  }

  const onFocusin = (position: ToastPosition, event?: FocusEvent) => {
    focused.value = { position, id: toastIdAt(event?.target) }
    store.pause()
  }

  const onFocusout = (event: FocusEvent) => {
    const region = event.currentTarget
    const related = event.relatedTarget
    if (region instanceof Node && related instanceof Node && region.contains(related)) return
    focused.value = null
    resumeWhenFree()
  }

  const releaseStale = (regions: ToastRegion[]) => {
    let released = false
    const active = typeof document === 'undefined' ? null : document.activeElement
    if (focused.value !== null && !active?.closest('[data-toast-region]')) {
      focused.value = null
      released = true
    }
    const hovered = hoveredPosition.value
    if (hovered !== null && !regions.some((r) => r.position === hovered && r.live.length > 0)) {
      hoveredPosition.value = null
      released = true
    }
    if (released) resumeWhenFree()
  }

  onScopeDispose(() => {
    if (isFree()) return
    hoveredPosition.value = null
    focused.value = null
    store.resume()
  }, true)

  return {
    isHeld,
    focusedId: computed(() => focused.value?.id ?? null),
    onEnter,
    onLeave,
    onFocusin,
    onFocusout,
    releaseStale
  }
}
