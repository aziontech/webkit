import { computed, type ComputedRef, inject, type InjectionKey, shallowReactive, watch } from 'vue'

import { settings } from './settings'

export const en = {
  components: 'Components',
  blocks: 'Blocks',
  foundations: 'Foundations',
  patterns: 'Patterns',
  patternsLead:
    'How to build each kind of screen: forms, tables, states, errors, navigation and words. Each page is the same file an AI agent reads.',
  referenceFiles: 'Reference files',
  referenceFilesLead:
    'The tables and maps this pattern keeps in files of its own. An AI agent reads them from the same folder as the pattern.',
  patternGroups: {
    screens: 'Whole screens',
    forms: 'Forms and create flows',
    data: 'Data',
    feedback: 'Feedback and states',
    navigation: 'Navigation and layout',
    content: 'Content',
    ai: 'AI',
    azion: 'Azion APIs'
  },
  search: 'Search',
  searchPlaceholder: 'Search components, patterns, blocks and foundations…',
  noResults: 'Nothing matches that search.',
  openNavigation: 'Open navigation',
  navigation: 'Documentation',
  siteHeader: 'Site',
  sections: 'Sections',
  onThisPage: 'On this page',
  theme: 'Theme',
  language: 'Language',
  direction: 'Text direction',
  demoLanguage: 'Demo language',
  demoDirection: 'Demo direction',
  demoLocaleNote:
    'The sign-in block under ConfigProvider: its copy and every Azion UI string follow the language.',
  demoDirectionNote:
    'The sign-in block under ConfigProvider: every side, gap and arrow mirrors with the direction. The copy stays English, and each line keeps its own direction, as dir="auto" does for user text.',
  keyTableTitle: 'Keys by platform',
  keyTableNote:
    'The same shortcut on every console screen. Apple keyboards use Command where Windows, Linux and ChromeOS use Ctrl.',
  keyShortcuts: 'Keyboard shortcuts on this site',
  keyShortcutsNote:
    'Off, every shortcut on this site and in its examples does nothing and its key hints disappear, as in an app that passes keyboardShortcuts to ConfigProvider.',
  keyAction: 'Action',
  keyApple: 'macOS',
  keyOther: 'Windows, Linux and ChromeOS',
  keyClose: 'Close the top layer (menu, dialog, drawer)',
  keySubmit: 'Submit a short single-line form',
  keySubmitMultiline: 'Submit from a textarea or the code editor',
  keySave: 'Save a page that has a save bar',
  keyPalette: 'Open the command palette',
  keySearch: "Focus the page's search field",
  keyHelp: 'List the shortcuts of this screen',
  keyMove: 'Move between rows of a list or table',
  keyOpen: 'Open the focused row',
  keySelect: 'Select the focused row',
  keyDelete: 'Delete the focused row, after asking',
  rightToLeft: 'Right-to-left',
  leftToRight: 'Left-to-right',
  github: 'Azion UI on GitHub',
  newTab: '(opens in a new tab)',
  footer: 'Footer',
  footerAzionUi: 'Azion UI',
  siteName: 'Design',
  siteTitle: 'Azion Design',
  guides: 'Guides',
  footerAzion: 'Azion',
  footerGithub: 'GitHub',
  footerNpm: 'npm',
  footerAzionDocs: 'Azion docs',
  footerConsole: 'Azion Console',
  home: 'Azion Design home',
  examples: 'Examples',
  preview: 'Preview',
  code: 'Code',
  api: 'API',
  props: 'Props',
  events: 'Events',
  slots: 'Slots',
  subcomponents: 'Subcomponents',
  name: 'Name',
  type: 'Type',
  default: 'Default',
  description: 'Description',
  payload: 'Payload',
  scope: 'Scope',
  whenToUse: 'When to use',
  whenNotToUse: 'When not to use',
  do: 'Do',
  dont: "Don't",
  related: 'Related',
  accessibility: 'Accessibility',
  rightToLeftSection: 'Right-to-left',
  howItIsBuilt: 'How it is built',
  moreExamples: 'More examples',
  jumpToCategory: 'Jump to a category',
  copyForAi: 'Copy for AI',
  viewMarkdown: 'View as Markdown',
  openDemo: 'Open the demo',
  copied: 'Copied',
  install: 'Add to your project',
  states: 'States',
  stabilityPreview: 'Preview',
  deprecated: 'Deprecated',
  waysIn: 'Ways in',
  waysInApp: 'App (Vue)',
  waysInDocs: 'Docs (Markdown)',
  waysInSite: 'Site (page JSON)',
  waysInChat: 'Chat',
  waysInAgent: 'Agents',
  previewNote: 'Preview: the API may still change in a minor release until it is marked GA.',
  previewLink: 'How preview and GA work',
  guidelines: 'Guidelines',
  viewport: 'Viewport',
  viewportMobile: 'Mobile',
  viewportTablet: 'Tablet',
  viewportDesktop: 'Desktop',
  viewportFull: 'Full',
  openInNewTab: 'Open in a new tab',
  usedComponents: 'Built from',
  anatomy: 'Building blocks',
  writing: 'Copy',
  tokens: 'Tokens',
  light: 'Light',
  dark: 'Dark',
  value: 'Value',
  notFound: 'Page not found',
  notFoundLead: 'There is no page at this address.',
  backHome: 'Back to the start',
  filter: 'Filter',
  count: 'items',
  assets: 'Assets',
  icons: 'Icons',
  start: 'Start',
  homeNav: 'Home',
  gettingStarted: 'Getting started',
  copiedValue: 'Copied to the clipboard',
  copyFailed: 'Could not copy',
  token: 'Token',
  usage: 'Usage',
  usedBy: 'Used by',
  playMotion: 'Play {name}',
  stopMotion: 'Stop {name}',
  reducedMotion: 'Motion is reduced on this device.',
  tailwind: 'Tailwind',
  cssVariable: 'CSS variable',
  base: 'Base',
  live: 'Live',
  referenceOnly: 'Reference only',
  architectureTitle: 'Three layers of tokens',
  architectureLead:
    'Components read only the semantic layer, so one theme switch repaints every screen.',
  layerPrimitivesTitle: 'Primitives',
  layerPrimitivesText: 'Raw palettes, radii, type and effects. The same in every theme.',
  layerThemeTitle: 'Theme',
  layerThemeText:
    'Light and dark roles built from the primitives: surfaces, text, borders, status.',
  layerSemanticTitle: 'Semantic',
  layerSemanticText: 'Responsive bundles components use: type styles and the spacing rhythm.',
  semanticColors: 'Semantic colors',
  primitivePalette: 'Primitive palette',
  primitivePaletteLead:
    'The raw scales behind the theme. Read them for reference; style with the semantic tokens.',
  playgroundTitle: 'Color explorer',
  playgroundLead: 'Pick a token to see it at size, drawn with the token it pairs with.',
  category: 'Category',
  categoryTheme: 'Theme',
  categoryBackground: 'Background',
  categoryText: 'Text',
  categoryBorder: 'Border',
  sample: 'Sample',
  sampleHeading: 'Deploy closer to your users',
  sampleParagraph:
    'Applications run on the nearest edge node, so every request is answered close to the people who make it.',
  sampleLabel: 'Workload name',
  sampleButton: 'Deploy now',
  sampleLink: 'Read the documentation',
  sampleTag: 'Production',
  sampleOverline: 'Release notes',
  fontFamilies: 'Font families',
  fontWeights: 'Font weights',
  typeStyles: 'Type styles',
  typeStylesLead: 'Each style is one class. Grouped by role, largest to smallest.',
  radiusScale: 'Radius scale',
  radiusScaleLead: 'The primitive corner radii. Components read the shape tokens below instead.',
  shapeTokens: 'Shape tokens',
  shapeTokensLead: 'The semantic radius each kind of surface uses.',
  boxShadows: 'Elevation',
  dropShadows: 'Drop shadows',
  insetShadows: 'Inset shadows',
  easing: 'Easing',
  duration: 'Duration',
  animations: 'Animations',
  animationsLead: 'The catalogued animate-* utilities and when to use each.',
  sampleText: 'The edge is where your users are',
  spacingRhythm: 'Semantic rhythm',
  spacingRhythmLead:
    'Each step grows with the screen. The value in effect at this width is marked.',
  spacingScale: 'Numeric scale',
  iconsSearch: 'Search icons',
  iconsSize: 'Preview size',
  iconsAzion: 'Azion',
  iconsAzionLead:
    "Azion's own products, the parts inside them, the platform, solutions and services.",
  iconsInterface: 'Interface',
  iconsInterfaceLead: 'Generic glyphs that name an action, an object or a state, never a product.',
  iconsExternal: 'External',
  iconsExternalLead:
    'Logos of other companies and projects, used only to name that third party. Colored logos keep their own colors.',
  iconsColor: 'color',
  iconCategories: {
    product: 'Products',
    feature: 'Product features',
    platform: 'Platform',
    solution: 'Solutions',
    service: 'Services',
    arrow: 'Arrows',
    action: 'Actions',
    status: 'Status',
    file: 'Files',
    media: 'Media',
    communication: 'Communication',
    commerce: 'Commerce',
    person: 'People',
    device: 'Devices',
    data: 'Data',
    layout: 'Layout',
    object: 'Objects',
    git: 'Git',
    framework: 'Frameworks',
    'ai-model': 'AI models',
    'ai-tool': 'AI tools',
    'developer-tool': 'Developer tools',
    database: 'Databases',
    cms: 'Content management',
    observability: 'Observability and data',
    identity: 'Identity and sign-in',
    security: 'Security services',
    language: 'Languages',
    'online-service': 'Online services'
  } as Record<string, string>,
  iconsEmpty: 'No icons match that search',
  iconsEmptyLead: 'Try another name or keyword.',
  iconsCopy: 'Copy the class',
  assetsLead: 'The brand lockups, product illustrations and icons Azion UI ships.',
  brand: 'Brand',
  brandLead:
    'The Azion lockups of Brand. Keep the mark clear and unmodified, and pick the lockup that fits the space.',
  brandDefault: 'The AZION wordmark, for most surfaces.',
  brandReduced: 'The A glyph, for tight spaces such as avatars and favicons.',
  brandExtended: 'The wordmark with the technologies tagline.',
  brandTagline: 'The wordmark beside the tagline, for pieces that introduce Azion.',
  brandPaletteSwatches: 'Swatches',
  brandPalettePairings: 'Checked pairings',
  brandPalettePairingsLead:
    'Each text color on its background, with its contrast ratio. Body text needs 4.5:1, large text 3:1.',
  brandPaletteOn: 'On',
  brandPaletteMarks: 'Marks',
  brandPaletteBody: 'body text',
  brandPaletteLarge: 'large text only',
  illustrations: 'Illustrations',
  brandPhotography: 'Photography',
  brandPhotographyLead:
    'The photography style and sample photos: what a photo shows, its light and framing, and where photos go. Until they are here, show the product and the illustrations above, and use no photos.',
  brandPhotographyNote: 'The brand owner will supply the style and the sample photos.',
  illustrationsLead:
    'Product scenes drawn as inline SVG and repainted from the theme. Pass the name to Illustration.',
  iconsAssetLead: 'Every class of @aziontech/icons, searchable, with click to copy.',
  iconsLead:
    'Every icon of @aziontech/icons, grouped as Azion products and platform, interface glyphs and third-party logos. Select one to copy it.',
  brandOnDark: 'On dark',
  brandOnLight: 'On white',
  brandTreatments: 'One-color versions',
  brandTreatmentsLead:
    'For a one-color print, a document or a partner page that asks for a black or white logo. Set treatment on Brand; never recolor a copy.',
  brandMonochrome: 'Monochrome: black on white, white on dark.',
  brandKnockout: 'Knockout: on an orange fill.',
  openIcons: 'Open the icon gallery',
  homeTitle: 'The Azion design system, built for AI.',
  homeNote:
    'The prompt installs Azion UI and runs init, so your coding agent gets the MCP server, the guidance and the lint.',
  homeLead:
    'Components, blocks, patterns and foundations for the Azion Console, docs and site. Your AI agent reads the same catalog you browse here, and AI agents build Azion UI itself.',
  startWithAgents: 'Start with agents',
  agentPrompt:
    "Build my UI with the Azion design system. Install @aziontech/ui, @aziontech/theme and @aziontech/icons, run npx @aziontech/ui init, import the theme once, and compose the app from Azion UI's Vue components and design tokens instead of hand-rolled UI, following each component's documented props and compound API.",
  pathsTitle: 'Start by role',
  pathsLead: 'Pick your path: build an app with Azion UI, or make Azion UI better.',
  pathBuildTitle: 'Start building',
  pathBuildBody:
    'Install the packages, run npx @aziontech/ui init and compose your screens from blocks and components. Your AI agent gets the MCP server, the guidance and the lint in the same step.',
  pathBuildLink: 'Get started',
  pathContributeTitle: 'Start contributing',
  pathContributeBody:
    'Azion UI is built by AI agents. You open a GitHub issue; agents research it, write the spec, have a second agent review it, build, run every gate and the UI review, and open the pull request. No design file, no hand-built component.',
  pathContributeLink: 'How Azion UI is built',
  forAi: 'Azion UI for AI',
  aiNav: 'For AI',
  aiPageSummary:
    'The MCP server, the setup command, the guidance agents load, the checks they pass, and how agents build Azion UI itself.',
  aiTitle: 'Your AI agent reads the same Azion UI you do',
  aiLead:
    'This site is half of it. The other half is for AI agents: a server they query, guidance they load and checks that hold their code to the standard.',
  aiMcpTitle: 'MCP server',
  aiMcpBody:
    '@aziontech/ui-mcp answers search_blocks, get_component, list_tokens and validate_usage from the catalog of the version you installed.',
  aiInitTitle: 'One setup command',
  aiInitBody:
    'npx @aziontech/ui init wires the MCP server, the lint, the theme and the agent instructions in AGENTS.md.',
  aiGuidanceTitle: 'Skills, rules and patterns',
  aiGuidanceBody:
    'The guidance on this site ships as Markdown in the package, so an agent reads the pattern for the job before it writes a line.',
  aiChecksTitle: 'Checks that hold the line',
  aiChecksBody:
    'The lint presets, azion-ui doctor and azion-ui check fail the build on a wrong import, a raw color or a missing label.',
  exploreTitle: 'Explore Azion Design',
  exploreLead: 'Everything the system holds, for people and for agents.',
  exploreFoundations: 'Tokens, color, type, languages, right-to-left, accessibility and keyboard.',
  exploreComponents: 'Every component by category, rendered live from its first example.',
  explorePatterns: 'How to build forms, tables, errors, states and navigation.',
  exploreBlocks: 'Whole screens built from the components, in a resizable frame.',
  exploreAssets: 'The brand lockups, product illustrations and icons.',
  exploreAi: 'The MCP server, the setup command and how agents build Azion UI.',
  whyTitle: 'One kit powers every Azion interface',
  whyLead:
    '{components} components, {examples} live examples and {blocks} blocks: the same pieces behind the Azion Console, shaped by the teams who use them every day.',
  whyQualityTitle: 'Design for quality and speed',
  whyQualityBody:
    'Foundations you can trust and speed you can feel. Teams stop rebuilding the basics and ship the ideas that matter.',
  whyPeopleTitle: 'Built by the people who use it',
  whyPeopleBody:
    'The teams who build at Azion ask for what they need, and agents build it through one reviewed flow. It gets sharper every time it goes to work in the real product.',
  whyNextTitle: 'Ready for what comes next',
  whyNextBody:
    'Opinionated foundations with composable patterns, so the system keeps pace as the craft changes.',
  areaBrand: 'Brand',
  areaContent: 'Content',
  areaProductUi: 'Product UI',
  areaWebsite: 'Website',
  areaMarketing: 'Marketing',
  marketingTemplates: 'Azion team',
  brandIntro: 'Who Azion is, visually.',
  contentIntro: 'How Azion writes.',
  foundationsIntro: 'The visual and behavior base every surface shares.',
  productUiIntro: 'Azion UI, the library the Azion Console is built from.',
  websiteIntro: 'Building azion.com and the docs site.',
  marketingIntro:
    'The website, the docs site, and the slides, documents and posts the Azion team makes.',
  brandDownloads: 'Downloads',
  brandDownloadsLead: 'Every logo file in SVG, public for anyone to download.',
  brandDownloadsFonts:
    'Rubik and Roboto Mono are open fonts that ship with the theme. Proto Mono is licensed, so its files are not public: the Azion team gets them from the brand team. Brand › Typography says where each face goes.',
  brandDownloadsAction: 'Download',
  brandDownloadsFile: 'Download {name}',
  templatesComingSoon: 'Coming soon, for the Azion team',
  comingSoon: 'Coming soon',
  demosOpen: 'Open the demo',
  demosCopyCommand: 'Copy the install command',
  demosConsole: 'Console',
  demosConsoleSummary: 'Console screens: lists, create, detail, settings, the agent and support.',
  demosSite: 'Website',
  demosSiteSummary: 'Marketing pages built from page sections.',
  demosDocs: 'Docs',
  demosDocsSummary: 'Documentation pages built from the docs shell.',
  demosPages: 'Pages',
  demosBlocksUsed: 'Blocks it is built from',
  demosInstallNote:
    'Each flow installs into your app with one command: its pages, the block copies they import and their sample data, byte for byte what the demo runs.',
  plannedNote: 'This page is being written. Its address and its place in the menu will not change.',
  aiBrandContentTitle: 'Brand and content for agents',
  aiBrandContentLead:
    'The Brand pages, voice and writing included, are English only and change often, so they are not in the npm package. Agents read them from this site: /llms.txt lists them under Brand and content, each at /llms/brand/<page>.md or /llms/content/<page>.md. Logo use, colors, voice and product names come from there.',
  planned: {
    brandOverview: {
      title: 'Overview',
      summary: 'Who Azion is, visually.',
      lead: 'What the brand stands for in a few lines, its key elements at a glance, and a link to each brand page and to the downloads.'
    },
    brandColor: {
      title: 'Color',
      summary: 'The brand palette for marketing and print.',
      lead: 'The brand palette: the logo orange, the grays, the deep orange, the lavender and the blacks, what each one is for in marketing and print, and how each maps to the product color tokens in Foundations.'
    },
    brandTypography: {
      title: 'Typography',
      summary: 'The brand typefaces for headlines and print.',
      lead: 'The brand typefaces, the sizes for headlines and print, and how they relate to the product type, Rubik and Roboto Mono.'
    },
    brandPartners: {
      title: 'Partners and co-branding',
      summary: 'How the Azion logo sits next to another logo.',
      lead: 'How the Azion logo sits next to a partner or customer logo, the extended technologies lockup for administrative documents, and the tagline lockup.'
    },
    contentVoice: {
      title: 'Voice and tone',
      summary: 'How Azion sounds.',
      lead: "How Azion sounds, and how the tone shifts between a launch page, an error and a support reply, with Do and Don't pairs."
    },
    contentMessages: {
      title: 'Messages and errors',
      summary: 'The words of errors, empty states, confirmations and toasts.',
      lead: 'How to word errors, empty states, confirmations and toasts. Where each message goes stays in the Errors pattern under Product UI; this page is about the words.'
    },
    contentMessaging: {
      title: 'Messaging',
      summary: 'The headline, the tagline and the four themes Azion talks about.',
      lead: 'The headline, the tagline and the four themes Azion talks about.'
    },
    contentStyle: {
      title: 'Writing style',
      summary: 'Spelling, punctuation, numbers and capitals outside the product interface.',
      lead: 'Spelling, punctuation, numbers and capitals for everything Azion writes outside the product interface.'
    },
    productUiWaysToUse: {
      title: 'Ways to use a component',
      summary: 'One component, four ways in: app, docs page, site page and AI agent.',
      lead: 'How the same component reaches an app, a docs page, a site page and an AI agent, and which kinds of component take which way.'
    },
    productUiBuild: {
      title: 'Build a component or a block',
      summary: 'From a request to a pull request: the steps, their gates and a checklist per kind.',
      lead: 'The one guide to adding a component or a block to Azion UI: the steps from the request to the pull request, the gate that checks each, and a checklist per kind of piece that links every rule.'
    },
    aiGenerativeUi: {
      title: 'Generative UI',
      summary:
        'A model answers with Azion UI components: the levels, the tree, the catalog and A2UI.',
      lead: 'How a model answers with Azion UI components instead of only text: the three levels, the tree it writes, the catalog it picks from, the chat convention, the MCP tools and the A2UI adapter.'
    },
    productUiDemos: {
      title: 'Demos',
      summary: 'Whole Console, website and docs flows on sample data, ready to open or install.',
      lead: 'Every demo is a flow of real pages built from Azion UI blocks, on sample data: the Console, the marketing website and the docs site. Open one to click through it, or install it into your app.'
    },
    productUiReleases: {
      title: 'Releases',
      summary: 'What changed in each version.',
      lead: 'What changed in each version of Azion UI, and the migration guide to 6.0.'
    },
    websitePageFiles: {
      title: 'Writing a page file',
      summary: 'How an editor writes a page as data.',
      lead: 'For editors: how a page is written as data, with the list of sections and the fields of each one, and one full example.'
    },
    templatesSlides: {
      title: 'Slide decks',
      summary:
        'The Azion deck model for PowerPoint and Google Slides: canvas, grid, theme, type, the twelve layouts, charts and tables.',
      lead: 'One 16:9 dark canvas, one grid, one theme and twelve named layouts, with the exact values a person or an agent builds a deck from.'
    },
    templatesDocuments: {
      title: 'Documents',
      summary:
        'The Azion document model for Word and Google Docs: page, named styles, cover, header and footer, tables and the four kinds.',
      lead: 'Proposals, reports, letterheads and administrative documents on one page model and one set of named styles, with the exact values a person or an agent builds from.'
    },
    templatesSpreadsheets: {
      title: 'Spreadsheets',
      summary:
        'The Azion spreadsheet model for Excel and Google Sheets: workbook, About sheet, cell styles, number formats and charts.',
      lead: 'One workbook structure, one set of cell styles and number formats, with the exact values a person or an agent builds a spreadsheet from.'
    },
    templatesSocial: {
      title: 'Social',
      summary: 'Posts, banners and the email signature.',
      lead: 'Post and banner sizes for social networks, and the email signature.'
    },
    templatesEvents: {
      title: 'Events',
      summary: 'Badges, booth banners and stage screens.',
      lead: 'Event badges, booth banners, stage backdrops and the screens shown between talks, with the Azion brand.'
    },
    templatesClientLogos: {
      title: 'Client logos',
      summary: 'Logos of Azion clients, for the Azion team.',
      lead: 'The logos of Azion clients, in color, one-ink and reversed versions. They are for the Azion team only and are kept apart from the public brand marks.'
    },
    templatesRecognitions: {
      title: 'Recognitions',
      summary: 'Analyst firms, review sites and their badges, for the Azion team.',
      lead: 'The logos of the analyst firms and review sites that recognize Azion, and their badges, for a light and a dark surface. They are for the Azion team only and are kept apart from the public brand marks.'
    }
  },
  logo: 'Logo',
  illustration: 'Illustration and imagery',
  getStarted: 'Get started',
  overview: 'Overview',
  backTo: 'Back to {label}',
  pageSections: 'Page sections',
  pageSectionsLead:
    'Ready bands for azion.com pages, each named by the id a page writes in its sections.',
  pageElements: 'Page elements',
  pageElementsLead:
    'Pieces you compose by hand into a page: heroes, quotes, stats, media and scenes.',
  pageFrame: 'Page frame',
  pageFrameLead:
    'The column, module, spacer and split stack a page is framed with. They are listed in Layout too.',
  docsPieces: 'Docs site pieces',
  docsPiecesLead:
    'The pieces that build docs pages: page chrome, callouts, steps, cards and the table of contents.',
  openComponent: 'Open',
  categoryLeadOne: '{count} component',
  categoryLead: '{count} components',
  componentsLead: '{count} components, each with its examples, API and guidelines.',
  blocksLead:
    '{count} screens and fragments, each with its states, code and guidelines. Copy one with {command}.',
  copyPageTip: 'Copy this page as Markdown, ready to paste into an assistant.',
  copyBlockTip: 'Copy this block as Markdown, ready to paste into an assistant.',
  stateCountOne: '{count} state',
  stateCount: '{count} states',
  importTab: 'Import',
  foundationsLead:
    'Tokens, languages, direction, layout and accessibility: what every component is built on.',
  breakpoints: 'Breakpoints',
  containersAndMeasures: 'Containers and layout measures',
  assetsRenderedBy: 'Rendered by',
  assetsNameCountOne: '{count} name',
  assetsNameCount: '{count} names',
  assetsBuiltTo: 'built to',
  assetsUse: 'Use',
  illustrationsDeprecated: 'Illustrations are deprecated',
  motion: 'Motion',
  motionOn: 'Motion on',
  motionOff: 'Motion off'
}

