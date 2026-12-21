import { type MaybeRefOrGetter, onScopeDispose, toValue, watch } from 'vue'

/** What `useKeyboardInset` returns. */
export interface UseKeyboardInsetReturn {
  /** Measures the visible viewport again and rewrites the panel's variables. */
  measure: () => void
}

const FIELD = 'input, textarea, select, [contenteditable="true"]'

export function useKeyboardInset(
  panel: MaybeRefOrGetter<globalThis.HTMLElement | null | undefined>,
  isOpen: MaybeRefOrGetter<boolean>,
  component: string
): UseKeyboardInsetReturn {
  const inset = `--${component}-keyboard-inset`
  const height = `--${component}-viewport-height`
  let frame = 0

  const measure = () => {
    const node = toValue(panel)
    const viewport = globalThis.visualViewport
    if (!node || !viewport) return
    const covered = Math.round(globalThis.innerHeight - viewport.offsetTop - viewport.height)
    if (covered < 1 || viewport.scale > 1.01) {
      node.style.removeProperty(inset)
      node.style.removeProperty(height)
      return
    }
    node.style.setProperty(inset, `${covered}px`)
    node.style.setProperty(height, `${Math.round(viewport.height)}px`)
  }

  const revealFocus = () => {
    const node = toValue(panel)
    const active = globalThis.document?.activeElement
    if (!node || !(active instanceof globalThis.HTMLElement) || !node.contains(active)) return
    if (active.matches(FIELD)) active.scrollIntoView({ block: 'nearest' })
  }

  const onViewportScroll = () => measure()

  const onViewportResize = () => {
    globalThis.cancelAnimationFrame?.(frame)
    frame =
      globalThis.requestAnimationFrame?.(() => {
        measure()
        revealFocus()
      }) ?? 0
  }

  const detach = () => {
    globalThis.cancelAnimationFrame?.(frame)
    globalThis.visualViewport?.removeEventListener('resize', onViewportResize)
    globalThis.visualViewport?.removeEventListener('scroll', onViewportScroll)
  }

  const stop = watch(
    () => [toValue(isOpen), toValue(panel)] as const,
    ([open, node]) => {
      detach()
      if (!open || !node || !globalThis.visualViewport) return
      measure()
      globalThis.visualViewport.addEventListener('resize', onViewportResize, { passive: true })
      globalThis.visualViewport.addEventListener('scroll', onViewportScroll, { passive: true })
    },
    { immediate: true, flush: 'post' }
  )

  onScopeDispose(() => {
    stop()
    detach()
  })

  return { measure }
}
