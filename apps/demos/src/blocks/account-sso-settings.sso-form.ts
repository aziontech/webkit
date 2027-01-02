import type { SsoSettingsCopy, SsoSettingsTextKey } from './account-sso-settings.sso-settings-copy'
import type {
  SsoSettingsConnection,
  SsoSettingsProtocol,
  SsoSettingsSaveValue
} from './account-sso-settings.vue'

export type SsoForm = SsoSettingsSaveValue

type DetailField = {
  field: string
  labelKey: SsoSettingsTextKey
  helpKey?: SsoSettingsTextKey
  kind: 'text' | 'url' | 'certificate'
}

export const DETAIL_FIELDS: Record<SsoSettingsProtocol, DetailField[]> = {
  saml: [
    { field: 'entityId', labelKey: 'entityId', helpKey: 'entityIdHelp', kind: 'text' },
    { field: 'signInUrl', labelKey: 'signInUrl', kind: 'url' },
    {
      field: 'certificate',
      labelKey: 'certificate',
      helpKey: 'certificateHelp',
      kind: 'certificate'
    }
  ],
  oidc: [
    { field: 'clientId', labelKey: 'clientId', kind: 'text' },
    { field: 'authorizationUrl', labelKey: 'authorizationUrl', kind: 'url' },
    { field: 'tokenUrl', labelKey: 'tokenUrl', kind: 'url' },
    { field: 'userInfoUrl', labelKey: 'userInfoUrl', kind: 'url' },
    { field: 'scopes', labelKey: 'scopes', helpKey: 'scopesHelp', kind: 'text' }
  ]
}

export const SUMMARY_FIELDS: Record<
  SsoSettingsProtocol,
  { field: string; labelKey: SsoSettingsTextKey }[]
> = {
  saml: DETAIL_FIELDS.saml.filter(({ kind }) => kind !== 'certificate'),
  oidc: DETAIL_FIELDS.oidc.filter(
    ({ field }) => field === 'clientId' || field === 'authorizationUrl'
  )
}

export const formFrom = (connection: SsoSettingsConnection | null, domain: string): SsoForm => ({
  name: connection?.name ?? '',
  domain,
  protocol: connection?.protocol ?? 'saml',
  details: { scopes: 'openid email profile', ...connection?.details },
  clientSecret: ''
})

const isHttps = (value: string) => {
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}
const isDomain = (value: string) => /^(?:[a-z\d](?:[a-z\d-]*[a-z\d])?\.)+[a-z]{2,}$/i.test(value)
const isCertificate = (value: string) =>
  /-----BEGIN CERTIFICATE-----[\s\S]+-----END CERTIFICATE-----/.test(value)

const inLower = (label: string) =>
  /^[A-Z][a-z]/.test(label) ? label[0]?.toLowerCase() + label.slice(1) : label

const detailError = (
  { field, labelKey, kind }: DetailField,
  form: SsoForm,
  copy: SsoSettingsCopy
) => {
  const value = (form.details[field] ?? '').trim()
  if (!value) return copy.required(inLower(copy[labelKey]))
  if (kind === 'url' && !isHttps(value)) return copy.invalidUrl
  if (kind === 'certificate' && !isCertificate(value)) return copy.invalidCertificate
  return ''
}

export const errorsOf = (form: SsoForm, copy: SsoSettingsCopy, secretSaved: boolean) => {
  const found: Record<string, string> = {
    name: form.name.trim() ? '' : copy.required(inLower(copy.nameLabel)),
    domain: isDomain(form.domain.trim()) ? '' : copy.invalidDomain,
    clientSecret:
      form.protocol === 'oidc' && !secretSaved && !form.clientSecret.trim()
        ? copy.required(inLower(copy.clientSecret))
        : ''
  }
  for (const field of DETAIL_FIELDS[form.protocol]) {
    found[field.field] = detailError(field, form, copy)
  }
  return found
}

export const valueOf = (form: SsoForm): SsoSettingsSaveValue => ({
  name: form.name.trim(),
  domain: form.domain.trim().toLowerCase(),
  protocol: form.protocol,
  details: Object.fromEntries(
    DETAIL_FIELDS[form.protocol].map(({ field }) => [field, (form.details[field] ?? '').trim()])
  ),
  clientSecret: form.protocol === 'oidc' ? form.clientSecret.trim() : ''
})
