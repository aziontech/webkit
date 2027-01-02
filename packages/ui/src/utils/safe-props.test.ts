import { describe, expect, it } from 'vitest'

import { isCodeRunningProperty, safeProps } from './safe-props'

describe('safeProps', () => {
  it('drops every key that would run code once bound to an element', () => {
    expect(
      safeProps({
        title: 'Plans',
        onclick: 'alert(1)',
        onClick: 'alert(1)',
        innerHTML: '<img src=x onerror=alert(1)>',
        outerHTML: '<p></p>',
        innerText: 'x',
        textContent: 'x',
        srcdoc: '<script></script>',
        headingLevel: 2
      })
    ).toEqual({ title: 'Plans', headingLevel: 2 })
  })

  it('drops every key with a Vue binding prefix, which sets a property or attribute unchecked', () => {
    expect(
      safeProps({
        '.innerHTML': '<img src=x onerror=alert(1)>',
        '.onclick': 'alert(1)',
        '^onclick': 'alert(1)',
        '^srcdoc': '<script></script>',
        '^href': 'javascript:alert(1)',
        title: 'Plans'
      })
    ).toEqual({ title: 'Plans' })
  })

  it('returns an empty object when there are no props', () => {
    expect(safeProps()).toEqual({})
    expect(safeProps(null)).toEqual({})
  })

  it('keeps names that only start like a blocked property', () => {
    expect(isCodeRunningProperty('innerHTMLish')).toBe(false)
    expect(isCodeRunningProperty('open')).toBe(false)
    expect(isCodeRunningProperty('onmouseover')).toBe(true)
    expect(isCodeRunningProperty('variant')).toBe(false)
  })
})
