import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'

import { useItemRegistry } from './use-item-registry'

const host = document.createElement('div')
document.body.appendChild(host)

const element = (label: string) => {
  const el = document.createElement('div')
  el.textContent = label
  return el
}

afterEach(() => {
  host.replaceChildren()
})

describe('useItemRegistry', () => {
  it('orders items by their place in the document, not by registration', async () => {
    const registry = useItemRegistry<{ label: string }>()
    const first = Symbol('first')
    const second = Symbol('second')
    const firstEl = element('First')
    const secondEl = element('Second')
    host.append(firstEl, secondEl)

    const late = registry.register(second, { label: 'Second' })
    const early = registry.register(first, { label: 'First' })
    registry.attach(second, secondEl)
    registry.attach(first, firstEl)
    await nextTick()

    expect(registry.items.value.map((item) => item.data?.label)).toEqual(['First', 'Second'])
    expect(early.index.value).toBe(1)
    expect(late.index.value).toBe(2)
    expect(early.isLast.value).toBe(false)
    expect(late.isLast.value).toBe(true)
  })

  it('updates the data a part registered', () => {
    const registry = useItemRegistry<{ label: string }>()
    const id = Symbol('item')
    registry.register(id, { label: 'Draft' })
    registry.update(id, { label: 'Final' })
    expect(registry.items.value[0]?.data?.label).toBe('Final')
  })

  it('drops an unregistered part and renumbers the rest', () => {
    const registry = useItemRegistry()
    const first = Symbol('first')
    const second = Symbol('second')
    const firstEl = element('First')
    const secondEl = element('Second')
    host.append(firstEl, secondEl)
    registry.register(first)
    const handle = registry.register(second)
    registry.attach(first, firstEl)
    registry.attach(second, secondEl)

    registry.unregister(first)

    expect(registry.items.value).toHaveLength(1)
    expect(handle.index.value).toBe(1)
    expect(handle.isLast.value).toBe(true)
  })
})
