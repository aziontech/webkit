import { useEventListener, useMutationObserver, useResizeObserver } from '@vueuse/core'
import { computed, type ComputedRef, onScopeDispose, type Ref, ref } from 'vue'

export interface UseSceneRowClipReturn {
  clipPath: ComputedRef<string | undefined>
}

const CLIPPING = new Set(['hidden', 'auto', 'scroll', 'clip'])

function visibleBottom(row: Element, page: HTMLElement, pageBottom: number): number {
  let limit = pageBottom
  let node = row.parentElement
  while (node && node !== page) {
    if (CLIPPING.has(getComputedStyle(node).overflowY))
      limit = Math.min(limit, node.getBoundingClientRect().bottom)
    node = node.parentElement
  }
  return limit
}

export function useSceneRowClip(
  pageEl: Ref<HTMLElement | null>,
  rows: string
): UseSceneRowClipReturn {
  const inset = ref(0)

  const measure = () => {
    const page = pageEl.value
    if (!page) return
    const box = page.getBoundingClientRect()
    const padding = Number.parseFloat(getComputedStyle(page).paddingBottom) || 0
    const pageBottom =
      box.bottom - padding * (page.offsetHeight ? box.height / page.offsetHeight : 1)
    let cut = Number.POSITIVE_INFINITY
    for (const row of page.querySelectorAll(rows)) {
      const rect = row.getBoundingClientRect()
      if (!rect.height) continue
      const limit = visibleBottom(row, page, pageBottom)
      if (rect.top < limit && rect.bottom > limit + 0.5) cut = Math.min(cut, rect.top)
    }
    const scale = page.offsetHeight ? box.height / page.offsetHeight : 1
    inset.value = Number.isFinite(cut) ? Math.max(0, (box.bottom - cut) / scale) : 0
  }

  let frame = 0
  const schedule = () => {
    globalThis.cancelAnimationFrame(frame)
    frame = globalThis.requestAnimationFrame(measure)
  }

  useResizeObserver(pageEl, schedule)
  useMutationObserver(pageEl, schedule, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class', 'data-state', 'hidden']
  })
  useEventListener(pageEl, 'animationend', schedule)
  useEventListener(pageEl, 'transitionend', schedule)
  globalThis.document?.fonts?.ready.then(schedule)
  useEventListener(pageEl, 'scroll', schedule, { capture: true, passive: true })
  onScopeDispose(() => {
    if (frame) globalThis.cancelAnimationFrame(frame)
  })

  return {
    clipPath: computed(() => (inset.value ? `inset(0 0 ${inset.value}px 0)` : undefined))
  }
}
