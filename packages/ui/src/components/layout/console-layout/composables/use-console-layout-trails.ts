import { computed, type ComputedRef, provide, shallowRef } from 'vue'

import { type ConsoleLayoutTrail, ConsoleLayoutTrailsInjectionKey } from '../injection-key'

export function useConsoleLayoutTrails(): ComputedRef<ConsoleLayoutTrail | null> {
  const trails = shallowRef<ConsoleLayoutTrail[]>([])

  provide(ConsoleLayoutTrailsInjectionKey, {
    add: (trail) => {
      trails.value = [...trails.value.filter((entry) => entry !== trail), trail]
    },
    remove: (trail) => {
      trails.value = trails.value.filter((entry) => entry !== trail)
    }
  })

  return computed(() => trails.value[trails.value.length - 1] ?? null)
}
