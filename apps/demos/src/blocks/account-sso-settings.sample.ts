import type {
  SsoSettingsConnection,
  SsoSettingsDomain,
  SsoSettingsOwner,
  SsoSettingsServiceProvider,
  SsoSettingsTest
} from './account-sso-settings.vue'

export const sampleConnection: SsoSettingsConnection = {
  name: 'Okta',
  protocol: 'saml',
  details: {
    entityId: 'https://idp.example.com/app/exk4821',
    signInUrl: 'https://idp.example.com/app/exk4821/sso/saml',
    certificate:
      '-----BEGIN CERTIFICATE-----\nMIIDpDCCAoygAwIBAgIGAExampleOnly\n-----END CERTIFICATE-----'
  },
  certificateExpiresAt: new Date(Date.UTC(2028, 10, 10, 12))
}

export const sampleTested: SsoSettingsTest = {
  status: 'success',
  at: new Date(Date.UTC(2026, 10, 10, 14, 32))
}

export const sampleTestFailed: SsoSettingsTest = {
  status: 'error',
  message:
    'Okta answered, but its signature does not match the saved certificate. Paste the active certificate from Okta and test again.'
}

export const sampleDomain: SsoSettingsDomain = {
  name: 'example.com',
  status: 'success',
  recordName: '_sso-verify.example.com',
  recordValue: 'sso-verify=7f3a91c2e84d4b0fa6d5'
}

export const sampleDomainPending: SsoSettingsDomain = { ...sampleDomain, status: 'pending' }

export const sampleOwners: SsoSettingsOwner[] = [
  { id: 'o-1', name: 'Avery Stone', email: 'avery.stone@example.com', mfaEnabled: true },
  { id: 'o-2', name: 'Jordan Reyes', email: 'jordan.reyes@example.com', mfaEnabled: true }
]

export const sampleServiceProvider: SsoSettingsServiceProvider = {
  acsUrl: 'https://sso.example.com/saml/acme/acs',
  entityId: 'https://sso.example.com/saml/acme',
  redirectUri: 'https://sso.example.com/oidc/acme/callback'
}

export const samplePage = {
  connection: sampleConnection,
  test: sampleTested,
  domain: sampleDomain,
  owners: sampleOwners,
  peopleCount: 24,
  serviceProvider: sampleServiceProvider,
  recoveryUrl: 'https://console.example.com/sign-in/owner'
}
