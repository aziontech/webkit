import { type MaybeRefOrGetter, readonly, type Ref, ref, toValue, watch } from 'vue'

/** The edge new content enters from: `end` for a later item, `start` for an earlier one. */
export type EnterFrom = 'start' | 'end'

export interface UseEnterFromReturn {
  /** The edge the content of the current item enters from; null before the first change, or when either item is not in the order. */
  enterFrom: Readonly<Ref<EnterFrom | null>>
}

export function useEnterFrom<T>(
  order: MaybeRefOrGetter<readonly T[]>,
  active: MaybeRefOrGetter<T>
): UseEnterFromReturn {
  const enterFrom = ref<EnterFrom | null>(null)

  watch(
    () => toValue(active),
    (next, previous) => {
      const items = toValue(order)
      const from = items.indexOf(previous)
      const to = items.indexOf(next)
      if (from === -1 || to === -1 || from === to) enterFrom.value = null
      else enterFrom.value = to > from ? 'end' : 'start'
    },
    { flush: 'sync' }
  )

  return { enterFrom: readonly(enterFrom) }
}
