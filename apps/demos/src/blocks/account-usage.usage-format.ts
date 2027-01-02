import type { UseLocaleReturn } from '@aziontech/ui/use-locale'

import type { UsageLimit } from './account-usage.vue'

export const NEAR_LIMIT = 80

export const formatUsage = (
  value: number,
  unit: UsageLimit['unit'],
  formatNumber: UseLocaleReturn['formatNumber']
): string => {
  const number = formatNumber(value, { maximumFractionDigits: 2 })
  return unit === 'M' ? `${number}M` : `${number} ${unit}`
}

export const usagePercent = (limit: UsageLimit): number =>
  limit.included > 0 ? Math.round((limit.used / limit.included) * 100) : 0

export const bandAnchor = (key: string): string =>
  `usage-${key.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
