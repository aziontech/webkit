import type { SettingsFormProfile } from './settings-form.vue'

export const sampleProfile: SettingsFormProfile = {
  fullName: 'Alex Morgan',
  email: '',
  timezone: 'utc',
  language: 'en',
  productUpdates: true
}

export const profileSourceControls = [
  {
    key: 'github',
    name: 'GitHub',
    href: 'https://github.com/settings/installations',
    icon: 'az az-github',
    connected: true,
    tag: 'Active',
    description:
      'Connected as jane-doe, with access to the acme and jane-doe-personal organizations.',
    action: 'Manage'
  },
  {
    key: 'gitlab',
    name: 'GitLab',
    href: '/settings/credentials?provider=gitlab',
    icon: 'az-color az-gitlab',
    connected: false,
    tag: '',
    description: 'Connect GitLab to build and deploy from its repositories.',
    action: 'Connect'
  },
  {
    key: 'bitbucket',
    name: 'Bitbucket',
    href: '/settings/credentials?provider=bitbucket',
    icon: 'az-color az-bitbucket',
    connected: false,
    tag: '',
    description: 'Connect Bitbucket to build and deploy from its repositories.',
    action: 'Connect'
  }
]

/** The values of the Profile variant's form. */
export interface ProfileAccountForm {
  /** What the account is called across the console. */
  accountName: string
  /** The read-only client ID. */
  clientId: string
  /** The legal entity that owns the account. */
  companyName: string
  /** The owner's tax ID. */
  taxId: string
  /** Invoice recipients, separated by semicolons. */
  billingEmails: string
  /** Postal code of the registered address. */
  postalCode: string
  /** Country option value. */
  country: string
  /** State or region, as typed. */
  state: string
  /** City, as typed. */
  city: string
  /** First address line. */
  address: string
  /** Second address line. */
  apartment: string
  /** Users may sign in with social credentials. */
  allowSocialLogin: boolean
}

/** The validation messages of the Profile variant's required fields. */
export interface ProfileAccountErrors {
  /** Message under Account name. */
  accountName: string
  /** Message under Billing emails. */
  billingEmails: string
}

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
