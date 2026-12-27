export const HUB_COPY = {
  breadcrumb: 'Creation Center',
  headerLabel: 'Console',
  back: 'Back',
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
  importProject: 'Import an existing project',
  connectTitle: 'Connect your repository',
  connectDescription:
    'Select a Git provider to connect your repository and start the deployment process.',
  continueWithGithub: 'Continue with GitHub',
  manageProviders: 'Manage connected providers',
  scopeLabel: 'Git account scope',
  addAccount: 'Add GitHub account',
  searchRepositories: 'Search repositories or paste a repository URL',
  searchRepositoriesPlaceholder: 'Search or paste a URL',

  loadingRepositories: 'Loading repositories',
  repositoriesIn: (scope: string) => `Repositories in ${scope}`,
  import: 'Import',
  importRepository: (name: string) => `Import ${name}`,
  repositoriesError: 'Could not load the repositories',
  emptyRepositories: 'No repositories yet',
  emptyRepositoriesDescription: (scope: string) =>
    `${scope} has no repositories to import. Select another account, start from a template, or upload a file or a folder.`,
  noRepositories: 'No repositories match',
  noRepositoriesDescription: (scope: string, query: string) =>
    `Nothing in ${scope} is named like “${query}”.`,
  clearSearch: 'Clear search',

  templatesTitle: 'Start from template',
  searchTemplates: 'Search templates',
  templateResults: 'Start from template results',
  emptyTemplates: 'No templates yet',
  emptyTemplatesDescription: 'Import a repository, or upload a file or a folder.',
  noTemplates: 'No templates match',
  noTemplatesDescription: (query: string) => `Nothing is named like “${query}”.`
}

export type HubCopy = typeof HUB_COPY
