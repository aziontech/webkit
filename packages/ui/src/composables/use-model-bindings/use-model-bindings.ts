import { computed, type ComputedRef, type Ref } from 'vue'

export type UseModelBindingsValue<T extends Record<string, Ref>> = {
  [K in keyof T & string]: T[K]['value']
} & {
  [K in keyof T & string as `onUpdate:${K}`]: (value: T[K]['value']) => void
}

export function useModelBindings<T extends Record<string, Ref>>(
  models: T
): ComputedRef<UseModelBindingsValue<T>> {
  return computed(() => {
    const bindings: Record<string, unknown> = {}
    for (const [key, model] of Object.entries(models)) {
      bindings[key] = model.value
      bindings[`onUpdate:${key}`] = (value: unknown) => {
        model.value = value
      }
    }
    return bindings as UseModelBindingsValue<T>
  })
}
