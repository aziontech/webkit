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
import { dirname, extname, join, normalize, relative } from 'node:path'

import type { Plugin, ResolvedConfig } from 'vite'

import { ASSET_LIBRARY, ASSETS_HASH_TARGETS, MOVED, WEBSITE_CATEGORIES } from '../src/lib/areas.ts'
import { FOUNDATION_SLUGS } from '../src/lib/foundations.ts'
import { LOCALE_PREFIXES, localePath } from '../src/lib/locale-path.ts'
import { MOVED_FROM_FOUNDATIONS } from '../src/lib/patterns.ts'
import type { DocsLogoFile } from '../src/lib/types.ts'
import {
  buildAssets,
  buildComponent,
  buildIndex,
  buildTokens,
  highlight,
  highlighter,
  MARKDOWN_PAGES,
  navIndex,
  renderGuidelinesFile,
  renderMarkdownFile
} from './content.ts'
import { inlineLlmsPages } from './llms-pages.ts'
import {
  AZION_UI,
  CATALOG,
  CONTENT_GROUPS,
  contentFile,
  DOCS_CONTENT,
  LLMS,
  packageContent,
  readCatalog,
  SKILLS,
  TEAM_CONTENT_GROUPS,
  THEME,
  walk
} from './paths.ts'

const INDEX = 'virtual:docs-index'
const NAV = 'virtual:docs-nav'
const TOKENS = 'virtual:docs-tokens'
const ASSETS = 'virtual:docs-assets'
const ASSET_LLMS = ['illustrations', 'brand-marks']
const AREAS = 'virtual:docs-areas'
const LOGOS = 'virtual:docs-logos'
const LOADERS = 'virtual:docs-component-loaders'
const COMPONENT = 'virtual:docs-component:'
const EXAMPLE_LOADERS = 'virtual:docs-example-loaders'
const EXAMPLES = 'virtual:docs-examples:'
const BLOCK_LOADERS = 'virtual:docs-block-loaders'
const BLOCK = 'virtual:docs-block-files:'
const MARKDOWN_LOADERS = 'virtual:docs-markdown-loaders'
const CLIENT_LOGOS = 'virtual:docs-client-logos'
const CLIENT_LOGO_TARGET = /^\.\/src\/assets\/logos\/clients\/([^/]+\.(?:svg|png|webp))$/
const EXAMPLES_DIR = packageContent(AZION_UI, 'examples')
const BLOCKS_DIR = packageContent(AZION_UI, 'blocks')
const HIGHLIGHT = '\0docs-highlight:'
const MARKDOWN = '\0docs-markdown:'
const GUIDELINES = '\0docs-guidelines:'

const LOGO_FILES = join(DOCS_CONTENT, 'brand/logo-files')
const LOGO_FILE = /^azion-logo-[a-z-]+\.svg$/

export function logoFiles(): DocsLogoFile[] {
  if (!existsSync(LOGO_FILES)) return []
  return readdirSync(LOGO_FILES)
    .filter((name) => LOGO_FILE.test(name))
    .sort()
    .map((name) => ({ name, bytes: statSync(join(LOGO_FILES, name)).size }))
}

const STATIC_DIRS: { prefix: string; dir: string; only?: RegExp }[] = [
  { prefix: '/logos/', dir: LOGO_FILES, only: LOGO_FILE },
  ...CONTENT_GROUPS.map((group) => ({
    prefix: `/llms/${group}/`,
    dir: join(DOCS_CONTENT, group),
    only: /^[a-z-]+\.md$/
  })),
  { prefix: '/llms/', dir: LLMS },
  { prefix: '/skills/', dir: SKILLS }
]

