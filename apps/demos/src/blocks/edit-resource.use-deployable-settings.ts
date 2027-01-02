import type { SelectOptionItem } from '@aziontech/ui/select'
import {
  computed,
  type ComputedRef,
  inject,
  type InjectionKey,
  nextTick,
  provide,
  type Ref,
  ref,
  toRaw
} from 'vue'

import type { SettingsRequest } from './edit-resource.use-deploy-on-save'
import {
  useSettingsDraft,
  type UseSettingsDraftOptions,
  type UseSettingsDraftReturn
} from './edit-resource.use-settings-draft'

/** One domain the resource answers on. */
export interface DeployableDomainRow {
  /** The domain id. */
  id: string
  /** The host name. */
  domain: string
  /** The environment the domain answers in. */
  environment: string
  /** The deployment policy of that environment. */
  policy: string
  /** The certificate the domain is served with; empty when none is issued yet. */
  certificate: string
  /** The platform generated the domain; it cannot be edited or deleted. */
  generated: boolean
}

/** One environment of the breadcrumb switcher. */
export interface DeployableEnvironment {
  /** The environment name. */
  name: string
  /** Its deployment policy, such as Single or Versioned. */
  policy: string
}

/** One environment whose deployment settings the resource picks. */
export interface DeployableLinkedEnvironment extends DeployableEnvironment {
  /** The deployment settings the environment uses now. */
  settingsId: string
  /** Whether the platform linked them, rather than a person. */
  auto: boolean
  /** The deployment settings it can use. */
  options: SelectOptionItem[]
}

/** The protocols the resource answers. */
export interface DeployableProtocols {
  /** The ports that answer HTTP. */
  httpPorts: number[]
  /** Whether the resource answers HTTPS. */
  useHttps: boolean
  /** The ports that answer HTTPS. */
  httpsPorts: number[]
  /** Whether the resource answers HTTP/3. */
  useHttp3: boolean
  /** The ports that answer HTTP/3. */
  http3Ports: number[]
  /** The lowest TLS version accepted. */
  minimumTlsVersion: string
  /** The id of the cipher suite. */
  cipherSuite: number
}

/** Mutual authentication: whether and how clients present a certificate. */
export interface DeployableMtls {
  /** Whether clients present a certificate. */
  enabled: boolean
  /** What happens when it cannot be verified: enforce or permissive. */
  mode: string
  /** The id of the trusted CA certificate. */
  certificate: string
  /** The ids of the revocation lists. */
  crl: string[]
}

/** The settings of a deployable resource, as the form edits them. */
export interface DeployableResourceRecord {
  /** The resource name. */
  name: string
  /** Whether the resource serves traffic. */
  active: boolean
  /** The deployment settings picked per environment, by environment name. */
  deploymentSettings: Record<string, string>
  /** The protocols the resource answers. */
  protocols: DeployableProtocols
  /** Mutual authentication. */
  mtls: DeployableMtls
  /** The domains the resource answers on; part of the form, so an added or removed domain makes it dirty and goes out with the save. */
  domains: DeployableDomainRow[]
}

export const NO_DEPLOYABLE_RESOURCE: DeployableResourceRecord = {
  name: '',
  active: false,
  deploymentSettings: {},
  protocols: {
    httpPorts: [],
    useHttps: false,
    httpsPorts: [],
    useHttp3: false,
    http3Ports: [],
    minimumTlsVersion: 'tls_1_3',
    cipherSuite: 7
  },
  mtls: { enabled: false, mode: 'enforce', certificate: '', crl: [] },
  domains: []
}

/** A field Save requires a value for. */
export type DeployableField = 'name' | 'httpPorts' | 'httpsPorts' | 'http3Ports' | 'certificate'

