import type { Messages } from './i18n'
import { PATTERNS } from './patterns.ts'

export type AreaId = 'brand' | 'foundations' | 'product-ui' | 'marketing' | 'ai'

type Area = { id: AreaId; to: string }

export const AREA_LABEL = {
  brand: 'areaBrand',
  foundations: 'foundations',
  'product-ui': 'areaProductUi',
  marketing: 'areaMarketing',
  ai: 'aiNav'
} as const satisfies Record<AreaId, string>

export const AREAS: Area[] = [
  { id: 'brand', to: '/brand' },
  { id: 'foundations', to: '/foundations' },
  { id: 'product-ui', to: '/product-ui' },
  { id: 'marketing', to: '/marketing' },
  { id: 'ai', to: '/ai' }
]

export const ENGLISH_ONLY_AREAS: readonly AreaId[] = ['brand']

export const isEnglishOnly = (area: string | undefined) =>
  area !== undefined && (ENGLISH_ONLY_AREAS as readonly string[]).includes(area)

export const englishOnlyLang = (area: string | undefined, locale: string) =>
  isEnglishOnly(area) && locale !== 'en' ? 'en' : undefined

type PageLanguage = { area: AreaId; english?: true }

export const isEnglishOnlyPage = (page: PageLanguage | undefined) =>
  page !== undefined && (page.english === true || isEnglishOnly(page.area))

export const isEnglishOnlyPath = (path: string) =>
  isEnglishOnly(path.split('/')[1]) ||
  [...AREA_PAGES, ...PLANNED_PAGES].some((page) => page.english && startsWith(path, page.path))

export const pathLang = (path: string, locale: string) =>
  isEnglishOnlyPath(path) && locale !== 'en' ? 'en' : undefined

export const bodyLang = (locale: string) => (locale === 'en' ? undefined : 'en')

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
  'brandIntro',
  'contentIntro',
  'brandDownloads',
  'brandDownloadsLead',
  'brandDownloadsFonts',
  'brandDownloadsAction',
  'brandDownloadsFile',
  'templatesComingSoon',
  'logo',
  'illustration'
] as const satisfies readonly (keyof Messages)[]

export const KEEP_ENGLISH_KEYS = [
  'api',
  'props',
  'slots',
  'tokens',
  'token',
  'tailwind',
  'agentPrompt'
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
  english?: true
  team?: true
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
  english?: true
  team?: true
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
    path: '/brand/messaging',
    area: 'brand',
    source: 'content/messaging',
    copy: 'contentMessaging',
    title: 'Messaging',
    summary: 'The headline, the tagline, and the four themes Azion talks about.'
  },
  {
    path: '/brand/writing-style',
    area: 'brand',
    source: 'content/style',
    copy: 'contentStyle',
    title: 'Writing style',
    summary:
      'Spelling, punctuation, numbers and capitals for everything Azion writes outside the product interface.'
  },
  {
    path: '/marketing/slides',
    area: 'marketing',
    source: 'templates/slides',
    copy: 'templatesSlides',
    title: 'Slide decks',
    summary:
      'The Azion deck model for PowerPoint and Google Slides: canvas, grid, theme, type, the twelve layouts, charts and tables.',
    english: true,
    team: true
  },
  {
    path: '/marketing/documents',
    area: 'marketing',
    source: 'templates/documents',
    copy: 'templatesDocuments',
    title: 'Documents',
    summary:
      'The Azion document model for Word and Google Docs: page, named styles, cover, header and footer, tables and the four kinds.',
    english: true,
    team: true
  },
  {
    path: '/marketing/spreadsheets',
    area: 'marketing',
    source: 'templates/spreadsheets',
    copy: 'templatesSpreadsheets',
    title: 'Spreadsheets',
    summary:
      'The Azion spreadsheet model for Excel and Google Sheets: workbook, About sheet, cell styles, number formats and charts.',
    english: true,
    team: true
  }
]

function sourcePage({ source, ...page }: SourcePage): AreaPage {
  return { ...page, markdown: `${CONTENT_ROOT}/${source}.md`, llms: `/llms/${source}.md` }
}

export type PageSource = { route: string; path: string; markdown: string }

