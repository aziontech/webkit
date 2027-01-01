import { afterEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'

import { holdsTabbable, useHoldsTabbable } from './use-holds-tabbable'

const fragment = (html: string) => {
  const root = document.createElement('div')
  root.innerHTML = html
  document.body.append(root)
  return root
}

describe('holdsTabbable', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('finds controls Tab reaches and ignores disabled, hidden, inert and negative tabindex ones', () => {
    expect(holdsTabbable(fragment('<p>Plain text</p>'))).toBe(false)
    expect(holdsTabbable(fragment('<button disabled>Off</button>'))).toBe(false)
    expect(holdsTabbable(fragment('<div hidden><a href="#a">A</a></div>'))).toBe(false)
    expect(holdsTabbable(fragment('<div inert><input /></div>'))).toBe(false)
    expect(holdsTabbable(fragment('<div tabindex="-1">Skip</div>'))).toBe(false)
    expect(holdsTabbable(fragment('<a href="#a">A</a>'))).toBe(true)
    expect(holdsTabbable(fragment('<input aria-label="Name" />'))).toBe(true)
    expect(holdsTabbable(fragment('<div tabindex="0">Stop</div>'))).toBe(true)
  })

  it('ignores a native control taken out of the Tab order and the content of a closed details (A7-R3-8)', () => {
    expect(holdsTabbable(fragment('<button tabindex="-1">Off</button>'))).toBe(false)
    expect(holdsTabbable(fragment('<a href="#a" tabindex="-1">A</a>'))).toBe(false)
    expect(holdsTabbable(fragment('<details><p><a href="#a">A</a></p></details>'))).toBe(false)
    expect(
      holdsTabbable(fragment('<details><summary>More</summary><a href="#a">A</a></details>'))
    ).toBe(true)
    expect(holdsTabbable(fragment('<details open><a href="#a">A</a></details>'))).toBe(true)
  })

  it('with visible, ignores a control CSS hides (A7-R3-8)', () => {
    const hidden = fragment('<a href="#a" style="display:none">A</a>')
    expect(holdsTabbable(hidden)).toBe(true)
    expect(holdsTabbable(hidden, { visible: true })).toBe(false)
    expect(
      holdsTabbable(fragment('<a href="#a" style="visibility:hidden">A</a>'), { visible: true })
    ).toBe(false)
    expect(holdsTabbable(fragment('<a href="#a">A</a>'), { visible: true })).toBe(true)
  })
  it('starts watching the size on the next frame, never inside the resize pass that turned it on', async () => {
    const observe = vi.spyOn(ResizeObserver.prototype, 'observe')
    const box = fragment('<a href="#a">A</a>')
    const active = ref(false)
    const scope = effectScope()
    const holds = scope.run(() => useHoldsTabbable(box, active))
    active.value = true
    await nextTick()
    expect(observe).not.toHaveBeenCalledWith(box)
    await expect.poll(() => holds?.value).toBe(true)
    expect(observe).toHaveBeenCalledWith(box)
    scope.stop()
    observe.mockRestore()
  })
})
