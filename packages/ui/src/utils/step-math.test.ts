import { describe, expect, it } from 'vitest'

import { decimalsOf, roundToDecimals } from './step-math'

describe('step-math', () => {
  it('counts decimal places, scientific notation included', () => {
    expect(decimalsOf(5)).toBe(0)
    expect(decimalsOf(0.1)).toBe(1)
    expect(decimalsOf(0.05)).toBe(2)
    expect(decimalsOf(1e-7)).toBe(7)
    expect(decimalsOf(1.5e-7)).toBe(8)
  })

  it('rounds a sum to the decimals of its terms', () => {
    expect(roundToDecimals(0.2 + 0.1, 0.2, 0.1)).toBe(0.3)
    expect(roundToDecimals(0.7 + 0.1, 0.1)).toBe(0.8)
  })
})
