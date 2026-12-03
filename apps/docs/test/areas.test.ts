import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { test } from 'node:test'

import { buildIndex } from '../plugins/content.ts'
import { brandContentLlms, buildNames } from '../plugins/docs-plugin.ts'
import {
  AREA_MENUS,
  AREA_PAGES,
  AREA_ROUTES,
  areaOf,
  AREAS,
  assetsTarget,
  CONTENT_ROOT,
  ENGLISH_ONLY_AREAS,
  ENGLISH_ONLY_KEYS,
  englishOnlyLang,
  isEnglishOnly,
  isEnglishOnlyPlanned,
  isWebsiteCategory,
  MOVED,
  PAGE_FRAME_COMPONENTS,
  PAGE_SOURCES,
  PLANNED_PAGES,
  plannedBody
} from '../src/lib/areas.ts'
import { FOUNDATION_SLUGS } from '../src/lib/foundations.ts'
import type { Messages } from '../src/lib/i18n.ts'
import { areaCards } from '../src/lib/nav-build.ts'
import { PATTERN_SLUGS } from '../src/lib/patterns.ts'

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

const { components } = buildIndex()
const website = new Set(
  components.filter((item) => isWebsiteCategory(item.category)).map((item) => item.name)
)
const area = (path: string) => areaOf(path, (name) => website.has(name))

const prerendered = new Set([
  '/foundations',
  '/ai',
  '/components',
  '/blocks',
  '/patterns',
  ...AREA_ROUTES,
  ...FOUNDATION_SLUGS.map((slug) => `/foundations/${slug}`),
  ...PATTERN_SLUGS.map((slug) => `/patterns/${slug}`)
])

test('the header carries the seven areas in order, Templates locked', () => {
  assert.deepEqual(
    AREAS.map((item) => item.id),
    ['brand', 'content', 'foundations', 'product-ui', 'website', 'templates', 'ai']
  )
  assert.deepEqual(
    AREAS.filter((item) => item.locked).map((item) => item.id),
    ['templates']
  )
  for (const item of AREAS) assert.ok(prerendered.has(item.to), item.to)
})

test('every moved address forwards to a page that is built, and is no longer built itself', () => {
  for (const [from, to] of Object.entries(MOVED)) {
    assert.ok(prerendered.has(to), `${from} -> ${to}`)
    assert.ok(!prerendered.has(from), from)
  }
  assert.equal(assetsTarget(''), '/brand')
  assert.equal(assetsTarget('#brand'), '/brand/logo')
  assert.equal(assetsTarget('#illustrations'), '/brand/illustration')
  assert.equal(assetsTarget('#icons'), '/foundations/icons')
  const router = read('src/router.ts')
  assert.match(router, /Object\.entries\(MOVED\)/)
  assert.match(router, /path: '\/assets', redirect:/)
  assert.ok(
    router.indexOf('Object.entries(MOVED)') < router.indexOf("path: '/foundations/:slug'"),
    'the forwards come before the foundation page route'
  )
})

test('each address belongs to the area its content is about', () => {
  assert.equal(area('/brand/logo'), 'brand')
  assert.equal(area('/content/sample-data'), 'content')
  assert.equal(area('/foundations/icons'), 'foundations')
  assert.equal(area('/product-ui'), 'product-ui')
  assert.equal(area('/components'), 'product-ui')
  assert.equal(area('/components/button'), 'product-ui')
  assert.equal(area('/blocks/view/view-table'), 'product-ui')
  assert.equal(area('/patterns/forms'), 'product-ui')
  assert.equal(area('/components/hero-section'), 'website')
  assert.equal(area('/components/doc-callout'), 'website')
  assert.equal(area('/website/sections'), 'website')
  assert.equal(area('/templates'), 'templates')
  assert.equal(area('/ai'), 'ai')
  assert.equal(area('/'), '')
  for (const name of PAGE_FRAME_COMPONENTS) {
    assert.ok(
      components.some((item) => item.name === name),
      `${name} is a component`
    )
    assert.equal(area(`/components/${name}`), 'product-ui', name)
  }
})

test('the 21 docs-site pieces sit under Website', () => {
  const docs = components.filter((item) => item.category === 'docs')
  assert.equal(docs.length, 21)
  for (const item of docs) assert.equal(area(`/components/${item.name}`), 'website', item.name)
})

test('every area page renders a file that exists', () => {
  for (const page of AREA_PAGES) assert.ok(read(`../../${page.markdown}`).length > 0, page.markdown)
})

