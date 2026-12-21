import {
  computed,
  type ComputedRef,
  inject,
  type InjectionKey,
  nextTick,
  provide,
  readonly,
  type Ref,
  ref,
  toRaw,
  watch
} from 'vue'

import type { DeployableDomainRow, sampleDeployableResource } from './edit-resource.sample'
import type { SettingsRequest } from './edit-resource.use-deploy-on-save'
import { useSettingsDraft, type UseSettingsDraftReturn } from './edit-resource.use-settings-draft'

export type DeployableResourceRecord = typeof sampleDeployableResource & {
  /** The domains the resource answers on; part of the form, so an added or removed domain makes it dirty and goes out with the save. */
  domains: DeployableDomainRow[]
}

export interface DeployableSettingsContext extends UseSettingsDraftReturn<DeployableResourceRecord> {
  /** Save found the Name empty. */
  nameError: Readonly<Ref<boolean>>
  /** HTTPS or HTTP/3 is on. */
  secure: ComputedRef<boolean>
  /** HTTPS is on and mutual authentication is on. */
  armed: ComputedRef<boolean>
  /** The domains the resource answers on. */
  domains: ComputedRef<DeployableDomainRow[]>
  /** Turns HTTPS on or off; off also turns HTTP/3 off. */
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

export function provideDeployableSettings(
  request: SettingsRequest<DeployableResourceRecord>,
  focusName: () => void
): DeployableSettingsContext {
  const nameError = ref(false)
  const validate = () => {
    if (draft.form.name.trim()) return true
    nameError.value = true
    nextTick(focusName)
    return false
  }
  const draft = useSettingsDraft(request.record, {
    loading: request.loading,
    error: request.error,
    submit: request.submit,
    validate
  })
  const { form } = draft

  watch(
    () => form.name,
    () => {
      nameError.value = false
    }
  )

  const context: DeployableSettingsContext = {
    ...draft,
    nameError: readonly(nameError),
    secure: computed(() => form.protocols.useHttps || form.protocols.useHttp3),
    armed: computed(() => form.protocols.useHttps && form.mtls.enabled),
    domains: computed(() => form.domains),
    setHttps: (value) => {
      form.protocols.useHttps = value
      if (!value) form.protocols.useHttp3 = false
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
