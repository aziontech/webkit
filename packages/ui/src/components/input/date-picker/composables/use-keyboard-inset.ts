import { type MaybeRefOrGetter, onScopeDispose, toValue, watch } from 'vue'

/** What `useKeyboardInset` returns. */
export interface UseKeyboardInsetReturn {
  /** Measures the visible viewport again and rewrites the panel's variables. */
  measure: () => void
}

const INSET = '--date-picker-keyboard-inset'
const HEIGHT = '--date-picker-viewport-height'
const FIELD = 'input, textarea, select, [contenteditable="true"]'

export function useKeyboardInset(
  panel: MaybeRefOrGetter<globalThis.HTMLElement | null | undefined>,
  isOpen: MaybeRefOrGetter<boolean>
): UseKeyboardInsetReturn {
  let frame = 0

  const measure = () => {
    const node = toValue(panel)
    const viewport = globalThis.visualViewport
    if (!node || !viewport) return
    const covered = globalThis.innerHeight - (viewport.offsetTop + viewport.height)
    node.style.setProperty(INSET, `${Math.max(0, Math.round(covered))}px`)
    node.style.setProperty(HEIGHT, `${Math.round(viewport.height)}px`)
  }

  const revealFocus = () => {
    const node = toValue(panel)
    const active = globalThis.document?.activeElement
    if (!node || !(active instanceof globalThis.HTMLElement) || !node.contains(active)) return
    if (active.matches(FIELD)) active.scrollIntoView({ block: 'nearest' })
  }

  const onViewportChange = () => {
    globalThis.cancelAnimationFrame?.(frame)
    frame =
      globalThis.requestAnimationFrame?.(() => {
        measure()
        revealFocus()
      }) ?? 0
  }

  const detach = () => {
    globalThis.cancelAnimationFrame?.(frame)
    globalThis.visualViewport?.removeEventListener('resize', onViewportChange)
    globalThis.visualViewport?.removeEventListener('scroll', onViewportChange)
  }

  const stop = watch(
    () => [toValue(isOpen), toValue(panel)] as const,
    ([open, node]) => {
      detach()
      if (!open || !node || !globalThis.visualViewport) return
      measure()
      globalThis.visualViewport.addEventListener('resize', onViewportChange, { passive: true })
      globalThis.visualViewport.addEventListener('scroll', onViewportChange, { passive: true })
    },
    { immediate: true, flush: 'post' }
  )

  onScopeDispose(() => {
    stop()
    detach()
  })

  return { measure }
}
