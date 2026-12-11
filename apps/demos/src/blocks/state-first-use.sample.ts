import type { FirstUseMethod, FirstUsePromo } from './state-first-use.vue'

export const sampleMethods: FirstUseMethod[] = [
  {
    id: 'import',
    icon: 'az az-github',
    title: 'From GitHub',
    description: 'Import a repository and deploy it on every push.',
    action: 'Import',
    primary: true
  },
  {
    id: 'cli',
    icon: 'az az-code',
    title: 'Via CLI',
    description: 'Run azion deploy and ship the branch you are on.',
    command: 'azion deploy'
  },
  {
    id: 'create',
    icon: 'az az-globe',
    title: 'From scratch',
    description: 'Point a domain at a service you already run.',
    action: 'Create'
  }
]

export const samplePromos: FirstUsePromo[] = [
  {
    id: 'catalog',
    title: 'Start from a Catalog template',
    description: 'Deploy a framework starter and the resource that serves it, in one step.',
    href: 'https://www.azion.com/en/documentation/platform/marketplace/templates/',
    external: true,
    marks: 'frameworks'
  },
  {
    id: 'agent',
    title: 'Set up your coding agent',
    description: 'Give your editor a prompt that teaches it to build and deploy here.',
    href: '/agent-setup',
    marks: 'agents'
  }
]
