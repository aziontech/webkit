import type {
  BillingCardValues,
  BillingPaymentInformation,
  BillingPaymentMethod
} from './account-billing.vue'

export type BillingCardField = 'holder' | 'number' | 'expiry' | 'code'

export const billingCardFields: BillingCardField[] = ['holder', 'number', 'expiry', 'code']

export const blankBillingCard = (): BillingCardValues => ({
  holder: '',
  number: '',
  expiry: '',
  code: '',
  default: false
})

const REQUIRED = 'This field is required.'

const cardRules: Record<BillingCardField, { pattern: RegExp; message: string }> = {
  holder: { pattern: /\S/, message: REQUIRED },
  number: {
    pattern: /^\d{12,19}$/,
    message: 'Enter the 12 to 19 digits on the front of the card.'
  },
  expiry: { pattern: /^(0[1-9]|1[0-2])\/\d{2}$/, message: 'Enter the month and year as MM/YY.' },
  code: { pattern: /^\d{3,4}$/, message: 'Enter the 3 or 4 digits on the back of the card.' }
}

const compact = (field: BillingCardField, value: string) =>
  field === 'holder' ? value.trim() : value.replace(/[\s-]/g, '')

export const billingCardErrors = (card: BillingCardValues): Record<BillingCardField, string> => {
  const entries = billingCardFields.map((field) => {
    const value = compact(field, card[field])
    if (!value) return [field, REQUIRED]
    return [field, cardRules[field].pattern.test(value) ? '' : cardRules[field].message]
  })
  return Object.fromEntries(entries) as Record<BillingCardField, string>
}

const brands: Record<string, string> = { '3': 'American Express', '4': 'Visa', '5': 'Mastercard' }

export const methodFromCard = (card: BillingCardValues, id: string): BillingPaymentMethod => {
  const digits = compact('number', card.number)
  const [month, year] = compact('expiry', card.expiry).split('/')
  return {
    id,
    holder: card.holder.trim(),
    brand: brands[digits[0]] ?? 'Card',
    last4: digits.slice(-4),
    expires: `${month} / 20${year}`,
    default: card.default
  }
}

export const informationEmailError = (information: BillingPaymentInformation): string => {
  const email = information.email.trim()
  if (!email) return REQUIRED
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ? ''
    : 'Enter an email address, like m@example.com.'
}