const PROPOSALS: { route: string; file: string }[] = [
  {
    route: '/proposal/error-pages.html',
    file: packageContent(AZION_UI, 'docs/reviews/error-page-alternatives.html')
  },
  {
    route: '/proposal/date-picker.html',
    file: packageContent(AZION_UI, 'docs/reviews/date-picker-proposal.html')
  },
  {
    route: '/proposal/diagram.html',
    file: packageContent(AZION_UI, 'docs/reviews/diagram-proposal.html')
  },
  {
    route: '/proposal/date-picker-compact.html',
    file: packageContent(AZION_UI, 'docs/reviews/date-picker-compact-proposal.html')
  }
]

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4'
}

const frontMatter = (text: string, key: string) =>
  (text.split(/^---$/m)[1] ?? '')
    .split('\n')
    .find((line) => line.startsWith(`${key}: `))
    ?.slice(key.length + 2)
    .trim() ?? ''

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)

/** The static page an old address serves: it forwards to `to`, or to the address its hash names in `byHash`, keeping the query and the hash. */
export function redirectPage(to: string, byHash: Record<string, string> = {}): string {
  const href = escapeHtml(to)
  const target = Object.keys(byHash).length
    ? `(${JSON.stringify(byHash)}[location.hash] || ${JSON.stringify(to)})`
    : JSON.stringify(to)
  return [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="robots" content="noindex">',
    `<title>Moved to ${href}</title>`,
    `<link rel="canonical" href="${href}">`,
    `<meta http-equiv="refresh" content="0; url=${href}">`,
    `<script>location.replace(${target} + location.search + location.hash)</script>`,
    '</head>',
    `<body><p>This page moved to <a href="${href}">${href}</a>.</p></body>`,
    '</html>',
    ''
  ].join('\n')
}

/** An old address, the address it forwards to, and the addresses a hash on it forwards to. */
export type RedirectPage = [from: string, to: string, byHash?: Record<string, string>]

const localeHashes = (byHash: Record<string, string>, locale: string) =>
  Object.fromEntries(Object.entries(byHash).map(([hash, to]) => [hash, localePath(to, locale)]))

/** Every old address with the address it forwards to, in English and under each language prefix. */
export function redirectPages(
  moved: Record<string, string> = {
    ...MOVED,
    ...Object.fromEntries(
      MOVED_FROM_FOUNDATIONS.map((slug) => [`/foundations/${slug}`, `/patterns/${slug}`])
    )
  },
  hashed: Record<string, [string, Record<string, string>]> = {
    '/assets': [ASSET_LIBRARY, ASSETS_HASH_TARGETS]
  }
): RedirectPage[] {
  const entries: RedirectPage[] = [
    ...Object.entries(moved).map(([from, to]): RedirectPage => [from, to]),
    ...Object.entries(hashed).map(([from, [to, byHash]]): RedirectPage => [from, to, byHash])
  ]
  return entries.flatMap(([from, to, byHash]) => [
    [from, to, byHash] as RedirectPage,
    ...LOCALE_PREFIXES.map((locale): RedirectPage => [
      localePath(from, locale),
      localePath(to, locale),
      byHash && localeHashes(byHash, locale)
    ])
  ])
}

export function brandContentLlms(): string {
  const lines = [
    '## Brand and content',
    '',
    'English only, and the text changes, so these pages live on this site and not in the npm package. Read them here, at their live address.',
    ''
  ]
  for (const group of CONTENT_GROUPS.filter((name) => !TEAM_CONTENT_GROUPS.includes(name))) {
    const dir = join(DOCS_CONTENT, group)
    if (!existsSync(dir)) continue
    for (const name of readdirSync(dir)
      .filter((file) => file.endsWith('.md'))
      .sort()) {
      const text = readFileSync(join(dir, name), 'utf8')
      lines.push(
        `- [${frontMatter(text, 'title')}](/llms/${group}/${name}): ${frontMatter(text, 'description')}`
      )
    }
  }
  return `${lines.join('\n')}\n`
}

function exampleFiles(): Map<string, string[]> {
  const byDir = new Map<string, string[]>()
  for (const file of walk(EXAMPLES_DIR, (name) => /\.(vue|json)$/.test(name))) {
    const dir = relative(EXAMPLES_DIR, dirname(file))
    byDir.set(dir, [...(byDir.get(dir) ?? []), file])
  }
  return byDir
}