test('the names page lists every official product and solution', () => {
  const lists = (file: string) =>
    JSON.parse(read(`../../packages/ui/test/catalog/${file}`)) as {
      products?: { product: string }[]
      solutions?: { solution: string }[]
    }
  const names = buildNames()
  const products = names.products.flatMap((group) => group.items.map((item) => item.name))
  const solutions = names.solutions.flatMap((group) => group.items.map((item) => item.name))
  assert.deepEqual(
    products.sort(),
    (lists('azion-products.json').products ?? []).map((entry) => entry.product).sort()
  )
  assert.deepEqual(
    solutions.sort(),
    (lists('azion-solutions.json').solutions ?? []).map((entry) => entry.solution).sort()
  )
  assert.ok(names.products.every((group) => group.items.every((item) => item.icon)))
})

const PROPOSAL = {
  brand: [
    '/brand',
    '/brand/logo',
    '/brand/color',
    '/brand/typography',
    '/brand/illustration',
    '/brand/partners',
    '/brand/downloads'
  ],
  content: [
    '/content',
    '/content/messaging',
    '/content/style',
    '/content/interface-text',
    '/content/names',
    '/content/sample-data',
    '/content/messages',
    '/content/glossary'
  ],
  'product-ui': [
    '/product-ui',
    '/components',
    '/blocks',
    '/patterns',
    '/product-ui/demos',
    '/product-ui/releases'
  ],
  website: [
    '/website',
    '/website/rules',
    '/website/sections',
    '/website/elements',
    '/website/frame',
    '/website/docs',
    '/website/page-files'
  ],
  templates: [
    '/templates',
    '/templates/slides',
    '/templates/documents',
    '/templates/spreadsheets',
    '/templates/social',
    '/templates/fonts'
  ]
} as const

test('every page the areas proposal lists is built, in its area and in its sidebar, in order', () => {
  for (const [id, paths] of Object.entries(PROPOSAL)) {
    assert.deepEqual(AREA_MENUS[id as keyof typeof AREA_MENUS], [...paths], id)
    for (const path of paths) {
      assert.ok(prerendered.has(path), `${path} is built`)
      assert.equal(area(path), id, path)
    }
  }
  assert.ok(prerendered.has('/foundations/icons'))
  const tree = read('src/lib/sidebar-tree.ts')
  assert.match(tree, /return areaGroup\(t, area\)/)
  for (const id of Object.keys(PROPOSAL)) assert.match(tree, new RegExp(`area === '${id}'`), id)
})

test('a page still being written has its own body file with a Coming soon state', () => {
  for (const path of PLANNED_PAGES.map((page) => page.path)) {
    const file = `src/pages/planned/${plannedBody(path)}`
    assert.ok(existsSync(new URL(`../${file}`, import.meta.url)), file)
    assert.match(read(file), /<PlannedNotice/, file)
  }
  assert.match(read('src/pages/brand-page.vue'), /from '\.\/planned\/brand\.vue'/)
  assert.match(read('src/pages/content-page.vue'), /from '\.\/planned\/content\.vue'/)
  const notice = read('src/components/planned-notice.vue')
  assert.match(notice, /<EmptyState/)
  assert.match(notice, /t\.comingSoon/)
  assert.match(notice, /t\.templatesComingSoon/)
  const quoted = `(?:'[^']+'|"[^"]+")`
  const keys = [
    ...PLANNED_PAGES.map((page) => page.key),
    ...AREA_PAGES.flatMap((page) => page.copy ?? []),
    'brandOverview',
    'contentVoice'
  ]
  for (const catalog of ['src/lib/i18n.ts', 'src/lib/i18n-pt-br.ts', 'src/lib/i18n-es.ts']) {
    const text = read(catalog)
    const translated = catalog === 'src/lib/i18n.ts'
    for (const key of keys.filter((name) => translated || !isEnglishOnlyPlanned(name)))
      assert.match(
        text,
        new RegExp(`\\b${key}: \\{\\s*title: ${quoted},\\s*summary: ${quoted},\\s*lead: ${quoted}`),
        `${catalog} ${key}`
      )
    for (const key of ['comingSoon', 'plannedNote', 'aiBrandContentTitle', 'aiBrandContentLead'])
      assert.match(text, new RegExp(`\\b${key}:\\s*${quoted}`), `${catalog} ${key}`)
  }
})

test('a page still being written stays out of site search, llms, the catalog and the MCP', () => {
  const search = read('src/components/search-command.vue')
  assert.doesNotMatch(search, /PLANNED|planned/)
  for (const page of PLANNED_PAGES) assert.ok(!search.includes(`'${page.path}'`), page.path)
  assert.doesNotMatch(read('plugins/content.ts'), /PLANNED|planned|templates/i)
  assert.ok(PLANNED_PAGES.every((page) => !AREA_PAGES.some((item) => item.path === page.path)))
})

