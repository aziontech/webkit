const en = {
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
  navigation: 'Site menu',
  siteHeader: 'Site',
  sections: 'Sections',
  onThisPage: 'On this page',
  theme: 'Theme',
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
  footerAzion: 'Azion',
  footerGithub: 'GitHub',
  footerNpm: 'npm',
  footerAccessibility: 'Accessibility',
  footerAzionDocs: 'Azion docs',
  footerConsole: 'Azion Console',
  home: 'Azion Design home',
  examples: 'Examples',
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
  galleryExamples: '{count} examples',
  galleryExampleOne: '{count} example',
  galleryLayout: 'Example layout',
  galleryTwoColumns: 'Two columns',
  galleryOneColumn: 'One column',
  galleryViewCode: 'View code',
  galleryDrawerContext: '{component} · {group}',
  galleryInstallation: 'Installation',
  galleryPackageManager: 'Package manager',
  galleryCopyInstall: 'Copy the {manager} install command',
  galleryCopySetup: 'Copy the {manager} setup commands',
  galleryCopyExampleCode: 'Copy the {example} example code',
  galleryExamplePreview: '{example} example preview',
  availableIn: 'Available in',
  availableInHintLabel: 'Where {component} renders',
  availableInHint: '{component} renders when you {ways}.',
  availableInHintSame: 'Each way draws the same component.',
  availableInApp: 'Vue App',
  availableInAppPhrase: 'import it in a Vue app',
  availableInChat: 'Generative UI',
  availableInChatPhrase: 'let a model return it in a Generative UI tree',
  availableInDocs: 'Docs (MDX)',
  availableInDocsPhrase: 'write its tag in a docs MDX page',
  availableInSite: 'Site (Page JSON)',
  availableInSitePhrase: 'add it to a site page JSON',
  galleryAssets: 'Assets',
  galleryAssetsIcons:
    'Icons: every valid name is in the <a href="/foundations/icons">icon gallery</a> (MCP <code>list_assets({ kind: "icons" })</code>). An unknown class renders nothing.',
  jumpToCategory: 'Jump to a category',
  copyForAi: 'Copy for AI',
  viewMarkdown: 'View as Markdown',
  viewFullMarkdown: 'View full docs as Markdown',
  gallerySchemaMapping: 'Schema mapping',
  openDemo: 'Open the demo',
  openBlock: 'Open the block',
  copied: 'Copied',
  install: 'Add to your project',
  states: 'States',
  stabilityPreview: 'Preview',
  deprecated: 'Deprecated',
  previewNote: 'Preview: the API may still change in a minor release until it is marked GA.',
  previewLink: 'How preview and GA work',
  guidelines: 'Guidelines',
  viewport: 'Viewport',
  viewportMobile: 'Mobile',
  viewportTablet: 'Tablet',
  viewportDesktop: 'Desktop',
  viewportFull: 'Full',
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
  architectureFiles:
    'The same values ship as Design Tokens JSON for design tools and native apps, in @aziontech/theme/tokens.',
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
  iconsAction: 'On select',
  iconsActions: {
    class: 'Copy the class',
    svg: 'Copy the SVG',
    'download-svg': 'Download SVG',
    'download-png': 'Download PNG (512px)'
  },
  iconsInk: 'Color of the interface and Azion icons',
  iconsInks: {
    text: 'Text color',
    muted: 'Muted',
    brand: 'Brand',
    info: 'Info',
    success: 'Success',
    warning: 'Warning',
    danger: 'Danger'
  },
  iconsFileFailed: 'Could not get the icon file. Try again.',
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
  iconsLead:
    'Every icon of @aziontech/icons, grouped as Azion products and platform, interface glyphs and third-party logos. Select one to copy its class, copy its SVG or download it as SVG or PNG.',
  brandOnDark: 'On dark',
  brandOnLight: 'On white',
  brandTreatments: 'One-color versions',
  brandTreatmentsLead:
    'For a one-color print, a document or a partner page that asks for a black or white logo. Set treatment on Brand; never recolor a copy.',
  brandMonochrome: 'Monochrome: black on white, white on dark.',
  brandKnockout: 'Knockout: on an orange fill.',
  openIcons: 'Open the icon gallery',
  homeTitle: 'The Azion design system, built for AI.',
  homeLead:
    'Components, blocks, patterns and foundations for the Azion Console, docs and site. Your AI agent reads the same catalog you browse here, and AI agents build Azion UI itself.',
  startWithAgents: 'Start with agents',
  pathsTitle: 'Start by role',
  pathsLead: 'Pick your path: build an app with Azion UI, or make Azion UI better.',
  pathBuildTitle: 'Start building',
  pathBuildBody:
    'Start from the demos with npx @aziontech/ui create, then build every screen from a demo flow, a block or existing components. The prompt sets your AI agent up with the MCP server, the guidance and the checks.',
  homeReleases: 'See what is new',
  pathBuildLink: 'Get started',
  pathContributeTitle: 'Start contributing',
  pathContributeBody:
    'Azion UI is built by AI agents, with any coding agent. Every change starts from a GitHub issue, then a spec or a block brief, a second-agent review, the build, every gate and a pull request. Demo flows are built the same way, from blocks.',
  copyContributePrompt: 'Copy the contributor prompt',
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
  areaMarketing: 'Marketing',
  marketingWebsite: 'Website',
  buildingWebsite: 'Building a website',
  marketingTemplates: 'Azion Kit',
  brandIntro: 'Who Azion is, visually.',
  contentIntro: 'How Azion writes.',
  foundationsIntro: 'The visual and behavior base every surface shares.',
  productUiIntro: 'Azion UI, the library the Azion Console is built from.',
  websiteIntro: 'Building azion.com and the docs site.',
  brandDownloads: 'Downloads',
  brandDownloadsLead: 'Every logo file in SVG, public for anyone to download.',
  brandDownloadsFonts:
    'Rubik and Roboto Mono are open fonts that ship with the theme. Proto Mono is a commercial font each app or designer licenses: the Azion team gets its files from the brand team. Brand › Typography says where each face goes.',
  brandDownloadsAction: 'Download',
  brandDownloadsFile: 'Download {name}',
  templatesComingSoon: 'Coming soon, for the Azion team',
  comingSoon: 'Coming soon',
  releasesEmptyTitle: 'No release notes yet',
  releasesEmptyDescription:
    'Each version gets its notes here when it is published. Until then, the changelog on GitHub lists every change.',
  releasesChangelog: 'Read the changelog on GitHub',
  releasedOn: 'Released on {date}',
  releasesPending: 'Not released yet',
  releasesNext: 'Next version',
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
  demosStepOne: '{count} step',
  demosSteps: '{count} steps',
  demosSeeFlow: 'See the steps and states',
  demoCopyTip: 'Copy this flow as Markdown, ready to paste into an assistant.',
  demoInstall: 'Install',
  demoInstallFiles:
    'The command writes {count} files into your app: the pages, the copies of the blocks they draw, the shared files and the routes.',
  demoStepsHeading: 'Steps',
  demoAddress: 'Address',
  demoStates: 'States to try',
  demoOpenState: 'Open this state',
  demoAdapt: 'Adapt it',
  demoPageFiles: 'Pages it writes',
  demoBlocks: 'Blocks in this flow',
  demoBlockStepOne: 'Step {steps}',
  demoBlockSteps: 'Steps {steps}',
  demosInstallNote:
    'Each flow installs into your app with one command: its pages, the block copies they import and their sample data, byte for byte what the demo runs.',
  plannedNote: 'This page is being written. Its address and its place in the menu will not change.',
  aiBrandContentTitle: 'Brand and content for agents',
  aiBrandContentLead:
    'The Brand pages, voice and writing included, are English only and change often, so they are not in the npm package. Agents read them from this site: /llms.txt lists them under Brand and content, each at /brand/<page>.md or /content/<page>.md. Logo use, colors, voice and product names come from there.',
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
      title: 'Co-branding',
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
      lead: 'How to word errors, empty states, confirmations and toasts. Where each message goes is in the Errors pattern under Product UI.'
    },
    foundationsAccessibilityStatement: {
      title: 'Accessibility statement',
      summary: 'The standard, the known limits and how to report a barrier.',
      lead: 'The accessibility standard Azion UI works to, its known limits, how it is tested and how to report a barrier.'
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
    foundationsSurfaces: {
      title: 'Surfaces',
      summary:
        'Where a component renders: a Vue app, Generative UI, a docs page in MDX and a site page in JSON.',
      lead: 'The four surfaces one component renders on, the same StatTile on each, and which kinds of component render where. Each component page lists its surfaces under Available in.'
    },
    productUiBuild: {
      title: 'Build a component or a block',
      summary: 'From a request to a pull request: the steps, their gates and a checklist per kind.',
      lead: 'The one guide to adding a component or a block to Azion UI: the steps from the request to the pull request, the gate that checks each, and a checklist per kind of piece that links every rule.'
    },
    aiGenerativeUi: {
      title: 'Generative UI',
      summary:
        'A model answers with Azion UI components: the levels side by side and when to pick each.',
      lead: 'How a model answers with Azion UI components instead of only text: the controlled, declarative and open-ended levels, when to pick each, and the pages of this section.'
    },
    aiGenerativeUiControlled: {
      title: 'Controlled components',
      summary: 'The model calls a tool and your app draws its own component with the result.',
      lead: 'The controlled level: your app draws its own component for a tool call or a structured answer, and maps the call to the component props.'
    },
    aiGenerativeUiTrees: {
      title: 'Component trees',
      summary: 'The JSON tree a model writes, and what GenerativeView does with each node.',
      lead: 'The declarative level: the shape of the tree a model writes, a full example, and what GenerativeView does with a valid, streaming, invalid or unknown node.'
    },
    aiGenerativeUiCatalog: {
      title: 'Generative catalog',
      summary: 'Which components and props a model may use, and how to narrow them for one app.',
      lead: 'The generative catalog: what each entry says, which components join it, how to narrow it for one app and how a model reads it.'
    },
    aiGenerativeUiActions: {
      title: 'Actions and safety',
      summary:
        'Why a tree is untrusted, what the view holds back, and how an action meets your allow-list.',
      lead: 'How GenerativeView treats model output as untrusted, how to validate a tree, and how an action reaches the allow-list of your app.'
    },
    aiGenerativeUiChat: {
      title: 'Chat and MCP',
      summary:
        'The render_ui convention in the chat blocks, the MCP tools a model writes with, and the open-ended level (McpAppFrame).',
      lead: 'How the AI chat blocks draw a tree a model sends through render_ui, the MCP tools that hand a model the catalog and check its tree, and the open-ended level (McpAppFrame).'
    },
    aiGenerativeUiA2ui: {
      title: 'A2UI',
      summary:
        'Read A2UI 1.0 views through an adapter, and offer the Azion UI catalog to an agent.',
      lead: 'How fromA2ui reads A2UI 1.0 messages into an Azion UI tree, the component mapping, how an agent targets the Azion UI catalog directly, and the limits.'
    },
    productUiDemos: {
      title: 'Demos',
      summary: 'Whole Console, website and docs flows on sample data, ready to open or install.',
      lead: 'Every demo is a flow of real pages built from Azion UI blocks, on sample data: the Console, the marketing website and the docs site. Open one to click through it, or install it into your app.'
    },
    releases: {
      title: 'Releases',
      summary:
        'What is new in each version: components, theme tokens, icons, the MCP server, brand pages and templates.',
      lead: 'Newest version first. Each line says what changed, who it affects and what to do about it.'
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
    templatesLogos: {
      title: 'Logos',
      summary:
        'Every logo Azion shows next to its own: clients, investors, technology, partners and recognitions.',
      lead: 'The logos Azion uses in decks, documents and pages, in one place. Each file comes in the versions its owner publishes, shown on a light and a dark surface. The page is for the Azion team: use a client, investor or partner logo only where Azion has the right to show it.'
    }
  },
  logo: 'Logo',
  illustration: 'Illustration and imagery',
  getStarted: 'Get started',
  overview: 'Overview',
  backTo: 'Back to {label}',
  websiteSections: 'Website sections',
  websiteSectionsLead:
    'Ready bands for azion.com pages, each named by the id a page writes in its sections.',
  websiteElements: 'Website elements',
  websiteElementsLead: 'Pieces you compose by hand into a page: heroes, quotes, stats and media.',
  websiteFrame: 'Website frame',
  websiteFrameLead:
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
  stagePreview: 'Preview',
  stageView: 'View',
  stageActions: 'Preview actions',
  stagePlace: '{at} of {count}',
  stageFullView: 'Full screen',
  stageDark: 'Dark preview',
  stageReload: 'Reload the preview',
  previous: 'Previous',
  next: 'Next',
  stateNotes: 'State notes',
  models: 'Two-way values',
  blockFile: 'File',
  codeLoadFailed: 'The code did not load.',
  copyBlockCode: 'Copy the code of {file}',
  blockGuidance:
    'When to use it, its parts, its data and its copy are in the full docs as Markdown.',
  stateCountOne: '{count} state',
  stateCount: '{count} states',
  foundationsLead:
    'Tokens, languages, direction, layout and accessibility: what every component is built on.',
  breakpoints: 'Breakpoints',
  containersAndMeasures: 'Containers and layout measures',
  assetsRenderedBy: 'Rendered by',
  scenesLead:
    'A scene is the main picture of a band or a hero: a whole workflow played out. A site section takes one in its scene slot, or by name in page data.',
  sceneShows: 'What it shows',
  sceneUse: 'When to use it',
  sceneName: 'Name',
  sceneProps: 'Props and examples',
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

export const messages: Messages = en

export function pageTitle(page?: string): string {
  return page ? `${page} — ${en.siteTitle}` : en.siteTitle
}

export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match
  )
}
