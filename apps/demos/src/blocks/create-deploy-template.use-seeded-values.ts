import { reactive, readonly, type Ref, shallowRef, watch } from 'vue'

/** What `useSeededValues` returns. */
export interface UseSeededValuesReturn<T extends Record<string, string>> {
  /** The draft the fields edit. */
  values: T
  /** The values the draft last started from: the baseline of the unsaved-changes guard. */
  seed: Readonly<Ref<T>>
}

export function useSeededValues<T extends Record<string, string>>(
  defaults: () => T
): UseSeededValuesReturn<T> {
  const seed = shallowRef<T>({ ...defaults() })
  const values = reactive<Record<string, string>>({ ...seed.value })

  watch(defaults, (next) => {
    const before: Record<string, string> = seed.value
    if (JSON.stringify(next) === JSON.stringify(before)) return
    const typed = Object.entries(values).filter(
      ([name, value]) => name in next && value !== before[name]
    )
    for (const name of Object.keys(values)) delete values[name]
    Object.assign(values, next, Object.fromEntries(typed))
    seed.value = { ...next }
  })

  return { values: values as T, seed: readonly(seed) as Readonly<Ref<T>> }
}