function loaderMap(entries: [string, string][]): string {
  return `{\n${entries.map(([key, value]) => `  ${JSON.stringify(key)}: ${value}`).join(',\n')}\n}`
}

function watchExampleIndex(context: { addWatchFile(file: string): void }, dir: string): void {
  const index = join(EXAMPLES_DIR, dir, 'examples.json')
  if (existsSync(index)) context.addWatchFile(index)
}

const importDefault = (id: string) => `() => import(${JSON.stringify(id)}).then((m) => m.default)`

function examplesModule(dir: string): string {
  const files = (exampleFiles().get(dir) ?? []).map((file) => [
    relative(join(EXAMPLES_DIR, dir), file),
    file
  ])
  const components = files.filter(([name]) => name.endsWith('.vue'))
  return [
    `export const components = ${loaderMap(components.map(([name, file]) => [name, importDefault(file)]))}`,
    `export const sources = ${loaderMap(files.map(([name, file]) => [name, importDefault(`${file}?highlight`)]))}`
  ].join('\n')
}

function blockModule(dir: string): string {
  const block = buildIndex().blocks.find((item) => item.dir === dir)
  const base = join(BLOCKS_DIR, dir)
  const states = (block?.states ?? []).map((state) => [state.file, join(base, state.file)])
  const guidelines = join(base, 'guidelines.md')
  return [
    `export const components = ${loaderMap(states.map(([name, file]) => [name, importDefault(file)]))}`,
    `export const sources = ${loaderMap(states.map(([name, file]) => [name, importDefault(`${file}?highlight`)]))}`,
    `export const manifest = ${importDefault(join(base, 'block.json'))}`,
    `export const guidelines = ${existsSync(guidelines) ? importDefault(`${guidelines}?guidelines`) : 'undefined'}`
  ].join('\n')
}

export function markdownLoaders(): string {
  const entries = MARKDOWN_PAGES.map((key): [string, string] => [
    key,
    importDefault(`${contentFile(key)}?markdown`)
  ])
  return `export default ${loaderMap(entries)}`
}

export function clientLogoExports(): [file: string, specifier: string][] {
  const { exports } = JSON.parse(
    readFileSync(packageContent(AZION_UI, 'package.json'), 'utf8')
  ) as {
    exports: Record<string, unknown>
  }
  return Object.entries(exports)
    .flatMap(([key, target]): [string, string][] => {
      const file = typeof target === 'string' ? CLIENT_LOGO_TARGET.exec(target)?.[1] : undefined
      return file ? [[file, `@aziontech/ui/${key.slice(2)}`]] : []
    })
    .sort(([a], [b]) => a.localeCompare(b))
}

function clientLogos(): string {
  const logos = clientLogoExports()
  return [
    ...logos.map(
      ([, specifier], index) =>
        `import logo${index} from ${JSON.stringify(`${specifier}?no-inline`)}`
    ),
    `export default ${loaderMap(logos.map(([file], index) => [file, `logo${index}`]))}`
  ].join('\n')
}

function languageOf(file: string): string {
  const ext = extname(file).slice(1)
  return ext === 'mjs' ? 'js' : ext
}

