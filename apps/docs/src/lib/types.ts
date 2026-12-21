export type Highlighted = { code: string }
export type PairType = 'usage' | 'guidance'
export type DocPair = {
  type: PairType
  level: number
  doId?: string
  dontId?: string
  do: string
  dont: string
}
export type DocCode = Highlighted & { lang: string; file?: string }
export type DocPart = { html: string } | { pair: DocPair } | { code: DocCode }
export type DocHeading = { id: string; text: string; depth: number }
export type MarkdownDoc = { parts: DocPart[]; title: string; toc?: DocHeading[] }
export type ReleaseNotes = { version: string; date: string; parts: DocPart[] }
export type Row = Record<string, string>

export type ComponentChannel = 'app' | 'docs' | 'site' | 'chat'

export type ComponentExample = {
  name: string
  summary: string
  file: string
  json?: string
  group?: string
}

export type ComponentDoc = {
  name: string
  import: string
  kind: string
  surface: string
  structure: string | null
  channels: ComponentChannel[]
  purpose: string
  useWhen: string[]
  avoidWhen: string[]
  bestPractices: string[]
  avoidPractices: string[]
  props: Row[]
  events: Row[]
  slots: Row[]
  subcomponents: { name: string; import: string; props: Row[] }[]
  generative: boolean
  examples: ComponentExample[]
  exampleDir: string | null
  states: string
  schemaMapping: string
}

export type ComponentIndexItem = {
  name: string
  title: string
  category: string
  surface: string
  stability: 'preview' | 'ga'
  purpose: string
  import: string
  exampleDir: string | null
  exampleCount: number
  firstExample: string | null
  llms: string | null
  aliases: string[]
}

export type BlockIndexItem = {
  id: string
  name: string
  title: string
  group: string
  surface: string
  stability: 'preview' | 'ga'
  summary: string
  states: { name: string; slug: string; file: string; layout: string | null }[]
  dir: string
  uses: string[]
  layout: string
  shell: string | null
  llms: string | null
  demo: string | null
}

export type BlockStateDoc = {
  name: string
  slug: string
  file: string
  lead: string
  summary: string
  picture: boolean
}

export type BlockDoc = {
  lead: string
  page: string
  states: BlockStateDoc[]
  files: string[]
  api: { props: Row[]; models: Row[]; events: Row[]; slots: Row[] }
  notes: string
  related: string[]
}

export type DemoFlowItem = { name: string; title: string; surface: string; guide: boolean }

export type NavIndex = {
  components: Pick<
    ComponentIndexItem,
    'name' | 'title' | 'category' | 'stability' | 'exampleCount'
  >[]
  blocks: Pick<BlockIndexItem, 'id' | 'title' | 'group' | 'stability'>[]
  demos: DemoFlowItem[]
  version: string
}

export type DocsIndex = {
  components: ComponentIndexItem[]
  blocks: BlockIndexItem[]
  llmsTxt: boolean
  foundationLlms: Record<string, string>
  patternLlms: Record<string, string>
  version: string
}

export type TokenUsage = { job: string; usedBy: string }

export type TokenPreview = {
  foreground: string
  background: string
  fill: 'background' | 'foreground' | 'swatch'
}

export type Token = {
  name: string
  value: string
  dark?: string
  usage?: TokenUsage
  preview?: TokenPreview
  responsive?: Record<string, string>
}

export type IconAsset = {
  name: string
  class: string
  set: string
  group: string
  category: string
  label: string
  product?: string
  keywords: string
}

export type DocsNamedAsset = {
  name: string
  label?: string
  component?: string
  variant?: string
  projection?: string
  product?: string
  category?: string
  type?: string
  wordmark?: boolean
  client?: boolean
  partner?: boolean
  recognition?: boolean
  replacedBy?: string
}

export type DocsAssets = {
  icons: IconAsset[]
  illustrations: DocsNamedAsset[]
  productVisuals: DocsNamedAsset[]
  scenes: DocsNamedAsset[]
  diagrams: DocsNamedAsset[]
  backdrops: DocsNamedAsset[]
  brandMarks: DocsNamedAsset[]
}

export type DocsTokens = {
  semantic: { id: string; vars: Token[] }[]
  palette: { id: string; vars: Token[] }[]
  spacing: Token[]
  radius: Token[]
  shadows: Token[]
  typography: Token[]
  fonts: Token[]
  motion: {
    ease: Token[]
    duration: Token[]
    animations: Token[]
  }
  zIndex: Token[]
  breakpoints: Token[]
  containers: Token[]
}

export type DocsAreas = { websiteComponents: string[] }

export type DocsLogoFile = { name: string; bytes: number }
