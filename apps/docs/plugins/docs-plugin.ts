import {
  cpSync,
  createReadStream,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync
} from 'node:fs'
import { dirname, join, normalize, relative } from 'node:path'

import type { Plugin, ResolvedConfig } from 'vite'

import { contentType } from '../scripts/lib/content-types.mjs'
import { ASSETS_HASH_TARGETS, assetsTarget, MOVED, WEBSITE_CATEGORIES } from '../src/lib/areas.ts'
import { FOUNDATION_SLUGS } from '../src/lib/foundations.ts'
import { MOVED_FROM_FOUNDATIONS } from '../src/lib/patterns.ts'
import type { DocsLogoFile } from '../src/lib/types.ts'
import { blockSourceFiles, buildBlock } from './block-doc.ts'
import { cacheSourceReads, oncePerBuild } from './build-cache.ts'
import {
  buildAssets,
  buildComponent,
  buildIndex,
  buildTokens,
  MARKDOWN_PAGES,
  navIndex,
  renderMarkdownFile
} from './content.ts'
import { brandContentLlms, siteMarkdown, siteMarkdownPaths } from './llms-pages.ts'
import {
  AZION_UI,
  CATALOG,
  CATALOG_DIR,
  contentFile,
  DOCS_CONTENT,
  packageContent,
  readCatalog,
  repoContent,
  RULES,
  SKILLS,
  THEME,
  walk
} from './paths.ts'
import { buildReleases, PENDING_NOTES_DIR, RELEASES_DIR } from './releases.ts'

const INDEX = 'virtual:docs-index'
const NAV = 'virtual:docs-nav'
const TOKENS = 'virtual:docs-tokens'
const ASSETS = 'virtual:docs-assets'
const ICON_SVG_LOADERS = 'virtual:docs-icon-svgs'
const ICON_SVGS = 'virtual:docs-icon-svgs:'
const ASSET_LLMS = ['illustrations', 'brand-marks']
const AREAS = 'virtual:docs-areas'
const LOGOS = 'virtual:docs-logos'
const LOADERS = 'virtual:docs-component-loaders'
const COMPONENT = 'virtual:docs-component:'
const EXAMPLE_LOADERS = 'virtual:docs-example-loaders'
const EXAMPLES = 'virtual:docs-examples:'
const BLOCK_LOADERS = 'virtual:docs-block-loaders'
const BLOCK = 'virtual:docs-block-files:'
const EXAMPLE_SOURCES = 'virtual:docs-example-sources:'
const BLOCK_SOURCES = 'virtual:docs-block-sources:'
const BLOCK_DOC = 'virtual:docs-block-doc:'
const MARKDOWN_LOADERS = 'virtual:docs-markdown-loaders'
const LOGO_FILE_EXPORTS = 'virtual:docs-logo-files'
const RELEASES = 'virtual:docs-releases'
const LOGO_FILE_TARGET =
  /^\.\/src\/assets\/logos\/((?:clients|investors|partners)\/[^/]+\.(?:svg|png|webp))$/
const EXAMPLES_DIR = packageContent(AZION_UI, 'examples')
const BLOCKS_DIR = packageContent(AZION_UI, 'blocks')
const MARKDOWN = '\0docs-markdown:'

const LOGO_FILES = join(DOCS_CONTENT, 'brand/logo-files')
const LOGO_FILE = /^azion-logo-[a-z-]+\.svg$/
const RULE_FILE = /^[a-z0-9-]+\.md$/
const CATALOG_FILE = /^[a-z0-9][a-z0-9/._-]*\.json$/

export function logoFiles(): DocsLogoFile[] {
  if (!existsSync(LOGO_FILES)) return []
  return readdirSync(LOGO_FILES)
    .filter((name) => LOGO_FILE.test(name))
    .sort()
    .map((name) => ({ name, bytes: statSync(join(LOGO_FILES, name)).size }))
}

