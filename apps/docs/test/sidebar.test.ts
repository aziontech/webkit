import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

import type { SidebarMenuGroupNode, SidebarMenuNode } from '@aziontech/ui/sidebar-menu'

import {
  describeSidebarMenuShapeProblem,
  sidebarMenuShapeProblems
} from '../../../packages/ui/src/components/navigation/sidebar-menu/lib/menu-shape.ts'
import { buildIndex, navIndex } from '../plugins/content.ts'
import {
  AREA_MENUS,
  AREA_SECTIONS,
  type AreaId,
  areaOf,
  isEnglishOnly,
  isEnglishOnlyPath,
  isWebsiteCategory,
  type MenuArea
} from '../src/lib/areas.ts'
import { FOUNDATION_SLUGS } from '../src/lib/foundations.ts'
import type { Messages } from '../src/lib/i18n.ts'
import { createNav } from '../src/lib/nav-build.ts'
import { PATTERN_REFERENCES, PATTERN_SLUGS, patternHref } from '../src/lib/patterns.ts'
import { levelId, openLevel, sidebarTree } from '../src/lib/sidebar-tree.ts'

const index = navIndex(buildIndex())
const nav = createNav(index)
const website = new Set(
  index.components.filter((item) => isWebsiteCategory(item.category)).map((item) => item.name)
)
const area = (route: string) => areaOf(route, (name) => website.has(name))

const strings = (prefix: string) =>
  new Proxy({}, { get: (_, key) => `${prefix}.${String(key)}` }) as Record<string, string>
const t = new Proxy({} as Messages, {
  get: (_, key) => {
    if (key === 'patternGroups') return strings('patternGroups')
    if (key === 'planned')
      return new Proxy({}, { get: (_, page) => strings(`planned.${String(page)}`) })
    return String(key)
  }
})

const tree = (route: string) => sidebarTree(nav, t, area(route), route)

const ROUTES = [
  '/',
  '/ai',
  '/brand',
  '/brand/logo',
  '/brand/messaging',
  '/brand/interface-text',
  '/marketing',
  '/marketing/slides',
  '/marketing/events',
  '/foundations/messages',
  '/foundations/sample-data',
  '/product-ui',
  '/product-ui/releases',
  '/components',
  '/blocks',
  '/patterns',
  '/marketing/website',
  '/marketing/website/rules',
  '/marketing/website/sections',
  '/marketing/website/frame',
  '/marketing/docs',
  ...FOUNDATION_SLUGS.map((slug) => `/foundations/${slug}`),
  ...index.components.map((item) => `/components/${item.name}`),
  ...index.blocks.map((item) => `/blocks/${item.id}`),
  ...PATTERN_SLUGS.map(patternHref).filter((route) => route.startsWith('/patterns/')),
  ...PATTERN_REFERENCES.map((reference) => reference.path)
]

const rows = (groups: SidebarMenuGroupNode[]): SidebarMenuNode[] =>
  groups.flatMap((group) => group.items)

test('every sidebar has two levels at most and lists no row’s children as a sibling group', () => {
  for (const route of ROUTES) {
    const problems = sidebarMenuShapeProblems(tree(route).groups)
    assert.deepEqual(problems.map(describeSidebarMenuShapeProblem), [], route)
  }
})

test('the check catches the old shape: component groups listed after the area menu', () => {
  const root = sidebarTree(nav, t, 'product-ui', '/product-ui').groups[0]!
  const flattened: SidebarMenuGroupNode[] = [
    { label: root.label, items: root.items.map(({ id, label, href }) => ({ id, label, href })) },
    ...nav.componentGroups('product-ui').map((group) => ({
      label: group.label,
      items: group.items.map((item) => ({ id: item.to, label: item.label, href: item.to }))
    }))
  ]
  const problems = sidebarMenuShapeProblems(flattened)
  assert.ok(problems.length > 0)
  assert.ok(problems.every((problem) => problem.kind === 'misplaced-children'))
})

test('the first sidebar level holds only the area’s own pages, in their order and sections', () => {
  for (const id of Object.keys(AREA_MENUS) as MenuArea[]) {
    const { groups, label } = sidebarTree(nav, t, id, AREA_MENUS[id][0]!)
    assert.deepEqual(
      groups.map((group) => group.items.map((node) => node.href)),
      AREA_SECTIONS[id].map((section) => section.paths),
      id
    )
    assert.deepEqual(
      groups.map((group) => group.label),
      AREA_SECTIONS[id].map((section, at) => (at ? section.label : label)),
      id
    )
  }
  const brand = sidebarTree(nav, t, 'brand', '/brand/messaging')
  assert.deepEqual(
    brand.groups.map((group) => group.label),
    ['areaBrand', 'areaContent']
  )
  const marketing = sidebarTree(nav, t, 'marketing', '/marketing')
  assert.deepEqual(
    marketing.groups.map((group) => group.label),
    ['areaMarketing', 'marketingTemplates']
  )
  const foundations = rows(sidebarTree(nav, t, 'foundations', '/foundations').groups)
  assert.deepEqual(
    foundations.slice(-2).map((node) => node.href),
    ['/foundations/messages', '/foundations/sample-data']
  )
})

