import { messages } from './i18n.ts'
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

export const OPENS_ITS_PAGE: Partial<Record<AreaId, string>> = {
  'product-ui': '/product-ui',
  marketing: '/marketing/website'
}

export const areaHome = (id: AreaId) =>
  OPENS_ITS_PAGE[id] ?? AREAS.find((area) => area.id === id)?.to ?? '/'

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
  team?: true
}

export const CONTENT_ROOT = 'apps/docs/content'

export const ACCESSIBILITY_STATEMENT_PATH = '/foundations/accessibility-statement'

type SourcePage = {
  path: string
  area: AreaId
  source: string
  copy: PlannedKey
  title: string
  summary: string
  extra?: AreaPage['extra']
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
    title: 'Co-branding',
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
    path: '/foundations/messages',
    area: 'foundations',
    source: 'content/messages',
    copy: 'contentMessages',
    title: 'Messages and errors',
    summary: 'The words of errors, empty states, confirmations and toasts.'
  },
  {
    path: ACCESSIBILITY_STATEMENT_PATH,
    area: 'foundations',
    source: 'foundations/accessibility-statement',
    copy: 'foundationsAccessibilityStatement',
    title: 'Accessibility statement',
    summary:
      'The accessibility standard Azion UI works to, its known limits, how it is tested and how to report a barrier.'
  },
  {
    path: '/marketing/slides',
    area: 'marketing',
    source: 'templates/slides',
    copy: 'templatesSlides',
    title: 'Slide decks',
    summary:
      'The Azion deck model for PowerPoint and Google Slides: canvas, grid, theme, type, the twelve layouts, charts and tables.',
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
    team: true
  }
]

function sourcePage({ source, ...page }: SourcePage): AreaPage {
  return { ...page, markdown: `${CONTENT_ROOT}/${source}.md`, llms: `/${source}.md` }
}

export type PageSource = { route: string; path: string; markdown: string }

