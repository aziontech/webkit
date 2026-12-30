import type { DropdownMenuItemData } from '@aziontech/ui/dropdown-menu'

import type { ResourceDetailTab } from './detail-resource.vue'

export const RESOURCE_COPY = {
  resource: 'Resource',
  tabOverview: 'Overview',
  tabVersions: 'Versions',
  tabBuild: 'Build',
  tabDeployments: 'Deployments',
  tabSettings: 'Settings',
  tabLoadsOnOpen: (tab: string) => `${tab} loads when you open its tab.`,
  openTab: (tab: string) => `Open ${tab}`,
  retry: 'Try again',
  loadingResource: 'Loading the resource.',

  resourceActions: 'Resource actions',
  serviceActions: 'Service actions',
  applicationActions: 'Application actions',
  copyUrl: 'Copy URL',
  settings: 'Settings',
  manageDomains: 'Manage domains',
  visit: 'Visit',
  visitNewTab: 'Visit (opens in a new tab)',
  visitAfterFirstDeploy: 'Available once the first deploy finishes',
  visitAfterActive: 'Available once the service is active',
  documentation: 'Documentation',
  viewInEvents: 'View in Events',
  documentationNewTab: 'Documentation (opens in a new tab)',

  addressUnavailable: 'Address not available',
  notDeployedYet: 'Not deployed yet',
  notAvailable: 'Not available',
  none: 'None',
  notDeployed: 'Not deployed',
  deployment: 'Deployment',
  domains: 'Domains',
  status: 'Status',
  lastModified: 'Last modified',
  created: 'Created',
  activeVersion: 'Active version',
  source: 'Source',
  framework: 'Framework',
  environment: 'Environment',
  production: 'Production',
  ready: 'Ready',
  live: 'Live',
  inactive: 'Inactive',
  deployingStep: (step: string) => `Deploying: ${step}`,
  byline: (when: string, who: string) => `${when} by ${who}`,
  customDomains: 'Custom domains',
  addCustomDomain: 'Add a custom domain',
  serviceId: 'Service ID',
  copyServiceId: 'Copy service ID',
  showAllHostnames: (count: number) => `+${count - 1}, show all ${count} generated hostnames`,
  generatedHostnames: (count: number) =>
    count === 1 ? '1 generated hostname' : `${count} generated hostnames`,
  environmentMenuHint:
    'Select an environment to see its deployment and settings, or add another one',

  deployHint: 'To deploy to Production, {drop}connect Git, or run {command} via the CLI.',
  deployHintDrop: 'drop your project anywhere on this page, ',
  buildHint:
    'Every push to {branch} deploys this application to Production. To ship from your machine, {drop}run {command} via the CLI.',
  buildHintDrop: 'drop your project anywhere on this page or ',
  chooseFolder: 'Choose folder',
  openVersionHint:
    'Settings, cache and rules live on a version. Open the active version to change them, then deploy it.',
  openActiveVersion: 'Open active version',

  deploymentSettings: 'Deployment Settings',
  sharedServices: (count: number) => `Shared by ${count} Services`,
  buildDeploymentSettings: 'Build and deployment settings',
  sharedSettingWarning: (services: string) =>
    `Deploying with this setting also publishes to ${services}.`,
  bindingPolicy: 'Binding policy',
  bindingPolicyStrict: 'Strict',
  deploymentPolicy: 'Deployment policy',
  deploymentPolicySingle: 'Single',
  canary: 'Canary',
  skewProtection: 'Skew protection',
  enabled: 'Enabled',
  disabled: 'Disabled',

  breadcrumbServices: 'Services',
  switchEnvironment: 'Switch environment',
  environmentNoMatch: (query: string) => `No environments match “${query}”.`,
  searchEnvironments: 'Search environments',
  environmentsGroup: 'Environments',
  addEnvironment: 'Add environment',

  breadcrumbResources: 'Resources',
  thisResource: 'this resource',
  errorPermissionTitle: (name: string) => `You don't have access to ${name}`,
  errorPermissionDescription:
    'Ask an account owner to grant you access. Quote the request ID if you contact support.',
  errorNotFoundTitle: (name: string) => `Could not find ${name}`,
  errorNotFoundDescription: 'It may have been deleted, or the link may be out of date.',
  errorLoadTitle: (name: string) => `Could not load ${name}`,
  errorLoadDescription: 'Something went wrong on our side. Try again in a moment.',
  requestId: 'ID',
  copyRequestId: 'Copy the request ID',
  requestIdCopied: 'Request ID copied',
  viewResources: 'View resources',

  getStartedTitle: 'Get started',
  getStartedDescription:
    'Two ways to build and deploy this resource. Select one and follow the steps, or read the',
  cliDocs: 'CLI docs',
  deployWith: 'Deploy with',
  pathCli: 'CLI',
  pathActions: 'GitHub Actions',
  copyStepCommands: (step: string) => `Copy the commands for ${step}`,
  installTitle: 'Install the CLI',
  installDescription:
    'Install it globally. It builds with your framework preset and ships the build in one step.',
  linkTitle: 'Link your project',
  linkDescription:
    'Authenticate, then link the local project to this resource so every deploy lands on it.',
  linkTab: 'Link',
  deployTitle: (name: string) => `Deploy ${name}`,
  deployStepTitle: 'Deploy and visit your site',
  deployDescription:
    'Build and ship. The CLI prints the domain when it finishes, and sync reconciles platform.json with what the console shows.',
  deployTab: 'Deploy',
  tokenTitle: 'Store your personal token',
  tokenDescription:
    'Create a personal token in Account settings and keep it as the repository secret the workflow authenticates with.',
  tokenTab: 'Secret',
  workflowTitle: 'Add the deploy workflow',
  workflowDescription:
    'One job that installs the CLI and deploys the build. Every push to the production branch runs it.',
  pushTitle: 'Push to deploy',
  pushDescription:
    'Every push to the production branch builds and ships. The deployment lands on the Overview tab as it runs.',
  pushTab: 'Push',

  versions: 'Versions',
  versionsDescription:
    "Each version is an isolated snapshot of this resource's configuration. Open one to view it, or deploy a Ready version.",
  version: 'Version',
  description: 'Description',
  deployments: 'Deployments',
  newVersion: 'New version',
  latest: 'Latest',
  deployed: 'Deployed',
  archived: 'Archived',
  noVersionsTitle: 'No versions yet',
  noVersionsDescription: 'Every deploy creates a version of this application.',
  noResourceVersionsDescription: 'Every deploy creates a version of this resource.',
  noMatchingVersions: 'No matching versions',
  nothingMatchesFilters: 'Nothing matches your filters. Clear them to see every version.',
  clearFilters: 'Clear filters',
  noDeploymentsTitle: 'No deployments yet',
  noDeploymentsDescription: 'Deploy this application and each run lands here.',
  filterVersions: 'Filter versions',
  showColumns: 'Show columns',
  refresh: 'Refresh',
  downloadCsv: 'Download CSV',
  columns: 'Columns',
  versionActions: 'Version actions',
  openConfiguration: 'Open configuration',

  build: 'Build',
  buildDescription: 'How code reaches this application, and what the CLI builds it with.',
  resourceBuildDescription: 'How code reaches this resource, and what the CLI builds it with.',
  resourceBuildNoRepository:
    'This resource has no repository. Connect one here, or keep deploying from your terminal.',
  buildSettings: 'Build settings',
  gitRepository: 'Git repository',
  applicationRepositoryHint:
    'The repository this application builds from, and the branches a push deploys.',
  gitRepositoryHint: 'The repository this resource builds from, and the branches a push deploys.',
  gitRepositoryConnectHint: 'Connect a provider to build this resource from a repository.',
  disconnect: 'Disconnect',
  disconnectTitle: 'Disconnect repository',
  disconnectDescription: 'New pushes stop deploying. The version in Production keeps running.',
  productionBranch: 'Production branch',
  productionBranchDescription: 'Pushes to the matching branches build and deploy to Production.',
  previewBranch: 'Preview branch',
  previewBranchDescription:
    'Pushes to the matching branches deploy a preview with its own URL. Production is untouched.',
  branchIs: 'Branch is',
  branchStartsWith: 'Branch starts with',
  branchMatches: 'Branch matches',
  branchMatch: (setting: string) => `${setting}: how a branch matches`,
  connectedWith: (account: string) => `Connected with ${account}`,
  connectRepository: 'Connect Git repository',
  connectRepositoryDescription:
    'Select a Git provider, then select the repository this resource builds from. Until then, new code reaches it from the CLI only.',
  continueWithGithub: 'Continue with GitHub',
  manageProviders: 'Manage connected providers',
  buildConfiguration: 'Build configuration',
  buildConfigurationHint: 'How the CLI builds this application.',
  applicationBuildNoRepository:
    'This application has no repository. Connect one here, or keep deploying from your terminal.',
  applicationConnectHint: 'Connect a provider to build this application from a repository.',
  applicationConnectTitle: 'Connect your repository',
  applicationConnectDescription:
    'Select a Git provider to connect your repository and start the deployment process.',
  resourceBuildConfigurationHint: 'How the CLI builds this resource.',
  frameworkPreset: 'Framework preset',
  frameworkPresetDescription: 'The preset the CLI builds with.',
  frameworkPresetLocked: "Detected from platform.config and can't be changed here.",
  buildCommand: 'Build command',
  buildCommandDescription: 'The command that builds the application.',
  resourceBuildCommandDescription: 'The command that builds the resource.',
  deployCommand: 'Deploy command',
  deployCommandDescription: 'The command that deploys the build.',
  override: 'Override',
  overrideBuildCommand: 'Override the build command',
  overrideDeployCommand: 'Override the deploy command',
  deploymentTokenHint:
    'The personal token the workflow authenticates with, kept as a repository secret.',
  apiToken: 'API token',
  apiTokenDescription: 'Stored as the PLATFORM_TOKEN GitHub secret.',
  copyApiToken: 'Copy API token',
  buildSettingsSaved: 'Build settings saved.',
  savingChanges: 'Saving changes…',
  unsavedChanges: 'You have unsaved changes.',
  discard: 'Discard',
  save: 'Save',

  deploy: 'Deploy',
  cancel: 'Cancel',
  edit: 'Edit',
  redeploy: 'Redeploy',
  stagedChanges: (count: number) => (count === 1 ? '1 Change' : `${count} Changes`),
  dropTitle: 'Drop your project to deploy it',
  dropDescription: (name: string) =>
    `We build a new version of ${name}, then you choose where it goes live.`,
  droppedFiles: 'dropped files',
  branchSource: (branch: string) => `the ${branch} branch`,
  deployDrawerDescription: (name: string, source: string) =>
    `We build a new version of ${name} from ${source}, then it goes live in Production. The deployment that is live keeps serving until the new one is ready.`,
  deployingToast: (name: string) => `Deploying ${name}…`,
  deployingToastDescription: 'It keeps running if you leave this page.',
  liveToast: (name: string) => `${name} is live.`,
  deployFailedToast: (name: string) => `Could not deploy ${name}.`,
  deployFailedHint: 'The staged changes are kept. Redeploy when you are ready.',
  liveToastBuilt: (source: string) => `A new version built from ${source} serves Production.`,
  liveActiveVersion: 'Production serves the active version.',
  topologyChangesLive: (count: number) =>
    count === 1
      ? '1 topology change now serve Production.'
      : `${count} topology changes now serve Production.`,

  topologyTitle: 'Deployment topology',
  serviceTopologyDescription:
    'How a request reaches this service in Production. Bind, change or remove a policy, an error page or the origin here; the change is staged until you deploy.',
  addDomain: 'Add domain',
  topologyStaged: (note: string, count: number) => `${note} ${count} staged. Deploy to apply.`,
  topologyChanges: 'Topology changes',
  changeFromTo: (from: string, to: string) => `${from} to ${to}`,
  staged: 'Staged',
  active: 'Active',
  draft: 'Draft',
  notBound: 'Not bound',
  removed: 'Removed',
  removeBinding: 'Remove',
  removeBindingTitle: (kind: string) => `Remove ${kind}`,
  removeBindingDescription: (name: string) =>
    `${name} leaves this topology. Production keeps using it until you deploy.`,
  deployToRemove: (noun: string) => `Deploy to remove this ${noun}.`,
  deployToApply: (noun: string) => `Deploy to apply this ${noun}.`,
  stagedOn: (value: string, noun: string) => `${value} staged on ${noun}.`,
  stagedForRemoval: (kind: string) => `${kind} staged for removal.`,
  opensCreateFlow: (noun: string) => `Opens the create flow for a new ${noun}.`,

  productionTitle: 'Ship to production',
  productionReady: 'Ready for Production',
  productionProgress: (done: number, total: number) => `${done} of ${total}`,
  productionExpand: 'Expand the production checklist',
  productionDescription:
    'The create put this service live on a generated hostname. These are the gates between that and production.',
  stepDone: 'Done',
  stepNotStarted: 'Not started',
  closeChecklist: 'Done'
}

