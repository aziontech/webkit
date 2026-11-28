import { computed, type ComputedRef, shallowReactive, shallowRef } from 'vue'

export interface ItemRegistryHandle {
  /** 1-based position in document order. */
  index: ComputedRef<number>
  /** True while this item is the last one in document order. */
  isLast: ComputedRef<boolean>
}

export interface RegisteredItem<T> {
  /** The id the part registered with. */
  id: symbol
  /** The data the part registered or last updated, such as its value and label. */
  data: T | undefined
}

export interface UseItemRegistryReturn<T = undefined> {
  /** Every registered item in document order. */
  items: ComputedRef<readonly RegisteredItem<T>[]>
  /** Registers a part, with optional data, and returns its reactive handle. */
  register: (id: symbol, data?: T) => ItemRegistryHandle
  /** Replaces the data a part registered, such as a label that changed. */
  update: (id: symbol, data: T) => void
  /** Hands the part's root element over once mounted, so order is read from the DOM. */
  attach: (id: symbol, el: HTMLElement | null) => void
  /** Removes a previously registered part. */
  unregister: (id: symbol) => void
}

const byDocumentOrder = (left: HTMLElement | undefined, right: HTMLElement | undefined) => {
  if (!left || !right) return 0
  const relation = left.compareDocumentPosition(right)
  if (relation & Node.DOCUMENT_POSITION_FOLLOWING) return -1
  if (relation & Node.DOCUMENT_POSITION_PRECEDING) return 1
  return 0
}

export function useItemRegistry<T = undefined>(): UseItemRegistryReturn<T> {
  const ids = shallowRef<symbol[]>([])
  const data = shallowReactive(new Map<symbol, T | undefined>())
  const elements = new Map<symbol, HTMLElement>()

  const ordered = computed(() =>
    [...ids.value].sort((a, b) => byDocumentOrder(elements.get(a), elements.get(b)))
  )
  const items = computed(() => ordered.value.map((id) => ({ id, data: data.get(id) })))

  const register = (id: symbol, value?: T): ItemRegistryHandle => {
    data.set(id, value)
    ids.value = [...ids.value, id]
    return {
      index: computed(() => ordered.value.indexOf(id) + 1),
      isLast: computed(() => ordered.value.indexOf(id) === ordered.value.length - 1)
    }
  }

  const attach = (id: symbol, el: HTMLElement | null) => {
    if (el) elements.set(id, el)
    else elements.delete(id)
    ids.value = [...ids.value]
  }

  const unregister = (id: symbol) => {
    elements.delete(id)
    data.delete(id)
    ids.value = ids.value.filter((known) => known !== id)
  }

  return { items, register, update: (id, value) => data.set(id, value), attach, unregister }
}
