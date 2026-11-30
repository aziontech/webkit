import { PATTERNS } from './patterns.ts'

export type AreaId =
  'brand' | 'content' | 'foundations' | 'product-ui' | 'website' | 'templates' | 'ai'

type Area = { id: AreaId; to: string; locked?: boolean }

export const AREAS: Area[] = [
  { id: 'brand', to: '/brand' },
  { id: 'content', to: '/content' },
  { id: 'foundations', to: '/foundations' },
  { id: 'product-ui', to: '/product-ui' },
  { id: 'website', to: '/website' },
  { id: 'templates', to: '/templates', locked: true },
  { id: 'ai', to: '/ai' }
]

export const WEBSITE_CATEGORIES = ['section', 'marketing', 'scenes', 'docs']

export const isWebsiteCategory = (category: string) => WEBSITE_CATEGORIES.includes(category)

export const PAGE_FRAME_COMPONENTS = [
  'container',
  'module',
  'module-header',
  'spacer',
  'split-stack',
  'registration-frame'
]

export const WEBSITE_BLOCKS = { frame: 'shell/shell-site', docs: 'shell/shell-docs' }

export type AreaPage = {
  path: string
  area: AreaId
  title: string
  summary: string
  markdown: string
  llms?: string
}

function fromPattern(slug: string, path: string, area: AreaId): AreaPage {
  const page = PATTERNS.find((item) => item.slug === slug)
  if (!page) throw new Error(`No pattern ${slug} in skills/patterns.json`)
  return {
    path,
    area,
    title: page.title,
    summary: page.summary,
    markdown: page.markdown,
    llms: `/${page.markdown}`
  }
}

export const AREA_PAGES: AreaPage[] = [
  {
    path: '/product-ui',
    area: 'product-ui',
    title: 'Get started',
    summary: 'Install Azion UI, add the theme and render the first component.',
    markdown: 'packages/ui/README.md',
    llms: '/llms/foundations/usage.md'
  },
  fromPattern('site-pages', '/website', 'website'),
  {
    path: '/website/rules',
    area: 'website',
    title: 'Page rules',
    summary:
      'What an Azion web page may put on its column: sections, hero, frame, assets and copy.',
    markdown: 'rules/azion-ui-site-pages.md',
    llms: '/llms/foundations/site-pages.md'
  },
  fromPattern('microcopy', '/content/interface-text', 'content'),
  {
    path: '/content/sample-data',
    area: 'content',
    title: 'Sample data',
    summary:
      'What fake data looks like in examples and screenshots: example.com, Acme, fictional US people, empty forms.',
    markdown: 'rules/azion-ui-example-data.md'
  }
]

export const WEBSITE_INDEXES = ['sections', 'elements', 'frame', 'docs'] as const
export type WebsiteIndex = (typeof WEBSITE_INDEXES)[number]

export const WEBSITE_INDEX_LABEL = {
  sections: 'pageSections',
  elements: 'pageElements',
  frame: 'pageFrame',
  docs: 'docsPieces'
} as const satisfies Record<WebsiteIndex, string>

export const WEBSITE_INDEX_CATEGORIES: Record<WebsiteIndex, string[]> = {
  sections: ['section'],
  elements: ['marketing', 'scenes'],
  frame: [],
  docs: ['docs']
}

export const AREA_ROUTES = [
  '/brand',
  '/brand/logo',
  '/brand/illustration',
  '/content',
  '/content/names',
  '/foundations/icons',
  '/templates',
  ...AREA_PAGES.map((page) => page.path),
  ...WEBSITE_INDEXES.map((name) => `/website/${name}`)
]

export const MOVED: Record<string, string> = {
  '/foundations/getting-started': '/product-ui',
  '/foundations/site-pages': '/website/rules',
  '/foundations/icon': '/foundations/icons',
  '/patterns/site-pages': '/website',
  '/patterns/microcopy': '/content/interface-text',
  '/assets/icons': '/foundations/icons'
}

export function assetsTarget(hash: string): string {
  if (hash === '#brand') return '/brand/logo'
  if (hash === '#illustrations') return '/brand/illustration'
  if (hash === '#icons') return '/foundations/icons'
  return '/brand'
}

const startsWith = (path: string, prefix: string) =>
  path === prefix || path.startsWith(`${prefix}/`)

export function areaOf(path: string, isWebsiteComponent: (name: string) => boolean): AreaId | '' {
  const clean = path.replace(/\/+$/, '') || '/'
  if (startsWith(clean, '/components')) {
    const name = clean.slice('/components/'.length)
    return name && isWebsiteComponent(name) ? 'website' : 'product-ui'
  }
  if (startsWith(clean, '/blocks') || startsWith(clean, '/patterns')) return 'product-ui'
  return AREAS.find((area) => startsWith(clean, area.to))?.id ?? ''
}
