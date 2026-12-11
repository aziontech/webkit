import type { UsageLimit } from './account-usage.vue'

export const NEAR_LIMIT = 80

const usageNumber = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })

export const formatUsage = (value: number, unit: UsageLimit['unit']): string =>
  unit === 'M' ? `${usageNumber.format(value)}M` : `${usageNumber.format(value)} ${unit}`

export const usagePercent = (limit: UsageLimit): number =>
  limit.included > 0 ? Math.round((limit.used / limit.included) * 100) : 0