const STATIC_DIRS: { prefix: string; dir: string; only?: RegExp }[] = [
  { prefix: '/logos/', dir: LOGO_FILES, only: LOGO_FILE },
  { prefix: '/skills/', dir: SKILLS },
  { prefix: '/rules/', dir: RULES, only: RULE_FILE },
  { prefix: '/catalog/', dir: CATALOG_DIR, only: CATALOG_FILE }
]

const SITE_MARKDOWN = /^\/[a-z0-9][a-z0-9/._-]*\.(md|txt|json)$/

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)

const REDIRECT =
  '{const{to,byHash}=document.currentScript.dataset;' +
  'location.replace((JSON.parse(byHash)[location.hash]||to)+location.search+location.hash)}'

export function redirectPage(to: string, byHash: Record<string, string> = {}): string {
  const href = escapeHtml(to)
  return [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="robots" content="noindex">',
    `<title>Moved to ${href}</title>`,
    `<link rel="canonical" href="${href}">`,
    `<meta http-equiv="refresh" content="0; url=${href}">`,
    `<script data-to="${href}" data-by-hash="${escapeHtml(JSON.stringify(byHash))}">${REDIRECT}</script>`,
    '</head>',
    `<body><p>This page moved to <a href="${href}">${href}</a>.</p></body>`,
    '</html>',
    ''
  ].join('\n')
}

/** An old address, the address it forwards to, and the addresses a hash on it forwards to. */
export type RedirectPage = [from: string, to: string, byHash?: Record<string, string>]

export function redirectPages(
  moved: Record<string, string> = {
    ...MOVED,
    ...Object.fromEntries(
      MOVED_FROM_FOUNDATIONS.map((slug) => [`/foundations/${slug}`, `/patterns/${slug}`])
    )
  },
  hashed: Record<string, [string, Record<string, string>]> = {
    '/assets': [assetsTarget(''), ASSETS_HASH_TARGETS]
  }
): RedirectPage[] {
  return [
    ...Object.entries(moved).map(([from, to]): RedirectPage => [from, to]),
    ...Object.entries(hashed).map(([from, [to, byHash]]): RedirectPage => [from, to, byHash])
  ]
}

export { brandContentLlms }

const exampleFiles = oncePerBuild((): Map<string, string[]> => {
  const byDir = new Map<string, string[]>()
  for (const file of walk(EXAMPLES_DIR, (name) => /\.(vue|json)$/.test(name))) {
    const dir = relative(EXAMPLES_DIR, dirname(file))
    byDir.set(dir, [...(byDir.get(dir) ?? []), file])
  }
  return byDir
})

function loaderMap(entries: [string, string][]): string {
  return `{\n${entries.map(([key, value]) => `  ${JSON.stringify(key)}: ${value}`).join(',\n')}\n}`
}

function watchExampleIndex(context: { addWatchFile(file: string): void }, dir: string): void {
  const index = join(EXAMPLES_DIR, dir, 'examples.json')
  if (existsSync(index)) context.addWatchFile(index)
}

const importDefault = (id: string) => `() => import(${JSON.stringify(id)}).then((m) => m.default)`

const importSource = (id: string, name: string) =>
  `() => import(${JSON.stringify(id)}).then((m) => m.default[${JSON.stringify(name)}])`

function exampleSourceFiles(dir: string): [name: string, file: string][] {
  return (exampleFiles().get(dir) ?? [])
    .map((file): [string, string] => [relative(join(EXAMPLES_DIR, dir), file), file])
    .filter(([name]) => name !== 'examples.json')
}

function sourcesModule(
  context: { addWatchFile(file: string): void },
  files: [name: string, file: string][]
): string {
  const sources = files.map(([name, file]): [string, string] => {
    context.addWatchFile(file)
    return [name, JSON.stringify({ code: readFileSync(file, 'utf8').trimEnd() })]
  })
  return `export default ${loaderMap(sources)}`
}

