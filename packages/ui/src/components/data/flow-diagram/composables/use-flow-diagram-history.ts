import { computed, type ComputedRef, type Ref, shallowRef } from 'vue'

const DEPTH = 50

export interface UseFlowDiagramHistoryReturn<T> {
  /** Whether there is a change to undo. */
  canUndo: ComputedRef<boolean>
  /** Whether there is an undone change to bring back. */
  canRedo: ComputedRef<boolean>
  /** Sets a new value and keeps the old one to undo. */
  commit: (next: T) => void
  /** Brings back the value before the last change. */
  undo: () => void
  /** Brings back the change the last undo took away. */
  redo: () => void
}

export const useFlowDiagramHistory = <T>(value: Ref<T>): UseFlowDiagramHistoryReturn<T> => {
  const past = shallowRef<T[]>([])
  const future = shallowRef<T[]>([])

  return {
    canUndo: computed(() => past.value.length > 0),
    canRedo: computed(() => future.value.length > 0),
    commit: (next) => {
      past.value = [...past.value.slice(1 - DEPTH), value.value]
      future.value = []
      value.value = next
    },
    undo: () => {
      if (!past.value.length) return
      future.value = [value.value, ...future.value]
      value.value = past.value[past.value.length - 1]
      past.value = past.value.slice(0, -1)
    },
    redo: () => {
      if (!future.value.length) return
      past.value = [...past.value, value.value]
      value.value = future.value[0]
      future.value = future.value.slice(1)
    }
  }
}
