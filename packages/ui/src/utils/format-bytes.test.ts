import { describe, expect, it } from 'vitest'

import { formatBytes } from './format-bytes'

describe('formatBytes', () => {
  it('steps through the decimal byte units with one decimal', () => {
    expect(formatBytes(512)).toBe('512 B')
    expect(formatBytes(1500)).toBe('1.5 kB')
    expect(formatBytes(8_703_777_359)).toBe('8.7 GB')
    expect(formatBytes(2.5e15)).toBe('2.5 PB')
  })

  it('writes a value under a kilobyte with the short byte symbol, like the larger units', () => {
    expect(formatBytes(0)).toBe('0 B')
    expect(formatBytes(-3)).toBe('-3 B')
    expect(formatBytes(0, 'pt-BR')).toBe('0 B')
    expect(formatBytes(512, 'es')).toBe('512 B')
  })

  it('stops at petabytes and keeps the sign', () => {
    expect(formatBytes(3e18)).toBe('3,000 PB')
    expect(formatBytes(-1500)).toBe('-1.5 kB')
  })

  it('formats in the given locale and returns nothing for a value that is not finite', () => {
    expect(formatBytes(1500, 'pt-BR')).toBe('1,5 kB')
    expect(formatBytes(Number.NaN)).toBe('')
  })
})
