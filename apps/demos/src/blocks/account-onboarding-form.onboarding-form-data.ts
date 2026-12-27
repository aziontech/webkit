import type { PaymentCardFormValue } from '@aziontech/ui/payment-card-form'
import type { SelectOptionItem } from '@aziontech/ui/select'

import type { OnboardingFormCopy } from './account-onboarding-form.onboarding-form-copy'
import type {
  OnboardingFormAccount,
  OnboardingFormAddress,
  OnboardingFormBillingPeriod
} from './account-onboarding-form.vue'

/** One organization mark the first step offers. */
export interface Accent {
  value: string
  label: string
  color: string
  colors: string[]
}

const ACCENTS: {
  value: string
  key: keyof OnboardingFormCopy
  color: string
  colors: string[]
}[] = [
  {
    value: 'orange',
    key: 'accentOrange',
    color: 'var(--primary)',
    colors: ['var(--primary)', 'var(--primary)', 'var(--warning)']
  },
  {
    value: 'yellow',
    key: 'accentYellow',
    color: 'var(--warning-mark)',
    colors: ['var(--warning)', 'var(--warning)', 'var(--warning-mark)']
  },
  {
    value: 'red',
    key: 'accentRed',
    color: 'var(--danger-mark)',
    colors: ['var(--danger)', 'var(--danger)', 'var(--danger-mark)']
  },
  {
    value: 'green',
    key: 'accentGreen',
    color: 'var(--success-mark)',
    colors: ['var(--success)', 'var(--success)', 'var(--success-mark)']
  },
  {
    value: 'blue',
    key: 'accentBlue',
    color: 'var(--info-mark)',
    colors: ['var(--info)', 'var(--info)', 'var(--info-mark)']
  },
  {
    value: 'violet',
    key: 'accentViolet',
    color: 'var(--chart-series-3)',
    colors: ['var(--chart-series-3)', 'var(--chart-series-3)', 'var(--chart-series-8)']
  },
  {
    value: 'gray',
    key: 'accentGray',
    color: 'var(--text-muted)',
    colors: ['var(--bg-selected)', 'var(--text-muted)', 'var(--text-disabled)']
  }
]

export const accentColorsOf = (value: string) =>
  (ACCENTS.find((item) => item.value === value) ?? ACCENTS[0])?.colors ?? []

export const accentsOf = (copy: OnboardingFormCopy): Accent[] =>
  ACCENTS.map(({ value, key, color, colors }) => ({
    value,
    label: copy[key] as string,
    color,
    colors
  }))

export const accountInitials = (name: string) => {
  const words = String(name ?? '')
    .trim()
    .split(/\s+/)
    .filter((word) => /^[\p{L}\p{N}]/u.test(word))
  const [first = '', second] = words
  if (second) return (first.charAt(0) + second.charAt(0)).toUpperCase()
  return first.slice(0, 2).toUpperCase()
}

export const pricingLinksOf = (copy: OnboardingFormCopy) => [
  { label: copy.learnPricing, href: 'https://example.com/pricing' },
  { label: copy.comparePlans, href: 'https://example.com/pricing#comparison' }
]

export const periodsOf = (
  copy: OnboardingFormCopy
): { value: OnboardingFormBillingPeriod; label: string }[] => [
  { value: 'monthly', label: copy.monthly },
  { value: 'yearly', label: copy.yearly }
]

export const blankAddress: OnboardingFormAddress = {
  country: undefined,
  postalCode: '',
  state: undefined,
  city: undefined,
  line1: '',
  line2: ''
}

export const blankAccount: OnboardingFormAccount = {
  email: '',
  address: blankAddress,
  cardLast4: ''
}

export const blankCard = (): PaymentCardFormValue => ({
  number: '',
  expiry: '',
  code: '',
  holder: '',
  country: ''
})

export const usageOptionsOf = (copy: OnboardingFormCopy) => [
  { value: 'personal', label: copy.usagePersonal },
  { value: 'work', label: copy.usageWork },
  { value: 'study', label: copy.usageStudy }
]

export const roleOptionsOf = (copy: OnboardingFormCopy) => [
  { value: 'software_developer', label: copy.roleSoftwareDeveloper },
  { value: 'devops_engineer', label: copy.roleDevopsEngineer },
  { value: 'infrastructure_analyst', label: copy.roleInfrastructureAnalyst },
  { value: 'network_engineer', label: copy.roleNetworkEngineer },
  { value: 'security_specialist', label: copy.roleSecuritySpecialist },
  { value: 'data_engineer', label: copy.roleDataEngineer },
  { value: 'ai_ml_engineer', label: copy.roleAiMlEngineer },
  { value: 'iot_engineer', label: copy.roleIotEngineer },
  { value: 'team_lead', label: copy.roleTeamLead },
  { value: 'other', label: copy.roleOther }
]

/** One step of the onboarding card. */
export interface OnboardingStep {
  id: 'organization' | 'plan' | 'profile'
  title: string
  description: string
}

export const onboardingStepsOf = (
  copy: OnboardingFormCopy
): [OnboardingStep, OnboardingStep, OnboardingStep] => [
  {
    id: 'organization',
    title: copy.organizationStepTitle,
    description: copy.organizationStepDescription
  },
  { id: 'plan', title: copy.planStepTitle, description: copy.planStepDescription },
  { id: 'profile', title: copy.profileStepTitle, description: copy.profileStepDescription }
]

export const countryOptions: SelectOptionItem[] = [
  { value: 'Brazil', label: 'Brazil' },
  { value: 'Canada', label: 'Canada' },
  { value: 'Germany', label: 'Germany' },
  { value: 'Japan', label: 'Japan' },
  { value: 'United Kingdom', label: 'United Kingdom' },
  { value: 'United States', label: 'United States' }
]

export const stateOptions: SelectOptionItem[] = [
  { value: 'California', label: 'California' },
  { value: 'New York', label: 'New York' },
  { value: 'Texas', label: 'Texas' },
  { value: 'Washington', label: 'Washington' }
]

export const cityOptions: SelectOptionItem[] = [
  { value: 'Los Angeles', label: 'Los Angeles' },
  { value: 'San Diego', label: 'San Diego' },
  { value: 'San Francisco', label: 'San Francisco' }
]
