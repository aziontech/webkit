import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { test } from 'node:test'

import { buildIndex } from '../plugins/content.ts'
import {
  brandContentLlms,
  clientLogoExports,
  markdownLoaders,
  redirectPage,
  redirectPages
} from '../plugins/docs-plugin.ts'
import {
  AREA_MENUS,
  AREA_PAGES,
  AREA_ROUTES,
  AREA_SECTIONS,
  areaOf,
  AREAS,
  ASSETS_HASH_TARGETS,
  assetsTarget,
  bodyLang,
  BRAND_CONTENT,
  CONTENT_ROOT,
  ENGLISH_ONLY_AREAS,
  ENGLISH_ONLY_KEYS,
  englishOnlyLang,
  isEnglishOnlyPage,
  isEnglishOnlyPath,
  isEnglishOnlyPlanned,
  isWebsiteCategory,
  MOVED,
  OFFICE_TEMPLATES,
  PAGE_FRAME_COMPONENTS,
  PAGE_SOURCES,
  pathLang,
  PLANNED_PAGES,
  plannedBody
} from '../src/lib/areas.ts'
import { FOUNDATION_SLUGS } from '../src/lib/foundations.ts'
import type { Messages } from '../src/lib/i18n.ts'
import { areaCards } from '../src/lib/nav-build.ts'
import { MOVED_FROM_FOUNDATIONS, PATTERN_REFERENCES, PATTERN_SLUGS } from '../src/lib/patterns.ts'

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
  ...PATTERN_SLUGS.map((slug) => `/patterns/${slug}`),
  ...PATTERN_REFERENCES.map((reference) => reference.path)
])

test('the header carries the five areas in order', () => {
  assert.deepEqual(
    AREAS.map((item) => item.id),
    ['brand', 'foundations', 'product-ui', 'marketing', 'ai']
  )
  for (const item of AREAS) assert.ok(prerendered.has(item.to), item.to)
})

test('every moved address forwards to a page that is built, and is no longer built itself', () => {
  for (const [from, to] of Object.entries(MOVED)) {
    assert.ok(prerendered.has(to), `${from} -> ${to}`)
    assert.ok(!prerendered.has(from), from)
  }
  assert.equal(assetsTarget(''), '/marketing/assets')
  assert.equal(assetsTarget('#brand'), '/brand/logo')
  assert.equal(assetsTarget('#illustrations'), '/marketing/assets/illustrations')
  assert.equal(assetsTarget('#icons'), '/foundations/icons')
  const router = read('src/router.ts')
  assert.match(router, /Object\.entries\(MOVED\)/)
  assert.match(router, /path: '\/assets', redirect:/)
  assert.ok(
    router.indexOf('Object.entries(MOVED)') < router.indexOf("path: '/foundations/:slug'"),
    'the forwards come before the foundation page route'
  )
})

const RETIRED = {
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
  '/website/page-files': '/marketing/website/page-files',
  '/templates': '/marketing',
  '/templates/slides': '/marketing/slides',
  '/templates/documents': '/marketing/documents',
  '/templates/spreadsheets': '/marketing/spreadsheets',
  '/templates/social': '/marketing/social',
  '/templates/fonts': '/brand/typography'
}

test('every page of the retired Content, Website and Templates areas forwards to its new address', () => {
  for (const [from, to] of Object.entries(RETIRED)) assert.equal(MOVED[from], to, from)
  for (const [from, to] of Object.entries(MOVED)) {
    assert.ok(!(to in MOVED), `${from} -> ${to} forwards again`)
    assert.ok(!/^\/(content|website|templates)(\/|$)/.test(to), `${from} -> ${to}`)
  }
  assert.ok(!AREA_ROUTES.some((path) => /^\/(content|website|templates)(\/|$)/.test(path)))
})

