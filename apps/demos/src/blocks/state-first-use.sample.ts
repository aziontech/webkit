import { FIRST_USE_COPY } from './state-first-use.first-use-copy'
import type { FirstUseMethod, FirstUsePromo } from './state-first-use.vue'

export const sampleMethods: FirstUseMethod[] = [
  {
    id: 'import',
    icon: 'az az-github',
    title: FIRST_USE_COPY.githubTitle,
    description: FIRST_USE_COPY.githubDescription,
    action: FIRST_USE_COPY.import,
    primary: true
  },
  {
    id: 'cli',
    icon: 'az az-code',
    title: FIRST_USE_COPY.cliTitle,
    description: FIRST_USE_COPY.cliDescription,
    command: 'azion deploy'
  },
  {
    id: 'create',
    icon: 'az az-globe',
    title: FIRST_USE_COPY.scratchTitle,
    description: FIRST_USE_COPY.scratchDescription,
    action: FIRST_USE_COPY.create
  }
]

export const sampleScratchMethod: FirstUseMethod = {
  id: 'create',
  icon: 'az az-globe',
  title: FIRST_USE_COPY.scratchTitle,
  description: FIRST_USE_COPY.scratchDescription,
  action: FIRST_USE_COPY.create,
  primary: true
}

export const samplePromos: FirstUsePromo[] = [
  {
    id: 'catalog',
    title: FIRST_USE_COPY.catalogTitle,
    description: FIRST_USE_COPY.catalogDescription,
    href: 'https://www.azion.com/en/documentation/platform/marketplace/templates/',
    external: true,
    marks: 'frameworks'
  },
  {
    id: 'agent',
    title: FIRST_USE_COPY.agentTitle,
    description: FIRST_USE_COPY.agentDescription,
    href: '/',
    marks: 'agents'
  }
]
