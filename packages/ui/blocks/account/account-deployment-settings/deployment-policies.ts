import type {
  DeploymentSettingsBindingPolicy,
  DeploymentSettingsDeploymentPolicy,
  DeploymentSettingsEnvironment,
  DeploymentSettingsService,
  DeploymentSettingsSetting
} from './account-deployment-settings.vue'

/** A row of the settings table: the setting and the services that publish with it. */
export type SettingsRowData = DeploymentSettingsSetting & {
  type: string
  reach: 'Shared' | 'Dedicated' | 'Unused'
  services: string[]
}

export const BINDING_POLICIES: {
  value: DeploymentSettingsBindingPolicy
  label: string
  description: string
}[] = [
  {
    value: 'STRICT',
    label: 'Strict',
    description: 'Lock resource IDs to each version. Promoted versions stay Strict.'
  },
  {
    value: 'FLEXIBLE',
    label: 'Flexible',
    description: 'Allow resource IDs to change across versions.'
  }
]
export const DEPLOYMENT_POLICIES: {
  value: DeploymentSettingsDeploymentPolicy
  label: string
  description: string
}[] = [
  {
    value: 'single_version',
    label: 'Single',
    description: 'One version serves the environment. Deploying replaces what is live.'
  },
  {
    value: 'versioned_urls',
    label: 'Versioned',
    description: 'Each version keeps its own URL, so several are reachable at once.'
  },
  {
    value: 'latest',
    label: 'Always latest',
    description:
      'Every build of a resource it uses is deployed automatically. No manual deploy or rollback, and it serves one environment.'
  }
]

export const INFO_ALERT_LABEL = [
  'A Deployment Setting holds a binding policy, a deployment policy and rollout defaults.',
  'A Versioned environment takes a Versioned setting; a Single one takes a Single or an Always latest setting,',
  'and an Always latest setting serves one environment only.'
].join(' ')

export const bindingLabel = (value: unknown): string =>
  BINDING_POLICIES.find((policy) => policy.value === value)?.label ?? String(value ?? '')

export const deploymentLabel = (value: unknown): string =>
  DEPLOYMENT_POLICIES.find((policy) => policy.value === value)?.label ?? String(value ?? '')

export const fitsEnvironment = (
  setting: Pick<DeploymentSettingsSetting, 'deploymentPolicy'>,
  environment: Pick<DeploymentSettingsEnvironment, 'deploymentPolicy'>
): boolean =>
  environment.deploymentPolicy === 'versioned_urls'
    ? setting.deploymentPolicy === 'versioned_urls'
    : setting.deploymentPolicy !== 'versioned_urls'

export const reachLabel = (count: number): string =>
  count === 0 ? 'No services' : count === 1 ? '1 service' : `${count} services`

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
  services: DeploymentSettingsService[]
): SettingsRowData[] =>
  settings.map((setting) => {
    const bound = servicesBoundTo(services, setting.id).map((service) => service.name)
    return {
      ...setting,
      type: setting.system ? 'System' : 'Custom',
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
  settings: DeploymentSettingsSetting[],
  bindingPolicy: DeploymentSettingsBindingPolicy,
  applied: boolean
): string =>
  applied
    ? `${settings.filter((setting) => !setting.system).length} settings now use the ${bindingLabel(bindingPolicy)} binding policy. Default is never changed.`
    : 'The next service is created with them. Existing settings keep theirs.'