export type Messages = typeof en

const LOADERS: Record<string, () => Promise<Messages>> = {
  'pt-BR': () => import('./i18n-pt-br').then((module) => module.ptBR),
  es: () => import('./i18n-es').then((module) => module.es)
}

const catalogs = shallowReactive<Record<string, Messages>>({ en })

export async function loadMessages(locale: string): Promise<void> {
  const load = LOADERS[locale]
  if (!load || catalogs[locale]) return
  catalogs[locale] = await load()
}

watch(
  () => settings.locale,
  (locale) => void loadMessages(locale),
  { immediate: true }
)

export const LOCALES = [
  { value: 'en', label: 'English' },
  { value: 'pt-BR', label: 'Português (Brasil)' },
  { value: 'es', label: 'Español' }
]

export const messages = computed(() => catalogs[settings.locale] ?? en)

export const PAGE_MESSAGES: InjectionKey<ComputedRef<Messages>> = Symbol('PageMessages')

export const usePageMessages = () => inject(PAGE_MESSAGES, messages)

export const pageMessages = (englishOnly: () => boolean) =>
  computed(() => (englishOnly() ? en : messages.value))

export function pageTitle(page?: string): string {
  return page ? `${page} — ${en.siteTitle}` : en.siteTitle
}

export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match
  )
}
