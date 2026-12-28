import { onScopeDispose, type Ref, watch } from 'vue'

import { revealFocus } from '../../utils/reveal-focus'

type Edge = 'top' | 'bottom'
type Reach = { edge: Edge; size: number }

const PROPERTY = { top: 'scrollPaddingTop', bottom: 'scrollPaddingBottom' } as const
const reaches = new WeakMap<Element, Map<symbol, Reach>>()

const scrollerOf = (element: Element): HTMLElement | null => {
  for (let node = element.parentElement; node; node = node.parentElement)
    if (node !== document.body && /auto|scroll/.test(getComputedStyle(node).overflowY)) return node
  return document.documentElement
}

const reachOf = (element: Element, scroller: Element): Reach | null => {
  for (
    let node: Element | null = element;
    node && node !== scroller && node !== document.body;
    node = node.parentElement
  ) {
    const style = getComputedStyle(node)
    if (style.position !== 'sticky') continue
    const box = element.getBoundingClientRect()
    if (!box.height) return null
    const edge: Edge = style.top === 'auto' ? 'bottom' : 'top'
    const pinned = node.getBoundingClientRect()
    const inner = edge === 'top' ? box.bottom - pinned.top : pinned.bottom - box.top
    const size = Math.ceil((Number.parseFloat(style[edge]) || 0) + inner)
    return size > 0 ? { edge, size } : null
  }
  return null
}

const apply = (scroller: HTMLElement, edge: Edge): void => {
  const sizes = [...(reaches.get(scroller)?.values() ?? [])]
    .filter((reach) => reach.edge === edge)
    .map((reach) => reach.size)
  scroller.style[PROPERTY[edge]] = sizes.length ? `${Math.max(...sizes)}px` : ''
}

export function useScrollClearance(element: Ref<HTMLElement | null | undefined>): void {
  const key = Symbol('scroll-clearance')
  let observer: ResizeObserver | undefined
  let scroller: HTMLElement | null = null

  const reveal = (event: FocusEvent): void => revealFocus(event, 'nearest')

  const release = (): void => {
    const held = scroller && reaches.get(scroller)
    const reach = held?.get(key)
    if (!scroller || !held || !reach) return
    held.delete(key)
    scroller.removeEventListener('focusin', reveal)
    apply(scroller, reach.edge)
  }

  const measure = (): void => {
    const node = element.value
    if (!node?.isConnected) return
    release()
    scroller = scrollerOf(node)
    const reach = scroller && reachOf(node, scroller)
    if (!scroller || !reach) return
    if (!reaches.has(scroller)) reaches.set(scroller, new Map())
    reaches.get(scroller)?.set(key, reach)
    scroller.addEventListener('focusin', reveal)
    apply(scroller, reach.edge)
  }

  const stop = (): void => {
    observer?.disconnect()
    observer = undefined
    release()
  }

  watch(
    element,
    (node) => {
      stop()
      if (!node || typeof ResizeObserver === 'undefined') return
      observer = new ResizeObserver(measure)
      observer.observe(node)
    },
    { immediate: true, flush: 'post' }
  )

  onScopeDispose(stop)
}
