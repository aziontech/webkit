import { describe, expect, it } from 'vitest'

import { disabledReasonAttrs } from './disabled-reason'

describe('disabledReasonAttrs', () => {
  it('keeps a disabled control focusable and gives it the reason', () => {
    expect(disabledReasonAttrs(true, 'Ask an admin for access')).toEqual({
      disabled: false,
      'aria-disabled': true,
      title: 'Ask an admin for access'
    })
  })

  it('changes nothing when the control is enabled or has no reason', () => {
    expect(disabledReasonAttrs(false, 'Ask an admin for access')).toBeNull()
    expect(disabledReasonAttrs(true, '')).toBeNull()
  })
})