export type ResourceCopy = typeof RESOURCE_COPY

export const resourceTabsOf = (
  copy: ResourceCopy
): { value: ResourceDetailTab; label: string }[] => [
  { value: 'overview', label: copy.tabOverview },
  { value: 'versions', label: copy.tabVersions },
  { value: 'build', label: copy.tabBuild },
  { value: 'deployments', label: copy.tabDeployments },
  { value: 'settings', label: copy.tabSettings }
]

export const eventsMenuItem = (copy: ResourceCopy, href?: string) =>
  href ? [{ value: 'events', label: copy.viewInEvents, icon: 'az az-real-time-events', href }] : []

/** What the … menu of a resource holds. */
export interface ResourceMenuParts {
  /** The resource has an address, so the menu copies it. */
  addressed?: boolean
  /** The items only this kind of resource has. */
  items?: DropdownMenuItemData[]
  /** Address of the Events page filtered to the resource; left out, View in Events is hidden. */
  eventsHref?: string
}

export const resourceMenu = (
  copy: ResourceCopy,
  parts: ResourceMenuParts
): DropdownMenuItemData[] => [
  ...(parts.addressed ? [{ value: 'copy-url', label: copy.copyUrl, icon: 'az az-copy' }] : []),
  ...(parts.items ?? []),
  ...eventsMenuItem(copy, parts.eventsHref)
]

/** One run of a hint sentence: plain text, or the slot a placeholder marks. */
export interface ResourceHintSegment {
  /** The placeholder this run stands for, or text for plain words. */
  slot: 'text' | 'drop' | 'command' | 'branch'
  /** The words of a text run. */
  text: string
}

const HINT_SLOTS = new Set(['drop', 'command', 'branch'])

export const hintSegments = (sentence: string): ResourceHintSegment[] =>
  sentence
    .split(/\{(drop|command|branch)\}/)
    .map((text, index) =>
      index % 2 === 1 && HINT_SLOTS.has(text)
        ? { slot: text as ResourceHintSegment['slot'], text: '' }
        : { slot: 'text' as const, text }
    )
    .filter((segment) => segment.slot !== 'text' || segment.text !== '')
