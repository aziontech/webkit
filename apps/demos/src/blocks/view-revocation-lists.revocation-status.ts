import type { StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'

import type { RevocationListsCopy } from './view-revocation-lists.revocation-lists-copy'
import type { RevocationListStatus } from './view-revocation-lists.vue'

const EXPIRING_WITHIN_DAYS = 7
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

export const statusLabel = (copy: RevocationListsCopy, status: RevocationListStatus) =>
  ({
    Current: copy.statusCurrent,
    'Expiring soon': copy.statusExpiringSoon,
    Expired: copy.statusExpired
  })[status]

export const reasonLabel = (copy: RevocationListsCopy, code: number | null) =>
  code === null ? copy.reasonNone : (copy.reasons[code] ?? copy.reasonCode(code))

export const countLabel = (
  count: number,
  noun: { one: string; other: string },
  format: (value: number) => string = String
) => `${format(count)} ${count === 1 ? noun.one : noun.other}`