export const PAGE_SOURCES: PageSource[] = [
  { route: 'brand', path: '/brand', source: 'brand/overview' },
  { route: 'brand-logo', path: '/brand/logo', source: 'brand/logo' },
  { route: 'icons', path: '/foundations/icons', source: 'brand/iconography' },
  { route: 'brand-voice', path: '/brand/voice-and-tone', source: 'content/voice-and-tone' }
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
    path: '/product-ui/build',
    area: 'product-ui',
    title: 'Build a component or a block',
    summary:
      'The steps from a request to a pull request, the gate behind each, and a checklist per kind of piece.',
    markdown: 'contributing/docs/BUILD_GUIDE.md',
    copy: 'productUiBuild'
  },
  {
    path: '/ai/generative-ui',
    area: 'ai',
    title: 'Generative UI',
    summary:
      'A model answers with Azion UI components: the levels, the tree, the catalog and A2UI.',
    markdown: 'packages/ui/docs/GENERATIVE_UI.md',
    llms: '/llms/foundations/generative-ui.md',
    copy: 'aiGenerativeUi'
  },
  fromPattern('site-pages', '/marketing/website', 'marketing'),
  {
    path: '/marketing/website/rules',
    area: 'marketing',
    title: 'Page rules',
    summary:
      'What an Azion web page may put on its column: sections, hero, frame, assets and copy.',
    markdown: 'rules/azion-ui-site-pages.md',
    llms: '/llms/foundations/site-pages.md'
  },
  fromPattern('microcopy', '/brand/interface-text', 'brand'),
  {
    path: '/foundations/visual-language',
    area: 'foundations',
    title: 'Visual language',
    summary:
      'The one standard every illustration, product visual, scene, diagram and backdrop is built to: kinds, color, canvas, motion and content.',
    markdown: 'packages/ui/docs/VISUAL_LANGUAGE.md',
    english: true
  },
  {
    path: '/brand/imagery',
    area: 'brand',
    title: 'Imagery',
    summary:
      'How Azion shows its product, which patterns sit behind content, and where the asset library fits.',
    markdown: `${CONTENT_ROOT}/brand/imagery.md`,
    llms: '/llms/brand/imagery.md',
    english: true
  },
  {
    path: '/foundations/sample-data',
    area: 'foundations',
    title: 'Sample data',
    summary:
      'What fake data looks like in examples and screenshots: example.com, Acme, fictional US people, empty forms.',
    markdown: 'rules/azion-ui-example-data.md',
    english: true
  },
  ...SOURCE_PAGES.map((page) => sourcePage(page))
]

export const WEBSITE_INDEXES = ['sections', 'elements', 'frame', 'docs'] as const
export type WebsiteIndex = (typeof WEBSITE_INDEXES)[number]

export const websiteIndexPath = (view: WebsiteIndex) =>
  view === 'docs' ? '/marketing/docs' : `/marketing/website/${view}`

const WEBSITE_INDEX_PATHS = WEBSITE_INDEXES.map(websiteIndexPath)

export const WEBSITE_INDEX_LABEL = {
  sections: 'pageSections',
  elements: 'pageElements',
  frame: 'pageFrame',
  docs: 'docsPieces'
} as const satisfies Record<WebsiteIndex, string>

export const WEBSITE_INDEX_LEAD = {
  sections: 'pageSectionsLead',
  elements: 'pageElementsLead',
  frame: 'pageFrameLead',
  docs: 'docsPiecesLead'
} as const satisfies Record<WebsiteIndex, string>

