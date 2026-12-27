const services = (count: number) =>
  count === 0 ? 'No services' : count === 1 ? '1 service' : `${count} services`

export const DEPLOYMENT_SETTINGS_COPY = {
  title: 'Build and deployment',
  description:
    'Every environment is linked to a Deployment Setting automatically, matching its deployment policy. Point two environments at the same setting when they should publish together.',
  documentation: 'Documentation',
  documentationLabel: 'Documentation (opens in a new tab)',
  createSetting: 'Create deployment setting',
  infoAlert:
    'A Deployment Setting holds a binding policy, a deployment policy and rollout defaults. ' +
    'A Versioned environment takes a Versioned setting; a Single one takes a Single or an Always latest setting, ' +
    'and an Always latest setting serves one environment only.',
  tabSettings: 'Deployment Settings',
  tabServices: 'Services',
  tabDefaults: 'Service defaults',
  servicesCount: services,

  bindingStrict: 'Strict',
  bindingStrictDescription: 'Lock resource IDs to each version. Promoted versions stay Strict.',
  bindingFlexible: 'Flexible',
  bindingFlexibleDescription: 'Allow resource IDs to change across versions.',
  deploymentSingle: 'Single',
  deploymentSingleDescription:
    'One version serves the environment. Deploying replaces what is live.',
  deploymentVersioned: 'Versioned',
  deploymentVersionedDescription:
    'Each version keeps its own URL, so several are reachable at once.',
  deploymentLatest: 'Always latest',
  deploymentLatestDescription:
    'Every build of a resource it uses is deployed automatically. No manual deploy or rollback, and it serves one environment.',
  typeSystem: 'System',
  typeCustom: 'Custom',
  reachShared: 'Shared',
  reachDedicated: 'Dedicated',
  reachUnused: 'Unused',
  statusActive: 'Active',
  statusInactive: 'Inactive',

  saveFailed: "The deployment defaults weren't saved.",
  retry: 'Try again',
  defaultsSaved: 'Deployment defaults saved.',
  defaultsAppliedDescription: (count: number, binding: string) =>
    `${count} ${count === 1 ? 'setting now uses' : 'settings now use'} the ${binding} binding policy. Default is never changed.`,
  defaultsSavedDescription: 'The next service is created with them. Existing settings keep theirs.',
  rebound: (service: string, environment: string, setting: string) =>
    `${service} in ${environment} now publishes with ${setting}.`,
  reboundSharedDescription: (setting: string, count: number) =>
    `A deploy into ${setting} reaches ${services(count)}.`,
  reboundDescription: 'It reaches this service only.',
  settingSaved: (name: string) => `${name} saved.`,
  settingSavedDescription: 'Environments that publish with it use the change on their next deploy.',
  settingCreated: (name: string) => `${name} created.`,
  settingCreatedDescription:
    'Point an environment at it on the Services tab to start publishing with it.',
  settingCloned: (name: string, source: string) => `${name} created from ${source}.`,
  settingClonedDescription: 'The copy has the same policies and no environment yet.',
  settingDeleted: (name: string) => `${name} deleted.`,
  actionFailed: (name: string) => `The change to ${name} wasn't saved.`,
  loadFailed: "The deployment settings didn't load.",
  permissionTitle: "You can't view deployment settings",
  permissionDescription: 'Ask an account owner for access to the deployment defaults.',
  notFoundTitle: 'Account not found',
  notFoundDescription: 'This account no longer exists or you followed an old link.',
  deleteTitle: 'Delete deployment setting',
  deleteUnusedDescription: (name: string) =>
    `${name} is deleted. No environment publishes with it.`,
  deleteBoundDescription: (name: string, count: number) =>
    `${name} is deleted, and ${services(count)} fall back to Default on their next deploy.`,
  delete: 'Delete',

  defaultsLabel: 'New service defaults',
  defaultsHint: 'What the Deployment Setting created with the next service starts with.',
  bindingPolicy: 'Binding policy',
  bindingPolicyDescription:
    'Whether a version locks the resource IDs it shipped with. Changing it does not touch the settings that already exist.',
  deploymentPolicy: 'Deployment policy',
  deploymentPolicyDescription:
    'Single serves one version and a deploy replaces it; Versioned gives each version its own URL. An environment can only use a setting that matches its own.',
  applyToExisting: 'Apply to existing Deployment Settings',
  applyToExistingDescription:
    'Give every setting this account already holds the binding policy above when you save. Default is never changed.',

  saveBarMessage: 'You have unsaved changes.',
  saveBarRewrite: (count: number, binding: string) =>
    `Saving moves ${count} ${count === 1 ? 'setting' : 'settings'} to the ${binding} binding policy.`,
  confirmRewriteTitle: (count: number) =>
    `Change ${count} Deployment ${count === 1 ? 'Setting' : 'Settings'}`,
  confirmRewriteDescription: (names: string, count: number, binding: string) =>
    `${names} ${count === 1 ? 'takes' : 'take'} the ${binding} binding policy. Their other values and Default stay as they are.`,
  discard: 'Discard',
  save: 'Save',

  servicesLabel: 'All services',
  servicesHint:
    'Every service, every environment, and the Deployment Setting each one publishes with.',
  noServicesTitle: 'No services yet',
  noServicesDescription:
    'Each environment of a new service is linked to a matching Deployment Setting automatically.',
  sharedServices: (count: number) => `${count} on a Shared Setting`,
  noMatchingServices: 'No matching services',
  noMatchingServicesDescription: 'No service matches these filters.',
  filterServices: 'Filter services',
  filterService: 'Service',
  filterSetting: 'Deployment Setting',
  filterEnvironment: 'Environment',
  servicesList: 'Services',
  servicesDestination: 'Services',
  settingFor: (service: string, environment: string) =>
    `Deployment Setting for ${service} ${environment}`,
  linkedAutomatically: 'Linked automatically',
  sharedReach: (count: number) => `Shared by ${count} ${count === 1 ? 'Service' : 'Services'}`,
  servicesPages: 'Services pages',

  tableLabel: 'Deployment Settings',
  tableHint: 'Every setting this account holds, and the services each one publishes to.',
  filterPlaceholder: 'Filter deployment settings',
  columnName: 'Name',
  columnServices: 'Services',
  columnType: 'Type',
  columnBindingPolicy: 'Binding policy',
  columnDeploymentPolicy: 'Deployment policy',
  columnStatus: 'Status',
  columnUpdatedAt: 'Last modified',
  filterReach: 'Reach',
  noEnvironment: 'No environment publishes with this setting yet.',
  actions: 'Actions',
  edit: 'Edit',
  clone: 'Clone',
  noSettings: 'No Deployment Settings yet',
  noSettingsDescription: 'Create one to choose how an environment publishes its versions.',
  noMatchingSettings: 'No matching Deployment Settings',
  noMatchingSettingsDescription: 'No setting matches these filters.',
  clearFilters: 'Clear filters',

  editTitle: 'Edit deployment setting',
  saveChanges: 'Save changes',
  drawerDescription:
    'A Deployment Setting says how a deploy routes: whether versions lock the resource IDs they shipped with, and how many of them take traffic. An environment publishes with exactly one.',
  general: 'General',
  generalHint: 'How this setting reads in this list and in the field that applies it.',
  name: 'Name',
  namePlaceholder: 'production-hardened',
  nameHint: 'Name it after the services or the traffic it serves.',
  nameRequired: 'This field is required.',
  nameTaken: 'A Deployment Setting with this name already exists.',
  descriptionLabel: 'Description',
  descriptionHint: 'Optional. Used for internal identification.',
  active: 'Active',
  activeHint: 'When off, the setting stays in the list but no environment can choose it.',
  routing: 'Routing and policy',
  routingHint: 'How versions bind to the resources they ship with, and how traffic reaches them.',
  deploymentPolicyLocked: 'Cannot be changed after the setting is created.',
  cancel: 'Cancel',
  shortcutGroup: 'Drawer'
}

export type DeploymentSettingsCopy = typeof DEPLOYMENT_SETTINGS_COPY
