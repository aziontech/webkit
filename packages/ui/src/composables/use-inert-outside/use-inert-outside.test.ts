import { afterEach, describe, expect, it } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'

import { useInertOutside } from './use-inert-outside'

const afterPaint = () =>
  new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  )

const added: HTMLElement[] = []
function child(attrs: Record<string, string> = {}) {
  const el = document.createElement('div')
  Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value))
  document.body.append(el)
  added.push(el)
  return el
}

afterEach(() => {
  added.splice(0).forEach((el) => el.remove())
})

function modal(active: ReturnType<typeof ref<boolean>>) {
  const portal = ref<HTMLElement | null>(null)
  const scope = effectScope()
  scope.run(() => useInertOutside(portal, () => Boolean(active.value)))
  return { portal, scope }
}

describe('useInertOutside', () => {
  it('makes the body children present at open inert, never the modal, later layers or live regions', async () => {
    const page = child()
    const live = child({ 'aria-live': 'polite' })
    const active = ref(false)
    const { portal, scope } = modal(active)
    active.value = true
    const own = child()
    portal.value = own
    await nextTick()
    const later = child()
    await nextTick()
    expect(page.hasAttribute('inert')).toBe(false)
    await afterPaint()
    expect(page.hasAttribute('inert')).toBe(true)
    expect(own.hasAttribute('inert')).toBe(false)
    expect(live.hasAttribute('inert')).toBe(false)
    expect(later.hasAttribute('inert')).toBe(false)
    active.value = false
    expect(page.hasAttribute('inert')).toBe(false)
    scope.stop()
  })

  it('keeps the page inert until the last nested modal closes, and leaves an app inert alone', async () => {
    const page = child()
    const appInert = child({ inert: '' })
    const outerOpen = ref(true)
    const outer = modal(outerOpen)
    outer.portal.value = child()
    await nextTick()
    await afterPaint()
    const innerOpen = ref(true)
    const inner = modal(innerOpen)
    inner.portal.value = child()
    await nextTick()
    await afterPaint()
    expect(outer.portal.value.hasAttribute('inert')).toBe(true)
    innerOpen.value = false
    expect(page.hasAttribute('inert')).toBe(true)
    expect(outer.portal.value.hasAttribute('inert')).toBe(false)
    outer.scope.stop()
    inner.scope.stop()
    expect(page.hasAttribute('inert')).toBe(false)
    expect(appInert.hasAttribute('inert')).toBe(true)
  })

  it('never makes the page inert when the modal closes before the next paint', async () => {
    const page = child()
    const active = ref(false)
    const { portal, scope } = modal(active)
    active.value = true
    portal.value = child()
    await nextTick()
    active.value = false
    await afterPaint()
    expect(page.hasAttribute('inert')).toBe(false)
    scope.stop()
  })
})
