import type { ChangePlanDrawerCopy } from './account-change-plan-drawer.change-plan-drawer-copy'
import type {
  ChangePlanDrawerAddress,
  ChangePlanDrawerCard
} from './account-change-plan-drawer.vue'

/** A field of the card form. */
export type CardField = 'holder' | 'number' | 'expiry' | 'code'

/** The ids of the card form, the card-on-file button and the terms checkbox. */
export type CardFormIds = Record<CardField | 'country' | 'change' | 'terms', string>

export const cardFields: CardField[] = ['holder', 'number', 'expiry', 'code']

export const cardFormIdsOf = (prefix: string): CardFormIds => ({
  holder: `${prefix}-card-holder`,
  number: `${prefix}-card-number`,
  expiry: `${prefix}-card-expiry`,
  code: `${prefix}-card-code`,
  country: `${prefix}-card-country`,
  change: `${prefix}-card-change`,
  terms: `${prefix}-terms`
})

export const blankCard = (): ChangePlanDrawerCard => ({
  holder: '',
  country: undefined,
  number: '',
  expiry: '',
  code: ''
})

export const blankAddress = (): ChangePlanDrawerAddress => ({
  country: undefined,
  postalCode: '',
  state: undefined,
  city: undefined,
  line1: '',
  line2: ''
})

const numberError = (number: string, copy: ChangePlanDrawerCopy): string => {
  const digits = number.replace(/\D/g, '')
  if (!digits) return copy.required
  return digits.length >= 12 && digits.length <= 19 ? '' : copy.numberInvalid
}

const expiryError = (expiry: string, copy: ChangePlanDrawerCopy): string => {
  if (!expiry.trim()) return copy.required
  return /^(0[1-9]|1[0-2])\s*\/\s*\d{2}$/.test(expiry.trim()) ? '' : copy.expiryInvalid
}

const codeError = (value: string, copy: ChangePlanDrawerCopy): string => {
  const code = value.trim()
  if (!code) return copy.required
  return /^\d{3,4}$/.test(code) ? '' : copy.codeInvalid
}

export const cardErrorsOf = (
  card: ChangePlanDrawerCard,
  copy: ChangePlanDrawerCopy
): Record<CardField, string> => ({
  holder: card.holder.trim() ? '' : copy.required,
  number: numberError(card.number, copy),
  expiry: expiryError(card.expiry, copy),
  code: codeError(card.code, copy)
})

export const billingPeriodsOf = (copy: ChangePlanDrawerCopy) => [
  { value: 'monthly' as const, label: copy.monthly },
  { value: 'yearly' as const, label: copy.yearly }
]

export const addressOptionsOf = (copy: ChangePlanDrawerCopy) => ({
  countries: [
    { value: 'Brazil', label: copy.countryBrazil },
    { value: 'Canada', label: copy.countryCanada },
    { value: 'Germany', label: copy.countryGermany },
    { value: 'Japan', label: copy.countryJapan },
    { value: 'United Kingdom', label: copy.countryUnitedKingdom },
    { value: 'United States', label: copy.countryUnitedStates }
  ],
  states: [
    { value: 'California', label: copy.stateCalifornia },
    { value: 'New York', label: copy.stateNewYork },
    { value: 'Texas', label: copy.stateTexas },
    { value: 'Washington', label: copy.stateWashington }
  ],
  cities: [
    { value: 'Los Angeles', label: copy.cityLosAngeles },
    { value: 'San Diego', label: copy.citySanDiego },
    { value: 'San Francisco', label: copy.citySanFrancisco }
  ]
})
