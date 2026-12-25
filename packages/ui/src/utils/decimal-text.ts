import { cached, intlLocale } from '../composables/use-translate'

const commaIsDecimal = (locale: string): boolean =>
  cached(
    'number',
    locale,
    { minimumFractionDigits: 1 },
    () => new Intl.NumberFormat(intlLocale(locale), { minimumFractionDigits: 1 })
  )
    .format(1.5)
    .includes(',')

export function parseDecimal(text: string, locale: string): number {
  const value = text.trim()
  if (!/^-?\d*,\d+$/.test(value)) return Number(value)
  const grouped = /^-?[1-9]\d{0,2},\d{3}$/.test(value)
  return grouped && !commaIsDecimal(locale) ? Number.NaN : Number(value.replace(',', '.'))
}
