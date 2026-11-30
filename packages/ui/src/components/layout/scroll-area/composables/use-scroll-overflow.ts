import {
  getCurrentInstance,
  type MaybeRefOrGetter,
  onScopeDispose,
  readonly,
  type Ref,
  ref,
  toValue,
  watch
} from 'vue'

import { watchBox } from '../lib/watch-box'

export interface UseScrollOverflowOptions {
  target: MaybeRefOrGetter<globalThis.HTMLElement | null>
  vertical: MaybeRefOrGetter<boolean>
  horizontal: MaybeRefOrGetter<boolean>
}

export interface UseScrollOverflowReturn {
  overflowing: Readonly<Ref<boolean>>
}

export function useScrollOverflow(options: UseScrollOverflowOptions): UseScrollOverflowReturn {
  const overflowing = ref(true)
  let hydrating = getCurrentInstance()?.vnode.el

  let observedEl: globalThis.HTMLElement | null = null
  let stop: (() => void) | null = null

  const measure = () => {
    const el = toValue(options.target)
    if (!el) return
    overflowing.value =
      (toValue(options.vertical) && el.scrollHeight > el.clientHeight) ||
      (toValue(options.horizontal) && el.scrollWidth > el.clientWidth)
  }

  const unobserve = () => {
    stop?.()
    stop = null
    observedEl = null
  }

  watch(
    () => [toValue(options.target), toValue(options.vertical), toValue(options.horizontal)],
    () => {
      const el = toValue(options.target)
      if (el !== observedEl) {
        unobserve()
        if (el) {
          observedEl = el
          stop = watchBox(el, measure)
          if (hydrating) {
            hydrating = null
            return
          }
        }
      }
      measure()
    },
    { flush: 'post', immediate: true }
  )

  onScopeDispose(unobserve)

  return { overflowing: readonly(overflowing) }
}
