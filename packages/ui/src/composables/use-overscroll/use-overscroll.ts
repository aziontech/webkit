import { type MaybeRefOrGetter, onScopeDispose, readonly, type Ref, ref, toValue, watch } from 'vue'

/** The axes a scroller holds inside its frame, for `data-overscroll`. */
export type OverscrollAxes = 'inline' | 'block' | 'inline block'

export interface UseOverscrollOptions {
  /** Holds the inline axis while the content is wider than the scroller. */
  inline: MaybeRefOrGetter<boolean>
  /** Holds the block axis while the content is taller and nothing around the scroller scrolls. */
  block: MaybeRefOrGetter<boolean>
}

export interface UseOverscrollReturn {
  /** The held axes; null when a pull has to reach the page or nothing scrolls. */
  overscroll: Readonly<Ref<OverscrollAxes | null>>
}

const SCROLLS = /auto|scroll/

const taller = (el: Element): boolean => el.scrollHeight > el.clientHeight + 1

const scrollersAround = (el: HTMLElement): HTMLElement[] => {
  const { body, documentElement } = document
  const found: HTMLElement[] = []
  for (let node = el.parentElement; node; node = node.parentElement) {
    if (node === body || node === documentElement) break
    if (SCROLLS.test(getComputedStyle(node).overflowY)) found.push(node)
  }
  return found
}

const scrollsAround = (el: HTMLElement): boolean => {
  const { body, documentElement } = document
  if (scrollersAround(el).some(taller)) return true
  const locked = [body, documentElement].some((node) =>
    /hidden|clip/.test(getComputedStyle(node).overflowY)
  )
  return !locked && taller(document.scrollingElement ?? documentElement)
}

const axesOf = (inline: boolean, block: boolean): OverscrollAxes | null => {
  if (inline) return block ? 'inline block' : 'inline'
  return block ? 'block' : null
}

export function useOverscroll(
  scroller: MaybeRefOrGetter<HTMLElement | null | undefined>,
  options: UseOverscrollOptions
): UseOverscrollReturn {
  const overscroll = ref<OverscrollAxes | null>(null)
  let observer: ResizeObserver | null = null
  let added: MutationObserver | null = null

  const measure = (): void => {
    const el = toValue(scroller)
    if (!el) return
    overscroll.value = axesOf(
      toValue(options.inline) && el.scrollWidth > el.clientWidth + 1,
      toValue(options.block) && taller(el) && !scrollsAround(el)
    )
  }

  const stop = (): void => {
    observer?.disconnect()
    observer = null
    added?.disconnect()
    added = null
  }

  const watchAround = (el: HTMLElement, sizes: ResizeObserver): void => {
    const around = scrollersAround(el)
    const watchContent = (): void => {
      for (const node of around)
        for (const target of [node, ...node.children]) sizes.observe(target)
    }
    watchContent()
    sizes.observe(document.body)
    if (!around.length) return
    added = new MutationObserver(() => {
      watchContent()
      measure()
    })
    for (const node of around) added.observe(node, { childList: true })
  }

  watch(
    () => [toValue(scroller), toValue(options.inline), toValue(options.block)] as const,
    ([el, inline, block]) => {
      stop()
      overscroll.value = null
      if (!el || !(inline || block) || typeof ResizeObserver === 'undefined') return
      observer = new ResizeObserver(measure)
      observer.observe(el)
      for (const child of el.children) observer.observe(child)
      if (block) watchAround(el, observer)
    },
    { flush: 'post', immediate: true }
  )
  onScopeDispose(stop)

  return { overscroll: readonly(overscroll) }
}
