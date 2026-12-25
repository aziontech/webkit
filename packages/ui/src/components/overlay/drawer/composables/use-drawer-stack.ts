import {
  computed,
  type ComputedRef,
  getCurrentScope,
  type MaybeRefOrGetter,
  onScopeDispose,
  ref,
  toValue,
  watch
} from 'vue'

const openDrawers = ref<symbol[]>([])

export interface UseDrawerStackReturn {
  /** Another drawer opened after this one is still open on top of it. */
  stacked: ComputedRef<boolean>
}

export function useDrawerStack(open: MaybeRefOrGetter<boolean>): UseDrawerStackReturn {
  const id = Symbol('drawer')

  const remove = () => {
    openDrawers.value = openDrawers.value.filter((entry) => entry !== id)
  }

  watch(
    () => toValue(open),
    (isOpen) => {
      if (typeof document === 'undefined') return
      if (isOpen && !openDrawers.value.includes(id)) openDrawers.value = [...openDrawers.value, id]
      if (!isOpen) remove()
    },
    { immediate: true }
  )

  if (getCurrentScope()) onScopeDispose(remove)

  const stacked = computed(() => {
    const index = openDrawers.value.indexOf(id)
    return index !== -1 && index < openDrawers.value.length - 1
  })

  return { stacked }
}
