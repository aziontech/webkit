import type { PhoneInputCountry } from './country-data'

export function stripToDigits(input: string): string {
  return input.replace(/\D/g, '')
}

const ZERO_LEADING = new Set(['CG', 'CI', 'GA', 'IT', 'SM', 'VA'])

const MAIN_COUNTRIES = new Set(['US', 'GB', 'RU', 'FI', 'RE', 'CW'])

const hasPlus = (raw: string) => /^[\s(]*\+/.test(raw)

export function countryOfPasted(
  raw: string,
  current: PhoneInputCountry,
  countries: PhoneInputCountry[]
): PhoneInputCountry | undefined {
  const all = stripToDigits(raw)
  const digits = hasPlus(raw) ? all : all.startsWith('00') ? all.slice(2) : ''
  if (!digits) return current
  const dialLength = (country: PhoneInputCountry) => stripToDigits(country.dialCode).length
  const matches = countries.filter(
    (country) => dialLength(country) && digits.startsWith(stripToDigits(country.dialCode))
  )
  const longest = Math.max(...matches.map(dialLength))
  const same = matches.filter((country) => dialLength(country) === longest)
  return (
    same.find((country) => country.code === current.code) ??
    same.find((country) => MAIN_COUNTRIES.has(country.code)) ??
    same[0]
  )
}

export function isPastedText(event: Event): boolean {
  if (!(event instanceof InputEvent)) return true
  return !/^(delete|history|insertComposition)/.test(event.inputType) && event.data?.length !== 1
}

export function nationalDigits(country: PhoneInputCountry, raw: string): string {
  const all = stripToDigits(raw)
  const dial = stripToDigits(country.dialCode)
  let start = 0
  if (hasPlus(raw) && all.startsWith(dial)) start = dial.length
  else if (all.startsWith(`00${dial}`)) start = dial.length + 2
  else if (dial === '1' && all.length === 11 && all.startsWith('1')) start = 1
  if (all[start] === '0' && !ZERO_LEADING.has(country.code)) start += 1
  return all.slice(start)
}

export function caretAfterDigits(text: string, count: number): number {
  if (count <= 0) return 0
  let seen = 0
  for (let index = 0; index < text.length; index += 1) {
    if (/\d/.test(text[index] ?? '')) seen += 1
    if (seen === count) return index + 1
  }
  return text.length
}

function lastDigitBefore(text: string, caret: number): number {
  for (let index = caret - 1; index >= 0; index -= 1) if (/\d/.test(text[index] ?? '')) return index
  return -1
}

function firstDigitFrom(text: string, caret: number): number {
  for (let index = caret; index < text.length; index += 1)
    if (/\d/.test(text[index] ?? '')) return index
  return -1
}

export function deletePastLiteral(
  event: Event,
  raw: string,
  caret: number,
  digits: string
): [string, number] {
  if (!(event instanceof InputEvent) || stripToDigits(raw) !== digits) return [raw, caret]
  const back = event.inputType === 'deleteContentBackward'
  const forward = event.inputType === 'deleteContentForward'
  const at = back ? lastDigitBefore(raw, caret) : forward ? firstDigitFrom(raw, caret) : -1
  return at < 0 ? [raw, caret] : [raw.slice(0, at) + raw.slice(at + 1), back ? at : caret]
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
