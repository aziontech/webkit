import { describe, expect, it } from 'vitest'

import { formatTimezoneLabel, formatValueLabel, localTimezone } from './format'

describe('format', () => {
  const range = { start: new Date(2026, 9, 3), end: new Date(2026, 9, 9, 23, 59) }

  it.each([
    ['en-US', 'Oct 3 – 9'],
    ['pt-BR', '3 – 9 de out.'],
    ['es', '3 – 9 oct']
  ])('prints a same-month range in the order of %s (A7-R1-8)', (locale, expected) => {
    expect(formatValueLabel(range, 'range', '', locale)).toBe(expected)
  })

  it('labels a zone the same way when the local zone is passed in (A7-R1-9)', () => {
    const local = localTimezone()
    expect(formatTimezoneLabel(local, 'Local', local)).toBe(formatTimezoneLabel(local, 'Local'))
    expect(formatTimezoneLabel('Asia/Tokyo', 'Local', 'UTC')).toBe('Tokyo (UTC +09:00)')
  })
})
