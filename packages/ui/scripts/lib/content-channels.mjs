export const MEDIA_URL = { maxLength: 2048, pattern: '^$|^(https://|/[^/\\\\\\s])\\S*$' }

export const ICON_NAME = { maxLength: 100, pattern: '^$|^az az-[a-z0-9-]+$' }

const SAFE_LINK = {
  maxLength: 2048,
  pattern: '^(https://|mailto:|tel:|/[^/\\\\\\s])\\S*$'
}

export const isIconField = (name) => name === 'icon' || /[a-z0-9]Icon$/.test(name)

export const CHANNELS = {
  app: 'Vue: the component imported from @aziontech/ui/<name> in an app, a block or a page.',
  docs: 'Markdown: a tag DocMarkdown renders, such as <FlowDiagram nodes={[…]} />.',
  site: 'Page JSON: an entry SitePage renders, either a page section by _id or a scene a band draws by name.',
  chat: 'Generative UI: a node of a generated view a model writes at run time, drawn by GenerativeView from catalog/generative.json.'
}

export const CONTENT_FOLDERS = ['chart', 'code', 'docs', 'marketing']

export const NOT_CONTENT = {
  'docs/doc-heading': 'Page chrome: Markdown writes a heading with #.',
  'docs/doc-hero': 'Page chrome: the docs landing header.',
  'docs/doc-layout': 'Page chrome: the docs shell.',
  'docs/doc-markdown': 'The Markdown renderer itself.',
  'docs/doc-page-header': 'Page chrome: built from the frontmatter.',
  'docs/doc-pager': 'Page chrome: built from the navigation.',
  'docs/doc-previous-next': 'Page chrome: built from the navigation.',
  'docs/doc-prose': 'Page chrome: the prose frame DocMarkdown renders into.',
  'docs/doc-table-of-contents': 'Page chrome: built from the headings.',
  'marketing/backdrop': 'A decorative layer behind a band, not content.',
  'marketing/site-page': 'The page JSON renderer itself.',
  'chart/chart-card': 'A frame for an app dashboard tile.'
}

const DOCS_PIECE = 'A docs piece; the site uses the marketing pieces and sections.'
const MARKETING_PIECE = 'A marketing piece; a docs page uses the doc- pieces.'

export const PIPE_TABLE = 'Markdown pipe table'

const BROWSER_FRAME =
  'A resizable viewport around a live Vue page (drag handles, copyable address); Markdown writes <Frame> around a screenshot and a site band frames a scene or a ConsoleMockup itself, so neither has a page to put inside it.'

const DATA_TABLE =
  'App-only: it drives app state (sorting, selection, paging, filters) through its engine; a docs page writes a Markdown pipe table and the site uses listing-table-section.'
const CODE_EDITOR =
  'App-only: the person edits code in it; docs and site show code a reader copies, which is a code fence (docs) or CodeBlock.'
const LOG_VIEWER =
  'App-only: it views a live run log (search, level filter, follow); docs and site show sample output as a code fence or CodeBlock.'
const TRACE =
  'App-only: it explores one run (expand, search, select a span for its details); docs and site explain where the time went with a FlowDiagram or a Chart.'

