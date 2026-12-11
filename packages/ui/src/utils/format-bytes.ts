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

export function formatBytes(value: number, locale = 'en-US'): string {
  if (!Number.isFinite(value)) return ''
  let size = Math.abs(value)
  let step = 0
  while (size >= 1000 && step < BYTE_UNITS.length - 1) {
    size /= 1000
    step += 1
  }
  return unitFormat(locale, BYTE_UNITS[step], step ? 1 : 0).format(Math.sign(value) * size)
}
