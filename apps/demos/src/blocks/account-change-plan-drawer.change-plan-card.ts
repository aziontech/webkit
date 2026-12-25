import type { ChangePlanDrawerCopy } from './account-change-plan-drawer.change-plan-drawer-copy'
import type {
  ChangePlanDrawerAddress,
  ChangePlanDrawerCard
} from './account-change-plan-drawer.vue'

/** The ids of the card-on-file button and the terms checkbox. */
export type CardFormIds = Record<'change' | 'terms', string>

export const cardFormIdsOf = (prefix: string): CardFormIds => ({
  change: `${prefix}-card-change`,
  terms: `${prefix}-terms`
})

export const blankCard = (): ChangePlanDrawerCard => ({
  number: '',
  expiry: '',
  code: '',
  holder: '',
  country: ''
})

export const blankAddress = (): ChangePlanDrawerAddress => ({
  country: undefined,
  postalCode: '',
  state: undefined,
  city: undefined,
  line1: '',
  line2: ''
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
