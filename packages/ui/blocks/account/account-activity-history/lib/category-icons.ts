import type { ActivityHistoryCategory } from '../account-activity-history.vue'

export const categoryIcons: Record<ActivityHistoryCategory, string> = {
  'Sign-in': 'az az-log-in',
  Security: 'az az-shield',
  Deploy: 'az az-cloud-upload',
  Users: 'az az-users',
  Billing: 'az az-credit-card'
}

export const categoryIconOf = (category: string): string =>
  categoryIcons[category as ActivityHistoryCategory] ?? 'az az-tag'
