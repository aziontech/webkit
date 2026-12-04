import { describe, expect, it } from 'vitest'

import { valueKey } from './value-key'

describe('valueKey', () => {
  it('keys objects by identity and primitives by type (A7-R1-23)', () => {
    const a = { id: 'a' }
    const b = { id: 'b' }
    expect(valueKey(a)).not.toBe(valueKey(b))
    expect(valueKey(a)).toBe(valueKey(a))
    expect(valueKey(1)).not.toBe(valueKey('1'))
    expect(valueKey('eu')).toBe(valueKey('eu'))
  })
})