test('the build writes a static forward for every old address, in every language', () => {
  const pages = new Map(redirectPages().map(([from, to]) => [from, to]))
  for (const [from, to] of Object.entries(MOVED)) {
    assert.equal(pages.get(from), to, from)
    assert.equal(pages.get(`/pt-BR${from}`), `/pt-BR${to}`, from)
    assert.equal(pages.get(`/es${from}`), `/es${to}`, from)
  }
  const html = redirectPage('/brand/voice-and-tone')
  assert.match(html, /<meta http-equiv="refresh" content="0; url=\/brand\/voice-and-tone">/)
  assert.match(html, /<link rel="canonical" href="\/brand\/voice-and-tone">/)
  assert.match(
    html,
    /location\.replace\("\/brand\/voice-and-tone" \+ location\.search \+ location\.hash\)/
  )
  assert.match(html, /<meta name="robots" content="noindex">/)
  assert.match(
    read('plugins/docs-plugin.ts'),
    /for \(const \[from, to, byHash\] of redirectPages\(\)\)/
  )
})

test('an address the client forwards by hash, or from the foundations, also has a static page', () => {
  const pages = new Map(redirectPages().map(([from, to, byHash]) => [from, { to, byHash }]))
  assert.deepEqual(pages.get('/assets'), { to: '/marketing/assets', byHash: ASSETS_HASH_TARGETS })
  assert.equal(pages.get('/pt-BR/assets')?.to, '/pt-BR/marketing/assets')
  assert.equal(pages.get('/es/assets')?.byHash?.['#icons'], '/es/foundations/icons')
  for (const hash of Object.keys(ASSETS_HASH_TARGETS))
    assert.equal(pages.get('/assets')?.byHash?.[hash], assetsTarget(hash))
  for (const slug of MOVED_FROM_FOUNDATIONS)
    assert.equal(pages.get(`/foundations/${slug}`)?.to, `/patterns/${slug}`)
  const html = redirectPage('/marketing/assets', ASSETS_HASH_TARGETS)
  assert.match(html, /<meta http-equiv="refresh" content="0; url=\/marketing\/assets">/)
  assert.match(
    html,
    /location\.replace\(\(\{"#brand":"\/brand\/logo",[^)]*\}\[location\.hash\] \|\| "\/marketing\/assets"\) \+ location\.search \+ location\.hash\)/
  )
})

