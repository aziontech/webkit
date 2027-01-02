import { describe, expect, it } from 'vitest'
import { effectScope, ref } from 'vue'

import { useEnterFrom } from './index'

describe('useEnterFrom', () => {
  it('enters from the end for a later item and from the start for an earlier one', () => {
    const scope = effectScope()
    const active = ref('overview')
    const { enterFrom } = scope.run(() =>
      useEnterFrom(['overview', 'versions', 'settings'], active)
    )!
    expect(enterFrom.value).toBeNull()
    active.value = 'settings'
    expect(enterFrom.value).toBe('end')
    active.value = 'versions'
    expect(enterFrom.value).toBe('start')
    scope.stop()
  })

  it('has no edge when an item is not in the order, and follows an order that changes', () => {
    const scope = effectScope()
    const order = ref(['a', 'b'])
    const active = ref('a')
    const { enterFrom } = scope.run(() => useEnterFrom(order, () => active.value))!
    active.value = 'z'
    expect(enterFrom.value).toBeNull()
    order.value = ['z', 'a']
    active.value = 'a'
    expect(enterFrom.value).toBe('end')
    scope.stop()
  })
})
