export const ENVIRONMENT_COPY = {
  pageHeading: 'Environment',
  fallbackName: 'this environment',
  retry: 'Try again',
  tabOverview: 'Overview',
  tabSettings: 'Settings',
  policy: {
    single_version: {
      label: 'Single',
      meaning: 'One version serves the environment. Deploying replaces what is live.'
    },
    versioned_urls: {
      label: 'Versioned',
      meaning: 'Each version keeps its own URL, so several are reachable at once.'
    }
  },
  robots: {
    preserve_origin: {
      label: 'Preserve origin',
      meaning: 'Serves the robots.txt the resource returns.'
    },
    index: {
      label: 'Index',
      meaning: 'The edge answers with a robots.txt that allows indexing. The origin is not reached.'
    },
    noindex: {
      label: 'No index',
      meaning: 'The edge answers with a robots.txt that blocks indexing. The origin is not reached.'
    }
  },
  branchMode: {
    branch_is: 'Branch is',
    branch_starts_with: 'Branch starts with',
    branch_ends_with: 'Branch ends with'
  },
  serving: (version: string) => `Serving ${version}`,
  noDeployment: 'No deployment',
  deploying: (version: string) => `Deploying ${version}`,
  details: 'Environment details',
  service: 'Service',
  services: 'Services',
  deploymentPolicy: 'Deployment policy',
  robotsPolicy: 'Robots policy',
  access: 'Access',
  accessPublic: 'Public',
  allowlistCount: (count: number, formatted: string) =>
    `IP allowlist, ${formatted} ${count === 1 ? 'entry' : 'entries'}`,
  branchTracking: 'Branch tracking',
  off: 'Off',
  deploymentSetting: 'Deployment Setting',
  settingsDestination: 'Build and deployment settings',
  none: 'None',
  id: 'ID',
  copyId: 'Copy environment ID',
  created: 'Created',
  createdBy: (time: string, author: string) => `${time} by ${author}`,
  deployments: 'Deployments',
  deploymentsDescription: (name: string) => `The latest runs to ${name}.`,
  viewAll: 'View all',
  columnVersion: 'Version',
  columnStatus: 'Status',
  deploymentReady: 'Ready',
  deploymentBuilding: 'Building',
  deploymentQueued: 'Queued',
  deploymentFailed: 'Failed',
  deploymentCanceled: 'Canceled',
  domainActive: 'Active',
  domainPendingValidation: 'Pending validation',
  domainFailed: 'Failed',
  columnDeployed: 'Deployed',
  current: 'Current',
  deploymentsEmptyTitle: (name: string) => `Nothing deployed to ${name} yet`,
  deploymentsEmptyDescription:
    'Deploy a version, or push to the tracked branch, and it serves here.',
  deploy: 'Deploy',
  domains: 'Domains',
  domainsDescription: (name: string) => `The addresses that route to ${name}.`,
  addDomain: 'Add domain',
  settingsLoading: 'Loading the environment settings.',
  addDomainLoading: 'The environment is still loading.',
  columnDomain: 'Domain',
  columnCertificate: 'Certificate',
  domainsEmptyTitle: (name: string) => `No domains route to ${name}`,
  domainsEmptyDescription: 'Add a domain so people reach this environment at your own address.',
  notFoundTitle: 'Environment not found',
  notFoundDescription: (id: string) =>
    id
      ? `No environment has the ID ${id}. It may have been deleted, or it belongs to another account.`
      : 'This environment may have been deleted, or it belongs to another account.',
  backToServices: 'Back to services',
  saving: 'Saving changes…',
  unsaved: 'You have unsaved changes.',
  discard: 'Discard',
  save: 'Save',
  general: 'General',
  name: 'Name',
  nameDescription: 'How the environment reads in lists, URLs and the CLI.',
  description: 'Description',
  descriptionDescription: 'What the environment is for, shown on its Overview.',
  settingsGroup: 'Settings',
  policyNotice: (policy: string, settingName: string) =>
    `The next deployment uses a Deployment Setting set to ${policy}${settingName ? `; ${settingName} no longer serves it` : ''}. The current version keeps serving until then.`,
  protection: 'Protection',
  ipAllowlist: 'IP allowlist',
  ipAllowlistDescription:
    'Only these addresses reach the environment; everyone else gets 403 Forbidden.',
  allowedAddresses: 'Allowed addresses',
  allowedAddressesDescription: 'One IPv4 address or CIDR range per line, such as 203.0.113.0/24.',
  branchTrackingDescription: 'Track a Git branch pattern to trigger builds.',
  branchMatch: 'Branch match',
  branchMatchDescription: 'Which branch names deploy here.',
  branchMatchPattern: 'Branch match pattern',
  branchPlaceholder: 'main',
  errorNameRequired: 'Enter a name for the environment.',
  errorNameTaken: (name: string) => `The service already has an environment named ${name}.`,
  errorAllowlistEmpty: 'Add at least one address, or turn the allowlist off.',
  errorAllowlistInvalid: (entry: string) =>
    `${entry} is not an IPv4 address or CIDR range, such as 203.0.113.0/24.`,
  errorBranchRequired: 'Enter the branch to track, such as main.',
  dangerZone: 'Danger zone',
  deleteEnvironment: 'Delete environment',
  deleteDescription: (name: string) =>
    `Removes ${name} from its service. Domains that route to it stop resolving.`,
  deleted: (name: string) => `${name} deleted.`,
  deleteWarning: "Once confirmed, this action can't be reversed.",
  deleteConsequence: (name: string, domains: string) =>
    domains
      ? `Deployments to ${name} stop, and ${domains} stop resolving.`
      : `Deployments to ${name} stop, and its version history goes with it.`
}

export type EnvironmentCopy = typeof ENVIRONMENT_COPY
