import type { BillingCopy } from './account-billing.billing-copy'
import type {
  BillingCardValues,
  BillingPaymentInformation,
  BillingPaymentMethod
} from './account-billing.vue'

export const blankBillingCard = (): BillingCardValues => ({
  holder: '',
  number: '',
  expiry: '',
  code: '',
  country: '',
  default: false
})

const brands: Record<string, string> = { '3': 'American Express', '4': 'Visa', '5': 'Mastercard' }

export const methodFromCard = (card: BillingCardValues, id: string): BillingPaymentMethod => {
  const digits = card.number.replace(/\D/g, '')
  const [month = '', year = ''] = card.expiry.split('/')
  return {
    id,
    holder: card.holder.trim(),
    brand: brands[digits.charAt(0)] ?? 'Card',
    last4: digits.slice(-4),
    expires: `${month} / 20${year}`,
    default: card.default
  }
}

export const informationEmailError = (
  information: BillingPaymentInformation,
  copy: BillingCopy
): string => {
  const email = information.email.trim()
  if (!email) return copy.fieldRequired
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? '' : copy.emailInvalid
}
