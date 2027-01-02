import { getCurrentScope, onScopeDispose, type Ref, watch } from 'vue'

/** What `useBottomBarInset` returns. */
export interface UseBottomBarInsetReturn {
  /** Measures the bar again, as after a layout change no resize reports. */
  measure: () => void
  /** Withdraws the bar's height. */
  stop: () => void
}

const PROPERTY = '--bottom-bar-height'
const heights = new Map<symbol, number>()

const publish = () => {
  const root = globalThis.document?.documentElement
  if (!root) return
  const tallest = Math.max(0, ...heights.values())
  if (tallest) root.style.setProperty(PROPERTY, `${tallest}px`)
  else root.style.removeProperty(PROPERTY)
}

const SETTLE_EVENTS = ['resize', 'animationend', 'transitionend'] as const

const reachesBottom = (element: HTMLElement) => {
  const box = element.getBoundingClientRect()
  return box.height > 0 && box.bottom >= globalThis.innerHeight - 1
}

export function useBottomBarInset(
  element: Ref<HTMLElement | null | undefined>
): UseBottomBarInsetReturn {
  const key = Symbol('bottom-bar')
  let observer: ResizeObserver | undefined

  const measure = () => {
    const node = element.value
    const height = node && reachesBottom(node) ? Math.ceil(node.getBoundingClientRect().height) : 0
    if (height === (heights.get(key) ?? 0)) return
    if (height) heights.set(key, height)
    else heights.delete(key)
    publish()
  }

  const release = () => {
    SETTLE_EVENTS.forEach((type) => globalThis.removeEventListener?.(type, measure, true))
    observer?.disconnect()
    observer = undefined
    if (heights.delete(key)) publish()
  }

  const stopWatch = watch(
    element,
    (node) => {
      release()
      if (!node) return
      measure()
      SETTLE_EVENTS.forEach((type) => globalThis.addEventListener?.(type, measure, true))
      if (typeof ResizeObserver === 'undefined') return
      observer = new ResizeObserver(measure)
      observer.observe(node)
    },
    { flush: 'post', immediate: true }
  )

  const stop = () => {
    stopWatch()
    release()
  }
  if (getCurrentScope()) onScopeDispose(stop)
  return { measure, stop }
}
