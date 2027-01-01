import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'

import { buildIndex } from '../plugins/content.ts'
import {
  brandContentLlms,
  logoFileExports,
  markdownLoaders,
  redirectPage,
  redirectPages
} from '../plugins/docs-plugin.ts'
import { siteMarkdown, siteMarkdownPaths } from '../plugins/llms-pages.ts'
import {
  AREA_MENUS,
  AREA_PAGES,
  AREA_ROUTES,
  AREA_SECTIONS,
  areaHome,
  areaOf,
  AREAS,
  ASSETS_HASH_TARGETS,
  assetsTarget,
  BRAND_CONTENT,
  CONTENT_ROOT,
  isWebsiteCategory,
  MOVED,
  OFFICE_TEMPLATES,
  PAGE_FRAME_COMPONENTS,
  PAGE_SOURCES,
  PLANNED_PAGES,
  plannedBody,
  RELEASES_PATH,
  SITE_PATHS
} from '../src/lib/areas.ts'
import { FOUNDATION_SLUGS } from '../src/lib/foundations.ts'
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
  ...components.map((item) => `/components/${item.name}`),
  ...PATTERN_REFERENCES.map((reference) => reference.path)
])

test('the header carries the five areas in order', () => {
  assert.deepEqual(
    AREAS.map((item) => item.id),
    ['brand', 'foundations', 'product-ui', 'marketing', 'ai']
  )
  for (const item of AREAS) assert.ok(prerendered.has(areaHome(item.id)), item.to)
  assert.equal(areaHome('marketing'), '/marketing/website')
  assert.equal(areaHome('product-ui'), '/product-ui')
  assert.equal(areaHome('brand'), '/brand')
})

test('Releases belongs to the whole site: every area reaches it, and its old address forwards', () => {
  assert.equal(RELEASES_PATH, '/releases')
  assert.deepEqual(SITE_PATHS, [RELEASES_PATH])
  assert.ok(prerendered.has(RELEASES_PATH))
  assert.equal(area(RELEASES_PATH), '')
  assert.ok(!Object.values(AREA_MENUS).flat().includes(RELEASES_PATH))
  assert.equal(MOVED['/product-ui/releases'], RELEASES_PATH)
  const shell = read('src/components/docs-shell.vue')
  assert.match(shell, /\{ to: RELEASES_PATH, label: t\.planned\.releases\.title \}/)
  assert.match(read('src/components/site-footer.vue'), /:href="RELEASES_PATH"/)
  assert.match(read('src/pages/home-page.vue'), /:href="RELEASES_PATH"/)
  assert.match(read('src/components/search-command.vue'), /siteCards\(t\)/)
})

test('Marketing has no overview: its old overviews and the page-files page forward', () => {
  assert.equal(MOVED['/marketing'], '/marketing/website')
  assert.equal(MOVED['/marketing/assets'], '/marketing/assets/product-visuals')
  assert.equal(MOVED['/marketing/website/page-files'], '/marketing/website')
  for (const from of ['/marketing', '/marketing/assets', '/marketing/website/page-files'])
    assert.ok(!prerendered.has(from), from)
  assert.ok(!PLANNED_PAGES.some((page) => page.path === '/marketing/website/page-files'))
  assert.ok(!existsSync(new URL('../src/pages/marketing-page.vue', import.meta.url)))
  assert.ok(
    !existsSync(new URL('../src/pages/planned/marketing-website-page-files.vue', import.meta.url))
  )
  const router = read('src/router.ts')
  assert.doesNotMatch(router, /marketing-page\.vue/)
  assert.doesNotMatch(router, /path: '\/marketing(\/assets)?',/)
  assert.doesNotMatch(read('src/lib/i18n.ts'), /websitePageFiles|marketingIntro/)
  assert.doesNotMatch(read('src/pages/assets-page.vue'), /kind === null/)
})