export const CONTENT_CHANNELS = {
  'data/flow-diagram': { docs: 'FlowDiagram', site: 'scene:FlowDiagram' },
  'content/illustration': { docs: 'Illustration', site: 'scene:Illustration' },
  'content/console-mockup': { docs: 'ConsoleMockup', site: 'scene:ConsoleMockup' },
  'marketing/diagram': { docs: 'Diagram', site: 'scene:Diagram' },
  'data/table': { docs: PIPE_TABLE, site: 'listing-table-section' },
  'content/carousel': { docs: 'Carousel', site: 'card-carousel-section' },
  'content/network-map': { docs: 'NetworkMap', site: 'network-section' },
  'content/pricing-card': { docs: 'PricingCard', site: 'pricing-plans-section' },
  'content/third-party-logo': { docs: 'ThirdPartyLogo', site: 'logo-wall-section' },
  'content/accordion': {
    site: 'scene:Accordion',
    outOfScope: { docs: 'Markdown writes <AccordionGroup>, which renders DocAccordionGroup.' }
  },
  'content/browser-frame': { outOfScope: { docs: BROWSER_FRAME, site: BROWSER_FRAME } },
  'content/card': {
    site: 'scene:Card',
    outOfScope: { docs: 'Markdown writes <Card>, which renders DocCard.' }
  },
  'content/embed': { docs: 'Embed', site: 'scene:Embed' },
  'content/integration-card': { docs: 'IntegrationCard', site: 'scene:IntegrationCard' },
  'content/key-value-list': { docs: 'KeyValueList', site: 'scene:KeyValueList' },
  'content/plan-feature-list': { docs: 'PlanFeatureList', site: 'scene:PlanFeatureList' },
  'data/data-table': {
    outOfScope: { docs: DATA_TABLE, site: DATA_TABLE }
  },
  'chart/bar-list': { docs: 'BarList', site: 'scene:BarList' },
  'chart/chart': { docs: 'Chart', site: 'scene:Chart' },
  'chart/contribution-graph': { docs: 'ContributionGraph', site: 'scene:ContributionGraph' },
  'chart/donut-chart': { docs: 'DonutChart', site: 'scene:DonutChart' },
  'chart/gauge-chart': { docs: 'GaugeChart', site: 'scene:GaugeChart' },
  'chart/map-chart': { docs: 'MapChart', site: 'scene:MapChart' },
  'chart/meter': {
    outOfScope: {
      docs: 'A usage bar for live account data in an app; a page shows a number or a GaugeChart.',
      site: 'A usage bar for live account data in an app; a page shows a number or a GaugeChart.'
    }
  },
  'chart/spark-chart': { docs: 'SparkChart', site: 'scene:SparkChart' },
  'chart/stat-tile': { docs: 'StatTile', site: 'scene:StatTile' },
  'chart/stat-tile-group': { docs: 'StatTileGroup', site: 'scene:StatTileGroup' },
  'chart/tracker': { docs: 'Tracker', site: 'scene:Tracker' },
  'code/code-block': {
    site: 'scene:CodeBlock',
    outOfScope: { docs: 'Markdown writes a code fence, which renders DocCodeGroup.' }
  },
  'code/code-editor': { outOfScope: { docs: CODE_EDITOR, site: CODE_EDITOR } },
  'code/log-viewer': { outOfScope: { docs: LOG_VIEWER, site: LOG_VIEWER } },
  'code/trace': { outOfScope: { docs: TRACE, site: TRACE } },
  'docs/doc-accordion': { docs: 'Accordion', outOfScope: { site: DOCS_PIECE } },
  'docs/doc-accordion-group': { docs: 'AccordionGroup', outOfScope: { site: DOCS_PIECE } },
  'docs/doc-agent-card': { docs: 'AgentCard', outOfScope: { site: DOCS_PIECE } },
  'docs/doc-call-to-action': { docs: 'CallToAction', outOfScope: { site: DOCS_PIECE } },
  'docs/doc-callout': { docs: 'Note', outOfScope: { site: DOCS_PIECE } },
  'docs/doc-card': { docs: 'Card', outOfScope: { site: DOCS_PIECE } },
  'docs/doc-card-group': { docs: 'CardGroup', outOfScope: { site: DOCS_PIECE } },
  'docs/doc-changelog-entry': { docs: 'Update', outOfScope: { site: DOCS_PIECE } },
  'docs/doc-code-group': { docs: 'CodeGroup', outOfScope: { site: DOCS_PIECE } },
  'docs/doc-frame': { docs: 'Frame', outOfScope: { site: DOCS_PIECE } },
  'docs/doc-item': { docs: 'Item', outOfScope: { site: DOCS_PIECE } },
  'docs/doc-prompt': { docs: 'Prompt', outOfScope: { site: DOCS_PIECE } },
  'docs/doc-steps': { docs: 'Steps', outOfScope: { site: DOCS_PIECE } },
  'marketing/call-to-action': {
    site: 'closing-call-to-action-section',
    outOfScope: { docs: MARKETING_PIECE }
  },
  'marketing/faq': { docs: 'Faq', site: 'faq-section' },
  'marketing/feature-item': {
    site: 'capability-grid-section',
    outOfScope: { docs: MARKETING_PIECE }
  },
  'marketing/hero': { site: 'hero-section', outOfScope: { docs: MARKETING_PIECE } },
  'marketing/link-directory': {
    site: 'platform-directory-section',
    outOfScope: { docs: MARKETING_PIECE }
  },
  'marketing/logo-wall': { site: 'logo-wall-section', outOfScope: { docs: MARKETING_PIECE } },
  'marketing/marquee': { site: 'template-gallery-section', outOfScope: { docs: MARKETING_PIECE } },
  'marketing/media-scroll': {
    site: 'feature-scroll-section',
    outOfScope: { docs: MARKETING_PIECE }
  },
  'marketing/media-split': { site: 'media-split-section', outOfScope: { docs: MARKETING_PIECE } },
  'marketing/media-tabs': { site: 'feature-tabs-section', outOfScope: { docs: MARKETING_PIECE } },
  'marketing/media-tile': { site: 'feature-tiles-section', outOfScope: { docs: MARKETING_PIECE } },
  'marketing/quote': { docs: 'Quote', site: 'recognition-marquee-section' },
  'marketing/quote-tabs': { site: 'client-quotes-section', outOfScope: { docs: MARKETING_PIECE } },
  'marketing/stats': { docs: 'Stats', site: 'stats-section' }
}

export function channelsOf(target) {
  const match = String(target).match(/^\.\/src\/components\/([^/]+\/[^/]+)\/([^/]+)\.(vue|ts)$/)
  if (!match) return null
  const [, folder, file] = match
  if (file !== folder.split('/')[1] && file !== 'index') return null
  const entry = CONTENT_CHANNELS[folder]
  const chat = CHAT_FOLDERS.has(folder)
  if (!entry && !chat) return null
  return [
    'app',
    ...(entry?.docs ? ['docs'] : []),
    ...(entry?.site ? ['site'] : []),
    ...(chat ? ['chat'] : [])
  ]
}

const INLINE = [
  'text',
  'Tag',
  'Badge',
  'SeverityTag',
  'StatusIndicator',
  'Avatar',
  'CopyText',
  'CurrencyAmount',
  'Kbd',
  'Link',
  'OutcomeIcon',
  'PaymentBrand',
  'PriorityTag',
  'StatusCode',
  'Timestamp'
]

