import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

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

test('the index leads and the Copy for AI tips are translated', () => {
  for (const catalog of ['lib/i18n-pt-br.ts', 'lib/i18n-es.ts']) {
    const text = read(catalog)
    for (const key of ['componentsLead', 'blocksLead', 'copyPageTip', 'copyBlockTip']) {
      const value = new RegExp(`\\b${key}:\\s*'([^']+)'`).exec(text)?.[1] ?? ''
      assert.ok(value, `${catalog} ${key}`)
      assert.doesNotMatch(value, /ready to paste|each with its/, `${catalog} ${key}`)
    }
  }
  const pages = ['components/component-grid.vue', 'pages/blocks-page.vue']
  for (const page of pages) assert.doesNotMatch(read(page), /each with its/, page)
  for (const page of ['pages/component-page.vue', 'pages/block-page.vue'])
    assert.doesNotMatch(read(page), /tip: '/, page)
})

test('every element that opens a new tab says so in its accessible name', () => {
  const missing: string[] = []
  for (const file of vueFiles('')) {
    const text = read(file)
    for (const match of text.matchAll(/<[A-Za-z][^>]*?target="_blank"[^>]*>/gs)) {
      if (!match[0].startsWith('<Link') && !/newTab|openInNewTab/.test(match[0])) missing.push(file)
    }
  }
  assert.deepEqual(missing, [])
})

test('How it is built is an open section like Accessibility, never a disclosure', () => {
  const page = read('pages/component-page.vue')
  assert.match(
    page,
    /<DocHeading\s+anchor="how-it-is-built"\s+class="text-heading-md"\s*>\{\{ t\.howItIsBuilt \}\}<\/DocHeading\s*>/
  )
  assert.doesNotMatch(page, /<details|<summary/)
})

test('the not-found page offers search and the site areas, not only the start', () => {
  const page = read('pages/not-found-page.vue')
  assert.match(page, /@click="searchOpen = true"/)
  for (const to of ['/brand', '/foundations', '/product-ui', '/marketing'])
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
  for (const catalog of ['lib/i18n.ts', 'lib/i18n-pt-br.ts', 'lib/i18n-es.ts']) {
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

test('a page still being written takes every word from the three catalogs', () => {
  const files = [
    'pages/planned-page.vue',
    'components/planned-notice.vue',
    ...vueFiles('pages/planned/')
  ]
  assert.ok(files.length >= 10)
  for (const file of files) {
    const template = read(file).split('<template>')[1] ?? ''
    assert.doesNotMatch(template, />\s*[A-Za-z][^<{]*</, file)
    assert.doesNotMatch(template, /\s(title|description)="[A-Za-z]/, file)
  }
})
