import { intlLocale } from '../../../../composables/use-translate'
import { cityName } from '../../date-picker/format'
import { zoneOffsetLabel } from '../date-range'

/** One zone of the selector: its IANA id, the label shown, the offset used to sort, and search words. */
export interface TimeZoneEntry {
  /** IANA zone id, such as America/New_York. */
  zone: string
  /** Offset first, then the city: (UTC−05:00) New York. */
  label: string
  /** Minutes from UTC at the reference instant. */
  offset: number
  /** Extra words the search matches: the id, the zone's long name, its abbreviation and offset forms. */
  keywords: string[]
}

const offsetMinutes = (offsetLabel: string): number => {
  const match = /([+−-])(\d{2}):(\d{2})/.exec(offsetLabel)
  if (!match) return 0
  const minutes = Number(match[2]) * 60 + Number(match[3])
  return match[1] === '+' ? minutes : -minutes
}

const zoneName = (
  zone: string,
  locale: string,
  style: 'long' | 'longGeneric' | 'short',
  reference: Date
): string => {
  try {
    return (
      new Intl.DateTimeFormat(intlLocale(locale), { timeZone: zone, timeZoneName: style })
        .formatToParts(reference)
        .find((part) => part.type === 'timeZoneName')?.value ?? ''
    )
  } catch {
    return ''
  }
}

const offsetKeywords = (minutes: number): string[] => {
  const sign = minutes < 0 ? '-' : '+'
  const absolute = Math.abs(minutes)
  const hours = Math.floor(absolute / 60)
  const rest = absolute % 60
  const short = rest ? `${hours}:${String(rest).padStart(2, '0')}` : String(hours)
  const long = `${String(hours).padStart(2, '0')}:${String(rest).padStart(2, '0')}`
  return [`${sign}${short}`, `${sign}${long}`, `UTC${sign}${short}`, `GMT${sign}${short}`]
}

export const timeZoneEntry = (zone: string, locale: string, reference: Date): TimeZoneEntry => {
  const offsetLabel = zoneOffsetLabel(zone, reference)
  const offset = offsetMinutes(offsetLabel)
  const generic = zoneName(zone, locale, 'longGeneric', reference)
  const abbreviation = zoneName(zone, 'en-US', 'short', reference)
  const utcName = zone === 'UTC' ? zoneName(zone, locale, 'long', reference) : ''
  const city = utcName
    ? utcName.charAt(0).toLocaleUpperCase(locale) + utcName.slice(1)
    : cityName(zone)
  return {
    zone,
    label: `(${offsetLabel}) ${city}`,
    offset,
    keywords: [
      zone,
      ...zone.split('/').map((part) => part.replace(/_/g, ' ')),
      generic,
      ...generic.split(/\s+/),
      abbreviation,
      ...offsetKeywords(offset)
    ].filter(Boolean)
  }
}

export const sortByOffset = (entries: TimeZoneEntry[], locale: string): TimeZoneEntry[] =>
  [...entries].sort((a, b) => a.offset - b.offset || a.label.localeCompare(b.label, locale))
