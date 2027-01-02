import { onScopeDispose, readonly, type Ref, ref, watch } from 'vue'

import { inlineScrollOf } from '../../../../utils/inline-scroll'

const FADE_MAX = 24

const hidden = (px: number): number => (px > 1 ? Math.min(FADE_MAX, Math.round(px)) : 0)

export interface UsePromptInputFadeReturn {
  overflowing: Readonly<Ref<boolean>>
  measure: () => void
}

export function usePromptInputFade(
  scrollerEl: Readonly<Ref<HTMLElement | null>>
): UsePromptInputFadeReturn {
  const overflowing = ref<boolean>(false)
  let resize: ResizeObserver | null = null
  let mutation: MutationObserver | null = null
  let frame = 0

  const measure = (): void => {
    frame = 0
    const el = scrollerEl.value
    if (!el) return
    const scroll = inlineScrollOf(el)
    const start = hidden(scroll.start)
    const end = hidden(scroll.end)
    el.style.setProperty('--prompt-input-fade-start', `${start}px`)
    el.style.setProperty('--prompt-input-fade-end', `${end}px`)
    overflowing.value = start > 0 || end > 0
  }

  const schedule = (): void => {
    if (!frame) frame = globalThis.requestAnimationFrame(measure)
  }

  const observeChildren = (el: HTMLElement): void => {
    resize?.disconnect()
    resize?.observe(el)
    for (const child of el.children) resize?.observe(child)
    schedule()
  }

  const stop = (): void => {
    resize?.disconnect()
    mutation?.disconnect()
    if (frame) globalThis.cancelAnimationFrame(frame)
    frame = 0
  }

  watch(
    scrollerEl,
    (el, old) => {
      old?.removeEventListener('scroll', schedule)
      stop()
      if (!el || typeof ResizeObserver === 'undefined') return
      resize ??= new ResizeObserver(schedule)
      mutation ??= new MutationObserver(() => {
        const current = scrollerEl.value
        if (current) observeChildren(current)
      })
      observeChildren(el)
      mutation.observe(el, { childList: true })
      el.addEventListener('scroll', schedule, { passive: true })
    },
    { flush: 'post' }
  )

  onScopeDispose(() => {
    scrollerEl.value?.removeEventListener('scroll', schedule)
    stop()
  })

  return { overflowing: readonly(overflowing), measure }
}
