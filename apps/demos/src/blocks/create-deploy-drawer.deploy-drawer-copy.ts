export const DEPLOY_DRAWER_COPY = {
  deploy: 'Deploy',
  buildTitle: 'Build and deployment',
  cancel: 'Cancel',
  shortcutGroup: 'Drawer',
  deployTargets: 'Deploy targets',
  retry: 'Try again',
  changeSummary: (count: number, environment: string) =>
    `${count} ${count === 1 ? 'change goes' : 'changes go'} live in ${environment}.`,

  resources: 'Resources',
  resourcesHint:
    'The service version this deployment sends live, and the version of every module and integration it references.',
  project: 'Project',
  projectHint:
    'The project whose domains serve the service. Create one to deploy it on a new domain.',
  environment: 'Environment',
  environmentHint:
    'Where the deployment goes live, from the environments this project serves. Each one goes live with the Deployment Settings set on the project.',
  projectsImpacted: 'Projects impacted',
  projectsImpactedHint:
    'This environment deploys with shared Deployment Settings, so the deployment reaches every project below, in every environment they are linked to, and the domains they serve.',
  loadingImpacted: 'Loading the projects this deployment reaches',
  loadingTargets: 'Loading the resources and targets for this deployment.',
  frameResourcesHint:
    'Everything this project serves, at the version this deployment sends live, with the version of every dependency they reference.',
  frameEnvironmentHint:
    'Where the deployment goes live. Each environment goes live with its own Deployment Settings.',

  noTarget: 'There is nowhere to deploy yet.',
  noTargetTitle: 'Nowhere to deploy yet',
  noTargetDescription: 'Add a place for this deployment to go live, then deploy.',
  noResources: 'Nothing is bound here yet.',
  pickTarget: 'Select where the deployment goes live.',
  building: 'Building… Project and environment unlock when the build finishes.',

  ready: 'Ready',
  noReadyVersion: 'No ready version',
  dependencies: 'Dependencies',
  noDependencies: (name: string) => `${name} references no other resources.`,
  sharedDependency: (name: string, others: string) =>
    `${name} is shared, so it deploys at one version. Changing it here changes it for ${others} too.`,
  alsoReferencedBy: (others: string) => `Also referenced by ${others}.`,
  sharedLabel: (others: string) => `Shared, also referenced by ${others}`,
  shared: 'Shared',
  buildToDeploy: 'Build a version to deploy it.',
  loadingDependencies: 'Loading dependencies',

  buildVersion: 'Build version',
  buildVersionOf: (name: string) => `Build a version of ${name}`,
  changeVersion: 'Change version',
  changeVersionOf: (name: string) => `Change version of ${name}`,
  versionsShown: (shown: number, total: number) => `${shown} of ${total} Ready versions`,
  versionsCount: (total: number) => `${total} Ready versions`,
  searchVersions: 'Search versions',
  noVersionMatch: (query: string) => `No loaded version matches “${query}”.`,
  versionLabel: (name: string, active: boolean, author: string, ago: string) =>
    `${name}${active ? ', active' : ''}, by ${author}, ${ago}`,
  active: 'Active',
  loadMore: (count: number) => `Load ${count} more`,

  useExisting: 'Use existing',
  createNew: 'Create new',
  newTag: 'New',
  newProjectDomains: 'Gets its domains on the first deploy.',
  change: 'Change',
  lastUsed: 'Last Used',
  projectsServing: (service: string) =>
    service ? `Projects serving ${service}` : 'Projects serving this service',

  projectsCount: (count: number) => `${count} ${count === 1 ? 'project' : 'projects'}`,
  impactedGroup: (environment: string, projects: string) => `${environment}, ${projects}`,
  impactedIn: (environment: string, count: number) =>
    `Projects impacted in ${environment} (${count})`,
  selected: 'Selected',

  openInNewTab: (domain: string) => `Open ${domain} in a new tab`,
  moreDomains: (count: number) => `${count} more ${count === 1 ? 'domain' : 'domains'}`,
  searchDomains: 'Search domains',
  noDomainMatch: (query: string) => `No loaded domain matches “${query}”.`,

  toastFailed: "The deployment didn't finish. Nothing changed."
}

export type DeployDrawerCopy = typeof DEPLOY_DRAWER_COPY
