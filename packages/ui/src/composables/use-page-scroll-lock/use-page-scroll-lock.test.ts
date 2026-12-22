import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'

import { usePageScrollLock } from './use-page-scroll-lock'

const root = document.documentElement
const filler = document.createElement('div')

beforeEach(() => {
  filler.style.height = '300vh'
  document.body.append(filler)
})

afterEach(() => {
  filler.remove()
  root.style.scrollbarGutter = ''
  root.style.overflowY = ''
  document.body.style.paddingInlineEnd = ''
  document.body.style.overflow = ''
})

function lock(locked: ReturnType<typeof ref<boolean>>) {
  const scope = effectScope()
  scope.run(() => usePageScrollLock(() => Boolean(locked.value)))
  return scope
}

describe('usePageScrollLock', () => {
  it('hides the page overflow while locked and restores it after', async () => {
    const locked = ref(false)
    const scope = lock(locked)
    locked.value = true
    await nextTick()
    expect(document.body.style.overflow).toBe('hidden')
    locked.value = false
    await nextTick()
    expect(document.body.style.overflow).not.toBe('hidden')
    scope.stop()
  })

  it('adds no padding when the page reserves a stable scrollbar gutter', async () => {
    root.style.scrollbarGutter = 'stable'
    root.style.overflowY = 'scroll'
    const locked = ref(false)
    const scope = lock(locked)
    locked.value = true
    await nextTick()
    expect(document.body.style.paddingInlineEnd).toBe('')
    scope.stop()
  })

  it('pads the page by the scrollbar width when the gutter is not stable', async () => {
    root.style.scrollbarGutter = 'auto'
    root.style.overflowY = 'scroll'
    const gap = window.innerWidth - root.clientWidth
    const locked = ref(false)
    const scope = lock(locked)
    locked.value = true
    await nextTick()
    expect(document.body.style.paddingInlineEnd).toBe(gap > 0 ? `${gap}px` : '')
    locked.value = false
    await nextTick()
    expect(document.body.style.paddingInlineEnd).toBe('')
    scope.stop()
  })

  it('keeps the compensation until the last of two locks releases', async () => {
    root.style.scrollbarGutter = 'auto'
    root.style.overflowY = 'scroll'
    const first = ref(true)
    const second = ref(true)
    const one = lock(first)
    const padded = document.body.style.paddingInlineEnd
    const two = lock(second)
    first.value = false
    await nextTick()
    expect(document.body.style.paddingInlineEnd).toBe(padded)
    two.stop()
    expect(document.body.style.paddingInlineEnd).toBe('')
    one.stop()
  })

  it.each([
    ['the outer lock', 0],
    ['the inner lock', 1]
  ])('keeps the page locked until both release, %s first', async (_name, index) => {
    document.body.style.overflow = 'clip'
    const locks = [ref(true), ref(true)]
    const scopes = locks.map(lock)
    locks[index]!.value = false
    await nextTick()
    expect(document.body.style.overflow).toBe('hidden')
    locks[1 - index]!.value = false
    await nextTick()
    expect(document.body.style.overflow).toBe('clip')
    scopes.forEach((scope) => scope.stop())
  })

  it('leaves a held lock alone when a released one mounts and unmounts', () => {
    const outer = lock(ref(true))
    const inner = lock(ref(false))
    expect(document.body.style.overflow).toBe('hidden')
    inner.stop()
    expect(document.body.style.overflow).toBe('hidden')
    outer.stop()
    expect(document.body.style.overflow).toBe('')
  })
})