export function docsPlugin(): Plugin {
  let config: ResolvedConfig
  return {
    name: 'azion-ui-docs',
    enforce: 'pre',
    configResolved(resolved) {
      config = resolved
    },
    async resolveId(id, importer) {
      if (
        id === INDEX ||
        id === NAV ||
        id === TOKENS ||
        id === ASSETS ||
        id === AREAS ||
        id === LOGOS ||
        id === LOADERS ||
        id === EXAMPLE_LOADERS ||
        id === BLOCK_LOADERS ||
        id === MARKDOWN_LOADERS ||
        id === CLIENT_LOGOS ||
        id.startsWith(COMPONENT) ||
        id.startsWith(EXAMPLES) ||
        id.startsWith(BLOCK)
      ) {
        return `\0${id}`
      }
      const query = id.match(/\?(highlight|markdown|guidelines)$/)
      if (query) {
        const resolved = await this.resolve(id.slice(0, -query[0].length), importer, {
          skipSelf: true
        })
        if (!resolved) return null
        const prefix =
          query[1] === 'highlight' ? HIGHLIGHT : query[1] === 'guidelines' ? GUIDELINES : MARKDOWN
        return `${prefix}${resolved.id}.js`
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
      if (id === `\0${CLIENT_LOGOS}`) return clientLogos()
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
      if (id.startsWith(HIGHLIGHT)) {
        const file = id.slice(HIGHLIGHT.length, -3)
        this.addWatchFile(file)
        const code = readFileSync(file, 'utf8').trimEnd()
        const html = highlight(await highlighter(), code, languageOf(file))
        return `export default ${JSON.stringify({ code, html })}`
      }
      if (id.startsWith(GUIDELINES)) {
        const file = id.slice(GUIDELINES.length, -3)
        this.addWatchFile(file)
        return `export default ${JSON.stringify(await renderGuidelinesFile(file))}`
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
        const proposal = PROPOSALS.find((item) => item.route === url)
        if (proposal && existsSync(proposal.file)) {
          res.setHeader('Content-Type', MIME['.html'])
          createReadStream(proposal.file).pipe(res)
          return
        }
        const page = url.startsWith('/llms/') ? inlineLlmsPages()[url.slice('/llms/'.length)] : null
        if (page) {
          res.setHeader('Content-Type', MIME['.md'])
          res.end(page)
          return
        }
        for (const { prefix, dir, only } of STATIC_DIRS) {
          if (!url.startsWith(prefix)) continue
          if (only && !only.test(url.slice(prefix.length))) continue
          const file = normalize(join(dir, url.slice(prefix.length)))
          if (!file.startsWith(dir) || !existsSync(file) || !statSync(file).isFile()) continue
          res.setHeader('Content-Type', MIME[extname(file)] ?? 'application/octet-stream')
          createReadStream(file).pipe(res)
          return
        }
        next()
      })
    },
    writeBundle() {
      if (config.build.ssr) return
      const out = config.build.outDir
      if (existsSync(LLMS)) {
        cpSync(LLMS, join(out, 'llms'), { recursive: true })
        for (const [file, text] of Object.entries(inlineLlmsPages()))
          writeFileSync(join(out, 'llms', file), text)
        if (existsSync(join(LLMS, 'llms.txt')))
          writeFileSync(
            join(out, 'llms.txt'),
            `${readFileSync(join(LLMS, 'llms.txt'), 'utf8').trimEnd()}\n\n${brandContentLlms()}`
          )
      }
      const logos = logoFiles()
      if (logos.length) mkdirSync(join(out, 'logos'), { recursive: true })
      for (const { name } of logos) cpSync(join(LOGO_FILES, name), join(out, 'logos', name))
      for (const group of CONTENT_GROUPS) {
        const dir = join(DOCS_CONTENT, group)
        if (!existsSync(dir)) continue
        mkdirSync(join(out, 'llms', group), { recursive: true })
        for (const name of readdirSync(dir).filter((file) => file.endsWith('.md')))
          cpSync(join(dir, name), join(out, 'llms', group, name))
      }
      if (existsSync(SKILLS)) cpSync(SKILLS, join(out, 'skills'), { recursive: true })
      for (const [from, to, byHash] of redirectPages()) {
        mkdirSync(join(out, from), { recursive: true })
        writeFileSync(join(out, from, 'index.html'), redirectPage(to, byHash))
      }
      if (process.env.DOCS_PROPOSALS !== '1') return
      for (const { route, file } of PROPOSALS) {
        if (existsSync(file)) cpSync(file, join(out, route))
      }
    }
  }
}
