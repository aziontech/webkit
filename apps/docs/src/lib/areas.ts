import type { Messages } from './i18n'
import { PATTERNS } from './patterns.ts'

export type AreaId =
  'brand' | 'content' | 'foundations' | 'product-ui' | 'website' | 'templates' | 'ai'

type Area = { id: AreaId; to: string; locked?: boolean }

export const AREA_LABEL = {
  brand: 'areaBrand',
  content: 'areaContent',
  foundations: 'foundations',
  'product-ui': 'areaProductUi',
  website: 'areaWebsite',
  templates: 'areaTemplates',
  ai: 'aiNav'
} as const satisfies Record<AreaId, string>

export const AREAS: Area[] = [
  { id: 'brand', to: '/brand' },
  { id: 'content', to: '/content' },
  { id: 'foundations', to: '/foundations' },
  { id: 'product-ui', to: '/product-ui' },
  { id: 'website', to: '/website' },
  { id: 'templates', to: '/templates', locked: true },
  { id: 'ai', to: '/ai' }
]

export const ENGLISH_ONLY_AREAS: readonly AreaId[] = ['brand', 'content', 'templates']

export const isEnglishOnly = (area: string | undefined) =>
  area !== undefined && (ENGLISH_ONLY_AREAS as readonly string[]).includes(area)

export const englishOnlyLang = (area: string | undefined, locale: string) =>
  isEnglishOnly(area) && locale !== 'en' ? 'en' : undefined

export const pathLang = (path: string, locale: string) =>
  englishOnlyLang(path.split('/')[1], locale)

export const ENGLISH_ONLY_KEYS = [
  'brand',
  'brandLead',
  'brandDefault',
  'brandReduced',
  'brandExtended',
  'brandTagline',
  'brandPaletteSwatches',
  'brandPalettePairings',
  'brandPalettePairingsLead',
  'brandPaletteOn',
  'brandPaletteMarks',
  'brandPaletteBody',
  'brandPaletteLarge',
  'brandOnDark',
  'brandOnLight',
  'brandTreatments',
  'brandTreatmentsLead',
  'brandMonochrome',
  'brandKnockout',
  'illustrations',
  'illustrationsLead',
  'brandPhotography',
  'brandPhotographyLead',
  'brandPhotographyNote',
  'areaBrand',
  'areaContent',
  'areaTemplates',
  'areaTeamOnly',
  'brandIntro',
  'contentIntro',
  'templatesIntro',
  'templatesOverview',
  'brandDownloads',
  'brandDownloadsLead',
  'brandDownloadsFonts',
  'brandDownloadsAction',
  'brandDownloadsFile',
  'templatesComingSoon',
  'logo',
  'illustration'
] as const satisfies readonly (keyof Messages)[]

export const isEnglishOnlyPlanned = (key: string) => /^(brand|content|templates)[A-Z]/.test(key)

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
  copy?: PlannedKey
  extra?: 'brand-palette'
}

export const CONTENT_ROOT = 'apps/docs/content'

type SourcePage = {
  path: string
  area: AreaId
  source: string
  copy: PlannedKey
  title: string
  summary: string
  extra?: AreaPage['extra']
}

const SOURCE_PAGES: SourcePage[] = [
  {
    path: '/brand/color',
    area: 'brand',
    source: 'brand/color',
    copy: 'brandColor',
    title: 'Color',
    summary:
      'The brand palette for slides, documents and print, the pairings that keep contrast, and how it maps to the product colors.',
    extra: 'brand-palette'
  },
  {
    path: '/brand/typography',
    area: 'brand',
    source: 'brand/typography',
    copy: 'brandTypography',
    title: 'Typography',
    summary:
      'The brand typefaces, how a page or a slide sets its type, and how that maps to the product type roles.'
  },
  {
    path: '/brand/partners',
    area: 'brand',
    source: 'brand/partners',
    copy: 'brandPartners',
    title: 'Partners and co-branding',
    summary:
      "How the Azion logo sits next to a partner's or a customer's logo, and which lockup to use."
  },
  {
    path: '/content/messaging',
    area: 'content',
    source: 'content/messaging',
    copy: 'contentMessaging',
    title: 'Messaging',
    summary: 'The headline, the tagline, and the four themes Azion talks about.'
  },
  {
    path: '/content/style',
    area: 'content',
    source: 'content/style',
    copy: 'contentStyle',
    title: 'Writing style',
    summary:
      'Spelling, punctuation, numbers and capitals for everything Azion writes outside the product interface.'
  }
]

function sourcePage({ source, ...page }: SourcePage): AreaPage {
  return { ...page, markdown: `${CONTENT_ROOT}/${source}.md`, llms: `/llms/${source}.md` }
}

export type PageSource = { route: string; path: string; markdown: string }

