import type { DeploymentSettingsCopy } from './account-deployment-settings.deployment-settings-copy'
import type {
  DeploymentSettingsBindingPolicy,
  DeploymentSettingsDefaults,
  DeploymentSettingsDeploymentPolicy,
  DeploymentSettingsEnvironment,
  DeploymentSettingsService,
  DeploymentSettingsSetting,
  DeploymentSettingsStatus
} from './account-deployment-settings.vue'

/** How many services publish with a setting. */
export type SettingsRowReach = 'Shared' | 'Dedicated' | 'Unused'

/** A row of the settings table: the setting and the services that publish with it. */
export type SettingsRowData = DeploymentSettingsSetting & {
  type: string
  reach: SettingsRowReach
  services: string[]
}

/** A policy choice: its value, name and what it does. */
export interface DeploymentPolicyOption<T> {
  /** The policy value. */
  value: T
  /** The policy name. */
  label: string
  /** What the policy does. */
  description: string
}

export const initialDefaults: DeploymentSettingsDefaults = {
  bindingPolicy: 'STRICT',
  deploymentPolicy: 'single_version'
}

export const bindingPolicies = (
  copy: DeploymentSettingsCopy
): DeploymentPolicyOption<DeploymentSettingsBindingPolicy>[] => [
  { value: 'STRICT', label: copy.bindingStrict, description: copy.bindingStrictDescription },
  { value: 'FLEXIBLE', label: copy.bindingFlexible, description: copy.bindingFlexibleDescription }
]

export const deploymentPolicies = (
  copy: DeploymentSettingsCopy
): DeploymentPolicyOption<DeploymentSettingsDeploymentPolicy>[] => [
  {
    value: 'single_version',
    label: copy.deploymentSingle,
    description: copy.deploymentSingleDescription
  },
  {
    value: 'versioned_urls',
    label: copy.deploymentVersioned,
    description: copy.deploymentVersionedDescription
  },
  {
    value: 'latest',
    label: copy.deploymentLatest,
    description: copy.deploymentLatestDescription
  }
]

export const bindingLabel = (copy: DeploymentSettingsCopy, value: unknown): string =>
  bindingPolicies(copy).find((policy) => policy.value === value)?.label ?? String(value ?? '')

export const deploymentLabel = (copy: DeploymentSettingsCopy, value: unknown): string =>
  deploymentPolicies(copy).find((policy) => policy.value === value)?.label ?? String(value ?? '')

const reachKeys = {
  Shared: 'reachShared',
  Dedicated: 'reachDedicated',
  Unused: 'reachUnused'
} as const satisfies Record<SettingsRowReach, keyof DeploymentSettingsCopy>

export const reachOptions = (copy: DeploymentSettingsCopy) =>
  (Object.keys(reachKeys) as SettingsRowReach[]).map((value) => ({
    value,
    label: copy[reachKeys[value]]
  }))

const statusKeys = {
  Active: 'statusActive',
  Inactive: 'statusInactive'
} as const satisfies Record<DeploymentSettingsStatus, keyof DeploymentSettingsCopy>

export const statusLabel = (copy: DeploymentSettingsCopy, value: unknown): string =>
  copy[statusKeys[value as DeploymentSettingsStatus]] ?? String(value ?? '')

export const statusOptions = (copy: DeploymentSettingsCopy) =>
  (Object.keys(statusKeys) as DeploymentSettingsStatus[]).map((value) => ({
    value,
    label: copy[statusKeys[value]]
  }))

export const fitsEnvironment = (
  setting: Pick<DeploymentSettingsSetting, 'deploymentPolicy'>,
  environment: Pick<DeploymentSettingsEnvironment, 'deploymentPolicy'>
): boolean =>
  environment.deploymentPolicy === 'versioned_urls'
    ? setting.deploymentPolicy === 'versioned_urls'
    : setting.deploymentPolicy !== 'versioned_urls'

export const settingNameIn = (settings: DeploymentSettingsSetting[], id: unknown): string =>
  settings.find((setting) => setting.id === String(id))?.name ?? ''

export const servicesBoundTo = (
  services: DeploymentSettingsService[],
  id: string
): DeploymentSettingsService[] =>
  services.filter((service) =>
    service.environments.some((environment) => environment.settingId === id)
  )

export const settingRows = (
  settings: DeploymentSettingsSetting[],
  services: DeploymentSettingsService[],
  copy: DeploymentSettingsCopy
): SettingsRowData[] =>
  settings.map((setting) => {
    const bound = servicesBoundTo(services, setting.id).map((service) => service.name)
    return {
      ...setting,
      type: setting.system ? copy.typeSystem : copy.typeCustom,
      reach: bound.length > 1 ? 'Shared' : bound.length === 1 ? 'Dedicated' : 'Unused',
      services: bound
    }
  })

export const rewrittenNames = (
  settings: { name: string; system: boolean; bindingPolicy: unknown }[],
  policy: unknown
): string[] =>
  settings
    .filter((setting) => !setting.system && setting.bindingPolicy !== policy)
    .map((setting) => setting.name)

export const withBindingPolicy = (
  settings: DeploymentSettingsSetting[],
  bindingPolicy: DeploymentSettingsBindingPolicy,
  updatedBy: string
): DeploymentSettingsSetting[] =>
  settings.map((setting) =>
    setting.system ? setting : { ...setting, bindingPolicy, updatedAt: new Date(), updatedBy }
  )

export const savedDefaultsDescription = (
  copy: DeploymentSettingsCopy,
  settings: DeploymentSettingsSetting[],
  bindingPolicy: DeploymentSettingsBindingPolicy,
  applied: boolean
): string =>
  applied
    ? copy.defaultsAppliedDescription(
        settings.filter((setting) => !setting.system).length,
        bindingLabel(copy, bindingPolicy)
      )
    : copy.defaultsSavedDescription

export const withEnvironmentBound = (
  services: DeploymentSettingsService[],
  serviceId: string,
  environmentName: string,
  settingId: string
): DeploymentSettingsService[] =>
  services.map((item) =>
    item.id !== serviceId
      ? item
      : {
          ...item,
          environments: item.environments.map((env) =>
            env.name === environmentName ? { ...env, settingId, auto: false } : env
          )
        }
  )

export interface AppliedSettingAction {
  /** The settings after the action. */
  settings: DeploymentSettingsSetting[]
  /** The services after the action, with a deleted setting's environments back on Default. */
  services: DeploymentSettingsService[]
  /** The setting the action produced, with its id. */
  setting: DeploymentSettingsSetting
}

export const applySettingAction = (
  settings: DeploymentSettingsSetting[],
  services: DeploymentSettingsService[],
  type: 'create' | 'update' | 'clone' | 'delete',
  setting: DeploymentSettingsSetting
): AppliedSettingAction => {
  if (type === 'update')
    return {
      settings: settings.map((item) => (item.id === setting.id ? setting : item)),
      services,
      setting
    }
  if (type === 'delete') {
    const fallback = settings.find((item) => item.system)?.id ?? ''
    return {
      settings: settings.filter((item) => item.id !== setting.id),
      services: services.map((service) => ({
        ...service,
        environments: service.environments.map((environment) =>
          environment.settingId === setting.id
            ? { ...environment, settingId: fallback, auto: true }
            : environment
        )
      })),
      setting
    }
  }
  const created = { ...setting, id: `ds-${settings.length + 1}-${setting.name}` }
  return { settings: [...settings, created], services, setting: created }
}
