import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

import type { Plugin } from 'vite'

import { routeSheetMarker } from '../src/lib/route-sheet.ts'
import { AZION_UI, CATALOG, packageContent, readBlocks, REPO, walk } from './paths.ts'

const APP = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const CSS_DIR = join(APP, '.build/css')
export const DOCS_SOURCES = join(CSS_DIR, 'docs.css')
export const CATALOG_SOURCES = join(CSS_DIR, 'catalog.css')
export const CONTENT_SOURCES = join(CSS_DIR, 'content.css')
const SRC = join(APP, 'src')
const ROUTE_SHEET = join(SRC, 'composables/use-route-sheet.ts')
const EXAMPLES_DIR = packageContent(AZION_UI, 'examples')
const BLOCKS_DIR = packageContent(AZION_UI, 'blocks')
const FRAME_PAGES = {
  examples: join(SRC, 'pages/example-frame-page.vue'),
  blocks: join(SRC, 'pages/block-frame-page.vue')
}
const FRAME_STYLES = 'virtual:docs-frame-styles'

const CODE = /\.(vue|[cm]?[jt]s)$/
const TEST = /\.(test|spec)\.[cm]?[jt]s$/
const SPECIFIER = /(?:\bfrom|\bimport)\s*\(?\s*['"]([^'"\n]+)['"]/g
const SUFFIXES = ['', '.vue', '.ts', '.js', '.mjs', '/index.ts', '/index.js']
const PACKAGE = '@aziontech/ui/'

const UTILITIES_HEADER = [
  "@import 'tailwindcss/utilities' source(none);",
  "@reference '@aziontech/theme';",
  "@import '@aziontech/icons/azionicons-color-utilities';"
]

type ExportEntry = string | { default?: string; import?: string } | null
export type FrameKind = keyof typeof FRAME_PAGES

let exportsCache: Record<string, ExportEntry> | null = null

function azionUiExports(): Record<string, ExportEntry> {
  exportsCache ??= (
    JSON.parse(readFileSync(packageContent(AZION_UI, 'package.json'), 'utf8')) as {
      exports: Record<string, ExportEntry>
    }
  ).exports
  return exportsCache
}

const isFile = (path: string) => existsSync(path) && statSync(path).isFile()

function fromExport(subpath: string): string | null {
  const entry = azionUiExports()[`./${subpath}`]
  const target = typeof entry === 'string' ? entry : (entry?.default ?? entry?.import)
  return target ? join(AZION_UI, target) : null
}

function fromRelative(base: string, specifier: string): string | null {
  for (const suffix of SUFFIXES) {
    const candidate = resolve(base, `${specifier}${suffix}`)
    if (isFile(candidate)) return candidate
  }
  return null
}

const REGISTRIES = [
  'src/components/marketing/site-page/site-page-sections.ts',
  'src/assets/scene-registry.ts',
  'src/assets/content-scenes.ts'
].map((path) => join(AZION_UI, path))
const REGISTRY_ENTRY = /['"]?([\w-]+)['"]?\s*:\s*\(\)\s*=>\s*import\(\s*['"]([^'"]+)['"]\s*\)/g
const DELEGATED_ENTRY = /\b([\w-]+)\s*:\s*contentScene\(/g
const DYNAMIC_IMPORT = /\bimport\(\s*['"]([^'"]+)['"]\s*\)/g
const NAMED_PART = /(?:"_id"|"component"|\b_id|\bcomponent)\s*:\s*['"]([\w-]+)['"]/g

type Registry = { keys: Set<string>; imports: string[] }

let targetCache: Map<string, string> | null = null
const registryCache = new Map<string, Registry>()

function registryTargets(): Map<string, string> {
  if (targetCache) return targetCache
  targetCache = new Map()
  for (const file of REGISTRIES) {
    if (!isFile(file)) continue
    for (const [, name, specifier] of readFileSync(file, 'utf8').matchAll(REGISTRY_ENTRY)) {
      const target = fromRelative(dirname(file), specifier)
      if (target) targetCache.set(name, target)
    }
  }
  return targetCache
}

function registry(file: string): Registry {
  let entry = registryCache.get(file)
  if (!entry) {
    const text = readFileSync(file, 'utf8')
    entry = {
      keys: new Set(
        [...text.matchAll(REGISTRY_ENTRY), ...text.matchAll(DELEGATED_ENTRY)].map((m) => m[1])
      ),
      imports: [...text.matchAll(DYNAMIC_IMPORT)].flatMap(
        ([, specifier]) => fromRelative(dirname(file), specifier) ?? []
      )
    }
    registryCache.set(file, entry)
  }
  return entry
}

export function sourceClosure(entries: string[], { narrowRegistries = false } = {}): string[] {
  const seen = new Set<string>()
  const queue: string[] = []
  const names = new Set<string>()
  const registries = new Set<string>()
  const add = (file: string | null) => {
    if (!file || seen.has(file) || !CODE.test(file) || TEST.test(file)) return
    if (!file.startsWith(REPO + sep) || file.includes(`${sep}node_modules${sep}`)) return
    seen.add(file)
    queue.push(file)
  }
  const collect = (text: string) => {
    for (const [, name] of text.matchAll(NAMED_PART)) names.add(name)
  }
  for (const entry of entries) add(entry)
  const drain = () => {
    while (queue.length) {
      const file = queue.pop() as string
      const text = readFileSync(file, 'utf8')
      const registry = narrowRegistries && REGISTRIES.includes(file)
      if (registry) registries.add(file)
      else collect(text)
      for (const [match, raw] of text.matchAll(SPECIFIER)) {
        if (registry && match.includes('(')) continue
        const specifier = raw.split('?')[0]
        if (specifier.endsWith('.json') && specifier.startsWith('.')) {
          const json = resolve(dirname(file), specifier)
          if (isFile(json)) collect(readFileSync(json, 'utf8'))
          continue
        }
        if (specifier.startsWith('.')) add(fromRelative(dirname(file), specifier))
        else if (specifier.startsWith(PACKAGE)) add(fromExport(specifier.slice(PACKAGE.length)))
      }
    }
  }
  drain()
  const targets = registryTargets()
  const followed = new Set<string>()
  const opened = new Set<string>()
  for (let grew = true; grew;) {
    grew = false
    for (const name of names) {
      if (followed.has(name) || !targets.has(name)) continue
      followed.add(name)
      add(targets.get(name) ?? null)
      grew = true
    }
    for (const file of registries) {
      if (opened.has(file) || [...names].some((name) => registry(file).keys.has(name))) continue
      opened.add(file)
      for (const target of registry(file).imports) add(target)
      grew = true
    }
    drain()
  }
  return [...seen].sort()
}

function sourceLines(cssFile: string, files: string[]): string[] {
  return files.map((file) => `@source '${relative(dirname(cssFile), file).split(sep).join('/')}';`)
}

function write(file: string, content: string) {
  if (existsSync(file) && readFileSync(file, 'utf8') === content) return
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, content)
}

const BLOCK_LOADER_KEY = /\bblockLoaders\[\s*['"]([\w-]+\/[\w-]+)['"]\s*\]/g

export function loadedBlockDirs(files: string[]): string[] {
  const ids = new Set(
    files.flatMap((file) =>
      [...readFileSync(file, 'utf8').matchAll(BLOCK_LOADER_KEY)].map(([, id]) => id)
    )
  )
  return [...ids]
    .sort()
    .map((id) => join(BLOCKS_DIR, id))
    .filter((dir) => existsSync(dir))
}

export function writeDocsSources(): void {
  const srcFiles = walk(SRC, (name) => CODE.test(name))
  const blockDirs = loadedBlockDirs(srcFiles)
  const blockFiles = blockDirs.flatMap((dir) => walk(dir, (name) => CODE.test(name)))
  const files = sourceClosure([...srcFiles, ...blockFiles]).filter(
    (path) => !path.startsWith(SRC + sep) && !blockDirs.some((dir) => path.startsWith(dir + sep))
  )
  write(DOCS_SOURCES, [...sourceLines(DOCS_SOURCES, [...blockDirs, ...files]), ''].join('\n'))
  write(CATALOG_SOURCES, [...sourceLines(CATALOG_SOURCES, [CATALOG]), ''].join('\n'))
  write(
    CONTENT_SOURCES,
    [...sourceLines(CONTENT_SOURCES, [BLOCKS_DIR, EXAMPLES_DIR]), ''].join('\n')
  )
}

const frameStylesheet = (kind: FrameKind, dir: string) =>
  join(CSS_DIR, 'frames', kind, `${dir}.css`)

const DOCS_PAGE_SOURCES = [SRC, CATALOG]

export function writeFrameStyles(kind: FrameKind, dir: string): string {
  const root = join(kind === 'examples' ? EXAMPLES_DIR : BLOCKS_DIR, dir)
  const css = frameStylesheet(kind, dir)
  const entries = [FRAME_PAGES[kind], ...walk(root, (name) => name.endsWith('.vue'))]
  const files = sourceClosure(entries, { narrowRegistries: true }).filter(
    (path) => !path.startsWith(root + sep)
  )
  const docs =
    kind === 'examples'
      ? [
          `@import '${relative(dirname(css), DOCS_SOURCES).split(sep).join('/')}';`,
          ...sourceLines(css, DOCS_PAGE_SOURCES)
        ]
      : []
  const group = `${kind}/${dir}`
  write(
    css,
    [
      ...UTILITIES_HEADER,
      ...sourceLines(css, [root, ...files]),
      ...docs,
      routeSheetMarker(group),
      ''
    ].join('\n')
  )
  const wrapper = css.replace(/\.css$/, '.vue')
  const stylesheet = `./${dir.split('/').at(-1)}.css`
  const composable = relative(dirname(wrapper), ROUTE_SHEET)
    .split(sep)
    .join('/')
    .replace(/\.ts$/, '')
  write(
    wrapper,
    `<script setup lang="ts">\nimport ${JSON.stringify(stylesheet)}\nimport { useRouteSheet } from ${JSON.stringify(composable)}\nuseRouteSheet(${JSON.stringify(group)})\n</script>\n\n<template><slot /></template>\n`
  )
  return wrapper
}

export function frameGroups(): [FrameKind, string][] {
  const examples = walk(EXAMPLES_DIR, (name) => name === 'examples.json').map(
    (file) => ['examples', relative(EXAMPLES_DIR, dirname(file))] as [FrameKind, string]
  )
  const blocks = readBlocks().map((block) => ['blocks', block.dir] as [FrameKind, string])
  return [...examples, ...blocks]
}

export function cssSourcesPlugin(): Plugin {
  return {
    name: 'docs-css-sources',
    enforce: 'pre',
    resolveId(id) {
      return id === FRAME_STYLES ? `\0${id}` : null
    },
    load(id) {
      if (id !== `\0${FRAME_STYLES}`) return null
      const entries = frameGroups().map(
        ([kind, dir]) =>
          `  ${JSON.stringify(`${kind}/${dir}`)}: () => import(${JSON.stringify(writeFrameStyles(kind, dir))}).then((m) => m.default)`
      )
      return `export default {\n${entries.join(',\n')}\n}`
    }
  }
}