const CONTENT = [
  'text',
  'Alert',
  'AudioPlayer',
  'BarList',
  'Badge',
  'Button',
  'Chart',
  'CodeBlock',
  'DonutChart',
  'EmptyState',
  'FilePreview',
  'FlowDiagram',
  'GaugeChart',
  'ImageGallery',
  'KeyValueList',
  'Progress',
  'SeverityTag',
  'SparkChart',
  'StatTile',
  'StatTileGroup',
  'StatusIndicator',
  'Table',
  'Tag',
  'Timeline',
  'Tracker',
  'VideoPlayer',
  'Avatar',
  'AvatarGroup',
  'BentoGrid',
  'CardGrid',
  'ChartCard',
  'ContributionGraph',
  'CopyButton',
  'CopyText',
  'CurrencyAmount',
  'Eyebrow',
  'IntegrationCard',
  'ItemGroup',
  'ItemList',
  'Kbd',
  'Link',
  'LogViewer',
  'MapChart',
  'MessageThread',
  'OutcomeIcon',
  'PaymentBrand',
  'PriorityTag',
  'QrCode',
  'Separator',
  'StatusCode',
  'Stepper',
  'Tabs',
  'ThirdPartyLogo',
  'Timestamp',
  'Trace',
  'Tree'
]

const IN_A_CELL = [...CONTENT, 'Card']

const FRAMED_CHARTS = [
  'Chart',
  'BarList',
  'ContributionGraph',
  'DonutChart',
  'GaugeChart',
  'MapChart',
  'SparkChart',
  'StatTile',
  'Tracker'
]

const treeNode = (depth) => ({
  type: 'object',
  properties: {
    id: { type: 'string', maxLength: 100 },
    label: { type: 'string', maxLength: 300 },
    icon: { type: 'string', ...ICON_NAME },
    description: { type: 'string', maxLength: 300 },
    disabled: { type: 'boolean' },
    ...(depth > 1 ? { children: { type: 'array', maxItems: 20, items: treeNode(depth - 1) } } : {})
  },
  required: ['id', 'label'],
  additionalProperties: false
})

const LIVE_ACTION =
  'it asks the app to open a page; the app checks the openUrl action against its allow-list like a Button, so a model never sets an href'

const CHART_MARKS = [
  'ChartGrid',
  'ChartAxis',
  'ChartLine',
  'ChartArea',
  'ChartBar',
  'ChartScatter',
  'ChartReference',
  'ChartCrosshair',
  'ChartTooltip',
  'ChartLegend'
]

const SERIES_CAPS = { series: 8, 'series.values': 366, labels: 366 }

const A_YEAR_OF_DAYS = 'a year of daily points is 366 values'

const SERIES_CAP_REASONS = { 'series.values': A_YEAR_OF_DAYS, labels: A_YEAR_OF_DAYS }

