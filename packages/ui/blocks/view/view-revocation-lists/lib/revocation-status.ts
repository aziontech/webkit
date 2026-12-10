import type { StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'

import type { RevocationListStatus } from '../view-revocation-lists.vue'

export const EXPIRING_WITHIN_DAYS = 7
const DAY = 86_400_000

export const daysUntil = (date: Date, now: number) => Math.floor((date.getTime() - now) / DAY)

export const revocationStatus = (nextUpdate: Date | null, now: number): RevocationListStatus => {
  if (!nextUpdate) return 'Current'
  const days = daysUntil(nextUpdate, now)
  if (days < 0) return 'Expired'
  return days <= EXPIRING_WITHIN_DAYS ? 'Expiring soon' : 'Current'
}

export const STATUS_SEVERITY: Record<RevocationListStatus, StatusIndicatorSeverity> = {
  Current: 'success',
  'Expiring soon': 'warning',
  Expired: 'danger'
}

export const STATUS_OPTIONS: RevocationListStatus[] = ['Current', 'Expiring soon', 'Expired']

const REASONS: Record<number, string> = {
  0: 'Unspecified',
  1: 'Key compromise',
  2: 'CA compromise',
  3: 'Affiliation changed',
  4: 'Superseded',
  5: 'Cessation of operation',
  6: 'Certificate hold',
  8: 'Removed from list',
  9: 'Privilege withdrawn',
  10: 'Attribute authority compromise'
}

export const reasonLabel = (code: number | null) =>
  code === null ? 'No reason given' : (REASONS[code] ?? `Reason code ${code}`)

export const countLabel = (
  count: number,
  one: string,
  other: string,
  format: (value: number) => string = String
) => `${format(count)} ${count === 1 ? one : other}`
