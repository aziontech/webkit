export const FORM_COPY = {
  save: 'Save',
  discard: 'Discard',
  retry: 'Try again',
  fieldRequired: 'This field is required.',

  title: 'Profile',
  description: 'Define and manage personal account preferences.',
  profileSettings: 'Profile settings',
  general: 'General',
  fullName: 'Full name',
  fullNameDescription: 'The name shown across your account.',
  email: 'Email',
  emailDescription: 'Used for sign-in and notifications.',
  emailInvalid: 'Enter a valid email address.',
  preferences: 'Preferences',
  timezone: 'Timezone',
  timezoneDescription: 'Times across the app are shown in this zone.',
  timezoneUtc: 'Coordinated Universal Time (UTC)',
  timezoneLosAngeles: 'Pacific Time (Los Angeles)',
  timezoneDenver: 'Mountain Time (Denver)',
  timezoneChicago: 'Central Time (Chicago)',
  timezoneNewYork: 'Eastern Time (New York)',
  timezoneSaoPaulo: 'Brasília Time (São Paulo)',
  timezoneBuenosAires: 'Argentina Time (Buenos Aires)',
  timezoneLondon: 'Greenwich Mean Time (London)',
  timezoneBerlin: 'Central European Time (Berlin)',
  timezoneKolkata: 'India Standard Time (Kolkata)',
  timezoneSingapore: 'Singapore Time (Singapore)',
  timezoneTokyo: 'Japan Standard Time (Tokyo)',
  timezoneSydney: 'Australian Eastern Time (Sydney)',
  language: 'Language',
  languageDescription: 'The interface language.',
  notifications: 'Notifications',
  productUpdates: 'Product updates',
  productUpdatesDescription: 'Occasional emails about new features and changes.',
  securityAlerts: 'Security alerts',
  securityAlertsDescription: 'Emails when a sign-in or key change is detected.',
  profileSaved: 'Profile saved.',
  profileNotSaved: "The profile wasn't saved.",

  generalSaved: 'General settings saved.',
  generalNotSaved: "The general settings weren't saved.",
  notificationsSaved: 'Notification settings saved.',
  notificationsNotSaved: "The notification settings weren't saved.",

  previewToolbar: 'Preview Toolbar',
  previewToolbarNote:
    'Enable the Preview Toolbar on your deployments. To use the toolbar in production, team members need the browser extension or must enable the toolbar for that domain in the toolbar menu.',
  preproductionDeployments: 'Pre-production deployments',
  productionDeployments: 'Production deployments',
  toolbarTeamDefault: 'Team default',
  toolbarEnabled: 'Enabled',
  toolbarDisabled: 'Disabled',
  previewToolbarLearnMore: 'Learn more about the Preview Toolbar',
  previewToolbarSaved: 'Preview Toolbar saved.',
  previewToolbarNotSaved: "The Preview Toolbar settings weren't saved.",

  deploymentProtection: 'Deployment Protection',
  deploymentProtectionNote:
    'Control who can access your deployments. Standard protection challenges every visitor before a deployment loads; shareable links let you grant bypass access with a generated URL.',
  authentication: 'Authentication',
  protectionStandard: 'Standard protection',
  protectionPreview: 'Only preview deployments',
  protectionAll: 'All deployments',
  shareableLinks: 'Shareable links',
  shareableLinksDescription: 'Allow bypassing protection with a generated link.',
  deploymentProtectionSaved: 'Deployment Protection saved.',
  deploymentProtectionNotSaved: "The Deployment Protection settings weren't saved.",

  accountTitle: 'Profile',
  accountDescription: 'Manage your identity, company details, address, and sign-in preferences.',
  accountLoading: 'Loading the profile',
  billingEmailsInvalid: 'Enter valid email addresses, separated by semicolons.',
  unsavedChanges: 'You have unsaved changes.',

  accountGeneralHint: 'How this account is identified on the platform.',
  accountName: 'Account name',
  accountNameDescription: 'What this account is called across the console.',
  clientId: 'Client ID',
  clientIdDescription:
    "Can't be changed. Quote it when opening a support ticket about this account.",
  copyClientId: 'Copy client ID',

  companyInformation: 'Company information',
  companyInformationHint: 'The company that owns the account, as it appears on every invoice.',
  companyName: 'Company name',
  companyNameDescription: 'The legal entity that owns this account.',
  taxId: 'Tax ID',
  taxIdDescription: 'The tax ID of the person or company that owns this account.',
  billingEmails: 'Billing emails',
  billingEmailsDescription:
    'Invoices go to every address listed here. Separate addresses with a semicolon.',

  addressInformation: 'Address information',
  addressInformationHint: 'Where the account owner is registered, for invoices and tax purposes.',
  postalCode: 'Postal code',
  country: 'Country',
  state: 'State or region',
  city: 'City',
  address: 'Address',
  addressLine2: 'Address line 2',
  addressLine2Description: 'Optional. Apartment, suite or floor.',
  addressLine2Placeholder: '1st floor',

  loginSettings: 'Login settings',
  loginSettingsHint: 'How the users linked to this account sign in.',
  allowSocialLogin: 'Allow social login',
  allowSocialLoginDescription:
    'Users linked to the account can log in with their social network credentials.',
  multiFactor: 'Multi-factor authentication',
  multiFactorDescription:
    'Require MFA for everyone in the account, see who has set it up and reset a lost device on the MFA management page.',
  manageMfa: 'Manage MFA',

  sourceControl: 'Source control',
  sourceControlHint:
    'The Git providers this account builds applications from, connected at the provider and outside Save.',
  providerAction: (action: string, provider: string) => `${action} ${provider}`,
  providerActionNewTab: (action: string, provider: string) =>
    `${action} ${provider} (opens in a new tab)`,

  appearance: 'Appearance',
  appearanceHint:
    'Preferences for this browser, applied the moment you change them and not part of Save.',
  fontFamily: 'Font family',
  fontFamilyDescription: 'The primary sans typeface across the console.',
  theme: 'Theme',
  themeDescription: 'Follow your system, or keep the console light or dark.',

  dangerZone: 'Danger zone',
  dangerZoneHint: 'Actions that cannot be undone.',
  deletePersonalAccount: 'Delete personal account',
  deletePersonalAccountDescription:
    'Permanently deletes this personal account and all its data. It cannot be undone.',
  deleteAccount: 'Delete account',
  deleteWarning: "Once confirmed, this action can't be reversed.",
  deleteConsequence:
    'The account, its applications, domains, users and invoices are deleted with all their data.'
}

export type FormCopy = typeof FORM_COPY
