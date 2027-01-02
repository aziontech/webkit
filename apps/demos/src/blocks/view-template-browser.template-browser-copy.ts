export const TEMPLATE_BROWSER_COPY = {
  title: 'Templates',
  description: 'Start a project from a template and deploy it in a few steps.',
  documentation: 'Documentation',
  documentationAriaLabel: 'Documentation (opens in a new tab)',

  loadingAriaLabel: 'Loading templates',
  searchPlaceholder: 'Search templates',
  searchAriaLabel: 'Search templates',
  propertyName: 'Name',
  propertyCategory: 'Category',
  propertyFramework: 'Framework',

  categoryFrameworks: 'Frameworks',
  categoryStarters: 'Starters',
  categoryFunctions: 'Functions',

  retry: 'Try again',
  unavailableTitle: 'Templates are unavailable',
  unavailableDescription:
    'The catalog shows here once it loads. You can still deploy from your own repository.',
  importFromGit: 'Import from Git',
  emptyTitle: 'No templates yet',
  emptyDescription: 'Templates show here once the catalog has one.',
  noMatchTitle: 'No matching templates',
  noMatchDescription: 'No template matches this search. Remove a filter to widen the results.',
  clearFilters: 'Clear filters',

  detailsAriaLabel: 'Template details',
  detailFramework: 'Framework',
  detailCategory: 'Category',
  detailRepository: 'Repository',
  detailUpdated: 'Updated',
  readme: 'README',
  readmeDeployTitle: 'Deploy',
  readmeDeployBody:
    'Deploy creates a copy of this repository in your Git account, builds it and publishes it. Every push to the main branch deploys again.',
  readmeLocalTitle: 'Run it locally',
  readmeSettingsTitle: 'Settings',
  readmeSettingsBuild: 'The build command and the output folder are read from the project.',
  readmeSettingsEnvironment: 'Environment variables can be added after the first deploy.',
  viewRepository: 'View repository',
  viewRepositoryAriaLabel: 'View repository (opens in a new tab)',
  deploy: 'Deploy'
}

export type TemplateBrowserCopy = typeof TEMPLATE_BROWSER_COPY
