import { type MaybeRefOrGetter, onScopeDispose, toValue, watch } from 'vue'

const CUE = '[data-slot=table-frozen-cue]'

export function useFrozenEndCue(
  frame: MaybeRefOrGetter<HTMLElement | null | undefined>,
  width: MaybeRefOrGetter<number>
): void {
  let observer: MutationObserver | undefined

  const paint = (node: Node): void => {
    if (!(node instanceof HTMLElement)) return
    for (const cue of [node, ...node.querySelectorAll<HTMLElement>(CUE)])
      if (cue.matches(CUE)) cue.style.width = `${toValue(width)}px`
  }

  watch(
    () => [toValue(frame), toValue(width)] as const,
    ([el], previous) => {
      if (!el) return
      if (el !== previous?.[0]) {
        observer?.disconnect()
        observer = new MutationObserver((records) => {
          for (const record of records) record.addedNodes.forEach(paint)
        })
        observer.observe(el, { childList: true, subtree: true })
      }
      paint(el)
    },
    { flush: 'post' }
  )
  onScopeDispose(() => observer?.disconnect())
}