test('a page with children is a drill row whose level opens with that page', () => {
  const drills: Record<string, AreaId> = {
    '/components': 'product-ui',
    '/blocks': 'product-ui',
    '/patterns': 'product-ui',
    '/marketing/website/sections': 'marketing',
    '/marketing/website/elements': 'marketing',
    '/marketing/website/frame': 'marketing',
    '/marketing/docs': 'marketing'
  }
  for (const [to, id] of Object.entries(drills)) {
    const { groups } = sidebarTree(nav, t, id, to)
    const row = rows(groups).find((node) => node.href === to)
    assert.equal(row?.type, 'drill', to)
    assert.equal(rows(row?.groups ?? [])[0]?.href, to, `${to} level opens with its own page`)
    assert.ok(rows(row?.groups ?? []).length > 1, `${to} level lists its children`)
  }
})

test('every page sits in its own sidebar, with the level that holds it open', () => {
  for (const route of ROUTES) {
    const { activeKey, path, groups } = tree(route)
    if (route === '/ai') continue
    assert.equal(activeKey, route, `${route} is the active row`)
    const top = rows(groups).find((node) => node.id === activeKey)
    if (top) {
      assert.deepEqual(path, [], `${route} sits on level 1`)
      continue
    }
    assert.equal(path.length, 1, `${route} opens one level`)
    const level = rows(groups).find((node) => node.id === path[0])
    assert.ok(
      rows(level?.groups ?? []).some((node) => node.id === route),
      `${route} is in the open level`
    )
  }
  assert.deepEqual(tree('/components/button').path, [levelId('/components')])
  assert.deepEqual(tree('/components').path, [levelId('/components')])
  assert.deepEqual(tree('/product-ui').path, [])
})

test('the prerendered sidebar shows the open level, headed by a way back to the area', () => {
  for (const route of ['/components/button', '/blocks', '/components/hero-section']) {
    const view = tree(route)
    const { groups, home } = openLevel(view)
    assert.equal(home, rows(view.groups)[0]?.href, route)
    assert.ok(
      rows(groups).some((node) => node.id === route),
      route
    )
    assert.ok(
      rows(groups).every((node) => !node.groups && !node.children),
      route
    )
  }
  assert.deepEqual(openLevel(tree('/product-ui')), {
    groups: tree('/product-ui').groups,
    home: null
  })
})

test('the prerendered way back draws the live SidebarMenu.Back button, so nothing moves on hydration', () => {
  const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')
  const back = read(
    '../../../packages/ui/src/components/navigation/sidebar-menu/sidebar-menu-back/sidebar-menu-back.vue'
  )
  const sideNav = read('../src/components/side-nav.vue')
  const literal = (source: string, name: string) => {
    const start = source.indexOf(`const ${name} =`)
    assert.ok(start >= 0, name)
    const body = source.slice(start, source.indexOf('\n\n', start))
    return [...body.matchAll(/'([^']*)'|"([^"]*)"/g)]
      .map((match) => match[1] ?? match[2] ?? '')
      .join('')
      .split(/\s+/)
      .filter(Boolean)
      .sort()
  }
  assert.deepEqual(literal(sideNav, 'BACK_CLASS'), literal(back, 'ROOT_CLASS'))
  const glyph = (source: string) =>
    source
      .match(/class="(az az-chevron-left[^"]*)"/)?.[1]
      ?.split(/\s+/)
      .sort()
  assert.ok(glyph(back))
  assert.deepEqual(glyph(sideNav), glyph(back))
  const label = (source: string) => source.match(/<span class="([^"]*text-label-md[^"]*)"/)?.[1]
  assert.equal(label(sideNav), label(back))
  assert.match(sideNav, /data-docs-sidebar-back/)
})

test('the docs sidebar renders the tree through SidebarMenu data mode', async () => {
  const { readFileSync, existsSync } = await import('node:fs')
  const sideNav = readFileSync(new URL('../src/components/side-nav.vue', import.meta.url), 'utf8')
  assert.match(sideNav, /:groups="tree\.groups"/)
  assert.match(sideNav, /v-model:path="path"/)
  assert.match(sideNav, /router\.push\(node\.href\)/)
  assert.ok(!existsSync(new URL('../src/components/side-nav-group.vue', import.meta.url)))
})

const allRows = (groups: SidebarMenuGroupNode[]): SidebarMenuNode[] =>
  rows(groups).flatMap((node) => [node, ...allRows(node.groups ?? [])])

test('a translated sidebar marks every English-only row lang="en", and an English one none', () => {
  const starts = ['/', '/foundations', '/product-ui', '/marketing', '/ai', '/components/button']
  for (const locale of ['en', 'pt-BR', 'es']) {
    let english = 0
    for (const route of starts) {
      const here = area(route)
      if (isEnglishOnly(here)) continue
      for (const node of allRows(sidebarTree(nav, t, here, route, locale).groups)) {
        const want = locale !== 'en' && node.href && isEnglishOnlyPath(node.href) ? 'en' : undefined
        assert.equal(node.lang, want, `${locale} ${route}: ${node.href} lang`)
        if (want) english += 1
      }
    }
    if (locale !== 'en')
      assert.ok(english >= 8, `${locale}: Brand, the Foundations content pages and the templates`)
  }
})
