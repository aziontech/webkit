import { describe, expect, it } from 'vitest'

import { sortByOffset, timeZoneEntry } from './time-zone-label'

const JANUARY = new Date('2026-01-15T12:00:00Z')

describe('timeZoneLabel', () => {
  describe('timeZoneEntry', () => {
    it('puts the offset first with a real minus sign and no nested parentheses', () => {
      const entry = timeZoneEntry('America/New_York', 'en-US', JANUARY)
      expect(entry.label).toBe('(UTC−05:00) New York')
      expect(entry.offset).toBe(-300)
      expect(entry.keywords).toEqual(expect.arrayContaining(['Eastern Time', 'EST', '-5', 'UTC-5']))
    })

    it('names UTC in the locale and sorts zones by offset', () => {
      expect(timeZoneEntry('UTC', 'pt-BR', JANUARY).label).toMatch(
        /^\(UTC\+00:00\) \S.*Coordenado$/
      )
      const sorted = sortByOffset(
        ['Asia/Tokyo', 'UTC', 'America/New_York'].map((zone) =>
          timeZoneEntry(zone, 'en-US', JANUARY)
        ),
        'en-US'
      ).map((entry) => entry.zone)
      expect(sorted).toEqual(['America/New_York', 'UTC', 'Asia/Tokyo'])
    })
  })
})