export const PAGE_SOURCES: PageSource[] = [
  { route: 'brand', path: '/brand', source: 'brand/overview' },
  { route: 'foundations', path: '/foundations', source: 'foundations/overview' },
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

const GENERATIVE_UI_PAGES = [
  {
    slug: 'controlled',
    title: 'Controlled components',
    summary: 'The model calls a tool and your app draws its own component with the result.',
    copy: 'aiGenerativeUiControlled'
  },
  {
    slug: 'trees',
    title: 'Component trees',
    summary: 'The JSON tree a model writes, and what GenerativeView does with each node.',
    copy: 'aiGenerativeUiTrees'
  },
  {
    slug: 'catalog',
    title: 'Generative catalog',
    summary: 'Which components and props a model may use, and how to narrow them for one app.',
    copy: 'aiGenerativeUiCatalog'
  },
  {
    slug: 'actions',
    title: 'Actions and safety',
    summary:
      'Why a tree is untrusted, what the view holds back, and how an action meets your allow-list.',
    copy: 'aiGenerativeUiActions'
  },
  {
    slug: 'chat',
    title: 'Chat and MCP',
    summary:
      'The render_ui convention in the chat blocks, the MCP tools a model writes with, and the open-ended level (McpAppFrame).',
    copy: 'aiGenerativeUiChat'
  },
  {
    slug: 'a2ui',
    title: 'A2UI',
    summary: 'Read A2UI 1.0 views through an adapter, and offer the Azion UI catalog to an agent.',
    copy: 'aiGenerativeUiA2ui'
  }
] as const satisfies readonly { slug: string; title: string; summary: string; copy: PlannedKey }[]

export const AREA_PAGES: AreaPage[] = [
  {
    path: '/product-ui',
    area: 'product-ui',
    title: 'Get started',
    summary: 'Install Azion UI, add the theme and render the first component.',
    markdown: 'packages/ui/README.md',
    llms: '/foundations/usage.md'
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
      'A model answers with Azion UI components: the levels side by side and when to pick each.',
    markdown: 'packages/ui/docs/GENERATIVE_UI.md',
    llms: '/foundations/generative-ui.md',
    copy: 'aiGenerativeUi'
  },
  ...GENERATIVE_UI_PAGES.map(({ slug, title, summary, copy }): AreaPage => ({
    path: `/ai/generative-ui/${slug}`,
    area: 'ai',
    title,
    summary,
    markdown: `packages/ui/docs/generative-ui/${slug}.md`,
    llms: `/foundations/generative-ui-${slug}.md`,
    copy
  })),
  {
    ...fromPattern('site-pages', '/marketing/website', 'marketing'),
    title: messages.buildingWebsite
  },
  {
    path: '/marketing/website/rules',
    area: 'marketing',
    title: 'Website rules',
    summary:
      'What an Azion web page may put on its column: sections, hero, frame, assets and copy.',
    markdown: 'rules/azion-ui-site-pages.md',
    llms: '/foundations/site-pages.md'
  },
  fromPattern('microcopy', '/brand/interface-text', 'brand'),
  {
    path: '/foundations/surfaces',
    area: 'foundations',
    title: 'Surfaces',
    summary:
      'Where a component renders: a Vue app, Generative UI, a docs page in MDX and a site page in JSON.',
    markdown: 'packages/ui/docs/SURFACES.md',
    llms: '/foundations/surfaces.md',
    copy: 'foundationsSurfaces'
  },
  {
    path: '/foundations/visual-language',
    area: 'foundations',
    title: 'Visual language',
    summary:
      'The one standard every illustration, product visual, scene, diagram and backdrop is built to: kinds, color, canvas, motion and content.',
    markdown: 'packages/ui/docs/VISUAL_LANGUAGE.md'
  },
  {
    path: '/brand/imagery',
    area: 'brand',
    title: 'Imagery',
    summary:
      'How Azion shows its product, which patterns sit behind content, and where the asset library fits.',
    markdown: `${CONTENT_ROOT}/brand/imagery.md`,
    llms: '/brand/imagery.md'
  },
  {
    path: '/foundations/sample-data',
    area: 'foundations',
    title: 'Sample data',
    summary:
      'What fake data looks like in examples and screenshots: example.com, Acme, fictional US people, empty forms.',
    markdown: 'rules/azion-ui-example-data.md'
  },
  ...SOURCE_PAGES.map((page) => sourcePage(page))
]

export const WEBSITE_INDEXES = ['sections', 'elements', 'frame', 'docs'] as const
export type WebsiteIndex = (typeof WEBSITE_INDEXES)[number]

export const websiteIndexPath = (view: WebsiteIndex) =>
  view === 'docs' ? '/marketing/docs' : `/marketing/website/${view}`

const WEBSITE_INDEX_PATHS = WEBSITE_INDEXES.map(websiteIndexPath)

export const WEBSITE_INDEX_LABEL = {
  sections: 'websiteSections',
  elements: 'websiteElements',
  frame: 'websiteFrame',
  docs: 'docsPieces'
} as const satisfies Record<WebsiteIndex, string>

export const WEBSITE_INDEX_LEAD = {
  sections: 'websiteSectionsLead',
  elements: 'websiteElementsLead',
  frame: 'websiteFrameLead',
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
  | 'foundationsSurfaces'
  | 'foundationsAccessibilityStatement'
  | 'productUiBuild'
  | 'aiGenerativeUi'
  | 'aiGenerativeUiControlled'
  | 'aiGenerativeUiTrees'
  | 'aiGenerativeUiCatalog'
  | 'aiGenerativeUiActions'
  | 'aiGenerativeUiChat'
  | 'aiGenerativeUiA2ui'
  | 'productUiDemos'
  | 'releases'
  | 'templatesSlides'
  | 'templatesDocuments'
  | 'templatesSpreadsheets'
  | 'templatesSocial'
  | 'templatesEvents'
  | 'templatesLogos'

export const DEMOS_PATH = '/product-ui/demos'

export const demoCardPath = (flow: string) => `${DEMOS_PATH}#flow-${flow}`

export const demoPagePath = (flow: string) => `${DEMOS_PATH}/${flow}`

export const RELEASES_PATH = '/releases'

export const SITE_PATHS = [RELEASES_PATH]

export type PlannedPage = {
  path: string
  area: AreaId
  key: PlannedKey
  team?: true
}

const template = (slug: string, key: PlannedKey): PlannedPage => ({
  path: `/marketing/${slug}`,
  area: 'marketing',
  key,
  team: true
})

export const PLANNED_PAGES: PlannedPage[] = [
  template('social', 'templatesSocial'),
  template('events', 'templatesEvents'),
  template('logos', 'templatesLogos')
]

export type MenuArea = 'brand' | 'product-ui' | 'marketing' | 'ai'

export type MenuSection = {
  label?: 'areaContent' | 'marketingWebsite' | 'assets' | 'marketingTemplates'
  paths: string[]
}

export const ASSET_KINDS = [
  'product-visuals',
  'scenes',
  'backdrops',
  'diagrams',
  'illustrations'
] as const
export type AssetKind = (typeof ASSET_KINDS)[number]

const ASSET_LIBRARY = '/marketing/assets'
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
      'The account and its tools: the CLI, environments, variables, and access (personal tokens, teams and permissions, SSO).'
  }
] as const satisfies readonly {
  id: string
  title: string
  summary: string
}[]
export type VisualCategory = (typeof VISUAL_CATEGORIES)[number]['id']
export const visualCategoryPath = (category: VisualCategory) =>
  `${assetKindPath('product-visuals')}/${category}`

