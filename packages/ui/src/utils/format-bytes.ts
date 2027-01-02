import { intlLocale } from '../composables/use-translate'

export type ByteUnit = 'byte' | 'kilobyte' | 'megabyte' | 'gigabyte' | 'terabyte' | 'petabyte'

const BYTE_UNITS: readonly ByteUnit[] = [
  'byte',
  'kilobyte',
  'megabyte',
  'gigabyte',
  'terabyte',
  'petabyte'
]

const formats = new Map<string, Intl.NumberFormat>()

const unitFormat = (locale: string, unit: ByteUnit, digits: number): Intl.NumberFormat => {
  const id = `${locale}|${unit}|${digits}`
  let format = formats.get(id)
  if (!format) {
    format = new Intl.NumberFormat(intlLocale(locale), {
      style: 'unit',
      unit,
      unitDisplay: 'short',
      maximumFractionDigits: digits
    })
    formats.set(id, format)
  }
  return format
}

const byteSymbols = new Map<string, string>()

const byteSymbol = (locale: string): string => {
  let symbol = byteSymbols.get(locale)
  if (symbol === undefined) {
    const narrow = new Intl.NumberFormat(intlLocale(locale), {
      style: 'unit',
      unit: 'byte',
      unitDisplay: 'narrow'
    })
    symbol = narrow.formatToParts(1).find((part) => part.type === 'unit')?.value ?? 'B'
    byteSymbols.set(locale, symbol)
  }
  return symbol
}

const formatWholeBytes = (value: number, locale: string): string =>
  unitFormat(locale, 'kilobyte', 0)
    .formatToParts(value)
    .map((part) => (part.type === 'unit' ? byteSymbol(locale) : part.value))
    .join('')

export function formatBytes(value: number, locale = 'en-US'): string {
  if (!Number.isFinite(value)) return ''
  let size = Math.abs(value)
  let step = 0
  while (size >= 1000 && step < BYTE_UNITS.length - 1) {
    size /= 1000
    step += 1
  }
  const signed = Math.sign(value) * size
  if (step === 0) return formatWholeBytes(signed, locale)
  return unitFormat(locale, BYTE_UNITS[step], 1).format(signed)
}