test('each address belongs to the area its content is about', () => {
  assert.equal(area('/brand/logo'), 'brand')
  assert.equal(area('/brand/messaging'), 'brand')
  assert.equal(area('/foundations/sample-data'), 'foundations')
  assert.equal(area('/foundations/icons'), 'foundations')
  assert.equal(area('/product-ui'), 'product-ui')
  assert.equal(area('/components'), 'product-ui')
  assert.equal(area('/components/button'), 'product-ui')
  assert.equal(area('/blocks/view/view-table'), 'product-ui')
  assert.equal(area('/patterns/forms'), 'product-ui')
  assert.equal(area('/components/hero-section'), 'marketing')
  assert.equal(area('/components/doc-callout'), 'marketing')
  assert.equal(area('/marketing/website/sections'), 'marketing')
  assert.equal(area('/marketing/slides'), 'marketing')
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

test('the 21 docs-site pieces sit under Marketing', () => {
  const docs = components.filter((item) => item.category === 'docs')
  assert.equal(docs.length, 21)
  for (const item of docs) assert.equal(area(`/components/${item.name}`), 'marketing', item.name)
})

test('every area page renders a file that exists', () => {
  for (const page of AREA_PAGES) assert.ok(read(`../../${page.markdown}`).length > 0, page.markdown)
})

const PROPOSAL = {
  brand: [
    '/brand',
    '/brand/logo',
    '/brand/color',
    '/brand/typography',
    '/brand/imagery',
    '/brand/partners',
    '/brand/voice-and-tone',
    '/brand/messaging',
    '/brand/writing-style',
    '/brand/interface-text'
  ],
  'product-ui': [
    '/product-ui',
    '/product-ui/ways-to-use',
    '/product-ui/build',
    '/components',
    '/blocks',
    '/patterns',
    '/product-ui/demos',
    '/product-ui/releases'
  ],
  marketing: [
    '/marketing',
    '/marketing/website',
    '/marketing/website/rules',
    '/marketing/website/sections',
    '/marketing/website/elements',
    '/marketing/website/frame',
    '/marketing/website/page-files',
    '/marketing/docs',
    '/marketing/assets',
    '/marketing/slides',
    '/marketing/documents',
    '/marketing/spreadsheets',
    '/marketing/social',
    '/marketing/events',
    '/marketing/client-logos',
    '/marketing/recognitions'
  ],
  ai: ['/ai', '/ai/generative-ui']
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
  for (const path of [
    '/foundations/visual-language',
    '/foundations/messages',
    '/foundations/sample-data'
  ]) {
    assert.ok(prerendered.has(path), `${path} is built`)
    assert.equal(area(path), 'foundations', path)
  }
  assert.deepEqual(AREA_SECTIONS.brand[1], { label: 'areaContent', paths: BRAND_CONTENT })
  assert.deepEqual(
    AREA_SECTIONS.marketing.map((section) => section.label),
    [undefined, 'marketingTemplates']
  )
  const tree = read('src/lib/sidebar-tree.ts')
  assert.match(tree, /return areaGroups\(t, area\)/)
  for (const id of Object.keys(PROPOSAL)) assert.match(tree, new RegExp(`area === '${id}'`), id)
})

// Team pages the owner opened before the SSO gate (ROADMAP 2.23): they show their content,
// still noindex and out of search, until the gate covers them.
const TEAM_OPEN = new Set([
  '/marketing/client-logos',
  '/marketing/recognitions',
  '/product-ui/demos'
])

test('a page still being written has its own body file with a Coming soon state', () => {
  for (const path of PLANNED_PAGES.map((page) => page.path)) {
    const file = `src/pages/planned/${plannedBody(path)}`
    assert.ok(existsSync(new URL(`../${file}`, import.meta.url)), file)
    if (!TEAM_OPEN.has(path)) assert.match(read(file), /<PlannedNotice/, file)
  }
  assert.match(
    read('src/pages/planned/marketing-client-logos.vue'),
    /from 'virtual:docs-client-logos'/
  )
  const logos = clientLogoExports()
  assert.ok(logos.length > 200, 'every client logo the package exports')
  for (const [file, specifier] of logos)
    assert.equal(specifier, `@aziontech/ui/assets/${file}`, file)
  assert.match(
    read('src/pages/planned/marketing-recognitions.vue'),
    /from '@aziontech\/ui\/assets\/recognition-registry'/
  )
  assert.match(read('src/pages/brand-page.vue'), /from '\.\/planned\/brand\.vue'/)
  assert.match(read('src/pages/brand-voice-page.vue'), /from '\.\/planned\/brand-voice\.vue'/)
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
        new RegExp(
          `\\b${key}: \\{\\s*title:\\s*${quoted},\\s*summary:\\s*${quoted},\\s*lead:\\s*${quoted}`
        ),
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

test('a Marketing template is a team-only notice: no files, no downloads, no index, not in search', () => {
  const files = /download|\.(pptx?|potx|docx?|dotx|xlsx?|key|pdf|zip|ttf|otf|woff2?)\b|<Button/i
  const planned = read('src/pages/planned-page.vue')
  assert.match(planned, /\.\.\.\(page\.value\?\.team/)
  assert.match(planned, /'noindex, nofollow'/)
  const team = PLANNED_PAGES.filter((entry) => entry.team)
  assert.deepEqual(
    [...OFFICE_TEMPLATES, ...team.map((entry) => entry.path)],
    AREA_SECTIONS.marketing[1]?.paths
  )
  for (const item of team) {
    assert.equal(item.area, 'marketing', item.path)
    assert.ok(isEnglishOnlyPage(item), item.path)
    if (TEAM_OPEN.has(item.path)) continue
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
  .filter((name) => /^(brand|content|templates)\/[a-z-]+\.md$/.test(name))
  .filter((name) => name !== 'templates/agent-skill.md')
  .map((name) => ({ markdown: `${CONTENT_ROOT}/${name}`, text: read(`content/${name}`) }))

test('every Brand Book source is wired into the page its front matter names', () => {
  assert.equal(SOURCES.length, 13)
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
  const loaders = markdownLoaders()
  for (const source of SOURCES)
    assert.ok(loaders.includes(JSON.stringify(source.markdown)), source.markdown)
  for (const page of ['brand', 'brand-voice'])
    assert.match(read(`src/pages/planned/${page}.vue`), new RegExp(`<SourceDoc route="${page}"`))
  assert.match(read('src/pages/brand-logo-page.vue'), /<SourceDoc route="brand-logo"/)
  assert.match(read('src/pages/icons-page.vue'), /<SourceDoc route="icons"/)
  assert.match(read('src/lib/route-data.ts'), /pageSource\(route\.name\)/)
})

test('a written Brand page joins site search and llms', () => {
  const search = read('src/components/search-command.vue')
  assert.match(search, /writtenPages\('brand'\)/)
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

test('Brand and the English-only pages elsewhere: no translated strings, pages render in English', () => {
  assert.deepEqual([...ENGLISH_ONLY_AREAS], ['brand'])
  assert.deepEqual(
    [...AREA_PAGES, ...PLANNED_PAGES]
      .filter((page) => page.area !== 'brand' && isEnglishOnlyPage(page))
      .map((page) => page.path)
      .sort(),
    [
      '/foundations/messages',
      '/foundations/sample-data',
      '/foundations/visual-language',
      '/marketing/client-logos',
      '/marketing/documents',
      '/marketing/events',
      '/marketing/recognitions',
      '/marketing/slides',
      '/marketing/social',
      '/marketing/spreadsheets'
    ]
  )
  for (const path of ['/marketing', '/marketing/website', '/marketing/website/page-files'])
    assert.ok(!isEnglishOnlyPath(path), `${path} follows the language`)
  for (const path of [...BRAND_CONTENT, '/brand', '/foundations/sample-data', '/marketing/events'])
    assert.equal(pathLang(path, 'pt-BR'), 'en', path)
  const ownKeys = [
    ...PLANNED_PAGES.filter((page) => isEnglishOnlyPage(page)).map((page) => page.key),
    ...AREA_PAGES.filter((page) => isEnglishOnlyPage(page)).flatMap((page) => page.copy ?? []),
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
    'src/pages/brand-voice-page.vue'
  ]
  for (const file of whole) {
    const text = read(file)
    assert.match(text, /pageMessages\(\(\) => true\)/, file)
    assert.match(text, /<EnglishOnly>/, file)
    assert.doesNotMatch(text, /\bmessages\b(?!\()/, file)
  }
  for (const file of ['src/pages/planned-page.vue', 'src/pages/area-doc-page.vue']) {
    const text = read(file)
    assert.match(text, /isEnglishOnlyPage\(page\.value\)/, file)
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
  const imagery = read('content/brand/imagery.md')
  assert.match(imagery, /^## Photography$/m)
  assert.match(imagery, /\/marketing\/assets/)
  assert.match(read('content/brand/logo.md'), /Roboto Mono/)
})

test('every sidebar row of Brand reads English in every locale', () => {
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
    const cards = areaCards(t, id as 'brand')
    assert.ok(cards.length > 0, id)
    for (const key of readKeys) {
      const own = key.startsWith('planned.') ? key.slice('planned.'.length) : null
      assert.ok(
        own ? isEnglishOnlyPlanned(own) : english.has(key),
        `${id} reads the translated string ${key}`
      )
    }
  }
  assert.equal(areaCards(t, 'marketing')[0]?.title, 'overview')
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
  for (const id of ['foundations', 'product-ui', 'marketing', 'ai', undefined])
    assert.equal(englishOnlyLang(id, 'pt-BR'), undefined)
})

test('every translated place that names Brand marks it lang="en"', () => {
  const files = (dir: string): string[] =>
    readdirSync(new URL(`../${dir}`, import.meta.url)).flatMap((name) => {
      const path = `${dir}/${name}`
      if (statSync(new URL(`../${path}`, import.meta.url)).isDirectory()) return files(path)
      return /\.(vue|ts)$/.test(name) ? [path] : []
    })
  const named = /\b(?:t\.value|t|m)\.(?:areaBrand|areaContent|brandIntro|contentIntro)\b/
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

test('marks the untranslated Markdown body as English on a translated page (R1-ILANG)', () => {
  assert.equal(bodyLang('en'), undefined)
  assert.equal(bodyLang('pt-BR'), 'en')
  assert.equal(bodyLang('es'), 'en')
  const parts = read('src/components/markdown-parts.vue')
  assert.match(parts, /<DocProse\s+v-else\s+:lang="bodyLang\(settings\.locale\)"/)
  assert.match(parts, /:body-lang="bodyLang\(settings\.locale\)"/)
  assert.match(read('src/components/do-dont.vue'), /v-if="column\.html"\s+:lang="bodyLang"/)
})