const ASSET_PATHS = [
  ...ASSET_KINDS.map(assetKindPath),
  ...VISUAL_CATEGORIES.map(({ id }) => visualCategoryPath(id))
]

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
  illustrations: {
    title: 'Illustrations',
    summary:
      'Deprecated. The old SVG scenes, kept only so live pages keep rendering. Use a product visual for a screen and a diagram for a concept.',
    catalog: 'illustrations',
    renderer: 'Illustration',
    deprecated: true
  }
}

export const SCENE_PAGES: Record<string, string> = {
  'console-application-scene': '/components/assets/console-application-scene',
  'console-trace-scene': '/components/assets/console-trace-scene',
  'runtime-api-scene': '/components/assets/runtime-api-scene'
}

export const SCENE_USE: Record<string, string> = {
  'console-application-scene':
    'A band about one Application feature, such as the rules engine or cache. Pass the tab the band is about.',
  'console-trace-scene':
    'A band about what happens to one request or one function run, in a MediaTabs media slot or a ConsoleShowcaseSection panel.',
  'runtime-api-scene': 'The hero of the Functions page, or a band about the runtime APIs.',
  'brand-globe-scene':
    'A hero or a closing band about the global network. It takes no props, so it has no props page.'
}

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
  '/foundations/surfaces',
  '/foundations/visual-language',
  '/foundations/messages',
  '/foundations/sample-data',
  ACCESSIBILITY_STATEMENT_PATH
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
      paths: ['/product-ui', '/product-ui/build', '/components', '/blocks', '/patterns', DEMOS_PATH]
    }
  ],
  marketing: [
    {
      label: 'marketingWebsite',
      paths: [
        '/marketing/website',
        '/marketing/website/rules',
        ...WEBSITE_INDEX_PATHS.filter((path) => path.startsWith('/marketing/website/')),
        websiteIndexPath('docs')
      ]
    },
    { label: 'assets', paths: ASSET_KINDS.map(assetKindPath) },
    {
      label: 'marketingTemplates',
      paths: [
        ...OFFICE_TEMPLATES,
        ...PLANNED_PAGES.filter((page) => page.team).map((page) => page.path)
      ]
    }
  ],
  ai: [
    {
      paths: [
        '/ai',
        '/ai/generative-ui',
        ...GENERATIVE_UI_PAGES.map(({ slug }) => `/ai/generative-ui/${slug}`)
      ]
    }
  ]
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
  ...ASSET_PATHS,
  ...AREA_PAGES.map((page) => page.path),
  ...PLANNED_PAGES.map((page) => page.path),
  DEMOS_PATH,
  ...SITE_PATHS,
  ...WEBSITE_INDEX_PATHS
]

export const MOVED: Record<string, string> = {
  '/product-ui/releases': RELEASES_PATH,
  '/product-ui/ways-to-use': '/foundations/surfaces',
  '/gallery/components/button': '/components/button',
  '/gallery/components/tag': '/components/tag',
  '/brand/illustration': '/brand/imagery',
  '/brand/downloads': '/brand/logo',
  '/foundations/illustrations': '/marketing/assets/illustrations',
  '/foundations/diagrams': '/marketing/assets/diagrams',
  '/foundations/brand-marks': '/marketing/logos',
  '/marketing/assets/brand-marks': '/marketing/logos',
  '/marketing/client-logos': '/marketing/logos',
  '/marketing/recognitions': '/marketing/logos',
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
  '/website/page-files': '/marketing/website',
  '/marketing': '/marketing/website',
  '/marketing/website/page-files': '/marketing/website',
  '/marketing/assets': assetKindPath('product-visuals'),
  '/templates': '/marketing/website',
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
  return Object.hasOwn(ASSETS_HASH_TARGETS, hash)
    ? ASSETS_HASH_TARGETS[hash]
    : assetKindPath('product-visuals')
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
