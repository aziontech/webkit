export const CARD_COPY = {
  title: 'Applications',
  description: 'View and manage your applications.',
  documentation: 'Documentation',
  documentationAriaLabel: 'Documentation (opens in a new tab)',
  createApplication: 'Create application',

  filterPlaceholder: 'Filter applications',
  filterAriaLabel: 'Filter applications',
  listAriaLabel: 'Applications',
  retry: 'Retry',

  fieldName: 'Name',
  fieldStatus: 'Status',
  fieldDomain: 'Domain',
  fieldRegion: 'Region',
  fieldRequests: 'Requests in 24h',
  fieldOwner: 'Owner',

  statusLabel: (status: 'Active' | 'Degraded' | 'Inactive') =>
    ({ Active: 'Active', Degraded: 'Degraded', Inactive: 'Inactive' })[status],
  frameworkName: (framework: string) =>
    ({
      angular: 'Angular',
      astro: 'Astro',
      docusaurus: 'Docusaurus',
      eleventy: 'Eleventy',
      gatsby: 'Gatsby',
      hexo: 'Hexo',
      html: 'HTML',
      hugo: 'Hugo',
      javascript: 'JavaScript',
      jekyll: 'Jekyll',
      next: 'Next.js',
      nuxt: 'Nuxt',
      preact: 'Preact',
      qwik: 'Qwik',
      react: 'React',
      remix: 'Remix',
      stencil: 'Stencil',
      svelte: 'Svelte',
      typescript: 'TypeScript',
      vitepress: 'VitePress',
      vue: 'Vue',
      vuepress: 'VuePress'
    })[framework] ?? '',

  columns: 'Columns',
  toggleColumns: 'Toggle columns',
  alwaysShown: 'Always shown',
  viewSettings: 'View settings',
  view: 'View',
  viewList: 'List',
  viewCards: 'Cards',
  appearance: 'Appearance',
  density: 'Density',
  densityComfortable: 'Comfortable',
  densityCompact: 'Compact',
  columnLines: 'Column lines',
  rowStripes: 'Row stripes',
  wrapLines: 'Wrap lines',
  resizableColumns: 'Resizable columns',
  movableColumns: 'Movable columns',
  resetColumns: 'Reset columns',

  emptyTitle: 'No applications yet',
  emptyDescription: 'Create an application to start serving traffic.',
  noMatchTitle: 'No matching applications',
  noMatchDescription: 'No application matches these filters.',
  clearFilters: 'Clear filters',

  delete: 'Delete',
  deleteCount: (count: number) => `Delete (${count})`,
  deleteTitle: (count: number) =>
    count === 1 ? 'Delete application' : `Delete ${count} applications`,
  deleteConfirm: (count: number) => (count === 1 ? 'Delete application' : 'Delete applications'),
  deletePhrase: 'delete',
  deleteWarning: "Once confirmed, this action can't be reversed.",
  deleteConsequence: (count: number) =>
    count === 1
      ? 'The selected application will be deleted, along with its domains and settings:'
      : 'The selected applications will be deleted, along with their domains and settings:'
}

export type CardCopy = typeof CARD_COPY
