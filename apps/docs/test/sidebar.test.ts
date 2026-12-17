import assert from 'node:assert/strict'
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
  isWebsiteCategory,
  type MenuArea
} from '../src/lib/areas.ts'
import { FOUNDATION_SLUGS } from '../src/lib/foundations.ts'
import type { Messages } from '../src/lib/i18n.ts'
import { createNav } from '../src/lib/nav-build.ts'
import { PATTERN_REFERENCES, PATTERN_SLUGS, patternHref } from '../src/lib/patterns.ts'
import { fullSidebarTree, levelId, sidebarTree } from '../src/lib/sidebar-tree.ts'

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

test('the docs sidebar renders the tree through SidebarMenu data mode', async () => {
  const { readFileSync, existsSync } = await import('node:fs')
  const sideNav = readFileSync(new URL('../src/components/side-nav.vue', import.meta.url), 'utf8')
  assert.match(sideNav, /:groups="tree\.groups"/)
  assert.match(sideNav, /v-model:path="path"/)
  assert.match(sideNav, /router\.push\(node\.href\)/)
  assert.ok(!existsSync(new URL('../src/components/side-nav-group.vue', import.meta.url)))
})

test('the phone menu holds every area as a level, and opens on the page that is shown', () => {
  const full = (route: string) => fullSidebarTree(nav, t, area(route), route)
  const root = full('/').groups[0]!.items
  assert.deepEqual(
    root.map((node) => node.id),
    [
      '/',
      'level:/brand',
      'level:/foundations',
      'level:/product-ui',
      'level:/marketing',
      'level:/ai'
    ]
  )
  assert.deepEqual(full('/').path, [])
  assert.equal(full('/').activeKey, '/')
  assert.ok(root.every((node) => !node.groups || !node.href || node.id === levelId('/product-ui')))
  assert.deepEqual(full('/foundations/color').path, ['level:/foundations'])
  assert.deepEqual(full('/components/button').path, ['level:/product-ui', 'level:/components'])
  assert.equal(full('/components/button').activeKey, '/components/button')
  for (const route of ROUTES) {
    const { path, activeKey } = full(route)
    assert.equal(activeKey, route.replace(/\/$/, '') || '/', route)
    if (route !== '/') assert.ok(path.length > 0, route)
  }
  for (const node of root.filter((row) => row.groups))
    assert.deepEqual(
      sidebarMenuShapeProblems([{ items: [{ ...node, href: node.id.replace('level:', '') }] }], 3),
      [],
      node.label
    )
})

const opensLevel = (node: SidebarMenuNode) =>
  (node.children?.length ?? 0) > 0 || (node.type === 'drill' && (node.groups?.length ?? 0) > 0)

const everyNode = (groups: SidebarMenuGroupNode[]): SidebarMenuNode[] =>
  rows(groups).flatMap((node) => [
    node,
    ...everyNode(node.groups ?? []),
    ...everyNode(node.children ? [{ items: node.children }] : [])
  ])

test('every row that owns children renders the trigger that opens them', () => {
  const full = (route: string) => fullSidebarTree(nav, t, area(route), route)
  for (const route of ['/', ...ROUTES])
    for (const node of everyNode(full(route).groups)) {
      const owns = (node.groups?.length ?? 0) > 0 || (node.children?.length ?? 0) > 0
      assert.equal(opensLevel(node), owns, `${route}: "${node.label}" (${node.id})`)
    }
})

test('the check catches a row whose level SidebarMenu would drop with its arrow', () => {
  const root = fullSidebarTree(nav, t, 'product-ui', '/product-ui').groups[0]!.items
  const product = root.find((node) => node.id === levelId('/product-ui'))!
  const { type: _type, ...inline } = product
  assert.equal(opensLevel(inline), false)
})

test('a sidebar level lists each page once, and one row at most is the current page', () => {
  const full = (route: string) => fullSidebarTree(nav, t, area(route), route)
  const levels = (groups: SidebarMenuGroupNode[]): SidebarMenuGroupNode[][] => [
    groups,
    ...rows(groups).flatMap((node) => (node.groups ? levels(node.groups) : []))
  ]
  for (const route of ['/', ...ROUTES]) {
    const { groups, activeKey } = full(route)
    for (const level of levels(groups)) {
      const hrefs = rows(level)
        .map((node) => node.href)
        .filter(Boolean)
      assert.deepEqual(
        hrefs.filter((href, at) => hrefs.indexOf(href) !== at),
        [],
        `${route}: a level lists a page twice`
      )
    }
    for (const level of levels(groups)) {
      const active = rows(level).filter((node) => node.id === activeKey)
      assert.ok(active.length <= 1, `${route}: ${active.length} rows are the current page`)
    }
  }
})

test('a written page lives in one area only', () => {
  const piece = (href: string) => href.startsWith('/components/') || href.startsWith('/blocks/')
  const homes = new Map<string, string>()
  for (const entry of Object.keys(AREA_MENUS) as MenuArea[]) {
    const own = everyNode(sidebarTree(nav, t, entry, AREA_MENUS[entry][0]!).groups)
    for (const href of new Set(own.map((node) => node.href).filter(Boolean))) {
      if (piece(href!)) continue
      const other = homes.get(href!)
      assert.ok(!other, `${href} is listed in ${other} and ${entry}`)
      homes.set(href!, entry)
    }
  }
})

test('Product UI opens on Get started, with no Overview row', () => {
  const full = fullSidebarTree(nav, t, 'product-ui', '/product-ui')
  const product = full.groups[0]!.items.find((node) => node.id === levelId('/product-ui'))!
  const first = rows(product.groups ?? [])
  assert.equal(first[0]?.href, '/product-ui')
  assert.equal(first[0]?.label, 'getStarted')
  assert.ok(!first.some((node) => node.label === 'overview'))
  assert.equal(full.activeKey, '/product-ui')
  assert.equal(product.href, '/product-ui')
  const brand = full.groups[0]!.items.find((node) => node.id === levelId('/brand'))!
  assert.equal(brand.href, undefined)
})
