import { cached, intlLocale } from '../../../../composables/use-translate'

export type SampleDateStyle = 'weekday' | 'day' | 'date' | 'stamp' | 'long-stamp' | 'clock'

const DATE_OPTIONS: Record<SampleDateStyle, Intl.DateTimeFormatOptions> = {
  weekday: { weekday: 'short' },
  day: { month: 'short', day: 'numeric' },
  date: { month: 'short', day: 'numeric', year: 'numeric' },
  stamp: {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  },
  'long-stamp': {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  },
  clock: {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23'
  }
}

export const formatSampleDate = (locale: string, at: number, style: SampleDateStyle): string => {
  const options = { ...DATE_OPTIONS[style], timeZone: 'UTC' }
  return cached(
    'sample-date',
    locale,
    options,
    () => new Intl.DateTimeFormat(intlLocale(locale), options)
  ).format(at)
}

export const formatSampleAgo = (
  locale: string,
  value: number,
  unit: Intl.RelativeTimeFormatUnit,
  style: Intl.RelativeTimeFormatStyle = 'long'
): string => {
  const options = { style }
  return cached(
    'sample-ago',
    locale,
    options,
    () => new Intl.RelativeTimeFormat(intlLocale(locale), options)
  ).format(-value, unit)
}
