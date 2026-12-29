import { ref } from 'vue'

import type {
  SsoSettingsConnection,
  SsoSettingsDomain,
  SsoSettingsSaveValue,
  SsoSettingsTest
} from '../blocks/account-sso-settings.vue'

export interface SsoRecords {
  connection: SsoSettingsConnection | null
  test: SsoSettingsTest
  domain: SsoSettingsDomain | null
}

export const noSso = (): SsoRecords => ({
  connection: null,
  test: { status: 'pending' },
  domain: null
})

export const sso = ref<SsoRecords>(noSso())

export const ssoRequired = ref(false)

export function ssoFromSave(current: SsoRecords, value: SsoSettingsSaveValue): SsoRecords {
  const sameDomain = current.domain?.name === value.domain
  const keepsSecret = Boolean(current.connection?.secretSaved)
  return {
    connection: {
      name: value.name,
      protocol: value.protocol,
      details: { ...value.details },
      secretSaved: value.protocol === 'oidc' && (Boolean(value.clientSecret) || keepsSecret),
      certificateExpiresAt: value.protocol === 'saml' ? new Date(Date.UTC(2028, 10, 10, 12)) : null
    },
    test: { status: 'pending' },
    domain:
      sameDomain && current.domain
        ? current.domain
        : {
            name: value.domain,
            status: 'pending',
            recordName: `_sso-verify.${value.domain}`,
            recordValue: 'sso-verify=7f3a91c2e84d4b0fa6d5'
          }
  }
}
