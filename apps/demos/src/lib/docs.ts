import { sampleTopics } from '../blocks/shell-docs.sample'

export const DOCS_PATHS = {
  home: '/docs',
  guide: '/docs/get-started/first-deploy',
  reference: '/docs/applications',
  releaseNotes: '/docs/release-notes'
}

export const findDocsTopic = (path: string | string[]) => {
  const slug = Array.isArray(path) ? path.join('/') : path
  return sampleTopics.find((topic) => topic.href === `${DOCS_PATHS.home}/${slug}`)
}

export interface DocsSearchSection {
  label: string
  page: string
  href: string
}

export const docsSearchSections: DocsSearchSection[] = [
  { label: 'Before you start', page: 'First deploy', href: `${DOCS_PATHS.guide}#before-you-start` },
  {
    label: 'Deploy a template via Console',
    page: 'First deploy',
    href: `${DOCS_PATHS.guide}#deploy-a-template`
  },
  {
    label: 'Deploy with Azion CLI',
    page: 'First deploy',
    href: `${DOCS_PATHS.guide}#deploy-with-cli`
  },
  { label: 'Request path', page: 'Applications', href: `${DOCS_PATHS.reference}#request-path` },
  {
    label: 'Rule structure',
    page: 'Applications',
    href: `${DOCS_PATHS.reference}#rule-structure`
  },
  {
    label: 'Scope and limits',
    page: 'Applications',
    href: `${DOCS_PATHS.reference}#scope-and-limits`
  },
  {
    label: 'Request rules in API v4',
    page: 'Release notes',
    href: `${DOCS_PATHS.releaseNotes}#2026-12-01`
  }
]

export interface DocsRelease {
  anchor: string
  label: string
  title: string
  version: string
  tags: string[]
  changes: string[]
}

export const docsReleases: DocsRelease[] = [
  {
    anchor: '2026-12-01',
    label: 'December 1, 2026',
    title: 'Request rules in API v4',
    version: 'API v4',
    tags: ['Applications', 'API'],
    changes: [
      'Create request rules over the API, one rule per call.',
      'An application holds up to 1,000 rules, evaluated in order.'
    ]
  },
  {
    anchor: '2026-11-17',
    label: 'November 17, 2026',
    title: 'Azion CLI 4.2',
    version: 'CLI 4.2.0',
    tags: ['CLI'],
    changes: [
      'The deploy command prints the domain when the application is live.',
      'The login command confirms the device in the browser with a code.'
    ]
  },
  {
    anchor: '2026-11-03',
    label: 'November 3, 2026',
    title: 'Function logs',
    version: 'Console',
    tags: ['Functions', 'Observe'],
    changes: [
      'The function page lists the last 1,000 log lines of each instance.',
      'Filter the logs by status code and time range.'
    ]
  }
]
