import type { UsageLimit } from './account-usage.vue'

export const NEAR_LIMIT = 80

export const formatUsage = (value: number, unit: UsageLimit['unit'], locale: string): string => {
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value)
  return unit === 'M' ? `${number}M` : `${number} ${unit}`
}

export const usagePercent = (limit: UsageLimit): number =>
  limit.included > 0 ? Math.round((limit.used / limit.included) * 100) : 0

export const bandAnchor = (key: string): string =>
  `usage-${key.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
