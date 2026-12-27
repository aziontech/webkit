import {
  defaultSourceControls,
  type ProfileAccountForm,
  type ProfileSourceControl
} from './settings-form.profile-account'
import type { SettingsFormProfile } from './settings-form.vue'
import type { GeneralGroupValues } from './settings-form-general-group-card.vue'

export const sampleProfile: SettingsFormProfile = {
  fullName: 'Alex Morgan',
  email: '',
  timezone: 'utc',
  language: 'en',
  productUpdates: true
}

export const sampleGeneralGroup: GeneralGroupValues = { fullName: 'Alex Morgan', language: 'en' }

export const sampleSourceControls: ProfileSourceControl[] = [
  {
    key: 'github',
    name: 'GitHub',
    href: 'https://github.com/settings/installations',
    icon: 'az az-github',
    tag: 'Active',
    description:
      'Connected as jane-doe, with access to the acme and jane-doe-personal organizations.',
    action: 'Manage'
  },
  ...defaultSourceControls.filter((provider) => provider.key !== 'github')
]

export const sampleProfileAccount: ProfileAccountForm = {
  accountName: 'Acme',
  clientId: '9757a',
  companyName: '',
  taxId: '',
  billingEmails: '',
  postalCode: '94105',
  country: 'us',
  state: 'California',
  city: 'San Francisco',
  address: '100 Market Street',
  apartment: 'Suite 400',
  allowSocialLogin: true
}
