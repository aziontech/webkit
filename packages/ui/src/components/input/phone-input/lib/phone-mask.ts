import type { PhoneInputCountry } from './country-data'

export function stripToDigits(input: string): string {
  return input.replace(/\D/g, '')
}

/** Countries whose national significant number may itself start with 0, so a leading 0 there is not a trunk prefix. */
const ZERO_LEADING = new Set(['CG', 'CI', 'GA', 'IT', 'SM', 'VA'])

/**
 * The digits of `raw` as a national significant number: a leading `+` or `00` followed by the
 * country's dial code, then one trunk `0`, are dropped (`+44 7911 123456`, `0044…` and
 * `07911 123456` all give `7911123456` for the United Kingdom).
 */
export function nationalDigits(country: PhoneInputCountry, raw: string): string {
  const all = stripToDigits(raw)
  const dial = stripToDigits(country.dialCode)
  let start = 0
  if (raw.trimStart().startsWith('+') && all.startsWith(dial)) start = dial.length
  else if (all.startsWith(`00${dial}`)) start = dial.length + 2
  if (all[start] === '0' && !ZERO_LEADING.has(country.code)) start += 1
  return all.slice(start)
}

/** The index in `text` just after its `count`-th digit (0 when `count` is 0). */
export function caretAfterDigits(text: string, count: number): number {
  if (count <= 0) return 0
  let seen = 0
  for (let index = 0; index < text.length; index += 1) {
    if (/\d/.test(text[index] ?? '')) seen += 1
    if (seen === count) return index + 1
  }
  return text.length
}

/** The index of the last digit of `text` before `caret`, or -1. */
export function lastDigitBefore(text: string, caret: number): number {
  for (let index = caret - 1; index >= 0; index -= 1) if (/\d/.test(text[index] ?? '')) return index
  return -1
}

function applyMask(digits: string, mask: string): string {
  let result = ''
  let i = 0
  for (const ch of mask) {
    if (i >= digits.length) break
    if (ch === '#') {
      result += digits[i]
      i += 1
    } else {
      result += ch
    }
  }
  return result
}

function slotCount(mask: string): number {
  let n = 0
  for (const ch of mask) if (ch === '#') n += 1
  return n
}

export function masksOf(country: PhoneInputCountry): string[] {
  const masks = Array.isArray(country.mask) ? country.mask : [country.mask]
  return [...masks].sort((a, b) => slotCount(a) - slotCount(b))
}

export function maxDigits(country: PhoneInputCountry): number {
  const masks = masksOf(country)
  return slotCount(masks[masks.length - 1])
}

function maskFor(country: PhoneInputCountry, digits: string): string {
  const masks = masksOf(country)
  return masks.find((mask) => slotCount(mask) >= digits.length) ?? masks[masks.length - 1]
}

export function formatNational(country: PhoneInputCountry, digits: string): string {
  return applyMask(digits, maskFor(country, digits))
}

export function isComplete(country: PhoneInputCountry, digits: string): boolean {
  return masksOf(country).some((mask) => slotCount(mask) === digits.length)
}
