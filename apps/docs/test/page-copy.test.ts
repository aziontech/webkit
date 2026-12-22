import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { availableHint, availableWays } from '../src/lib/available-in.ts'
import type { ComponentChannel } from '../src/lib/types.ts'

const src = fileURLToPath(new URL('../src/', import.meta.url))
const read = (path: string) => readFileSync(`${src}${path}`, 'utf8')

const vueFiles = (dir: string): string[] =>
  readdirSync(`${src}${dir}`, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? vueFiles(`${dir}${entry.name}/`)
      : entry.name.endsWith('.vue')
        ? [`${dir}${entry.name}`]
        : []
  )

test('the index leads and the Copy for AI tips come from the catalog', () => {
  for (const catalog of ['lib/i18n.ts']) {
    const text = read(catalog)
    for (const key of ['componentsLead', 'blocksLead', 'copyPageTip', 'copyBlockTip']) {
      const value = new RegExp(`\\b${key}:\\s*'([^']+)'`).exec(text)?.[1] ?? ''
      assert.ok(value, `${catalog} ${key}`)
    }
  }
  const pages = ['components/component-grid.vue', 'pages/blocks-page.vue']
  for (const page of pages) assert.doesNotMatch(read(page), /each with its/, page)
  for (const page of ['pages/component-gallery-page.vue', 'pages/block-page.vue'])
    assert.doesNotMatch(read(page), /tip: '/, page)
})

test('every element that opens a new tab says so in its accessible name', () => {
  const missing: string[] = []
  for (const file of vueFiles('')) {
    const text = read(file)
    for (const match of text.matchAll(/<[A-Za-z][^>]*?target="_blank"[^>]*>/gs)) {
      if (!/^<(Link|DocCard)\b/.test(match[0]) && !/newTab|openInNewTab/.test(match[0]))
        missing.push(file)
    }
  }
  assert.deepEqual(missing, [])
})

test('States is an open section, never a disclosure', () => {
  const page = read('pages/component-gallery-page.vue')
  assert.doesNotMatch(page, /<DocHeading[^>]*\bclass=/)
  assert.match(
    page,
    /<DocHeading\s+anchor="states"\s*>\{\{ t\.states \}\}<\/DocHeading\s*>\s*<LaterProse\b/
  )
  assert.doesNotMatch(page, /<details|<summary/)
})

test('a component page keeps the header, examples, API and States, and links its full Markdown', () => {
  const page = read('pages/component-gallery-page.vue')
  for (const gone of [
    'anchor="usage"',
    'anchor="do-dont"',
    'anchor="how-it-is-built"',
    'anchor="for-agents"',
    't.related',
    'galleryTagRule',
    'DoDont'
  ])
    assert.ok(!page.includes(gone), gone)
  for (const kept of ['anchor="examples"', 'anchor="api"', 'anchor="states"'])
    assert.ok(page.includes(kept), kept)
  assert.match(page, /label: t\.viewFullMarkdown/)
  assert.match(page, /rel: 'alternate', type: 'text\/markdown', href: item\.value\.llms/)
  for (const other of ['block-page', 'foundation-page', 'pattern-page', 'area-doc-page'])
    assert.match(read(`pages/${other}.vue`), /rel: 'alternate', type: 'text\/markdown'/, other)
})

test('a block page keeps the header, states, API and Related, and links its full Markdown', () => {
  const page = read('pages/block-page.vue')
  for (const gone of [
    'anchor="usage"',
    'anchor="anatomy"',
    'anchor="code"',
    'DoDont',
    'BlockFrame'
  ])
    assert.ok(!page.includes(gone), gone)
  for (const kept of ['anchor="states"', 'anchor="api"', 'anchor="related"'])
    assert.ok(page.includes(kept), kept)
  assert.match(page, /label: t\.viewFullMarkdown/)
  assert.match(page, /<TableOfContents\s+:items="toc"\s+compact\s*\/>/)
  assert.match(page, /<PreviewStage\b/)
})

test('the not-found page offers search and the site areas, not only the start', () => {
  const page = read('pages/not-found-page.vue')
  assert.match(page, /@click="searchOpen = true"/)
  for (const to of ['/brand', '/foundations', '/product-ui', '/marketing/website'])
    assert.ok(page.includes(`'${to}'`), to)
  assert.match(
    read('components/docs-shell.vue'),
    /import \{ searchOpen \} from '\.\.\/lib\/search-open'/
  )
})

test('a rule or skill the docs site renders speaks as a page and spells Azion UI', () => {
  const root = fileURLToPath(new URL('../../../', import.meta.url))
  const patterns = JSON.parse(readFileSync(`${root}skills/patterns.json`, 'utf8')) as {
    patterns: { skill: string; references?: { file: string }[] }[]
  }
  const sources = [
    ...[...read('lib/foundations.ts').matchAll(/markdown: '([^']+)'/g)].map((m) => m[1]),
    ...[...read('lib/areas.ts').matchAll(/markdown: '([^']+)'/g)].map((m) => m[1]),
    ...patterns.patterns.flatMap((page) => [
      `skills/${page.skill}/SKILL.md`,
      ...(page.references ?? []).map((reference) => `skills/${page.skill}/${reference.file}`)
    ])
  ]
  assert.ok(sources.length > 5)
  const leaks = sources.filter((path) =>
    /\bThis skill\b|\bAzionUi\b/.test(readFileSync(`${root}${path}`, 'utf8'))
  )
  assert.deepEqual(leaks, [])
})

test('the site is Azion Design and the library is Azion UI (OD-1129-27, OD-1129-28)', () => {
  const value = (text: string, key: string) =>
    new RegExp(`\\b${key}:\\s*'([^']+)'`).exec(text)?.[1] ?? ''
  for (const catalog of ['lib/i18n.ts']) {
    const text = read(catalog)
    assert.equal(value(text, 'siteName'), 'Design', catalog)
    assert.equal(value(text, 'siteTitle'), 'Azion Design', catalog)
    assert.equal(value(text, 'footerAzionUi'), 'Azion UI', catalog)
    assert.match(value(text, 'home'), /Azion Design/, catalog)
  }
  for (const file of ['components/docs-shell.vue', 'components/site-footer.vue'])
    assert.match(read(file), /:label="t\.siteName"/, file)
  assert.match(read('lib/i18n.ts'), /page \? `\$\{page\} — \$\{en\.siteTitle\}` : en\.siteTitle/)
  for (const file of vueFiles('pages/')) {
    assert.doesNotMatch(read(file), /— Brand|'Brand'/, file)
  }
  assert.match(read('pages/home-page.vue'), /title: pageTitle\(\)/)
})

test('a page still being written takes every word from the catalog', () => {
  const files = [
    'pages/planned-page.vue',
    'components/planned-notice.vue',
    'pages/releases-page.vue',
    ...vueFiles('pages/planned/')
  ]
  assert.ok(files.length >= 8)
  for (const file of files) {
    const template = read(file).split('<template>')[1] ?? ''
    assert.doesNotMatch(template, />\s*[A-Za-z][^<{]*</, file)
    assert.doesNotMatch(template, /\s(title|description)="[A-Za-z]/, file)
  }
})

test('the gallery code drawer holds Installation and Code only', () => {
  const drawer = read('components/example-code-drawer.vue')
  assert.match(drawer, /t\.galleryInstallation/)
  assert.match(drawer, /t\.code\b/)
  assert.doesNotMatch(drawer, /@aziontech\/ui\/tabs|GenerativeView|useIn/)
  assert.doesNotMatch(drawer, /openInNewTab|target="_blank"|\/frame\/example/)
})

test('the available-in line explains itself with a Hint and no link', () => {
  const line = read('components/available-in.vue')
  assert.match(line, /import Hint from '@aziontech\/ui\/hint'/)
  assert.doesNotMatch(line, /href=/)
  assert.doesNotMatch(line, /agent|Popover|KeyValueList/i)
  const gallery = read('pages/component-gallery-page.vue')
  assert.doesNotMatch(gallery, /Popover|KeyValueList|availableInExplain/)
})

test('the available-in surfaces keep their order and hide Generative UI outside the catalog', () => {
  const labels = (channels: ComponentChannel[], generative: boolean) =>
    availableWays(channels, generative).map((way) => way.label)
  assert.deepEqual(labels(['app', 'chat', 'docs'], false), ['Vue app', 'Docs (MDX)'])
  assert.deepEqual(labels(['site', 'chat', 'docs', 'app'], true), [
    'Vue app',
    'Generative UI',
    'Docs (MDX)',
    'Site (page JSON)'
  ])
  assert.deepEqual(labels([], false), ['Vue app'])
})

test('the available-in hint names each surface in one sentence', () => {
  assert.equal(
    availableHint('StatTile', availableWays(['app', 'chat', 'docs'], false)),
    'StatTile renders when you import it in a Vue app or write its tag in a docs MDX page. Each way draws the same component.'
  )
  assert.equal(
    availableHint('GenerativeView', availableWays(['app'], false)),
    'GenerativeView renders when you import it in a Vue app.'
  )
})

test('every page that copies says so: it uses the shared copy with a toast, on a route that mounts the toaster', () => {
  const shell = read('components/docs-shell.vue')
  const routes = /COPY_ROUTES = new Set\(\[([^\]]*)\]\)/.exec(shell)?.[1] ?? ''
  const router = read('router.ts')
  for (const name of ['component', 'block', 'demo', 'icons']) {
    assert.match(router, new RegExp(`name: '${name}'`), name)
    assert.match(routes, new RegExp(`'${name}'`), `${name} mounts no toaster`)
  }
  for (const page of ['component-gallery-page', 'block-page', 'demo-page'])
    assert.match(read(`pages/${page}.vue`), /await copyPage\(/, page)
  const silent = vueFiles('').filter((file) => /await copyText\(/.test(read(file)))
  assert.deepEqual(silent, [])
})
