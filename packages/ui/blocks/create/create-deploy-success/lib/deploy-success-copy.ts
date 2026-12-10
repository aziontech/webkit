export const DEPLOY_SUCCESS_COPY = {
  title: 'Resource deployed',
  description: 'You deployed a new resource.',
  sourceLead: (description: string) => `${description} Source:`,
  recommended: 'Recommended',
  manageService: 'Manage service',
  manageResource: 'Manage resource',
  resources: 'Resources',
  stateBound: 'Bound',
  stateCreated: 'Created',
  nextSteps: 'Next steps',

  live: 'Live',
  visitSite: 'Visit site',
  visitSiteLabel: 'Visit site (opens in a new tab)',
  openInNewTab: (name: string) => `Open ${name} in a new tab`,
  addCustomDomain: 'Add custom domain',

  getStarted: 'Get started',
  getStartedIntro:
    'Two ways to build and deploy this resource. Select one and follow the steps, or read the',
  cliDocs: 'CLI docs',
  getStartedEnd: '.',
  deployWith: 'Deploy with',
  copyCommands: (step: string) => `Copy the commands for ${step}`,
  pathCli: 'CLI',
  pathActions: 'GitHub Actions',

  installTitle: 'Install the CLI',
  installDescription:
    'Install it globally. It builds with your framework preset and ships the build in one step.',
  linkTitle: 'Link your project',
  linkDescription:
    'Authenticate, then link the local project to this resource so every deploy lands on it.',
  linkTab: 'Link',
  deployTitle: 'Deploy and visit your site',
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
  pushTab: 'Push'
}

export type DeploySuccessCopy = typeof DEPLOY_SUCCESS_COPY
