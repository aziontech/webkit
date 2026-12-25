import { computed, type ComputedRef, type Ref, shallowRef, watch } from 'vue'

export interface UseDrivenModelReturn<T> {
  /** True while the model holds a value this component set, false once a sibling or the parent changes it. */
  driven: ComputedRef<boolean>
  /** Sets the model as this component's own change. */
  setValue: (value: T | null) => void
}

export function useDrivenModel<T extends string | number>(
  model: Ref<T | null>
): UseDrivenModelReturn<T> {
  const own = shallowRef<T | null>(null)

  watch(
    model,
    (value) => {
      if (value !== own.value) own.value = null
    },
    { flush: 'sync' }
  )

  const setValue = (value: T | null): void => {
    own.value = value
    if (model.value !== value) model.value = value
  }

  return { driven: computed(() => model.value !== null && model.value === own.value), setValue }
}