test('Templates is a locked notice only: no files, no downloads, no index, not in search', () => {
  const page = read('src/pages/templates-page.vue')
  assert.match(page, /noindex/)
  assert.match(page, /az az-lock/)
  const files = /download|\.(pptx?|potx|docx?|dotx|xlsx?|key|pdf|zip|ttf|otf|woff2?)\b|<Button/i
  assert.doesNotMatch(page, files)
  const planned = read('src/pages/planned-page.vue')
  assert.match(planned, /area === 'templates'/)
  assert.match(planned, /'noindex, nofollow'/)
  for (const item of PLANNED_PAGES.filter((entry) => entry.area === 'templates')) {
    const body = read(`src/pages/planned/${plannedBody(item.path)}`)
    assert.match(body, /\bteam\b/, item.path)
    assert.doesNotMatch(body, files, item.path)
    assert.doesNotMatch(body, /href=|<a\b/, item.path)
  }
  assert.doesNotMatch(read('src/components/search-command.vue'), /templates/i)
  assert.doesNotMatch(read('plugins/content.ts'), /templates/i)
})

const SOURCES = readdirSync(new URL('../content/', import.meta.url), {
  recursive: true,
  encoding: 'utf8'
})
  .filter((name) => /^(brand|content)\/[a-z-]+\.md$/.test(name))
  .map((name) => ({ markdown: `${CONTENT_ROOT}/${name}`, text: read(`content/${name}`) }))

test('every Brand Book source is wired into the page its front matter names', () => {
  assert.equal(SOURCES.length, 11)
  const wired = new Map([
    ...AREA_PAGES.map((page) => [page.markdown, page.path] as const),
    ...PAGE_SOURCES.map((page) => [page.markdown, page.path] as const)
  ])
  for (const source of SOURCES) {
    const page = /^page: (\S+)$/m.exec(source.text)?.[1]
    assert.equal(wired.get(source.markdown), page, source.markdown)
    assert.ok(prerendered.has(page ?? ''), `${page} is built`)
    assert.ok(
      !PLANNED_PAGES.some((item) => item.path === page),
      `${page} is no longer a placeholder`
    )
  }
  const loaders = read('src/lib/markdown-loaders.ts')
  assert.match(loaders, /'\.\.\/\.\.\/content\/brand\/\*\.md'/)
  assert.match(loaders, /'\.\.\/\.\.\/content\/content\/\*\.md'/)
  for (const page of ['brand', 'content'])
    assert.match(read(`src/pages/planned/${page}.vue`), new RegExp(`<SourceDoc route="${page}"`))
  assert.match(read('src/pages/brand-logo-page.vue'), /<SourceDoc route="brand-logo"/)
  assert.match(
    read('src/pages/brand-illustration-page.vue'),
    /<SourceDoc route="brand-illustration"/
  )
  assert.match(read('src/pages/icons-page.vue'), /<SourceDoc route="icons"/)
  assert.match(read('src/lib/route-data.ts'), /pageSource\(route\.name\)/)
})

test('a written Brand or Content page joins site search and llms', () => {
  const search = read('src/components/search-command.vue')
  assert.match(search, /writtenPages\('brand'\)/)
  assert.match(search, /writtenPages\('content'\)/)
  assert.match(read('src/lib/nav-build.ts'), /export const searchableCards/)
  const plugin = read('plugins/docs-plugin.ts')
  assert.match(plugin, /prefix: `\/llms\/\$\{group\}\/`/)
  assert.match(plugin, /cpSync\(join\(dir, name\), join\(out, 'llms', group, name\)\)/)
  assert.doesNotMatch(
    read('../../packages/ui/scripts/build-llms.mjs'),
    /apps\/docs/,
    'the package never reads apps/'
  )
  for (const page of AREA_PAGES.filter((item) => item.markdown.startsWith(CONTENT_ROOT)))
    assert.equal(page.llms, `/llms/${page.markdown.slice(`${CONTENT_ROOT}/`.length)}`, page.path)
})

test('Brand pages use American spelling, and the old colour address forwards', () => {
  assert.equal(MOVED['/brand/colour'], '/brand/color')
  assert.ok(!prerendered.has('/brand/colour'))
  const british = /\b(colour|colours|recolour|licence|centre|organisation|behaviour|greys?)\b/i
  for (const source of SOURCES) assert.doesNotMatch(source.text, british, source.markdown)
  for (const catalog of ['src/lib/i18n.ts', 'src/components/brand-palette.vue'])
    assert.doesNotMatch(read(catalog), british, catalog)
})

