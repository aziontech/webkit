export const GET_STARTED_COPY = {
  title: 'Get started',
  descriptionLead:
    'Two ways to build and deploy this resource. Select one and follow the steps, or read the',
  docsLink: 'CLI docs',
  pathsLabel: 'Deploy with',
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
  namePlaceholder: '<resource-name>',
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

export type GetStartedCopy = typeof GET_STARTED_COPY
