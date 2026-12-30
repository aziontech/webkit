import type { TableViewNoun } from '../view-table.vue'

export const TABLE_COPY = {
  title: 'Resources',
  viewInEvents: 'View in Events',
  description: 'View and manage your resources.',
  noun: { singular: 'resource', plural: 'resources' } as TableViewNoun,
  documentation: 'Documentation',
  documentationAriaLabel: 'Documentation (opens in a new tab)',
  create: (noun: TableViewNoun) => `Create ${noun.singular}`,
  filter: (noun: TableViewNoun) => `Filter ${noun.plural}`,
  errorTitle: (noun: TableViewNoun) => `Could not load the ${noun.plural}`,
  loadError: 'Check your connection and try again.',
  requestId: (message: string, id: string) => `${message} Request ID ${id}.`,
  permissionTitle: (noun: TableViewNoun) => `You can't view these ${noun.plural}`,
  permissionDescription: (noun: TableViewNoun) =>
    `Your role doesn't include access to ${noun.plural}. Ask an account owner for access.`,
  notFoundTitle: (title: string) => `${title} not found`,
  notFoundDescription:
    'This list is no longer available. Check the address or go back to the start.',

  propertyName: 'Name',
  propertyAuthor: 'Author',
  propertyStatus: 'Status',
  propertyDomain: 'Domain',
  columnName: 'Name',
  columnStatus: 'Status',
  columnId: 'ID',
  columnDomains: 'Domains',
  columnModified: 'Last modified',
  domainNoun: { one: 'domain', other: 'domains' },
  groupGeneral: 'General',
  groupSettings: 'Settings',
  groupActivity: 'Activity',

  deploy: 'Deploy',
  viewDetails: 'View details',
  clone: 'Clone',
  delete: 'Delete',

  emptyTitle: (noun: TableViewNoun) => `No ${noun.plural} yet`,
  emptyDescription: (noun: TableViewNoun, domains: boolean) =>
    domains
      ? `Create your first ${noun.singular} to start serving traffic on your domains.`
      : `Create your first ${noun.singular} to get started.`,
  noMatchTitle: (noun: TableViewNoun) => `No matching ${noun.plural}`,
  noMatchDescription: (noun: TableViewNoun) => `No ${noun.singular} matches these filters.`,
  clearFilters: 'Clear filters',

  deleteTitle: (noun: TableViewNoun) => `Delete ${noun.singular}`,
  deleteWarning: "Once confirmed, this action can't be reversed.",
  deleteConsequence: (noun: TableViewNoun, domains: boolean) =>
    domains
      ? `The selected ${noun.singular} will be deleted, along with its domains and settings.`
      : `The selected ${noun.singular} will be deleted, along with its settings.`,

  deploymentsTitle: 'Deployments',
  deploymentsDescription: 'Every deployment of your projects, newest first.',
  filterDeployments: 'Filter deployments',
  deploymentsErrorTitle: 'Could not load the deployments',
  deploymentsEmptyTitle: 'No deployments yet',
  deploymentsEmptyDescription:
    'Deploy a project and every run shows up here, with its version, status and environment.',
  deploymentsNoMatchTitle: 'No matching deployments',
  deploymentsNoMatchDescription: 'No deployment matches these filters.',
  propertyVersion: 'Version',
  propertyProject: 'Project',
  propertyEnvironment: 'Environment',
  columnVersion: 'Version',
  columnProject: 'Project',
  columnEnvironment: 'Environment',
  columnDeployed: 'Deployed',
  current: 'Current',
  deploymentNoun: 'deployment',
  projectDestination: 'Projects',
  redeploy: 'Redeploy',
  promoteToProduction: 'Promote to production',
  promote: 'Promote',
  promoteAlreadyProduction: 'This deployment already runs in production.',
  promoteNotReady: 'Only a ready deployment can be promoted.',
  deploymentReady: 'Ready',
  deploymentBuilding: 'Building',
  deploymentFailed: 'Failed',
  deploymentQueued: 'Queued',
  deploymentCanceled: 'Canceled',
  promoteDescription: (version: string, project: string) =>
    `${version} becomes the current production deployment of ${project}, in place of the one serving traffic now.`,
  redeployQueued: (version: string) => `${version} queued for redeploy.`,
  promoted: (version: string) => `${version} promoted to production.`
}

export type TableCopy = typeof TABLE_COPY
