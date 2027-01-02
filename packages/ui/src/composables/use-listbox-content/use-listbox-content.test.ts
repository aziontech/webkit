import { afterEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'

import { type ListboxFocusIntent, useListboxContent } from './index'

afterEach(() => {
  vi.restoreAllMocks()
})

const setup = () => {
  const added = vi.spyOn(document, 'addEventListener')
  const removed = vi.spyOn(document, 'removeEventListener')
  const held = () => {
    const calls = [
      ...added.mock.calls.map((call, i) => ({
        call,
        on: true,
        order: added.mock.invocationCallOrder[i] ?? 0
      })),
      ...removed.mock.calls.map((call, i) => ({
        call,
        on: false,
        order: removed.mock.invocationCallOrder[i] ?? 0
      }))
    ]
      .filter(({ call }) => String(call[0]) === 'pointerdown')
      .sort((one, other) => one.order - other.order)
    return calls.at(-1)?.on ?? false
  }
  const open = ref(false)
  const scope = effectScope()
  scope.run(() =>
    useListboxContent({
      root: ref(document.createElement('div')),
      lazy: ref(null),
      open,
      setOpen: (value) => {
        open.value = value
      },
      triggerEl: ref(null),
      pendingFocus: ref<ListboxFocusIntent>(''),
      textFieldSelector: 'input'
    })
  )
  return { held, open, scope }
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 20))

describe('useListboxContent', () => {
  it('listens for an outside press only while open', async () => {
    const { held, open, scope } = setup()
    open.value = true
    await settle()
    expect(held()).toBe(true)
    open.value = false
    await settle()
    expect(held()).toBe(false)
    scope.stop()
  })

  it('leaves no listener when it closes or unmounts while opening', async () => {
    const closed = setup()
    closed.open.value = true
    await Promise.resolve()
    closed.open.value = false
    await settle()
    expect(closed.held()).toBe(false)
    closed.scope.stop()
    vi.restoreAllMocks()

    const gone = setup()
    gone.open.value = true
    const opening = nextTick()
    await Promise.resolve()
    gone.scope.stop()
    await opening
    await settle()
    expect(gone.held()).toBe(false)
  })
})
