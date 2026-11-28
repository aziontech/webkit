import { computed, type ComputedRef, shallowRef } from 'vue'

export interface ItemRegistryHandle {
  /** 1-based position in document order. */
  index: ComputedRef<number>
  /** True while this item is the last one in document order. */
  isLast: ComputedRef<boolean>
}

export interface RegisteredItem<T> {
  /** The key the part registered with: a symbol, or a value unique in the registry. */
  id: unknown
  /** The data the part registered, such as its value and label. */
  data?: T
}

export interface UseItemRegistryReturn<T = undefined> {
  /** Every registered item in document order. */
  items: ComputedRef<readonly RegisteredItem<T>[]>
  /** Registers a part, with optional data, replacing one with the same key, and returns its reactive handle. */
  register: (id: unknown, data?: T) => ItemRegistryHandle
  /** Hands the part's root element over once mounted, so order is read from the DOM. */
  attach: (id: unknown, el: HTMLElement | null) => void
  /** Removes a previously registered part. */
  unregister: (id: unknown) => void
}

export function useItemRegistry<T = undefined>(): UseItemRegistryReturn<T> {
  const entries = shallowRef<RegisteredItem<T>[]>([])
  const elements = new Map<unknown, HTMLElement>()

  const items = computed(() =>
    [...entries.value].sort((a, b) => {
      const left = elements.get(a.id)
      const right = elements.get(b.id)
      return left && right ? (left.compareDocumentPosition(right) & 2) - 1 : 0
    })
  )
  const indexOf = (id: unknown) => items.value.findIndex((item) => item.id === id)

  return {
    items,
    register: (id, data) => {
      entries.value = [...entries.value.filter((item) => item.id !== id), { id, data }]
      return {
        index: computed(() => indexOf(id) + 1),
        isLast: computed(() => indexOf(id) === items.value.length - 1)
      }
    },
    attach: (id, el) => {
      if (el) elements.set(id, el)
      else elements.delete(id)
      entries.value = [...entries.value]
    },
    unregister: (id) => {
      elements.delete(id)
      entries.value = entries.value.filter((item) => item.id !== id)
    }
  }
}
