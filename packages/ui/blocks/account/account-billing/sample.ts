import type {
  BillingInvoice,
  BillingPaymentInformation,
  BillingPaymentMethod,
  BillingSubscription,
  BillingUsageMetric
} from './account-billing.vue'

export const sampleUpdatedAt = new Date(Date.UTC(2026, 10, 10, 12))

export const sampleSubscription: BillingSubscription = {
  plan: 'Pro',
  startedAt: new Date(Date.UTC(2023, 0, 25)),
  nextChargeAt: new Date(Date.UTC(2026, 11, 1)),
  nextChargeAmount: 184.2
}

export const sampleUsage: BillingUsageMetric[] = [
  {
    id: 'requests',
    label: 'Application requests',
    description: 'Used this cycle',
    value: '412M of 500M',
    icon: 'az az-applications'
  },
  {
    id: 'storage',
    label: 'Object Storage',
    description: 'Stored now',
    value: '88 GB of 100 GB',
    icon: 'az az-object-storage'
  },
  {
    id: 'compute',
    label: 'Function compute',
    description: 'Used this cycle',
    value: '31.5 of 50 hours',
    icon: 'az az-functions'
  }
]

export const samplePaymentInformation: BillingPaymentInformation = {
  email: 'billing@example.com',
  autoRenewal: true,
  address: '100 Market Street, Suite 400, San Francisco, CA 94105',
  taxId: ''
}

export const samplePaymentMethods: BillingPaymentMethod[] = [
  {
    id: 'pm-1',
    holder: 'Jane Doe',
    brand: 'Mastercard',
    last4: '1702',
    expires: '02 / 2027',
    default: true
  },
  {
    id: 'pm-2',
    holder: 'Acme Inc.',
    brand: 'Visa',
    last4: '4431',
    expires: '11 / 2026',
    default: false
  },
  {
    id: 'pm-3',
    holder: 'John Smith',
    brand: 'American Express',
    last4: '9008',
    expires: '05 / 2028',
    default: false
  }
]

const months = [
  { amount: 184.2, seats: 8 },
  { amount: 171.95, seats: 8 },
  { amount: 168.4, seats: 7 },
  { amount: 159.1, seats: 7 },
  { amount: 162.75, seats: 7 },
  { amount: 148.3, seats: 6 },
  { amount: 139.9, seats: 6 },
  { amount: 131.25, seats: 6 },
  { amount: 126.6, seats: 5 },
  { amount: 118.4, seats: 5 },
  { amount: 104.15, seats: 4 },
  { amount: 96.8, seats: 4 }
]

export const sampleInvoices: BillingInvoice[] = months.map(({ amount, seats }, index) => ({
  id: `INV-A${12401 - index}`,
  number: 132 - index,
  plan: 'Pro',
  cycle: 'monthly',
  seats,
  billedAt: new Date(Date.UTC(2026, 10 - index, 1)),
  amount,
  brand: 'Mastercard',
  paymentMethod: 'Mastercard •••• 1702',
  status: index === 3 ? 'refunded' : 'paid',
  pdfHref: `https://example.com/invoices/INV-A${12401 - index}.pdf`
}))