export const WEBSITE_INDEX_CATEGORIES: Record<WebsiteIndex, string[]> = {
  sections: ['section'],
  elements: ['marketing'],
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
  | 'productUiBuild'
  | 'aiGenerativeUi'
  | 'productUiDemos'
  | 'productUiReleases'
  | 'websitePageFiles'
  | 'templatesSlides'
  | 'templatesDocuments'
  | 'templatesSpreadsheets'
  | 'templatesSocial'
  | 'templatesEvents'
  | 'templatesClientLogos'
  | 'templatesRecognitions'

export type PlannedPage = {
  path: string
  area: AreaId
  key: PlannedKey
  english?: true
  team?: true
}

const template = (slug: string, key: PlannedKey): PlannedPage => ({
  path: `/marketing/${slug}`,
  area: 'marketing',
  key,
  english: true,
  team: true
})

export const PLANNED_PAGES: PlannedPage[] = [
  { path: '/foundations/messages', area: 'foundations', key: 'contentMessages', english: true },
  { path: '/product-ui/demos', area: 'product-ui', key: 'productUiDemos' },
  { path: '/product-ui/releases', area: 'product-ui', key: 'productUiReleases' },
  { path: '/marketing/website/page-files', area: 'marketing', key: 'websitePageFiles' },
  template('social', 'templatesSocial'),
  template('events', 'templatesEvents'),
  template('client-logos', 'templatesClientLogos'),
  template('recognitions', 'templatesRecognitions')
]

export type MenuArea = 'brand' | 'product-ui' | 'marketing' | 'ai'

export type MenuSection = { label?: 'areaContent' | 'marketingTemplates'; paths: string[] }

/** The asset library: one tab per kind, in the order the docs list them. */
export const ASSET_KINDS = [
  'product-visuals',
  'scenes',
  'diagrams',
  'backdrops',
  'brand-marks',
  'illustrations'
] as const
export type AssetKind = (typeof ASSET_KINDS)[number]

export const ASSET_LIBRARY = '/marketing/assets'
export const assetKindPath = (kind: AssetKind) => `${ASSET_LIBRARY}/${kind}`

export const VISUAL_CATEGORIES = [
  {
    id: 'workloads',
    title: 'Workloads',
    summary: 'Workloads, their deployments and domains, and the topology behind them.'
  },
  {
    id: 'applications',
    title: 'Applications',
    summary:
      'Applications and their modules: rules engine, cache, device groups, Application Accelerator, Image Processor and Load Balancer.'
  },
  {
    id: 'functions',
    title: 'Functions',
    summary: 'Functions: the code, the editor and the agent-assisted start.'
  },
  {
    id: 'firewall',
    title: 'Firewall and WAF',
    summary:
      'Firewalls and their modules: WAF, DDoS Protection, Bot Manager and Network Shield lists.'
  },
  {
    id: 'metrics',
    title: 'Metrics',
    summary: 'Real-Time Metrics: dashboards, panels, filters, error rates and scores.'
  },
  {
    id: 'events',
    title: 'Events',
    summary: 'Real-Time Events logs, filters and volume, and Data Stream sources and connectors.'
  },
  {
    id: 'storage',
    title: 'Storage',
    summary: 'Object Storage, SQL Database and KV Store.'
  },
  { id: 'dns', title: 'Edge DNS', summary: 'Edge DNS records, nameservers and DNSSEC.' },
  { id: 'ai', title: 'AI Inference', summary: 'AI Inference models, templates and functions.' },
  {
    id: 'platform',
    title: 'Platform',
    summary:
      'The account and its tools: the CLI, environments, variables, and access (personal tokens, teams and permissions, SSO).',
    planned: ['environments', 'variables', 'personal-tokens', 'teams-and-permissions', 'sso']
  }
] as const satisfies readonly {
  id: string
  title: string
  summary: string
  planned?: readonly string[]
}[]
export type VisualCategory = (typeof VISUAL_CATEGORIES)[number]['id']
export const visualCategoryPath = (category: VisualCategory) =>
  `${assetKindPath('product-visuals')}/${category}`

const ASSET_PATHS = [
  ASSET_LIBRARY,
  ...ASSET_KINDS.map(assetKindPath),
  ...VISUAL_CATEGORIES.map(({ id }) => visualCategoryPath(id))
]

export const ASSET_LIBRARY_LEAD =
  'Every product visual, scene, diagram, backdrop and brand mark Azion UI ships, built in code to one visual language. Pick by name; never draw your own.'

/** Title, lead and catalog kind of each tab of the asset library. */
export const ASSET_KIND_COPY: Record<
  AssetKind,
  { title: string; summary: string; catalog: string; renderer: string; deprecated?: true }
> = {
  'product-visuals': {
    title: 'Product visuals',
    summary:
      'Small animated mocks of real console screens and fragments, built from Azion UI components. The visual bank for product pages and feature cards.',
    catalog: 'productVisuals',
    renderer: 'ConsoleMockup'
  },
  scenes: {
    title: 'Scenes',
    summary:
      'Large, choreographed compositions: a whole console page, a trace, the runtime hero, the globe.',
    catalog: 'scenes',
    renderer: 'assets/*-scene'
  },
  diagrams: {
    title: 'Diagrams',
    summary:
      'Product architecture drawn from data: how the client, the platform and the origin connect.',
    catalog: 'diagrams',
    renderer: 'Diagram'
  },
  backdrops: {
    title: 'Backdrops',
    summary: 'Ambient layers behind words: textures, the network map and the globe.',
    catalog: 'backdrops',
    renderer: 'Texture, NetworkMap, Backdrop'
  },
  'brand-marks': {
    title: 'Brand marks',
    summary:
      'Partner, framework and certification marks, drawn theme-aware. Client logos and analyst recognitions are for the Azion team, in Marketing › Client logos and Marketing › Recognitions.',
    catalog: 'brandMarks',
    renderer: 'Marquee, QuoteTabs, LogoWall'
  },
  illustrations: {
    title: 'Illustrations',
    summary:
      'Deprecated. The old SVG scenes, kept only so live pages keep rendering. Use a product visual for a screen and a diagram for a concept.',
    catalog: 'illustrations',
    renderer: 'Illustration',
    deprecated: true
  }
}

const plannedIn = (area: AreaId) =>
  PLANNED_PAGES.filter((page) => page.area === area).map((page) => page.path)

export const BRAND_CONTENT = [
  '/brand/voice-and-tone',
  '/brand/messaging',
  '/brand/writing-style',
  '/brand/interface-text'
]

export const OFFICE_TEMPLATES = [
  '/marketing/slides',
  '/marketing/documents',
  '/marketing/spreadsheets'
]

export const FOUNDATIONS_CONTENT = [
  '/foundations/visual-language',
  '/foundations/messages',
  '/foundations/sample-data'
]

export const AREA_SECTIONS: Record<MenuArea, MenuSection[]> = {
  brand: [
    {
      paths: [
        '/brand',
        '/brand/logo',
        '/brand/color',
        '/brand/typography',
        '/brand/imagery',
        '/brand/partners'
      ]
    },
    { label: 'areaContent', paths: BRAND_CONTENT }
  ],
  'product-ui': [
    {
      paths: [
        '/product-ui',
        '/product-ui/ways-to-use',
        '/product-ui/build',
        '/components',
        '/blocks',
        '/patterns',
        ...plannedIn('product-ui')
      ]
    }
  ],
  marketing: [
    {
      paths: [
        '/marketing',
        '/marketing/website',
        '/marketing/website/rules',
        ...WEBSITE_INDEX_PATHS.filter((path) => path.startsWith('/marketing/website/')),
        '/marketing/website/page-files',
        websiteIndexPath('docs'),
        ASSET_LIBRARY
      ]
    },
    {
      label: 'marketingTemplates',
      paths: [
        ...OFFICE_TEMPLATES,
        ...PLANNED_PAGES.filter((page) => page.team).map((page) => page.path)
      ]
    }
  ],
  ai: [{ paths: ['/ai', '/ai/generative-ui'] }]
}

export const AREA_MENUS = Object.fromEntries(
  Object.entries(AREA_SECTIONS).map(([area, sections]) => [
    area,
    sections.flatMap((section) => section.paths)
  ])
) as Record<MenuArea, string[]>

export const plannedBody = (path: string) => `${path.slice(1).replaceAll('/', '-')}.vue`

export const AREA_ROUTES = [
  '/brand',
  '/brand/logo',
  '/brand/voice-and-tone',
  '/foundations/icons',
  '/marketing',
  ...ASSET_PATHS,
  ...AREA_PAGES.map((page) => page.path),
  ...PLANNED_PAGES.map((page) => page.path),
  ...WEBSITE_INDEX_PATHS
]

export const MOVED: Record<string, string> = {
  '/brand/illustration': '/brand/imagery',
  '/brand/downloads': '/brand/logo',
  '/foundations/illustrations': '/marketing/assets/illustrations',
  '/foundations/diagrams': '/marketing/assets/diagrams',
  '/foundations/brand-marks': '/marketing/assets/brand-marks',
  '/foundations/getting-started': '/product-ui',
  '/foundations/site-pages': '/marketing/website/rules',
  '/foundations/icon': '/foundations/icons',
  '/brand/colour': '/brand/color',
  '/patterns/site-pages': '/marketing/website',
  '/patterns/microcopy': '/brand/interface-text',
  '/patterns/azion-resources': '/patterns/product-screens/console-screens',
  '/assets/icons': '/foundations/icons',
  '/content': '/brand/voice-and-tone',
  '/content/messaging': '/brand/messaging',
  '/content/style': '/brand/writing-style',
  '/content/interface-text': '/brand/interface-text',
  '/content/sample-data': '/foundations/sample-data',
  '/content/messages': '/foundations/messages',
  '/website': '/marketing/website',
  '/website/rules': '/marketing/website/rules',
  '/website/sections': '/marketing/website/sections',
  '/website/elements': '/marketing/website/elements',
  '/website/frame': '/marketing/website/frame',
  '/website/docs': '/marketing/docs',
  '/website/page-files': '/marketing/website/page-files',
  '/templates': '/marketing',
  '/templates/slides': '/marketing/slides',
  '/templates/documents': '/marketing/documents',
  '/templates/spreadsheets': '/marketing/spreadsheets',
  '/templates/social': '/marketing/social',
  '/templates/fonts': '/brand/typography'
}

export const ASSETS_HASH_TARGETS: Record<string, string> = {
  '#brand': '/brand/logo',
  '#illustrations': assetKindPath('illustrations'),
  '#icons': '/foundations/icons'
}

export function assetsTarget(hash: string): string {
  return Object.hasOwn(ASSETS_HASH_TARGETS, hash) ? ASSETS_HASH_TARGETS[hash] : ASSET_LIBRARY
}

function startsWith(path: string, prefix: string) {
  return path === prefix || path.startsWith(`${prefix}/`)
}

export function areaOf(path: string, isWebsiteComponent: (name: string) => boolean): AreaId | '' {
  const clean = path.replace(/\/+$/, '') || '/'
  if (startsWith(clean, '/components')) {
    const name = clean.slice('/components/'.length)
    return name && isWebsiteComponent(name) ? 'marketing' : 'product-ui'
  }
  if (startsWith(clean, '/blocks') || startsWith(clean, '/patterns')) return 'product-ui'
  return AREAS.find((area) => startsWith(clean, area.to))?.id ?? ''
}