function examplesModule(dir: string): string {
  const files = exampleSourceFiles(dir)
  const components = files.filter(([name]) => name.endsWith('.vue'))
  const id = EXAMPLE_SOURCES + dir
  return [
    `export const components = ${loaderMap(components.map(([name, file]) => [name, importDefault(file)]))}`,
    `export const sources = ${loaderMap(files.map(([name]) => [name, importSource(id, name)]))}`
  ].join('\n')
}

export function iconSvgs(category: string): Record<string, string> {
  const drawings = repoContent('packages/icons/src/svg-raw/')
  return Object.fromEntries(
    buildAssets()
      .icons.filter((icon) => icon.category === category)
      .map(({ class: name, set, name: file }) => [
        name,
        readFileSync(join(drawings, set === 'color' ? 'az-color' : 'az', `${file}.svg`), 'utf8')
      ])
  )
}

const indexedBlocks = oncePerBuild(() => buildIndex().blocks)

function blockStateFiles(dir: string): [name: string, file: string][] {
  const block = indexedBlocks().find((item) => item.dir === dir)
  const base = join(BLOCKS_DIR, dir)
  return (block?.states ?? []).map((state) => [state.file, join(base, state.file)])
}

function blockSources(dir: string): [name: string, file: string][] {
  const names = [...blockStateFiles(dir).map(([name]) => name), ...blockSourceFiles(dir)]
  return [...new Set(names)].map((name) => [name, join(BLOCKS_DIR, dir, name)])
}

function blockModule(dir: string): string {
  return [
    `export const components = ${loaderMap(blockStateFiles(dir).map(([name, file]) => [name, importDefault(file)]))}`,
    `export const sources = ${importDefault(BLOCK_SOURCES + dir)}`,
    `export const doc = ${importDefault(BLOCK_DOC + dir)}`
  ].join('\n')
}

export function markdownLoaders(): string {
  const entries = MARKDOWN_PAGES.map((key): [string, string] => [
    key,
    importDefault(`${contentFile(key)}?markdown`)
  ])
  return `export default ${loaderMap(entries)}`
}

export function logoFileExports(): [file: string, specifier: string][] {
  const { exports } = JSON.parse(
    readFileSync(packageContent(AZION_UI, 'package.json'), 'utf8')
  ) as {
    exports: Record<string, unknown>
  }
  return Object.entries(exports)
    .flatMap(([key, target]): [string, string][] => {
      const file = typeof target === 'string' ? LOGO_FILE_TARGET.exec(target)?.[1] : undefined
      return file ? [[file, `@aziontech/ui/${key.slice(2)}`]] : []
    })
    .sort(([a], [b]) => a.localeCompare(b))
}

function logoFileModule(): string {
  const logos = logoFileExports()
  return [
    ...logos.map(
      ([, specifier], index) =>
        `import logo${index} from ${JSON.stringify(`${specifier}?no-inline`)}`
    ),
    `export default ${loaderMap(logos.map(([file], index) => [file, `logo${index}`]))}`
  ].join('\n')
}

