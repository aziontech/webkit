import { afterEach, describe, expect, it, vi } from 'vitest'

import { matchesApplied } from './applied-filter'

describe('appliedFilter', () => {
  afterEach(() => vi.useRealTimers())

  it('starts the three-month period on the last day of a shorter month', () => {
    vi.useFakeTimers({ now: new Date(2026, 4, 31, 12), toFake: ['Date'] })
    expect(matchesApplied(new Date(2026, 1, 28, 13), 'within', '3m')).toBe(true)
    expect(matchesApplied(new Date(2026, 1, 28, 11), 'within', '3m')).toBe(false)
  })
})
