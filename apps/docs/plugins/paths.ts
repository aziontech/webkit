import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)

type Manifest = { files?: string[]; repository?: { directory?: string } }

const packageRoot = (name: string) => dirname(require.resolve(`${name}/package.json`))

export const APP = resolve(dirname(fileURLToPath(import.meta.url)), '..')
export const REPO = dirname(dirname(APP))
export const AZION_UI = packageRoot('@aziontech/ui')
export const THEME = packageRoot('@aziontech/theme')
export const DOCS_CONTENT = join(APP, 'content')

export const REPO_CONTENT = [
  '.specs/',
  'skills/',
  'rules/',
  'contributing/docs/BUILD_GUIDE.md',
  'assets/fonts/proto-mono/',
  'apps/demos/dist-docs/',
  'apps/demos/flows.json',
  'apps/demos/src/pages/'
] as const

export const UNSHIPPED_PACKAGE_CONTENT = ['docs/reviews/'] as const

export function repoContent(path: string): string {
  if (!REPO_CONTENT.some((entry) => path === entry || path.startsWith(entry)))
    throw new Error(`${path} is not repository content the docs site may read (REPO_CONTENT)`)
  return join(REPO, path).replace(/\/$/, '')
}

const manifests = new Map<string, { mtime: number; data: Manifest }>()

function manifest(root: string): Manifest {
  const file = join(root, 'package.json')
  const mtime = statSync(file).mtimeMs
  const cached = manifests.get(root)
  if (cached?.mtime === mtime) return cached.data
  const data = JSON.parse(readFileSync(file, 'utf8')) as Manifest
  manifests.set(root, { mtime, data })
  return data
}

function shipped(root: string, path: string): boolean {
  const files = manifest(root).files ?? []
  const listed = (entry: string) => {
    const clean = entry.replace(/^!/, '').replace(/\/$/, '')
    return path === clean || path.startsWith(`${clean}/`)
  }
  const included =
    ['package.json', 'README.md'].includes(path) ||
    files.some((entry) => !entry.startsWith('!') && listed(entry))
  return (
    included &&
    !files.some((entry) => entry.startsWith('!') && !entry.includes('*') && listed(entry))
  )
}

export function packageContent(root: string, path: string): string {
  const unshipped =
    root === AZION_UI && UNSHIPPED_PACKAGE_CONTENT.some((entry) => path.startsWith(entry))
  if (!unshipped && !shipped(root, path))
    throw new Error(`${path} is not in the files ${root}/package.json ships`)
  return join(root, path)
}

export const CATALOG = packageContent(AZION_UI, 'catalog.json')
export const LLMS = packageContent(AZION_UI, 'llms')
export const CATALOG_DIR = packageContent(AZION_UI, 'catalog')
export const SPECS = repoContent('.specs/')
export const SKILLS = repoContent('skills/')
export const RULES = repoContent('rules/')

const PACKAGE_DIRS: [string, string][] = [AZION_UI, THEME].map((root) => [
  `${manifest(root).repository?.directory ?? ''}/`,
  root
])

export function contentFile(key: string): string {
  const app = `${relative(REPO, APP).split('\\').join('/')}/`
  if (key.startsWith(app)) return join(APP, key.slice(app.length))
  const owner = PACKAGE_DIRS.find(([dir]) => dir !== '/' && key.startsWith(dir))
  if (owner) return packageContent(owner[1], key.slice(owner[0].length))
  return repoContent(key)
}

export const CONTENT_GROUPS = ['brand', 'content', 'templates']

export const TEAM_CONTENT_GROUPS = ['templates']

export function walk(dir: string, match: (name: string) => boolean, out: string[] = []): string[] {
  if (!existsSync(dir)) return out
  for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name)
  )) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) walk(path, match, out)
    else if (match(entry.name)) out.push(path)
  }
  return out
}

export type BlockVariant = {
  name: string
  file: string
  slug: string
  summary?: string
  preview?: { layout?: string }
}
export type BlockManifest = {
  id: string
  name: string
  title?: string
  surface?: string
  summary?: string
  intents?: string[]
  primary: { name: string; file: string; summary?: string; preview?: string }
  variants?: { name: string; file: string; summary?: string }[]
  preview?: { layout?: string; background?: string; frame?: string }
}

function slugify(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function readBlocks(): (BlockManifest & { dir: string; states: BlockVariant[] })[] {
  return walk(packageContent(AZION_UI, 'blocks'), (name) => name === 'block.json').map((file) => {
    const manifest = JSON.parse(readFileSync(file, 'utf8')) as BlockManifest
    const dir = relative(packageContent(AZION_UI, 'blocks'), dirname(file))
    const { preview, ...primary } = manifest.primary
    const first = { ...primary, file: preview ?? primary.file }
    const states = [first, ...(manifest.variants ?? [])].map((state) => ({
      ...state,
      slug: slugify(state.name)
    }))
    return { ...manifest, id: manifest.id ?? dir, dir, states }
  })
}

export type CatalogEntry = {
  import: string
  kind: string
  category?: string
  surface?: string
  purpose?: string
  parent?: string
  subcomponents?: string[]
  examplesFile?: string
  docsFile?: string
  [key: string]: unknown
}

export type Catalog = {
  imports: Record<string, CatalogEntry>
  tokens: {
    typography: string[]
    animationGuide: Record<
      string,
      { value: string; useWhen: string; usedBy?: { components: string[]; blocks: string[] } }
    >
  }
  [key: string]: unknown
}

let catalogCache: { mtime: number; data: Catalog } | null = null

export function readCatalog(): Catalog {
  const mtime = statSync(CATALOG).mtimeMs
  if (catalogCache?.mtime !== mtime) {
    const data = JSON.parse(readFileSync(CATALOG, 'utf8')) as Catalog
    for (const entry of Object.values(data.imports)) {
      if (!entry.docsFile) continue
      Object.assign(entry, JSON.parse(readFileSync(join(AZION_UI, entry.docsFile), 'utf8')))
      delete entry.docsFile
    }
    catalogCache = { mtime, data }
  }
  return catalogCache.data
}

export function componentNames(catalog: Catalog): string[] {
  return Object.entries(catalog.imports)
    .filter(([, entry]) => entry.kind === 'component')
    .map(([name]) => name)
    .sort()
}