export function docsPlugin(): Plugin {
  let config: ResolvedConfig
  return {
    name: 'azion-ui-docs',
    enforce: 'pre',
    configResolved(resolved) {
      config = resolved
      if (resolved.command === 'build') cacheSourceReads()
    },
    async resolveId(id, importer) {
      if (
        id === INDEX ||
        id === NAV ||
        id === TOKENS ||
        id === ASSETS ||
        id === ICON_SVG_LOADERS ||
        id === AREAS ||
        id === LOGOS ||
        id === LOADERS ||
        id === EXAMPLE_LOADERS ||
        id === BLOCK_LOADERS ||
        id === MARKDOWN_LOADERS ||
        id === LOGO_FILE_EXPORTS ||
        id === RELEASES ||
        id.startsWith(ICON_SVGS) ||
        id.startsWith(COMPONENT) ||
        id.startsWith(EXAMPLES) ||
        id.startsWith(BLOCK) ||
        id.startsWith(EXAMPLE_SOURCES) ||
        id.startsWith(BLOCK_SOURCES) ||
        id.startsWith(BLOCK_DOC)
      ) {
        return `\0${id}`
      }
      const query = id.match(/\?markdown$/)
      if (query) {
        const resolved = await this.resolve(id.slice(0, -query[0].length), importer, {
          skipSelf: true
        })
        if (!resolved) return null
        return `${MARKDOWN}${resolved.id}.js`
      }
      return null
    },
    async load(id) {
      if (id === `\0${NAV}`) {
        this.addWatchFile(CATALOG)
        return `export default ${JSON.stringify(navIndex(buildIndex(undefined, [...FOUNDATION_SLUGS, ...ASSET_LLMS])))}`
      }
      if (id === `\0${INDEX}`) {
        this.addWatchFile(CATALOG)
        return `export default ${JSON.stringify(buildIndex(undefined, [...FOUNDATION_SLUGS, ...ASSET_LLMS]))}`
      }
      if (id === `\0${AREAS}`) {
        this.addWatchFile(CATALOG)
        const websiteComponents = buildIndex()
          .components.filter((item) => WEBSITE_CATEGORIES.includes(item.category))
          .map((item) => item.name)
        return `export default ${JSON.stringify({ websiteComponents })}`
      }
      if (id === `\0${LOGOS}`) {
        this.addWatchFile(LOGO_FILES)
        return `export default ${JSON.stringify(logoFiles())}`
      }
      if (id === `\0${TOKENS}`) {
        this.addWatchFile(packageContent(THEME, 'dist/globals.css'))
        return `export default ${JSON.stringify(buildTokens())}`
      }
      if (id === `\0${ASSETS}`) {
        this.addWatchFile(packageContent(AZION_UI, 'catalog/assets/icons.json'))
        return `export default ${JSON.stringify(buildAssets())}`
      }
      if (id === `\0${ICON_SVG_LOADERS}`) {
        const categories = [...new Set(buildAssets().icons.map((icon) => icon.category))]
        return `export default ${loaderMap(categories.map((name) => [name, importDefault(ICON_SVGS + name)]))}`
      }
      if (id.startsWith(`\0${ICON_SVGS}`))
        return `export default ${JSON.stringify(iconSvgs(id.slice(ICON_SVGS.length + 1)))}`
      if (id === `\0${LOADERS}`) {
        this.addWatchFile(CATALOG)
        const { components } = buildIndex()
        const lines = components.map(
          (item) =>
            `  ${JSON.stringify(item.name)}: () => import(${JSON.stringify(COMPONENT + item.name)})`
        )
        return `export default {\n${lines.join(',\n')}\n}`
      }
      if (id === `\0${EXAMPLE_LOADERS}`) {
        const dirs = [...exampleFiles().keys()].sort()
        for (const dir of dirs) watchExampleIndex(this, dir)
        return `export default ${loaderMap(dirs.map((dir) => [dir, `() => import(${JSON.stringify(EXAMPLES + dir)})`]))}`
      }
      if (id.startsWith(`\0${EXAMPLE_SOURCES}`)) {
        return sourcesModule(this, exampleSourceFiles(id.slice(EXAMPLE_SOURCES.length + 1)))
      }
      if (id.startsWith(`\0${BLOCK_SOURCES}`)) {
        return sourcesModule(this, blockSources(id.slice(BLOCK_SOURCES.length + 1)))
      }
      if (id.startsWith(`\0${EXAMPLES}`)) {
        const dir = id.slice(EXAMPLES.length + 1)
        watchExampleIndex(this, dir)
        return examplesModule(dir)
      }
      if (id === `\0${BLOCK_LOADERS}`) {
        const dirs = buildIndex().blocks.map((block) => block.dir)
        return `export default ${loaderMap(dirs.map((dir) => [dir, `() => import(${JSON.stringify(BLOCK + dir)})`]))}`
      }
      if (id === `\0${MARKDOWN_LOADERS}`) return markdownLoaders()
      if (id === `\0${LOGO_FILE_EXPORTS}`) return logoFileModule()
      if (id === `\0${RELEASES}`) {
        this.addWatchFile(RELEASES_DIR)
        this.addWatchFile(PENDING_NOTES_DIR)
        return `export default ${JSON.stringify(await buildReleases())}`
      }
      if (id.startsWith(`\0${BLOCK_DOC}`)) {
        const dir = id.slice(BLOCK_DOC.length + 1)
        for (const name of ['block.json', 'guidelines.md', ...blockSourceFiles(dir)])
          this.addWatchFile(join(BLOCKS_DIR, dir, name))
        return `export default ${JSON.stringify(await buildBlock(dir))}`
      }
      if (id.startsWith(`\0${BLOCK}`)) {
        const dir = id.slice(BLOCK.length + 1)
        this.addWatchFile(join(BLOCKS_DIR, dir, 'block.json'))
        return blockModule(dir)
      }
      if (id.startsWith(`\0${COMPONENT}`)) {
        this.addWatchFile(CATALOG)
        const data = await buildComponent(id.slice(COMPONENT.length + 1), readCatalog())
        return `export default ${JSON.stringify(data)}`
      }
      if (id.startsWith(MARKDOWN)) {
        const file = id.slice(MARKDOWN.length, -3)
        this.addWatchFile(file)
        return `export default ${JSON.stringify(await renderMarkdownFile(file))}`
      }
      return null
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = decodeURIComponent((req.url ?? '').split('?')[0])
        const text = SITE_MARKDOWN.test(url) ? siteMarkdown(url) : null
        if (text !== null) {
          res.setHeader('Content-Type', contentType(url))
          res.end(text)
          return
        }
        for (const { prefix, dir, only } of STATIC_DIRS) {
          if (!url.startsWith(prefix)) continue
          if (only && !only.test(url.slice(prefix.length))) continue
          const file = normalize(join(dir, url.slice(prefix.length)))
          if (relative(dir, file).startsWith('..') || !existsSync(file) || !statSync(file).isFile())
            continue
          res.setHeader('Content-Type', contentType(file))
          createReadStream(file).pipe(res)
          return
        }
        next()
      })
    },
    writeBundle() {
      if (config.build.ssr) return
      const out = config.build.outDir
      for (const path of siteMarkdownPaths()) {
        const text = siteMarkdown(path)
        if (text === null) continue
        mkdirSync(dirname(join(out, path)), { recursive: true })
        writeFileSync(join(out, path), text)
      }
      const logos = logoFiles()
      if (logos.length) mkdirSync(join(out, 'logos'), { recursive: true })
      for (const { name } of logos) cpSync(join(LOGO_FILES, name), join(out, 'logos', name))
      if (existsSync(SKILLS)) cpSync(SKILLS, join(out, 'skills'), { recursive: true })
      if (existsSync(CATALOG_DIR))
        cpSync(CATALOG_DIR, join(out, 'catalog'), {
          recursive: true,
          filter: (path) => statSync(path).isDirectory() || path.endsWith('.json')
        })
      if (existsSync(RULES)) {
        mkdirSync(join(out, 'rules'), { recursive: true })
        for (const name of readdirSync(RULES).filter((file) => RULE_FILE.test(file)))
          cpSync(join(RULES, name), join(out, 'rules', name))
      }
      for (const [from, to, byHash] of redirectPages()) {
        mkdirSync(join(out, from), { recursive: true })
        writeFileSync(join(out, from, 'index.html'), redirectPage(to, byHash))
      }
    }
  }
}
