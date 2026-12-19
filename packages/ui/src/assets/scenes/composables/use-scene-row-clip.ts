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
  const clip = ref<string | undefined>(undefined)

  const measure = () => {
    const page = pageEl.value
    if (!page) return
    const box = page.getBoundingClientRect()
    const scale = page.offsetHeight ? box.height / page.offsetHeight : 1
    const padding = Number.parseFloat(getComputedStyle(page).paddingBottom) || 0
    const pageBottom = box.bottom - padding * scale
    let cut = Number.POSITIVE_INFINITY
    let cutLimit = box.bottom
    for (const row of page.querySelectorAll(rows)) {
      const rect = row.getBoundingClientRect()
      if (!rect.height) continue
      const limit = visibleBottom(row, page, pageBottom)
      if (rect.top < limit && rect.bottom > limit + 0.5 && rect.top < cut) {
        cut = rect.top
        cutLimit = limit
      }
    }
    if (!Number.isFinite(cut)) {
      clip.value = undefined
      return
    }
    const top = Math.max(0, (cut - box.top) / scale)
    if (cutLimit >= pageBottom - 0.5) {
      const inset = Math.max(0, (box.bottom - cut) / scale)
      clip.value = inset ? `inset(0 0 ${inset}px 0)` : undefined
      return
    }
    const bottom = Math.max(top, (cutLimit - box.top) / scale)
    clip.value = `polygon(0 0, 100% 0, 100% ${top}px, 0 ${top}px, 0 ${bottom}px, 100% ${bottom}px, 100% 100%, 0 100%)`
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
    clipPath: computed(() => clip.value)
  }
}
