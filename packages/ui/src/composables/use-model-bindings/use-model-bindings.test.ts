import { describe, expect, it } from 'vitest'
import { ref } from 'vue'

import { useModelBindings } from './index'

describe('useModelBindings', () => {
  it('binds each model value and writes it back through its update listener', () => {
    const modelKey = ref('fast')
    const toolKeys = ref<string[]>([])
    const bindings = useModelBindings({ modelKey, toolKeys })
    expect(bindings.value.modelKey).toBe('fast')
    expect(bindings.value.toolKeys).toEqual([])
    bindings.value['onUpdate:modelKey']('deep')
    bindings.value['onUpdate:toolKeys'](['search'])
    expect(modelKey.value).toBe('deep')
    expect(toolKeys.value).toEqual(['search'])
    expect(bindings.value.modelKey).toBe('deep')
  })
})
