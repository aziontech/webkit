import type { PaymentCardFormValue } from '@aziontech/ui/payment-card-form'

import type { OnboardingFormCopy } from './account-onboarding-form.onboarding-form-copy'
import type {
  OnboardingFormAddress,
  OnboardingFormBillingPeriod
} from './account-onboarding-form.vue'

/** One organization mark the first step offers. */
export interface Accent {
  value: string
  label: string
  ariaLabel: string
  colors: string[]
}

const ACCENTS: { value: string; key: keyof OnboardingFormCopy; colors: string[] }[] = [
  {
    value: 'orange',
    key: 'accentOrange',
    colors: ['var(--primary)', 'var(--primary)', 'var(--warning)']
  },
  {
    value: 'yellow',
    key: 'accentYellow',
    colors: ['var(--warning)', 'var(--warning)', 'var(--warning-mark)']
  },
  {
    value: 'red',
    key: 'accentRed',
    colors: ['var(--danger)', 'var(--danger)', 'var(--danger-mark)']
  },
  {
    value: 'green',
    key: 'accentGreen',
    colors: ['var(--success)', 'var(--success)', 'var(--success-mark)']
  },
  {
    value: 'blue',
    key: 'accentBlue',
    colors: ['var(--info)', 'var(--info)', 'var(--info-mark)']
  },
  {
    value: 'violet',
    key: 'accentViolet',
    colors: ['var(--chart-series-3)', 'var(--chart-series-3)', 'var(--chart-series-8)']
  },
  {
    value: 'gray',
    key: 'accentGray',
    colors: ['var(--bg-selected)', 'var(--text-muted)', 'var(--text-disabled)']
  }
]

export const accentColorsOf = (value: string) =>
  (ACCENTS.find((item) => item.value === value) ?? ACCENTS[0])?.colors ?? []

export const accentsOf = (copy: OnboardingFormCopy): Accent[] =>
  ACCENTS.map(({ value, key, colors }) => {
    const label = copy[key] as string
    return { value, label, ariaLabel: copy.accentAriaLabel(label), colors }
  })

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