export interface DeployableSettingsContext extends UseSettingsDraftReturn<DeployableResourceRecord> {
  /** The fields the last save found empty; each leaves the list once it is filled. */
  missing: ComputedRef<DeployableField[]>
  /** The Advanced settings section is open; a save that finds a problem in it opens it. */
  advancedOpen: Ref<boolean>
  /** HTTPS or HTTP/3 is on. */
  secure: ComputedRef<boolean>
  /** HTTPS is on and mutual authentication is on. */
  armed: ComputedRef<boolean>
  /** The domains the resource answers on. */
  domains: ComputedRef<DeployableDomainRow[]>
  /** Turns HTTPS on or off; off also turns HTTP/3 and mutual authentication off. */
  setHttps: (value: boolean) => void
  /** Turns HTTP/3 on or off; on also turns HTTPS on. */
  setHttp3: (value: boolean) => void
  /** Removes one domain from the form. */
  removeDomain: (id: string) => void
  /** Adds a domain to the form, not yet in an environment. */
  addDomain: (domain: string) => void
  /** Changes the host name of one domain in the form. */
  renameDomain: (id: string, domain: string) => void
}

const DeployableSettingsInjectionKey: InjectionKey<DeployableSettingsContext> =
  Symbol('DeployableSettings')

type DomainActions = Pick<DeployableSettingsContext, 'removeDomain' | 'addDomain' | 'renameDomain'>

const domainActions = (form: DeployableResourceRecord): DomainActions => ({
  removeDomain: (id) => {
    form.domains = toRaw(form.domains).filter((domain) => domain.id !== id)
  },
  addDomain: (domain) => {
    form.domains = [
      ...toRaw(form.domains),
      {
        id: `new-${domain}`,
        domain,
        environment: '',
        policy: '',
        certificate: '',
        generated: false
      }
    ]
  },
  renameDomain: (id, domain) => {
    form.domains = toRaw(form.domains).map((row) => (row.id === id ? { ...row, domain } : row))
  }
})

export interface DeployableSettingsOptions extends Pick<
  UseSettingsDraftOptions<DeployableResourceRecord>,
  'failure'
> {
  /** Moves the focus to the first field in error. */
  focusInvalid: () => void
}

const missingFields = ({ name, protocols, mtls }: DeployableResourceRecord): DeployableField[] => {
  const empty: Record<DeployableField, boolean> = {
    name: !name.trim(),
    httpPorts: !protocols.httpPorts.length,
    httpsPorts: protocols.useHttps && !protocols.httpsPorts.length,
    http3Ports: protocols.useHttp3 && !protocols.http3Ports.length,
    certificate: protocols.useHttps && mtls.enabled && !mtls.certificate
  }
  return (Object.keys(empty) as DeployableField[]).filter((field) => empty[field])
}

export function provideDeployableSettings(
  request: SettingsRequest<DeployableResourceRecord>,
  options: DeployableSettingsOptions
): DeployableSettingsContext {
  const checked = ref(false)
  const advancedOpen = ref(false)
  const missing = computed(() => (checked.value ? missingFields(form) : []))
  const validate = (): boolean => {
    checked.value = missingFields(form).length > 0
    if (missing.value.some((field) => field !== 'name')) advancedOpen.value = true
    if (checked.value) nextTick(options.focusInvalid)
    return !checked.value
  }
  const draft: UseSettingsDraftReturn<DeployableResourceRecord> = useSettingsDraft(request.record, {
    loading: request.loading,
    error: request.error,
    submit: request.submit,
    validate,
    failure: options.failure,
    onReset: () => {
      checked.value = false
    }
  })
  const { form } = draft

  const context: DeployableSettingsContext = {
    ...draft,
    missing,
    advancedOpen,
    secure: computed(() => form.protocols.useHttps || form.protocols.useHttp3),
    armed: computed(() => form.protocols.useHttps && form.mtls.enabled),
    domains: computed(() => form.domains),
    setHttps: (value) => {
      form.protocols.useHttps = value
      if (!value) {
        form.protocols.useHttp3 = false
        form.mtls.enabled = false
      }
    },
    setHttp3: (value) => {
      form.protocols.useHttp3 = value
      if (value) form.protocols.useHttps = true
    },
    ...domainActions(form)
  }
  provide(DeployableSettingsInjectionKey, context)
  return context
}

export function useDeployableSettingsContext(): DeployableSettingsContext {
  const context = inject(DeployableSettingsInjectionKey, null)
  if (!context) {
    throw new Error('useDeployableSettingsContext must be used within DeployableSettingsPage.')
  }
  return context
}
