import type { TagSeverity } from '@aziontech/ui/tag'

import type { BillingCopy } from './account-billing.billing-copy'
import type {
  BillingCycle,
  BillingInvoiceStatus,
  BillingPaymentMethod
} from './account-billing.vue'

export const formatAmount = (
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string,
  value: number
): string => formatNumber(value, { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export const formatUpdatedAt = (
  formatDate: (value: Date, options?: Intl.DateTimeFormatOptions) => string,
  value: Date
): string =>
  formatDate(value, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC',
    timeZoneName: 'short'
  })

export const methodLabel = (method: BillingPaymentMethod): string =>
  `${method.brand} •••• ${method.last4}`

export const statusSeverity = (status: BillingInvoiceStatus): TagSeverity =>
  ({ paid: 'success', refunded: 'neutral', overdue: 'danger' } as const)[status] ?? 'neutral'

export const statusLabel = (copy: BillingCopy, status: BillingInvoiceStatus): string =>
  ({ paid: copy.statusPaid, refunded: copy.statusRefunded, overdue: copy.statusOverdue })[status] ??
  status

export const cycleLabel = (copy: BillingCopy, cycle: BillingCycle): string =>
  ({ monthly: copy.cycleMonthly, yearly: copy.cycleYearly })[cycle] ?? cycle
