export const FIRST_USE_COPY = {
  title: 'Create your first resource',
  description: 'Start from scratch, from a template or by importing your code.',
  documentation: 'Documentation',
  loading: 'Loading resources',

  githubTitle: 'From GitHub',
  githubDescription: 'Import a repository and deploy it on every push.',
  import: 'Import',
  cliTitle: 'Via CLI',
  cliDescription: 'Run azion deploy and ship the branch you are on.',
  methodCommand: (method: string) => `${method} command`,
  copyMethodCommand: (method: string) => `Copy the ${method} command`,
  commandCopied: 'Command copied',
  scratchTitle: 'From scratch',
  scratchDescription: 'Point a domain at a service you already run.',
  create: 'Create',

  catalogTitle: 'Start from a Catalog template',
  catalogDescription: 'Deploy a framework starter and the resource that serves it, in one step.',
  opensInNewTab: '(opens in a new tab)',
  agentTitle: 'Set up your coding agent',
  agentDescription: 'Give your editor a prompt that teaches it to build and deploy here.'
}

export type FirstUseCopy = typeof FIRST_USE_COPY