export const PAGE_SOURCES: PageSource[] = [
  { route: 'brand', path: '/brand', source: 'brand/overview' },
  { route: 'brand-logo', path: '/brand/logo', source: 'brand/logo' },
  { route: 'brand-illustration', path: '/brand/illustration', source: 'brand/imagery' },
  { route: 'icons', path: '/foundations/icons', source: 'brand/iconography' },
  { route: 'content', path: '/content', source: 'content/voice-and-tone' }
].map(({ source, ...page }) => ({ ...page, markdown: `${CONTENT_ROOT}/${source}.md` }))

export const pageSource = (route: unknown) =>
  PAGE_SOURCES.find((page) => page.route === route)?.markdown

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
  {
    path: '/product-ui/ways-to-use',
    area: 'product-ui',
    title: 'Ways to use a component',
    summary: 'One component, four ways in: app, docs page, site page and AI agent.',
    markdown: 'packages/ui/docs/WAYS_TO_USE.md',
    llms: '/llms/foundations/ways-to-use.md',
    copy: 'productUiWaysToUse'
  },
  {
    path: '/ai/generative-ui',
    area: 'ai',
    title: 'Generative UI',
    summary: 'A model answers with Azion UI components: the levels, the tree, the catalog and A2UI.',
    markdown: 'packages/ui/docs/GENERATIVE_UI.md',
    llms: '/llms/foundations/generative-ui.md',
    copy: 'aiGenerativeUi'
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
  },
  ...SOURCE_PAGES.map((page) => sourcePage(page))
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

export type PlannedKey =
  | 'brandOverview'
  | 'brandColor'
  | 'brandTypography'
  | 'brandPartners'
  | 'contentVoice'
  | 'contentMessages'
  | 'contentMessaging'
  | 'contentStyle'
  | 'productUiWaysToUse'
  | 'aiGenerativeUi'
  | 'productUiDemos'
  | 'productUiReleases'
  | 'websitePageFiles'
  | 'templatesSlides'
  | 'templatesDocuments'
  | 'templatesSpreadsheets'
  | 'templatesSocial'
  | 'templatesFonts'

export type PlannedPage = { path: string; area: AreaId; key: PlannedKey }

export const PLANNED_PAGES: PlannedPage[] = [
  { path: '/content/messages', area: 'content', key: 'contentMessages' },
  { path: '/product-ui/demos', area: 'product-ui', key: 'productUiDemos' },
  { path: '/product-ui/releases', area: 'product-ui', key: 'productUiReleases' },
  { path: '/website/page-files', area: 'website', key: 'websitePageFiles' },
  { path: '/templates/slides', area: 'templates', key: 'templatesSlides' },
  { path: '/templates/documents', area: 'templates', key: 'templatesDocuments' },
  { path: '/templates/spreadsheets', area: 'templates', key: 'templatesSpreadsheets' },
  { path: '/templates/social', area: 'templates', key: 'templatesSocial' },
  { path: '/templates/fonts', area: 'templates', key: 'templatesFonts' }
]

export type MenuArea = 'brand' | 'content' | 'product-ui' | 'website' | 'templates' | 'ai'

const plannedIn = (area: AreaId) =>
  PLANNED_PAGES.filter((page) => page.area === area).map((page) => page.path)

export const AREA_MENUS: Record<MenuArea, string[]> = {
  brand: [
    '/brand',
    '/brand/logo',
    '/brand/color',
    '/brand/typography',
    '/brand/illustration',
    '/brand/partners',
    '/brand/downloads'
  ],
  content: [
    '/content',
    '/content/messaging',
    '/content/style',
    '/content/interface-text',
    '/content/sample-data',
    '/content/messages'
  ],
  'product-ui': [
    '/product-ui',
    '/product-ui/ways-to-use',
    '/components',
    '/blocks',
    '/patterns',
    ...plannedIn('product-ui')
  ],
  website: [
    '/website',
    '/website/rules',
    ...WEBSITE_INDEXES.map((name) => `/website/${name}`),
    ...plannedIn('website')
  ],
  templates: ['/templates', ...plannedIn('templates')],
  ai: ['/ai', '/ai/generative-ui']
}

export const plannedBody = (path: string) => `${path.slice(1).replaceAll('/', '-')}.vue`

export const AREA_ROUTES = [
  '/brand',
  '/brand/logo',
  '/brand/illustration',
  '/brand/downloads',
  '/content',
  '/foundations/icons',
  '/templates',
  ...AREA_PAGES.map((page) => page.path),
  ...PLANNED_PAGES.map((page) => page.path),
  ...WEBSITE_INDEXES.map((name) => `/website/${name}`)
]

export const MOVED: Record<string, string> = {
  '/foundations/getting-started': '/product-ui',
  '/foundations/site-pages': '/website/rules',
  '/foundations/icon': '/foundations/icons',
  '/brand/colour': '/brand/color',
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
