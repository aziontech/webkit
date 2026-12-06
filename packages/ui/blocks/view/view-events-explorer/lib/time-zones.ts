export const defaultTimeZones = [
  'UTC',
  'America/Sao_Paulo',
  'America/New_York',
  'Europe/Lisbon',
  'Asia/Tokyo'
]

export const zoneLabel = (zone: string, at: Date = new Date()) => {
  const offset =
    new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'longOffset' })
      .formatToParts(at)
      .find((part) => part.type === 'timeZoneName')
      ?.value.replace('GMT', 'UTC')
      .replace('-', '−') ?? zone
  const utcOffset = offset === 'UTC' ? 'UTC+00:00' : offset
  if (!zone.includes('/')) return utcOffset
  const city = zone.split('/').at(-1)?.replace(/_/g, ' ') ?? zone
  return `${utcOffset} · ${city}`
}
