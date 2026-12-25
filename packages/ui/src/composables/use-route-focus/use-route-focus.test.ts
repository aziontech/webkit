import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'

import { useRouteFocus } from './use-route-focus'

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

describe('useRouteFocus', () => {
  let main: HTMLElement

  beforeEach(() => {
    main = document.createElement('main')
    document.body.appendChild(main)
  })

  afterEach(() => main.remove())

  const mount = () => {
    const scope = effectScope()
    const pageKey = ref(0)
    scope.run(() => useRouteFocus(ref(main), pageKey))
    return { scope, pageKey }
  }

  it('focuses the first h1 a frame after the key changes, never before', async () => {
    main.innerHTML = '<h1>Workloads</h1>'
    const { scope, pageKey } = mount()
    await frame()
    expect(document.activeElement).toBe(document.body)
    pageKey.value += 1
    await nextTick()
    await frame()
    await frame()
    expect(document.activeElement).toBe(main.querySelector('h1'))
    scope.stop()
  })

  it('leaves focus the page took itself', async () => {
    main.innerHTML = '<h1>Create</h1><input aria-label="Name">'
    const { scope, pageKey } = mount()
    pageKey.value += 1
    await nextTick()
    main.querySelector('input')?.focus()
    await frame()
    await frame()
    expect(document.activeElement).toBe(main.querySelector('input'))
    scope.stop()
  })

  it('waits for a late h1, and stops waiting with its scope', async () => {
    const { scope, pageKey } = mount()
    pageKey.value += 1
    await nextTick()
    await frame()
    await frame()
    scope.stop()
    main.innerHTML = '<h1>Late</h1>'
    await frame()
    expect(document.activeElement).toBe(document.body)
  })
})
