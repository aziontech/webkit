import { describe, expect, it } from 'vitest'

import { holdsTabbable } from './use-holds-tabbable'

const fragment = (html: string) => {
  const root = document.createElement('div')
  root.innerHTML = html
  return root
}

describe('holdsTabbable', () => {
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
})
