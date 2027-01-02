import { afterEach, describe, expect, it } from 'vitest'

import { overscroll } from '../test/overscroll'
import { inlineScrollOf } from './inline-scroll'

const scroller = (dir: 'ltr' | 'rtl', content = 400): HTMLElement => {
  const el = document.createElement('div')
  el.dir = dir
  el.style.cssText = 'width: 100px; overflow-x: auto; scrollbar-width: none'
  el.innerHTML = `<div style="width: ${content}px; height: 10px"></div>`
  document.body.append(el)
  return el
}

describe('inlineScrollOf', () => {
  afterEach(() => document.body.replaceChildren())

  it.each(['ltr', 'rtl'] as const)('measures from the inline start (%s)', (dir) => {
    const el = scroller(dir)
    const sign = dir === 'rtl' ? -1 : 1
    expect(inlineScrollOf(el)).toEqual({ start: 0, end: 300 })
    el.scrollLeft = sign * 120
    expect(inlineScrollOf(el)).toEqual({ start: 120, end: 180 })
    el.scrollLeft = sign * 300
    expect(inlineScrollOf(el)).toEqual({ start: 300, end: 0 })
  })

  it.each(['ltr', 'rtl'] as const)(
    'clamps a stretched edge to its end of the range (%s)',
    (dir) => {
      const el = scroller(dir)
      const sign = dir === 'rtl' ? -1 : 1
      overscroll(el, sign * -120)
      expect(inlineScrollOf(el)).toEqual({ start: 0, end: 300 })
      overscroll(el, sign * 420)
      expect(inlineScrollOf(el)).toEqual({ start: 300, end: 0 })
    }
  )

  it('has nothing to travel when the content fits', () => {
    expect(inlineScrollOf(scroller('ltr', 50))).toEqual({ start: 0, end: 0 })
  })
})