export const CHAT_COMPONENTS = {
  Accordion: {
    folder: 'content/accordion',
    description: 'Folds long answers into titled sections the reader opens one at a time.',
    props: ['type', 'collapsible', 'size', 'iconPosition'],
    children: { components: ['AccordionItem'] }
  },
  AccordionItem: {
    folder: 'content/accordion',
    part: 'accordion-item',
    description: 'One section of an Accordion: a trigger and its content, named by a unique value.',
    props: ['value', 'disabled'],
    children: { components: ['AccordionTrigger', 'AccordionContent'] }
  },
  AccordionTrigger: {
    folder: 'content/accordion',
    part: 'accordion-trigger',
    description: 'The title row of an AccordionItem; its text children are the title.',
    props: ['headingLevel'],
    children: 'text'
  },
  AccordionContent: {
    folder: 'content/accordion',
    part: 'accordion-content',
    description: 'The body of an AccordionItem, shown when it is open.',
    props: ['padded'],
    children: { components: CONTENT }
  },
  Alert: {
    folder: 'feedback/alert',
    description: 'A banner that tells the reader something went well, needs attention or failed.',
    props: ['severity', 'size', 'title', 'label'],
    children: 'none'
  },
  Badge: {
    folder: 'content/badge',
    description: 'A short count or label beside another value, such as a plan name.',
    props: ['label', 'variant', 'severity', 'size'],
    children: 'none'
  },
  AudioPlayer: {
    folder: 'content/audio-player',
    description:
      'Plays one audio clip, such as speech or music a model generated, with its transcript; src is an https URL or a path on the app.',
    props: [
      'src',
      'title',
      'duration',
      'transcript',
      'downloadable',
      'fileName',
      'loading',
      'error',
      'ariaLabel'
    ],
    limits: { transcript: { maxLength: 8000 } },
    children: 'none'
  },
  BarList: {
    folder: 'chart/bar-list',
    description:
      'Ranks a few named values with horizontal bars, such as the top paths by requests.',
    props: ['items', 'sort', 'color', 'error', 'emptyTitle', 'emptyDescription', 'ariaLabel'],
    caps: { items: 20 },
    children: 'none'
  },
  Button: {
    folder: 'action/button',
    description:
      'The one control a model may draw: asks the app to run the node action when pressed; the app decides whether it runs.',
    props: ['label', 'variant', 'size', 'icon', 'iconPosition', 'disabled', 'disabledReason'],
    require: ['label'],
    children: 'none',
    actionable: true
  },
  Card: {
    folder: 'content/card',
    description: 'A titled surface that groups related content, such as a metric with its chart.',
    props: ['title', 'padded'],
    children: { components: CONTENT }
  },
  Chart: {
    folder: 'chart/chart',
    description:
      'Plots one or more series over labels as lines, areas, bars or dots; its children are the marks to draw.',
    props: [
      'series',
      'labels',
      'orientation',
      'labelScale',
      'min',
      'max',
      'cap',
      'otherLabel',
      'height',
      'error',
      'emptyTitle',
      'emptyDescription',
      'ariaLabel'
    ],
    caps: SERIES_CAPS,
    capReasons: SERIES_CAP_REASONS,
    limits: { cap: { minimum: 1, maximum: 8 }, height: { minimum: 120, maximum: 640 } },
    children: { components: CHART_MARKS }
  },
  ChartArea: {
    folder: 'chart/chart',
    part: 'chart-area',
    description: 'Draws the series of its Chart as filled areas, stacked when asked.',
    props: ['ids', 'stacked', 'curve'],
    caps: { ids: 8 },
    children: 'none'
  },
  ChartAxis: {
    folder: 'chart/chart',
    part: 'chart-axis',
    description: 'Draws the x or the y axis of its Chart with tick labels.',
    props: ['type', 'ticks'],
    limits: { ticks: { minimum: 2, maximum: 24 } },
    children: 'none'
  },
  ChartBar: {
    folder: 'chart/chart',
    part: 'chart-bar',
    description: 'Draws the series of its Chart as bars, grouped or stacked.',
    props: ['ids', 'stacked', 'showLabels', 'type'],
    caps: { ids: 8 },
    children: 'none'
  },
  ChartCrosshair: {
    folder: 'chart/chart',
    part: 'chart-crosshair',
    description: 'Draws a hairline at the point the reader hovers or focuses.',
    props: [],
    children: 'none'
  },
  ChartGrid: {
    folder: 'chart/chart',
    part: 'chart-grid',
    description: 'Draws gridlines at the value ticks of its Chart.',
    props: [],
    children: 'none'
  },
  ChartLegend: {
    folder: 'chart/chart',
    part: 'chart-legend',
    description: 'Names each series of its Chart under the plot, with its total when asked.',
    props: ['total'],
    children: 'none'
  },
  ChartLine: {
    folder: 'chart/chart',
    part: 'chart-line',
    description: 'Draws the series of its Chart as lines.',
    props: ['ids', 'curve', 'markers'],
    caps: { ids: 8 },
    children: 'none'
  },
  ChartReference: {
    folder: 'chart/chart',
    part: 'chart-reference',
    description: 'Marks a limit on the value axis of its Chart as a line, or a range as a band.',
    props: ['value', 'from', 'to', 'label', 'severity'],
    children: 'none'
  },
  ChartScatter: {
    folder: 'chart/chart',
    part: 'chart-scatter',
    description: 'Draws the series of its Chart as dots.',
    props: ['ids'],
    caps: { ids: 8 },
    children: 'none'
  },
  ChartTooltip: {
    folder: 'chart/chart',
    part: 'chart-tooltip',
    description: 'Shows every series value at the point the reader hovers or focuses.',
    props: ['total'],
    children: 'none'
  },
  CodeBlock: {
    folder: 'code/code-block',
    description: 'Shows a snippet the reader copies, or the output a command printed.',
    props: [
      'code',
      'language',
      'type',
      'title',
      'showLabel',
      'showLineNumbers',
      'copyable',
      'size'
    ],
    caps: { code: 8000 },
    children: 'none'
  },
  DonutChart: {
    folder: 'chart/donut-chart',
    description: 'Shows how a whole splits into a few parts, such as traffic by country.',
    props: [
      'series',
      'type',
      'size',
      'cap',
      'otherLabel',
      'totalLabel',
      'error',
      'emptyTitle',
      'emptyDescription',
      'ariaLabel'
    ],
    caps: { series: 12, 'series.values': 366 },
    capReasons: { 'series.values': A_YEAR_OF_DAYS },
    limits: { cap: { minimum: 1, maximum: 12 } },
    children: 'none'
  },
  EmptyState: {
    folder: 'feedback/empty-state',
    description: 'Says there is nothing to show yet, or that a list failed to load, and why.',
    props: ['title', 'description', 'icon', 'size', 'bordered', 'severity', 'headingLevel'],
    children: 'none'
  },
  FilePreview: {
    folder: 'content/file-preview',
    description:
      'Shows one file inline: an image or PDF from src (an https URL or a path on the app), or the text of a text or JSON file from content.',
    props: ['fileName', 'mimeType', 'bytes', 'src', 'content', 'loading', 'error'],
    limits: { content: { maxLength: 8000 } },
    children: 'none'
  },
  FlowDiagram: {
    folder: 'data/flow-diagram',
    description:
      'Draws an architecture or the steps a request or a deploy goes through: nodes in groups, joined by connectors, with one path highlighted.',
    props: [
      'nodes',
      'groups',
      'edges',
      'highlightedKeys',
      'align',
      'uniform',
      'error',
      'showPorts',
      'ariaLabel'
    ],
    drop: ['bindable', 'bindOptions', 'boundValue', 'removable'],
    caps: {
      nodes: 24,
      groups: 12,
      edges: 48,
      highlightedKeys: 24,
      'nodes.metrics': 4,
      'nodes.fields': 12
    },
    children: 'none'
  },
  GaugeChart: {
    folder: 'chart/gauge-chart',
    description: 'Shows one reading against a range with thresholds, such as CPU usage.',
    props: [
      'value',
      'min',
      'max',
      'label',
      'thresholds',
      'size',
      'error',
      'emptyTitle',
      'emptyDescription',
      'ariaLabel'
    ],
    caps: { thresholds: 6 },
    children: 'none'
  },
  ImageGallery: {
    folder: 'content/image-gallery',
    description:
      'Shows images, such as ones a model generated, as a grid the reader opens full size; each src is an https URL or a path on the app.',
    props: ['items', 'loading', 'expectedCount', 'error'],
    schemas: {
      items: {
        type: 'array',
        maxItems: 12,
        items: {
          type: 'object',
          properties: {
            key: { type: 'string', maxLength: 100 },
            src: { type: 'string', ...MEDIA_URL },
            alt: { type: 'string', maxLength: 300 },
            fileName: { type: 'string', maxLength: 300 }
          },
          required: ['src'],
          additionalProperties: false
        }
      }
    },
    limits: { expectedCount: { minimum: 1, maximum: 12 } },
    children: 'none'
  },
  KeyValueList: {
    folder: 'content/key-value-list',
    description: 'Lists the settings or facts of one thing as labelled values.',
    props: ['variant', 'columns', 'ariaLabel'],
    children: { components: ['KeyValueListItem', 'KeyValueListGroup'] }
  },
  KeyValueListGroup: {
    folder: 'content/key-value-list',
    part: 'key-value-list-group',
    description: 'A titled column of KeyValueListItems inside a KeyValueList.',
    props: ['label'],
    children: { components: ['KeyValueListItem'] }
  },
  KeyValueListItem: {
    folder: 'content/key-value-list',
    part: 'key-value-list-item',
    description: 'One labelled value of a KeyValueList; its children are the value.',
    props: ['label'],
    children: { components: INLINE }
  },
  Progress: {
    folder: 'feedback/progress',
    description: 'Shows how far a known amount of work or a quota has gone.',
    props: ['value', 'max', 'variant', 'size', 'severity'],
    children: 'none'
  },
  SeverityTag: {
    folder: 'content/severity-tag',
    description: 'Labels a finding or an event with its security level.',
    props: ['severity', 'label', 'size'],
    children: 'none'
  },
  SparkChart: {
    folder: 'chart/spark-chart',
    description: 'A small trend line inline with text or in a table cell, with no axes.',
    props: ['values', 'type', 'color', 'size', 'fromZero', 'ariaLabel'],
    caps: { values: 366 },
    capReasons: { values: A_YEAR_OF_DAYS },
    children: 'none'
  },
  StatTile: {
    folder: 'chart/stat-tile',
    description: 'One headline metric: a label, a big figure, its change and an optional trend.',
    props: [
      'label',
      'value',
      'variant',
      'unit',
      'delta',
      'deltaLabel',
      'inverse',
      'trend',
      'error'
    ],
    caps: { trend: 366 },
    capReasons: { trend: A_YEAR_OF_DAYS },
    children: 'none'
  },
  StatTileGroup: {
    folder: 'chart/stat-tile-group',
    description:
      'A strip of related StatTiles in one card, such as the headline numbers of a report.',
    props: ['ariaLabel'],
    children: { components: ['StatTile'] }
  },
  StatusIndicator: {
    folder: 'feedback/status-indicator',
    description: 'A coloured dot and a short label for the current state of a resource.',
    props: ['severity', 'label'],
    children: 'none'
  },
  Table: {
    folder: 'data/table',
    description:
      'A read-only table of rows and columns; its children are a TableHeader and a TableBody.',
    props: ['bordered', 'density', 'wrapLines', 'error', 'emptyTitle', 'emptyDescription'],
    children: { components: ['TableCaption', 'TableHeader', 'TableBody'] }
  },
  TableBody: {
    folder: 'data/table',
    part: 'table-body',
    description: 'The body rows of a Table, under its header.',
    props: [],
    children: { components: ['TableRow'] }
  },
  TableCaption: {
    folder: 'data/table',
    part: 'table-caption',
    description: 'The line that names a Table; its text children are the name.',
    props: [],
    children: 'text'
  },
  TableCell: {
    folder: 'data/table',
    part: 'table-cell',
    description: 'One cell of a body row; its children are the value.',
    props: ['align', 'grow', 'principal'],
    children: { components: INLINE }
  },
  TableHeadCell: {
    folder: 'data/table',
    part: 'table-head-cell',
    description: 'One column heading; its text children are the heading.',
    props: ['align', 'grow', 'principal'],
    children: 'text'
  },
  TableHeader: {
    folder: 'data/table',
    part: 'table-header',
    description: 'The heading row band of a Table.',
    props: ['density'],
    children: { components: ['TableRow'] }
  },
  TableRow: {
    folder: 'data/table',
    part: 'table-row',
    description: 'One row: TableHeadCells in the header, TableCells in the body.',
    props: [],
    children: { components: ['TableHeadCell', 'TableCell'] }
  },
  Tag: {
    folder: 'content/tag',
    description: 'A short status or category label, such as Active or Production.',
    props: ['label', 'variant', 'severity', 'size', 'icon'],
    children: 'none'
  },
  Timeline: {
    folder: 'content/timeline',
    description: 'Lists what happened to one thing, newest or oldest first, as dated events.',
    props: [
      'size',
      'timeFormat',
      'ariaLabel',
      'emptyTitle',
      'emptyDescription',
      'error',
      'headingLevel'
    ],
    children: { components: ['TimelineItem', 'TimelineGroup'] }
  },
  TimelineGroup: {
    folder: 'content/timeline',
    part: 'timeline-group',
    description: 'The events of one period in a Timeline, under its label.',
    props: ['label'],
    children: { components: ['TimelineItem'] }
  },
  TimelineItem: {
    folder: 'content/timeline',
    part: 'timeline-item',
    description: 'One event of a Timeline: what happened, who did it and when.',
    props: ['title', 'description', 'actor', 'time', 'severity', 'icon'],
    children: 'none'
  },
  Tracker: {
    folder: 'chart/tracker',
    description: 'A strip of blocks, one per period, coloured by state, such as daily uptime.',
    props: ['items', 'error', 'ariaLabel'],
    caps: { items: 90 },
    capReasons: { items: 'a quarter of daily blocks is 90 periods' },
    children: 'none'
  },
  Avatar: {
    folder: 'content/avatar',
    description:
      'A person or a team as a picture, initials or an icon, such as who did something; src is an https URL or a path on the app.',
    props: ['src', 'alt', 'label', 'icon', 'variant', 'size', 'pattern', 'presence'],
    children: 'none'
  },
  AvatarGroup: {
    folder: 'content/avatar-group',
    description:
      'A stack of avatars with a count of the rest, such as who is on a team or who joined a ticket.',
    props: ['items', 'max', 'size', 'orientation', 'ariaLabel'],
    caps: { items: 24 },
    limits: { max: { minimum: 1, maximum: 12 } },
    children: 'none'
  },
  BentoGrid: {
    folder: 'layout/bento-grid',
    description:
      'Lays tiles out as a mosaic of 2 to 4 columns whose cells can span columns and rows; its children are BentoGridCells.',
    props: ['ariaLabel', 'columns', 'mobileColumns'],
    children: { components: ['BentoGridCell'] }
  },
  BentoGridCell: {
    folder: 'layout/bento-grid',
    part: 'bento-grid-cell',
    description: 'One tile of a BentoGrid, spanning the columns and rows it asks for.',
    props: ['span', 'rows', 'variant', 'padded'],
    children: { components: IN_A_CELL }
  },
  CardGrid: {
    folder: 'layout/card-grid',
    description:
      'Lays cards side by side in 2 to 5 even columns that fold to one on a phone, such as a few integrations or plans.',
    props: ['variant', 'columns', 'mobileColumns', 'dividerColor', 'layout'],
    children: { components: ['CardGridCell', ...IN_A_CELL] }
  },
  CardGridCell: {
    folder: 'layout/card-grid',
    part: 'card-grid-cell',
    description: 'One framed cell of a CardGrid in the frame variant.',
    props: ['variant', 'padded'],
    children: { components: IN_A_CELL }
  },
  CopyButton: {
    folder: 'action/copy-button',
    description:
      'Copies a value from the answer, such as a key or a command, to the clipboard in the browser; it sends no action.',
    props: ['value', 'ariaLabel', 'copiedLabel', 'variant', 'size', 'disabled', 'icon'],
    limits: { value: { maxLength: 2000 } },
    children: 'none'
  },
  CopyText: {
    folder: 'content/copy-text',
    description:
      'A value shown in mono with a copy button beside it, such as an ID or a domain; the copy stays in the browser.',
    props: ['value', 'ariaLabel', 'copiedLabel', 'copyValue', 'size', 'bordered'],
    limits: { value: { maxLength: 2000 } },
    children: 'none'
  },
  CurrencyAmount: {
    folder: 'content/currency-amount',
    description: 'A price or a bill total, already formatted, with an optional prefix and suffix.',
    props: ['value', 'prefix', 'suffix', 'size'],
    children: 'none'
  },
  Eyebrow: {
    folder: 'content/eyebrow',
    description: 'A short uppercase label above a group; its text children are the label.',
    props: ['singleLine', 'prefix'],
    children: 'text'
  },
  Item: {
    folder: 'content/item',
    description:
      'One row of a list of resources: media, a title and a description, and trailing actions.',
    props: ['variant', 'size'],
    children: {
      components: ['ItemHeader', 'ItemMedia', 'ItemContent', 'ItemActions', 'ItemFooter']
    }
  },
  ItemActions: {
    folder: 'content/item',
    part: 'item-actions',
    description: 'The trailing controls of an Item, such as a Button or a CopyButton.',
    props: [],
    children: {
      components: ['Button', 'CopyButton', 'Link', 'Tag', 'Badge', 'StatusIndicator', 'StatusCode']
    }
  },
  ItemContent: {
    folder: 'content/item',
    part: 'item-content',
    description: 'The text column of an Item: its title and description.',
    props: [],
    children: { components: ['ItemTitle', 'ItemDescription'] }
  },
  ItemDescription: {
    folder: 'content/item',
    part: 'item-description',
    description: 'The muted line under an ItemTitle; its children are the text.',
    props: [],
    children: { components: INLINE }
  },
  ItemFooter: {
    folder: 'content/item',
    part: 'item-footer',
    description: 'An optional band at the bottom of an Item.',
    props: [],
    children: { components: INLINE }
  },
  ItemGroup: {
    folder: 'content/item',
    part: 'item-group',
    description: 'A list of Items with a gap between rows, for a list outside a card.',
    props: [],
    children: { components: ['Item'] }
  },
  ItemHeader: {
    folder: 'content/item',
    part: 'item-header',
    description: 'An optional band at the top of an Item.',
    props: [],
    children: { components: INLINE }
  },
  ItemList: {
    folder: 'content/item',
    part: 'item-list',
    description: 'A list of Items divided by rules, for a list inside a Card.',
    props: [],
    children: { components: ['Item'] }
  },
  ItemMedia: {
    folder: 'content/item',
    part: 'item-media',
    description: 'The leading media of an Item: an Avatar, a ThirdPartyLogo or a PaymentBrand.',
    props: [],
    children: { components: ['Avatar', 'ThirdPartyLogo', 'PaymentBrand', 'OutcomeIcon'] }
  },
  ItemTitle: {
    folder: 'content/item',
    part: 'item-title',
    description: 'The title line of an Item; its children are the text.',
    props: [],
    children: { components: INLINE }
  },
  Kbd: {
    folder: 'content/kbd',
    description:
      'A keyboard shortcut in a how-to answer, from modifier flags and keys or its text children.',
    props: ['meta', 'ctrl', 'shift', 'alt', 'size', 'keyName', 'keys', 'variant'],
    caps: { keys: 6 },
    children: 'text'
  },
  MessageThread: {
    folder: 'content/message-thread',
    description:
      'A support ticket or a comment thread, oldest first: replies, internal notes and event lines.',
    props: ['timestampFormat', 'loading', 'ariaLabel'],
    children: { components: ['MessageThreadItem', 'MessageThreadGroup'] }
  },
  MessageThreadGroup: {
    folder: 'content/message-thread',
    part: 'message-thread-group',
    description:
      'Earlier MessageThreadItems folded behind one button the reader opens; count is how many it holds.',
    props: ['count'],
    limits: { count: { minimum: 0, maximum: 999 } },
    children: { components: ['MessageThreadItem'] }
  },
  MessageThreadItem: {
    folder: 'content/message-thread',
    part: 'message-thread-item',
    description:
      'One reply, internal note or event of a MessageThread; its text children are the body.',
    props: ['type', 'author', 'avatarSrc', 'from', 'channel', 'timestamp', 'to', 'cc'],
    caps: { to: 10, cc: 10 },
    limits: { avatarSrc: MEDIA_URL },
    children: 'text'
  },
  OutcomeIcon: {
    folder: 'feedback/outcome-icon',
    description: 'A passed, failed or warning mark beside a check, with its spoken name.',
    props: ['severity', 'size', 'ariaLabel'],
    children: 'none'
  },
  PaymentBrand: {
    folder: 'content/payment-brand',
    description: 'The brand mark of a payment card, such as the card on file.',
    props: ['brand', 'size', 'ariaLabel', 'decorative'],
    children: 'none'
  },
  PriorityTag: {
    folder: 'content/priority-tag',
    description: 'The priority of a ticket or a task, from urgent to none.',
    props: ['priority', 'label', 'size'],
    children: 'none'
  },
  Separator: {
    folder: 'layout/separator',
    description: 'A rule that divides two parts of one answer, with an optional label.',
    props: ['orientation', 'label', 'decorative'],
    children: 'none'
  },
  StatusCode: {
    folder: 'content/status-code',
    description: 'An HTTP status, coloured by its class, with the request method when given.',
    props: ['code', 'method', 'size'],
    limits: { code: { maxLength: 10 } },
    children: 'none'
  },
  ThirdPartyLogo: {
    folder: 'content/third-party-logo',
    description:
      'The mark of a vendor or an integration, drawn as a wordmark of its name, such as GitHub or Stripe.',
    props: ['name', 'artwork', 'variant', 'ariaLabel', 'size', 'decorative'],
    limits: { name: { maxLength: 60 } },
    children: 'none'
  },
  Timestamp: {
    folder: 'content/timestamp',
    description:
      'When something happened, in the reader locale: relative, local, UTC or a clock time.',
    props: ['value', 'format', 'timeZone'],
    limits: { timeZone: { maxLength: 60 } },
    children: 'none'
  },
  Tabs: {
    folder: 'navigation/tabs',
    description:
      'Peer views of one answer, one shown at a time; defaultValue opens a tab and the reader switches tabs in the view.',
    props: ['defaultValue'],
    children: { components: ['TabsList', 'TabsContent'] }
  },
  TabsList: {
    folder: 'navigation/tabs',
    part: 'tabs-list',
    description: 'The row of TabsTriggers of a Tabs.',
    props: ['align'],
    children: { components: ['TabsTrigger'] }
  },
  TabsTrigger: {
    folder: 'navigation/tabs',
    part: 'tabs-trigger',
    description: 'One tab of a TabsList; its value names the TabsContent it opens.',
    props: ['value', 'label', 'disabled'],
    require: ['value', 'label'],
    children: 'none'
  },
  TabsContent: {
    folder: 'navigation/tabs',
    part: 'tabs-content',
    description: 'The panel a TabsTrigger with the same value opens.',
    props: ['value'],
    children: { components: IN_A_CELL }
  },
  Stepper: {
    folder: 'navigation/stepper',
    description:
      'The steps of a process with the status of each, such as a deploy; modelValue names the current step, and the view only shows it.',
    props: ['ariaLabel'],
    models: ['modelValue'],
    children: { components: ['StepperStep'] }
  },
  StepperStep: {
    folder: 'navigation/stepper',
    part: 'stepper-step',
    description: 'One step of a Stepper: a title, a description and a status.',
    props: ['value', 'title', 'description', 'status', 'disabled'],
    children: 'none'
  },
  Tree: {
    folder: 'data/tree',
    description:
      'A read-only outline of nested items the reader expands, such as the files of a build.',
    props: ['items', 'loading', 'error', 'size', 'emptyTitle', 'emptyDescription', 'ariaLabel'],
    schemas: { items: { type: 'array', maxItems: 50, items: treeNode(4) } },
    children: 'none'
  },
  Trace: {
    folder: 'code/trace',
    description:
      'Where the time of one request went: spans on a timeline by start and duration; the reader selects and zooms in the view.',
    props: [
      'spans',
      'ariaLabel',
      'bordered',
      'loading',
      'error',
      'highlightSlowest',
      'highlightCriticalPath'
    ],
    caps: { spans: 50 },
    children: 'none'
  },
  LogViewer: {
    folder: 'code/log-viewer',
    description:
      'The lines of a build or a run log; the reader searches and filters levels in the view.',
    props: ['lines', 'bordered', 'loading', 'error'],
    caps: { lines: 500, 'lines.message': 2000 },
    capReasons: {
      lines:
        'a log answers only when it holds the lines around the failure; 500 lines is a short build log'
    },
    children: 'none'
  },
  ContributionGraph: {
    folder: 'chart/contribution-graph',
    description:
      'Activity per day over a year as a calendar of shaded cells, such as deploys per day.',
    props: ['items', 'year', 'endDate', 'showLegend', 'loading', 'error', 'ariaLabel'],
    caps: { items: 371 },
    capReasons: { items: 'a year is up to 371 days across 53 calendar weeks' },
    limits: { year: { minimum: 1970, maximum: 2100 } },
    children: 'none'
  },
  MapChart: {
    folder: 'chart/map-chart',
    description:
      'Values by country on a world or region map, with points for cities; valueFormat says how values read.',
    props: [
      'regions',
      'points',
      'view',
      'valueFormat',
      'loading',
      'error',
      'emptyTitle',
      'emptyDescription',
      'tableView',
      'ariaLabel'
    ],
    children: 'none'
  },
  ChartCard: {
    folder: 'chart/chart-card',
    description: 'A framed chart with its title; it holds one chart and never moves or resizes.',
    props: ['ariaLabel'],
    children: { components: FRAMED_CHARTS }
  },
  Link: {
    folder: 'navigation/link',
    description:
      'A text link that asks the app to open a page through the node action, such as openUrl { url }; the app decides whether it opens.',
    props: ['label', 'size', 'disabled', 'icon', 'inline'],
    require: ['label'],
    children: 'none',
    actionable: true,
    actionableReason: LIVE_ACTION
  },
  QrCode: {
    folder: 'content/qr-code',
    description:
      'A QR code of a link the reader scans with a phone; the value is an https, mailto or tel link, or a path on the app.',
    props: ['value', 'ariaLabel', 'errorCorrection', 'size'],
    limits: { value: SAFE_LINK },
    children: 'none'
  },
  IntegrationCard: {
    folder: 'content/integration-card',
    description:
      'An integration or a template as a tile: logoName draws the vendor mark by name; pressing the title runs the node action.',
    props: [
      'title',
      'logo',
      'logoName',
      'vendor',
      'description',
      'badges',
      'installed',
      'featured'
    ],
    require: ['title'],
    caps: { badges: 4 },
    limits: { logo: ICON_NAME, logoName: { maxLength: 60 } },
    children: 'none',
    actionable: true,
    actionableReason:
      'its select becomes the node action, which the app checks against its allow-list; the card never opens a page itself'
  },
  VideoPlayer: {
    folder: 'content/video-player',
    description:
      'Plays one video, such as a clip a model generated, with a poster and captions; status running with progress shows it still generating. Every URL is https or a path on the app.',
    props: ['src', 'mimeType', 'poster', 'captions', 'status', 'progress', 'error', 'ariaLabel'],
    caps: { captions: 8 },
    limits: { progress: { minimum: 0, maximum: 100 } },
    children: 'none'
  }
}

const CHAT_FOLDERS = new Set(
  Object.values(CHAT_COMPONENTS)
    .filter((entry) => !entry.part)
    .map((entry) => entry.folder)
)