test('every moved address forwards to a page that is built, and is no longer built itself', () => {
  for (const [from, to] of Object.entries(MOVED)) {
    assert.ok(prerendered.has(to), `${from} -> ${to}`)
    assert.ok(!prerendered.has(from), from)
  }
  assert.equal(assetsTarget(''), '/marketing/assets/product-visuals')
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
  '/website/page-files': '/marketing/website',
  '/templates': '/marketing/website',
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

test('the build writes a static forward for every old address', () => {
  const pages = new Map(redirectPages().map(([from, to]) => [from, to]))
  for (const [from, to] of Object.entries(MOVED)) {
    assert.equal(pages.get(from), to, from)
  }
  assert.ok(![...pages.keys()].some((from) => /^\/(pt-BR|es)(\/|$)/.test(from)))
  const html = redirectPage('/brand/voice-and-tone')
  assert.match(html, /<meta http-equiv="refresh" content="0; url=\/brand\/voice-and-tone">/)
  assert.match(html, /<link rel="canonical" href="\/brand\/voice-and-tone">/)
  assert.match(html, /<script data-to="\/brand\/voice-and-tone" data-by-hash="\{\}">/)
  const scripts = ['/brand/voice-and-tone', '/releases'].map(
    (to) => /<script[^>]*>(.*?)<\/script>/.exec(redirectPage(to, { '#a': to }))?.[1]
  )
  assert.equal(scripts[0], scripts[1])
  assert.match(html, /<meta name="robots" content="noindex">/)
  assert.match(
    read('plugins/docs-plugin.ts'),
    /for \(const \[from, to, byHash\] of redirectPages\(\)\)/
  )
})

test('an address the client forwards by hash, or from the foundations, also has a static page', () => {
  const pages = new Map(redirectPages().map(([from, to, byHash]) => [from, { to, byHash }]))
  assert.deepEqual(pages.get('/assets'), {
    to: '/marketing/assets/product-visuals',
    byHash: ASSETS_HASH_TARGETS
  })
  for (const hash of Object.keys(ASSETS_HASH_TARGETS))
    assert.equal(pages.get('/assets')?.byHash?.[hash], assetsTarget(hash))
  for (const slug of MOVED_FROM_FOUNDATIONS)
    assert.equal(pages.get(`/foundations/${slug}`)?.to, `/patterns/${slug}`)
  const html = redirectPage('/marketing/assets/product-visuals', ASSETS_HASH_TARGETS)
  assert.match(
    html,
    /<meta http-equiv="refresh" content="0; url=\/marketing\/assets\/product-visuals">/
  )
  assert.ok(html.includes('data-by-hash="{&#34;#brand&#34;:&#34;/brand/logo&#34;,'))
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

test('the 22 docs-site pieces sit under Marketing', () => {
  const docs = components.filter((item) => item.category === 'docs')
  assert.equal(docs.length, 22)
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
    '/product-ui/build',
    '/components',
    '/blocks',
    '/patterns',
    '/product-ui/demos'
  ],
  marketing: [
    '/marketing/website',
    '/marketing/website/rules',
    '/marketing/website/sections',
    '/marketing/website/elements',
    '/marketing/website/frame',
    '/marketing/docs',
    '/marketing/assets/product-visuals',
    '/marketing/assets/scenes',
    '/marketing/assets/backdrops',
    '/marketing/assets/diagrams',
    '/marketing/assets/illustrations',
    '/marketing/slides',
    '/marketing/documents',
    '/marketing/spreadsheets',
    '/marketing/social',
    '/marketing/events',
    '/marketing/logos'
  ],
  ai: [
    '/ai',
    '/ai/generative-ui',
    '/ai/generative-ui/controlled',
    '/ai/generative-ui/trees',
    '/ai/generative-ui/catalog',
    '/ai/generative-ui/actions',
    '/ai/generative-ui/chat',
    '/ai/generative-ui/a2ui'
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
  for (const path of [
    '/foundations/surfaces',
    '/foundations/visual-language',
    '/foundations/messages',
    '/foundations/sample-data',
    '/foundations/accessibility-statement'
  ]) {
    assert.ok(prerendered.has(path), `${path} is built`)
    assert.equal(area(path), 'foundations', path)
  }
  assert.deepEqual(AREA_SECTIONS.brand[1], { label: 'areaContent', paths: BRAND_CONTENT })
  assert.deepEqual(
    AREA_SECTIONS.marketing.map((section) => section.label),
    ['marketingWebsite', 'assets', 'marketingTemplates']
  )
  const tree = read('src/lib/sidebar-tree.ts')
  assert.match(tree, /return areaGroups\(t, area\)/)
  for (const id of Object.keys(PROPOSAL)) assert.match(tree, new RegExp(`area === '${id}'`), id)
})

// Team pages the owner opened before the SSO gate (ROADMAP 2.23): they show their content,
// still noindex and out of search, until the gate covers them.
const TEAM_OPEN = new Set(['/marketing/logos'])

test('a page still being written has its own body file with a Coming soon state', () => {
  for (const path of PLANNED_PAGES.map((page) => page.path)) {
    const file = `src/pages/planned/${plannedBody(path)}`
    assert.ok(existsSync(new URL(`../${file}`, import.meta.url)), file)
    if (!TEAM_OPEN.has(path)) assert.match(read(file), /<PlannedNotice/, file)
  }
  const logosPage = read('src/pages/planned/marketing-logos.vue')
  assert.match(logosPage, /from 'virtual:docs-logo-files'/)
  assert.match(logosPage, /from '@aziontech\/ui\/assets\/recognition-registry'/)
  const logos = logoFileExports()
  assert.ok(logos.length > 180, 'every client, investor and partner logo the package exports')
  for (const [path, specifier] of logos)
    assert.equal(specifier, `@aziontech/ui/assets/${path.split('/')[1]}`, path)
  for (const group of ['clients', 'investors', 'partners'])
    assert.ok(
      logos.some(([path]) => path.startsWith(`${group}/`)),
      `${group} logo files`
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
  for (const catalog of ['src/lib/i18n.ts']) {
    const text = read(catalog)
    for (const key of keys)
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
    AREA_SECTIONS.marketing[2]?.paths
  )
  for (const item of team) {
    assert.equal(item.area, 'marketing', item.path)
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
  assert.equal(SOURCES.length, 14)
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
  assert.match(
    read('plugins/llms-pages.ts'),
    /CONTENT_GROUPS\.flatMap\(\(group\) => contentPages\(group\)/
  )
  assert.doesNotMatch(
    read('../../packages/ui/scripts/build-llms.mjs'),
    /apps\/docs/,
    'the package never reads apps/'
  )
  for (const page of AREA_PAGES.filter((item) => item.markdown.startsWith(CONTENT_ROOT)))
    assert.equal(page.llms, `/${page.markdown.slice(`${CONTENT_ROOT}/`.length)}`, page.path)
})

test('every Markdown address a written page names is one the site serves', () => {
  const served = new Set(siteMarkdownPaths())
  for (const page of AREA_PAGES.filter((item) => item.markdown.startsWith(CONTENT_ROOT))) {
    const path = page.llms!.slice(1)
    assert.ok(served.has(path), `${page.path} names ${path}`)
    assert.ok(siteMarkdown(path), path)
  }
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

test('Brand and Content Markdown lives on the site, never in the npm package', () => {
  const index = brandContentLlms()
  assert.match(index, /^## Brand and content$/m)
  for (const group of ['brand', 'content'])
    for (const name of readdirSync(new URL(`../content/${group}/`, import.meta.url)).filter(
      (file) => file.endsWith('.md')
    ))
      assert.ok(index.includes(`(/${group}/${name})`), `${group}/${name}`)
  assert.match(read('plugins/llms-pages.ts'), /brandContentLlms\(\)/)
  assert.match(read('plugins/docs-plugin.ts'), /prefix: '\/logos\/'/)
  assert.match(read('../../packages/ui/scripts/build-llms.mjs'), /design\.azion\.run/)
  const server = read('../../packages/ui-mcp/src/server.js')
  assert.match(server, /const SITE_URL = 'https:\/\/design\.azion\.run'/)
  assert.match(server, /\$\{SITE_URL\}\/llms\.txt/)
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
