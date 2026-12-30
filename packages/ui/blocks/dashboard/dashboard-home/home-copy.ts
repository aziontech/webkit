export const HOME_COPY = {
  greeting: 'Good morning',
  viewInEvents: 'View in Events',
  comparison: 'vs previous 24 hours',

  dataTransferred: 'Data transferred',
  dataTransferredHint: 'Total bytes delivered across all your resources.',
  requestsPerSecond: 'Requests per second',
  requestsPerSecondHint: 'Average requests handled per second in the selected window.',
  bandwidthSaving: 'Bandwidth saving',
  bandwidthSavingHint: 'Bytes served from cache instead of your origin.',
  dataOffload: 'Data offload',
  dataOffloadHint: 'Share of traffic served from cache instead of your origin.',
  usage: 'Usage',

  resources: 'Resources',
  workloads: 'Workloads',
  applications: 'Applications',
  domains: 'Domains',
  recents: 'Recents',
  workloadsNoun: 'workloads',
  applicationsNoun: 'applications',
  domainsNoun: 'domains',
  recentsNoun: 'recents',
  viewAll: 'View all',
  viewAllAriaLabel: (noun: string) => `View all ${noun}`,
  panelEmptyTitle: (noun: string) => `No ${noun} yet`,
  panelEmptyDescription: (panel: string) => `${panel} you create show up here.`,
  recentsEmptyTitle: 'Nothing opened yet',
  recentsEmptyDescription: 'Resources you open show up here.',
  loadError: (error: string) => `Could not load your usage and resources. ${error}`,
  retry: 'Try again',

  firstAccessTitle: "Let's build something new.",
  searchLabel: 'Search resources, pages and commands',
  shipTitle: 'Ship something new',
  shipDescription:
    'Deploy a static site or a full-stack app, with compute, AI, storage and media on the same build.',
  createProject: 'Create project',
  domainTitle: 'Add a domain',
  domainDescription:
    'Register a new one or bring your own. DNS, automatic HTTPS and DDoS protection come with it.',
  domainPlaceholder: 'Type in your domain',
  domainAriaLabel: 'Domain to add',
  domainChecking: (name: string) => `Checking ${name}...`,
  domainTaken: (name: string) => `${name} is already registered. Try another name.`,
  domainAvailable: (name: string) =>
    `${name} is available. We register it and issue the certificate.`,
  register: 'Register',

  summaryMetrics: 'Metrics',
  summaryMetricsHint: 'Traffic across every resource in the last hour, refreshed each minute.',
  summaryResources: 'Resources',
  summaryResourcesHint: 'The DNS zones you changed most recently.',
  zoneName: 'Zone name',
  zoneDomain: 'Domain',
  zoneStatus: 'Status',
  zoneLastModified: 'Last modified',
  zoneActive: 'Active',
  zoneInactive: 'Inactive',
  viewDetails: 'View details',
  edit: 'Edit',
  delete: 'Delete',
  zoneOpening: (name: string) => `Opening ${name}.`,
  zoneEditing: (name: string) => `Editing ${name}.`,
  zoneDeleting: (name: string) => `Deleting ${name}.`,
  zoneIdDescription: (id: string) => `Zone ID ${id}`,
  viewAllZones: 'View all DNS zones',
  recentActivity: 'Recent activity',
  activityDate: 'Date',
  activityOperation: 'Operation',
  activityType: 'Type',
  activityResource: 'Resource',
  activityEmail: 'Author email',
  operationCreated: 'Created',
  operationEdited: 'Edited',
  operationDeleted: 'Deleted',
  viewAllActivity: 'View all activity',
  summaryAside: 'Usage and marketplace',
  monthlyUsage: 'Monthly usage',
  viewAllUsage: 'View all usage',
  marketplaceTrends: 'Marketplace trends',
  templateAriaLabel: (name: string, position: number, total: number) =>
    `${name}, template ${position} of ${total}`,
  templateVendor: 'By',
  templateVersion: 'Version',
  previousTemplate: 'Previous template',
  nextTemplate: 'Next template',
  templatePosition: (position: number, total: number, name: string) =>
    `Template ${position} of ${total}: ${name}`
}

export type HomeCopy = typeof HOME_COPY

/** The ids of the four default usage tiles. */
export type HomeDefaultMetricId =
  | 'data-transferred'
  | 'requests-per-second'
  | 'bandwidth-saving'
  | 'data-offload'

const METRIC_KEYS = {
  'data-transferred': 'dataTransferred',
  'requests-per-second': 'requestsPerSecond',
  'bandwidth-saving': 'bandwidthSaving',
  'data-offload': 'dataOffload'
} as const satisfies Record<HomeDefaultMetricId, keyof HomeCopy>

export const metricCopy = (copy: HomeCopy, id: HomeDefaultMetricId) => {
  const key = METRIC_KEYS[id]
  return { label: copy[key], hint: copy[`${key}Hint`] }
}
