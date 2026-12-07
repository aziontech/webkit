import type { DocLayoutNavGroup, DocLayoutSection } from '@aziontech/ui/doc-layout'
import type { DocTableOfContentsGroup } from '@aziontech/ui/doc-table-of-contents'

import type { ShellDocsFooterColumn, ShellDocsSocial } from '../blocks/shell-docs.vue'

export const DOCS_PATHS = {
  home: '/docs',
  guide: '/docs/guides/first-deploy',
  reference: '/docs/reference/request-rules',
  changelog: '/docs/changelog'
}

export const docsSections: DocLayoutSection[] = [
  { label: 'Guides', href: DOCS_PATHS.guide },
  { label: 'API reference', href: DOCS_PATHS.reference },
  { label: 'Changelog', href: DOCS_PATHS.changelog }
]

export const docsNavigation: DocLayoutNavGroup[] = [
  {
    label: 'Get started',
    items: [
      { id: 'overview', label: 'Overview', href: DOCS_PATHS.home },
      { id: 'first-deploy', label: 'First deploy in a few minutes', href: DOCS_PATHS.guide }
    ]
  },
  {
    label: 'API reference',
    items: [{ id: 'request-rules', label: 'Request rules', href: DOCS_PATHS.reference }]
  },
  {
    label: 'Updates',
    items: [{ id: 'changelog', label: 'Changelog', href: DOCS_PATHS.changelog }]
  }
]

export const docsOutlineGroups: DocTableOfContentsGroup[] = [
  {
    label: 'GitHub',
    links: [
      { label: 'Azion Docs', href: 'https://github.com/aziontech', icon: 'az az-github' },
      {
        label: 'Contribute to this page',
        href: 'https://github.com/aziontech/azion',
        icon: 'az az-pencil'
      }
    ]
  },
  {
    label: 'Community',
    links: [
      { label: 'Discord', href: 'https://discord.gg/azion', icon: 'az az-discord' },
      { label: 'X', href: 'https://x.com/aziontech', icon: 'az az-x-brand' }
    ]
  }
]

export const docsFooterColumns: ShellDocsFooterColumn[] = [
  { title: 'Products', links: ['Applications', 'Functions', 'Object Storage', 'SQL Database'] },
  { title: 'Developers', links: ['Docs', 'API Reference', 'Dev Tools', 'Changelog'] },
  { title: 'Company', links: ['About', 'Customers', 'Careers', 'Contact'] }
]

export const docsSocials: ShellDocsSocial[] = [
  { icon: 'az az-github', label: 'Azion on GitHub', href: 'https://github.com/aziontech' },
  {
    icon: 'az az-linkedin',
    label: 'Azion on LinkedIn',
    href: 'https://www.linkedin.com/company/aziontech'
  },
  { icon: 'az az-x-brand', label: 'Azion on X', href: 'https://x.com/aziontech' },
  { icon: 'az az-discord', label: 'Azion on Discord', href: 'https://discord.gg/azion' }
]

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
  { label: 'Endpoint', page: 'Request rules', href: `${DOCS_PATHS.reference}#endpoint` },
  { label: 'Request body', page: 'Request rules', href: `${DOCS_PATHS.reference}#request-body` },
  { label: 'Fields', page: 'Request rules', href: `${DOCS_PATHS.reference}#fields` },
  {
    label: 'Request rules in API v4',
    page: 'Changelog',
    href: `${DOCS_PATHS.changelog}#2026-12-01`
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
