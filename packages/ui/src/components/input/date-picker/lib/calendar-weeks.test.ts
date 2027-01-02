import { describe, expect, it } from 'vitest'

import { addDays, buildWeeks, dayBand } from './calendar-weeks'

describe('calendarWeeks', () => {
  it('bands a range from its start to its end', () => {
    const draft = { start: new Date(2024, 0, 10), end: new Date(2024, 0, 12) }
    expect(dayBand(new Date(2024, 0, 10), 'range', draft)).toBe('start')
    expect(dayBand(new Date(2024, 0, 11), 'range', draft)).toBe('middle')
    expect(dayBand(new Date(2024, 0, 12), 'range', draft)).toBe('end')
    expect(dayBand(new Date(2024, 0, 13), 'range', draft)).toBe('none')
    expect(dayBand(new Date(2024, 0, 10), 'range', { start: draft.start, end: null })).toBe(
      'single'
    )
    expect(dayBand(new Date(2024, 0, 10), 'single', draft.start)).toBe('single')
  })

  it('builds six weeks, or only the weeks of the month when trimmed', () => {
    const today = new Date(2024, 1, 14)
    const weeks = buildWeeks(
      2024,
      1,
      false,
      today,
      () => false,
      () => 'none'
    )
    expect(weeks).toHaveLength(6)
    expect(weeks.flat().filter((day) => day.today)).toHaveLength(1)
    expect(
      buildWeeks(
        2024,
        1,
        true,
        today,
        () => false,
        () => 'none'
      )
    ).toHaveLength(5)
  })

  it('steps days by calendar fields, not by 24 hours (A7-R1-5)', () => {
    // A 25 h day (America/New_York, Nov 1 2026) or a 23 h day (Mar 8 2026) still moves one day;
    // the suite runs in UTC, so this pins the field arithmetic the DST zones rely on.
    expect(addDays(new Date(2026, 10, 1).getTime(), 1)).toEqual(new Date(2026, 10, 2))
    expect(addDays(new Date(2026, 2, 9).getTime(), -1)).toEqual(new Date(2026, 2, 8))
    expect(addDays(new Date(2026, 9, 29).getTime(), 7)).toEqual(new Date(2026, 10, 5))
    expect(addDays(new Date(2026, 10, 1, 23).getTime(), 1)).toEqual(new Date(2026, 10, 2))
  })
})
