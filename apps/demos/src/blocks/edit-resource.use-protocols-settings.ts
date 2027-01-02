import {
  computed,
  type ComputedRef,
  inject,
  type InjectionKey,
  type MaybeRefOrGetter,
  provide,
  ref,
  toValue,
  watch
} from 'vue'

import type { ResourceCopy } from './edit-resource.resource-copy'
import {
  type DeployToastText,
  type FieldProblems,
  type SettingsRequest,
  useDeployOnSave,
  type UseDeployOnSaveReturn
} from './edit-resource.use-deploy-on-save'

/** The protocol settings of a workload, as the form edits them. */
export interface ProtocolSettingsRecord {
  /** The ports that answer HTTP. */
  httpPorts: number[]
  /** Whether the workload answers HTTPS. */
  useHttps: boolean
  /** The ports that answer HTTPS. */
  httpsPorts: number[]
  /** Whether the workload answers HTTP/3. */
  useHttp3: boolean
  /** The ports that answer HTTP/3. */
  http3Ports: number[]
  /** The lowest TLS version accepted. */
  minimumTls: string
  /** The cipher suite offered. */
  cipherSuite: string
  /** Whether clients present a certificate. */
  mtls: boolean
  /** What happens when that certificate cannot be verified: enforce or permissive. */
  mtlsMode: string
  /** The id of the trusted CA certificate. */
  trustedCa: string
  /** The ids of the revocation lists. */
  crl: string[]
}

export const NO_PROTOCOLS: ProtocolSettingsRecord = {
  httpPorts: [],
  useHttps: false,
  httpsPorts: [],
  useHttp3: false,
  http3Ports: [],
  minimumTls: 'tls_1_3',
  cipherSuite: 'modern-2025',
  mtls: false,
  mtlsMode: 'enforce',
  trustedCa: '',
  crl: []
}

/** A certificate the person uploaded, for the app to store. */
export interface ProtocolsCertificateUpload {
  /** The name typed in the drawer. */
  name: string
  /** The certificate in PEM format. */
  pem: string
}

/** A trusted CA certificate the workload can verify clients against. */
export interface ProtocolsTrustedCa {
  /** The certificate id. */
  value: string
  /** The certificate name. */
  label: string
  /** When the certificate expires. */
  expires: string
}

export interface ProtocolsSettingsContext extends UseDeployOnSaveReturn<ProtocolSettingsRecord> {
  /** HTTPS is on and mutual authentication is on. */
  armed: ComputedRef<boolean>
  /** The trusted CA certificates of the account. */
  trustedCas: ComputedRef<ProtocolsTrustedCa[]>
  /** Turns HTTPS on or off; off also turns HTTP/3 and mutual authentication off. */
  setHttps: (value: boolean) => void
  /** Turns HTTP/3 on or off; on also turns HTTPS on. */
  setHttp3: (value: boolean) => void
  /** Picks a trusted CA certificate. */
  pickCa: (value: string) => void
  /** Lists an uploaded certificate by its name and picks it, until the account's list holds it. */
  addCa: (value: string) => void
}

const ProtocolsSettingsInjectionKey: InjectionKey<ProtocolsSettingsContext> =
  Symbol('ProtocolsSettings')

function checkProtocols(
  form: ProtocolSettingsRecord,
  armed: boolean,
  problems: FieldProblems,
  copy: ResourceCopy
) {
  if (!form.httpPorts.length) {
    problems.httpPorts = { type: 'required', message: copy.httpPortsRequired }
  }
  if (form.useHttps && !form.httpsPorts.length) {
    problems.httpsPorts = { type: 'required', message: copy.httpsPortsRequired }
  }
  if (form.useHttp3 && !form.http3Ports.length) {
    problems.http3Ports = { type: 'required', message: copy.http3PortsRequired }
  }
  if (armed && !form.trustedCa) {
    problems.trustedCa = {
      type: 'required',
      message: copy.trustedCaRequired
    }
  }
}

function useTrustedCas(
  account: () => ProtocolsTrustedCa[],
  form: ProtocolSettingsRecord,
  addedNow: () => string
) {
  const uploaded = ref<string[]>([])
  const stored = (name: string) =>
    account().find((option) => option.value === name || option.label === name)
  const trustedCas = computed(() => [
    ...account(),
    ...uploaded.value
      .filter((name) => !stored(name))
      .map((name) => ({ value: name, label: name, expires: addedNow() }))
  ])
  watch(
    () => (uploaded.value.includes(form.trustedCa) ? stored(form.trustedCa)?.value : undefined),
    (id) => {
      if (id) form.trustedCa = id
    }
  )
  const listUpload = (name: string) => {
    uploaded.value = [...uploaded.value, name]
  }
  return { trustedCas, listUpload }
}

export function provideProtocolsSettings(
  copy: MaybeRefOrGetter<ResourceCopy>,
  request: SettingsRequest<ProtocolSettingsRecord>,
  accountCas: () => ProtocolsTrustedCa[] = () => []
): ProtocolsSettingsContext {
  const draft = useDeployOnSave(request, {
    toastId: 'protocols-deploy',
    fieldPrefix: 'protocols',
    fieldOrder: ['httpPorts', 'httpsPorts', 'http3Ports', 'trustedCa'],
    label: () => toValue(copy).protocolsRunLabel,
    check: (problems) => checkProtocols(draft.form, armed.value, problems, toValue(copy)),
    loading: (): DeployToastText => ({
      title: toValue(copy).protocolsDeployingTitle,
      description: toValue(copy).protocolsDeployingDescription
    }),
    success: (): DeployToastText => ({
      title: toValue(copy).protocolsLiveTitle,
      description: armed.value
        ? toValue(copy).protocolsLiveMtlsDescription
        : toValue(copy).protocolsLiveDescription
    })
  })
  const { form, clear } = draft
  const armed = computed(() => form.useHttps && form.mtls)
  const { trustedCas, listUpload } = useTrustedCas(
    accountCas,
    form,
    () => toValue(copy).trustedCaAddedNow
  )

  const setHttps = (value: boolean) => {
    form.useHttps = value
    if (!value) {
      form.useHttp3 = false
      form.mtls = false
    }
  }
  const setHttp3 = (value: boolean) => {
    form.useHttp3 = value
    if (value) form.useHttps = true
  }
  const pickCa = (value: string) => {
    form.trustedCa = value
    clear('trustedCa')
  }
  const addCa = (value: string) => {
    listUpload(value)
    pickCa(value)
  }

  const context: ProtocolsSettingsContext = {
    ...draft,
    armed,
    trustedCas,
    setHttps,
    setHttp3,
    pickCa,
    addCa
  }
  provide(ProtocolsSettingsInjectionKey, context)
  return context
}

export function useProtocolsSettingsContext(): ProtocolsSettingsContext {
  const context = inject(ProtocolsSettingsInjectionKey, null)
  if (!context) {
    throw new Error('useProtocolsSettingsContext must be used within ProtocolsPage.')
  }
  return context
}