test('the color page shows the brand palette as swatches with its checked pairings', () => {
  assert.equal(AREA_PAGES.find((page) => page.path === '/brand/color')?.extra, 'brand-palette')
  const palette = read('src/components/brand-palette.vue')
  assert.match(palette, /from '@aziontech\/theme\/brand-palette'/)
  assert.match(palette, /brandColors/)
  assert.match(palette, /brandCombinations/)
  assert.match(palette, /contrastRatio/)
  assert.match(
    read('src/pages/area-doc-page.vue'),
    /<BrandPalette v-if="page\.extra === 'brand-palette'"/
  )
  assert.match(read('src/pages/brand-logo-page.vue'), /variant: 'tagline'/)
})

test('Brand, Content and Templates are English only: no translated strings, pages render in English', () => {
  assert.deepEqual([...ENGLISH_ONLY_AREAS], ['brand', 'content', 'templates'])
  const ownKeys = [
    ...PLANNED_PAGES.filter((page) => isEnglishOnly(page.area)).map((page) => page.key),
    ...AREA_PAGES.filter((page) => isEnglishOnly(page.area)).flatMap((page) => page.copy ?? []),
    'brandOverview',
    'contentVoice'
  ]
  assert.ok(
    ownKeys.every((key) => isEnglishOnlyPlanned(key)),
    'planned key prefixes'
  )
  for (const catalog of ['src/lib/i18n-pt-br.ts', 'src/lib/i18n-es.ts']) {
    const text = read(catalog)
    assert.match(text, /^\s*\.\.\.en,$/m, `${catalog} falls back to English`)
    assert.match(text, /planned: \{\s*\.\.\.en\.planned,/, `${catalog} planned falls back`)
    for (const key of [...ENGLISH_ONLY_KEYS, ...ownKeys])
      assert.doesNotMatch(text, new RegExp(`^\\s+${key}:`, 'm'), `${catalog} translates ${key}`)
  }
  const whole = [
    'src/pages/brand-page.vue',
    'src/pages/brand-logo-page.vue',
    'src/pages/brand-illustration-page.vue',
    'src/pages/content-page.vue',
    'src/pages/names-page.vue',
    'src/pages/templates-page.vue'
  ]
  for (const file of whole) {
    const text = read(file)
    assert.match(text, /pageMessages\(\(\) => true\)/, file)
    assert.match(text, /<EnglishOnly>/, file)
    assert.doesNotMatch(text, /\bmessages\b(?!\()/, file)
  }
  for (const file of ['src/pages/planned-page.vue', 'src/pages/area-doc-page.vue']) {
    const text = read(file)
    assert.match(text, /isEnglishOnly\(page\.value\?\.area\)/, file)
    assert.match(text, /<EnglishOnly :active="english">/, file)
  }
  const wrapper = read('src/components/english-only.vue')
  assert.match(wrapper, /:locale="active \? 'en' : ''"/)
  assert.match(wrapper, /provide\(\s*PAGE_MESSAGES/)
  for (const file of [
    'src/components/do-dont.vue',
    'src/components/planned-notice.vue',
    'src/components/table-of-contents.vue',
    'src/components/brand-palette.vue'
  ])
    assert.match(read(file), /usePageMessages\(\)/, file)
})

test('Brand and Content Markdown lives on the site, never in the npm package', () => {
  const index = brandContentLlms()
  assert.match(index, /^## Brand and content$/m)
  for (const group of ['brand', 'content'])
    for (const name of readdirSync(new URL(`../content/${group}/`, import.meta.url)).filter(
      (file) => file.endsWith('.md')
    ))
      assert.ok(index.includes(`(/llms/${group}/${name})`), `${group}/${name}`)
  const plugin = read('plugins/docs-plugin.ts')
  assert.match(plugin, /brandContentLlms\(\)/)
  assert.match(plugin, /prefix: '\/logos\/'/)
  assert.match(read('../../packages/ui/scripts/build-llms.mjs'), /design\.azion\.com/)
  assert.match(read('../../packages/ui-mcp/src/server.js'), /design\.azion\.com\/llms\.txt/)
  assert.doesNotMatch(read('../../packages/ui/package.json'), /apps\/docs/)
})

test('owner answers of 2026-12-01 hold: no uptime figure, no founder bio, a photography placeholder', () => {
  const sources = ['brand', 'content'].flatMap((group) =>
    readdirSync(new URL(`../content/${group}/`, import.meta.url))
      .filter((file) => file.endsWith('.md'))
      .map((file) => read(`content/${group}/${file}`))
  )
  for (const text of sources) {
    assert.doesNotMatch(text, /100 ?% (uptime|availability)/i)
    assert.doesNotMatch(text, /founder|biography/i)
  }
  const imagery = read('src/pages/brand-illustration-page.vue')
  assert.match(imagery, /id="photography"/)
  assert.match(imagery, /t\.brandPhotographyNote/)
  assert.match(read('content/brand/logo.md'), /Roboto Mono/)
})

test('every sidebar row of Brand, Content and Templates reads English in every locale', () => {
  const readKeys: string[] = []
  const planned = new Proxy(
    {},
    {
      get: (_, page) => {
        readKeys.push(`planned.${String(page)}`)
        return new Proxy({}, { get: (__, field) => `${String(page)}.${String(field)}` })
      }
    }
  )
  const t = new Proxy({} as Messages, {
    get: (_, key) => {
      if (key === 'planned') return planned
      readKeys.push(String(key))
      return String(key)
    }
  })
  const english = new Set<string>(ENGLISH_ONLY_KEYS)
  for (const id of ENGLISH_ONLY_AREAS) {
    readKeys.length = 0
    const cards = areaCards(t, id as 'brand' | 'content' | 'templates')
    assert.ok(cards.length > 0, id)
    for (const key of readKeys) {
      const own = key.startsWith('planned.') ? key.slice('planned.'.length) : null
      assert.ok(
        own ? isEnglishOnlyPlanned(own) : english.has(key),
        `${id} reads the translated string ${key}`
      )
    }
  }
  assert.equal(areaCards(t, 'templates')[0]?.title, 'templatesOverview')
  const sideNav = read('src/components/side-nav.vue')
  assert.match(sideNav, /pageMessages\(\(\) => isEnglishOnly\(area\.value\)\)/)
  assert.match(sideNav, /englishOnlyLang\(area\.value, settings\.locale\)/)
  assert.equal(sideNav.match(/:lang="lang"/g)?.length, 2, 'the live and the prerendered menu')
})

test('englishOnlyLang marks an English-only area on a translated page only', () => {
  for (const id of ENGLISH_ONLY_AREAS) {
    assert.equal(englishOnlyLang(id, 'pt-BR'), 'en')
    assert.equal(englishOnlyLang(id, 'es'), 'en')
    assert.equal(englishOnlyLang(id, 'en'), undefined)
  }
  for (const id of ['foundations', 'product-ui', 'website', 'ai', undefined])
    assert.equal(englishOnlyLang(id, 'pt-BR'), undefined)
})

test('every translated place that names Brand, Content or Templates marks it lang="en"', () => {
  const files = (dir: string): string[] =>
    readdirSync(new URL(`../${dir}`, import.meta.url)).flatMap((name) => {
      const path = `${dir}/${name}`
      if (statSync(new URL(`../${path}`, import.meta.url)).isDirectory()) return files(path)
      return /\.(vue|ts)$/.test(name) ? [path] : []
    })
  const named =
    /\b(?:t\.value|t|m)\.(?:areaBrand|areaContent|areaTemplates|brandIntro|contentIntro|templatesIntro)\b/
  const skip = new Set(['src/lib/i18n.ts', 'src/lib/areas.ts', 'src/lib/nav-build.ts'])
  const unmarked = files('src').filter((path) => {
    if (skip.has(path) || /\/i18n-/.test(path)) return false
    const text = read(path)
    if (!named.test(text) || text.includes('<EnglishOnly')) return false
    return !text.includes('englishOnlyLang(')
  })
  assert.deepEqual(
    unmarked,
    [],
    'name an English-only area with englishOnlyLang on translated pages'
  )

  const shell = read('src/components/docs-shell.vue')
  assert.match(shell, /lang: englishOnlyLang\(area\.id, settings\.locale\)/)
  assert.equal(shell.match(/:lang="section\.lang"/g)?.length, 1, 'the phone drawer buttons')
  assert.match(read('src/components/header-nav.vue'), /:lang="section\.lang"/)
  assert.match(
    read('src/components/search-command.vue'),
    /:lang="'lang' in group \? group\.lang : undefined"/
  )
  assert.match(read('src/pages/home-page.vue'), /:lang="'lang' in item \? item\.lang : undefined"/)
  assert.match(
    read('src/pages/not-found-page.vue'),
    /:lang="'lang' in section \? section\.lang : undefined"/
  )
})
