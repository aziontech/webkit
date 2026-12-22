import { describe, expect, it } from 'vitest'
import { effectScope, ref } from 'vue'

import { useDrivenModel } from './use-driven-model'

describe('useDrivenModel', () => {
  it('drives the shared model from the last component that set it', () => {
    const scope = effectScope()
    scope.run(() => {
      const shared = ref<number | null>(null)
      const first = useDrivenModel(shared)
      const second = useDrivenModel(shared)

      first.setValue(2)
      expect([first.driven.value, second.driven.value]).toEqual([true, false])

      second.setValue(3)
      first.setValue(2)
      expect([first.driven.value, second.driven.value]).toEqual([true, false])
      second.setValue(3)
      expect([first.driven.value, second.driven.value]).toEqual([false, true])
    })
    scope.stop()
  })

  it('takes over the value a sibling already set, and lets go when the parent changes it', () => {
    const scope = effectScope()
    scope.run(() => {
      const shared = ref<number | null>(4)
      const model = useDrivenModel(shared)
      expect(model.driven.value).toBe(false)
      model.setValue(4)
      expect(model.driven.value).toBe(true)
      shared.value = 1
      expect(model.driven.value).toBe(false)
      shared.value = 4
      expect(model.driven.value).toBe(false)
      model.setValue(null)
      expect(model.driven.value).toBe(false)
    })
    scope.stop()
  })
})
