import { type MaybeRefOrGetter, nextTick, onScopeDispose, type Ref, toValue, watch } from 'vue'

import { placeOf, tabbableNearPlace } from '../../utils/tabbable'
import type { ModalOverlayContext } from './use-modal-overlay'

const defaultDocument = typeof window !== 'undefined' ? window.document : undefined

export function useModalReturnFocus(
  overlay: Pick<ModalOverlayContext, 'triggerEl' | 'returnFocusEl'> | undefined,
  contentEl: MaybeRefOrGetter<HTMLElement | null | undefined>,
  isOpen: Readonly<Ref<boolean>>
): void {
  const returnTarget = () => {
    const el = overlay?.triggerEl.value ?? overlay?.returnFocusEl.value ?? null
    return el === defaultDocument?.body ? null : el
  }
  let returnPlace: globalThis.Range | null = null
  watch(
    () => (isOpen.value ? returnTarget() : null),
    (target) => {
      if (target) returnPlace = placeOf(target)
    },
    { immediate: true, flush: 'sync' }
  )

  const returnFocus = (place: globalThis.Range | null, content: HTMLElement | null) => {
    const target = returnTarget()
    if (target?.isConnected) target.focus()
    else tabbableNearPlace(place, content)?.focus()
  }

  watch(isOpen, async (open, wasOpen) => {
    if (open || !wasOpen || !overlay) return
    await nextTick()
    returnFocus(returnPlace, toValue(contentEl) ?? null)
    returnPlace = null
  })

  onScopeDispose(() => {
    const content = toValue(contentEl) ?? null
    const active = defaultDocument?.activeElement ?? null
    if (!isOpen.value || !overlay || !content?.contains(active)) return
    const place = returnPlace
    returnPlace = null
    void nextTick(() => {
      const now = defaultDocument?.activeElement ?? null
      if (now && now !== defaultDocument?.body && now.isConnected) return
      returnFocus(place, content)
    })
  })
}
