import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

import { buildIndex } from '../plugins/content.ts'
import { buildNames } from '../plugins/docs-plugin.ts'
import {
  AREA_PAGES,
  AREA_ROUTES,
  AREAS,
  areaOf,
  assetsTarget,
  isWebsiteCategory,
  MOVED,
  PAGE_FRAME_COMPONENTS
} from '../src/lib/areas.ts'
import { FOUNDATION_SLUGS } from '../src/lib/foundations.ts'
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

test('Templates is a locked notice only: no files, no index, not in search', () => {
  const page = read('src/pages/templates-page.vue')
  assert.match(page, /noindex/)
  assert.doesNotMatch(page, /href=|<a\b|Button/)
  assert.doesNotMatch(read('src/components/search-command.vue'), /templates/i)
  assert.doesNotMatch(read('plugins/content.ts'), /templates/i)
})
