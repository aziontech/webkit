export const HUB_COPY = {
  breadcrumb: 'Creation Center',
  headerLabel: 'Console',
  backToHome: 'Back to home',
  brandHome: 'Azion home',
  accountSettings: 'Account settings',

  title: 'Start a new project',
  uploadIntro:
    'Start from a repository or use a framework template. You can also upload your project: select a',
  uploadFile: 'file',
  uploadOr: 'or a',
  uploadFolder: 'folder',
  uploadEnd: '.',

  importTitle: 'Import from GitHub',
  connectTitle: 'Connect your repository',
  connectDescription:
    'Select a Git provider to connect your repository and start the deployment process.',
  continueWithGithub: 'Continue with GitHub',
  manageProviders: 'Manage connected providers',
  scopeLabel: 'Git account scope',
  addAccount: 'Add GitHub account',
  searchRepositories: 'Search repositories or paste a repository URL',
  searchRepositoriesPlaceholder: 'Search or paste a URL',

  retry: 'Retry',
  loadingRepositories: 'Loading repositories',
  repositoriesIn: (scope: string) => `Repositories in ${scope}`,
  import: 'Import',
  importRepository: (name: string) => `Import ${name}`,
  noRepositories: 'No repositories match',
  noRepositoriesDescription: (scope: string, query: string) =>
    `Nothing in ${scope} is named like “${query}”.`,
  clearSearch: 'Clear search',

  templatesTitle: 'Start from template',
  searchTemplates: 'Search templates',
  templateResults: 'Start from template results',
  noTemplates: 'No templates match',
  noTemplatesDescription: (query: string) => `Nothing is named like “${query}”.`
}

export type HubCopy = typeof HUB_COPY
