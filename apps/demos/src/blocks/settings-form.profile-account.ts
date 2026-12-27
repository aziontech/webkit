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

/** A source-control provider listed in the Profile variant. */
export interface ProfileSourceControl {
  /** Stable key. */
  key: string
  /** Provider name. */
  name: string
  /** Where its action goes; a full URL opens in a new tab. */
  href: string
  /** Icon classes of the provider. */
  icon: string
  /** Status beside the name when connected, such as Active; empty for none. */
  tag: string
  /** What the connection gives access to, or what connecting it does. */
  description: string
  /** Label of the action, such as Connect or Manage. */
  action: string
}

export const blankProfileAccount: ProfileAccountForm = {
  accountName: '',
  clientId: '',
  companyName: '',
  taxId: '',
  billingEmails: '',
  postalCode: '',
  country: '',
  state: '',
  city: '',
  address: '',
  apartment: '',
  allowSocialLogin: false
}

export const defaultSourceControls: ProfileSourceControl[] = [
  {
    key: 'github',
    name: 'GitHub',
    href: '/settings/credentials?provider=github',
    icon: 'az az-github',
    tag: '',
    description: 'Connect GitHub to build and deploy from its repositories.',
    action: 'Connect'
  },
  {
    key: 'gitlab',
    name: 'GitLab',
    href: '/settings/credentials?provider=gitlab',
    icon: 'az-color az-gitlab',
    tag: '',
    description: 'Connect GitLab to build and deploy from its repositories.',
    action: 'Connect'
  },
  {
    key: 'bitbucket',
    name: 'Bitbucket',
    href: '/settings/credentials?provider=bitbucket',
    icon: 'az-color az-bitbucket',
    tag: '',
    description: 'Connect Bitbucket to build and deploy from its repositories.',
    action: 'Connect'
  }
]
