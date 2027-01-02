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
  AREA_PAGES,
  AREA_SECTIONS,
  type AreaId,
  areaOf,
  ASSET_KINDS,
  assetKindPath,
  isWebsiteCategory,
  type MenuArea,
  VISUAL_CATEGORIES,
  WEBSITE_INDEX_LABEL,
  WEBSITE_INDEXES,
  websiteIndexPath
} from '../src/lib/areas.ts'
import { FOUNDATION_SLUGS } from '../src/lib/foundations.ts'
import { type Messages, messages } from '../src/lib/i18n.ts'
import {
  areaPageCrumbs,
  assetCrumbs,
  componentCrumbs,
  createNav,
  type Crumb,
  websiteIndexCrumbs
} from '../src/lib/nav-build.ts'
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
  '/marketing/slides',
  '/marketing/assets/product-visuals',
  '/marketing/assets/product-visuals/dns',
  '/marketing/assets/scenes',
  '/marketing/assets/backdrops',
  '/marketing/events',
  '/foundations/messages',
  '/foundations/sample-data',
  '/foundations/accessibility-statement',
  '/product-ui',
  '/releases',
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
  const marketing = sidebarTree(nav, t, 'marketing', '/marketing/website')
  assert.deepEqual(
    marketing.groups.map((group) => group.label),
    ['marketingWebsite', 'assets', 'marketingTemplates']
  )
  const foundations = rows(sidebarTree(nav, t, 'foundations', '/foundations').groups)
  assert.deepEqual(
    foundations.slice(-3).map((node) => node.href),
    ['/foundations/messages', '/foundations/sample-data', '/foundations/accessibility-statement']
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
    '/marketing/docs': 'marketing',
    '/marketing/assets/product-visuals': 'marketing',
    '/marketing/assets/scenes': 'marketing'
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
      'level:/ai',
      '/releases'
    ]
  )
  assert.deepEqual(full('/').path, [])
  assert.equal(full('/').activeKey, '/')
  assert.deepEqual(full('/foundations/color').path, ['level:/foundations'])
  assert.deepEqual(full('/components/button').path, ['level:/product-ui', 'level:/components'])
  assert.equal(full('/components/button').activeKey, '/components/button')
  for (const route of ROUTES) {
    const { path, activeKey } = full(route)
    assert.equal(activeKey, route.replace(/\/$/, '') || '/', route)
    if (route !== '/' && route !== '/releases') assert.ok(path.length > 0, route)
  }
  for (const node of root.filter((row) => row.groups))
    assert.deepEqual(
      sidebarMenuShapeProblems([{ items: [{ ...node, href: node.id.replace('level:', '') }] }], 3),
      [],
      node.label
    )
})

const areaHomes = new Map([
  [levelId('/product-ui'), '/product-ui'],
  [levelId('/marketing'), '/marketing/website']
])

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

test('a row that owns a level only opens it, and the level lists the page the row names', () => {
  for (const node of everyNode(fullSidebarTree(nav, t, '', '/').groups)) {
    if (!node.groups) continue
    assert.equal(node.href, undefined, `"${node.label}" (${node.id}) opens its level on any click`)
    const page = areaHomes.get(node.id) ?? node.id.replace('level:', '')
    assert.ok(
      rows(node.groups).some((row) => row.id === page),
      `"${node.label}" lists ${page}`
    )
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
  assert.equal(product.href, undefined)
  const brand = full.groups[0]!.items.find((node) => node.id === levelId('/brand'))!
  assert.equal(brand.href, undefined)
})

const SCENES = [
  '/components/assets/console-application-scene',
  '/components/assets/console-trace-scene',
  '/components/assets/runtime-api-scene'
]

test('Marketing opens on Building a website, in three labelled sections, with no Overview row', () => {
  const full = fullSidebarTree(nav, t, 'marketing', '/marketing/website')
  const marketing = full.groups[0]!.items.find((node) => node.id === levelId('/marketing'))!
  assert.equal(marketing.href, undefined)
  assert.equal(marketing.type, 'drill')
  assert.deepEqual(
    (marketing.groups ?? []).map((group) => group.label),
    ['marketingWebsite', 'assets', 'marketingTemplates']
  )
  const first = rows(marketing.groups ?? [])
  assert.equal(first[0]?.href, '/marketing/website')
  assert.ok(!first.some((node) => node.label === 'overview'))
  assert.ok(!everyNode(marketing.groups ?? []).some((node) => node.href === '/marketing'))
  assert.ok(!everyNode(marketing.groups ?? []).some((node) => node.href === '/marketing/assets'))
  assert.deepEqual(
    (marketing.groups ?? [])[0]!.items.map((node) => node.href),
    ['/marketing/website', '/marketing/website/rules', undefined, undefined, undefined, undefined]
  )
  assert.deepEqual(full.path, ['level:/marketing'])
  assert.equal(full.activeKey, '/marketing/website')
  const own = sidebarTree(nav, t, 'marketing', '/marketing/website')
  assert.deepEqual(
    own.groups[0]!.items.map((node) => node.href),
    [
      '/marketing/website',
      '/marketing/website/rules',
      '/marketing/website/sections',
      '/marketing/website/elements',
      '/marketing/website/frame',
      '/marketing/docs'
    ]
  )
})

test('Assets lists its kinds directly; Scenes lists every scene its page shows, after its Overview row', () => {
  const { groups } = sidebarTree(nav, t, 'marketing', '/marketing/assets/scenes')
  const assets = groups[1]!.items
  assert.deepEqual(
    assets.map((node) => node.href),
    [
      '/marketing/assets/product-visuals',
      '/marketing/assets/scenes',
      '/marketing/assets/backdrops',
      '/marketing/assets/diagrams',
      '/marketing/assets/illustrations'
    ]
  )
  assert.equal(assets.at(-1)?.tagValue, 'deprecated')
  const scenes = assets[1]!
  assert.equal(scenes.type, 'drill')
  assert.deepEqual(
    rows(scenes.groups ?? []).map((node) => node.href),
    ['/marketing/assets/scenes', ...SCENES, '/marketing/assets/scenes#scene-brand-globe-scene']
  )
  assert.deepEqual(
    rows(scenes.groups ?? []).map((node) => node.label),
    [
      'overview',
      'ConsoleApplicationScene',
      'ConsoleTraceScene',
      'RuntimeApiScene',
      'BrandGlobeScene'
    ]
  )
  assert.equal(scenes.href, '/marketing/assets/scenes')
  assert.ok(!(scenes.groups ?? []).some((group) => group.label === 'Scenes'))
  const visuals = assets[0]!
  assert.equal(rows(visuals.groups ?? [])[0]?.label, 'overview')
  assert.equal(visuals.href, '/marketing/assets/product-visuals')
  assert.ok(rows(visuals.groups ?? []).some((node) => node.href?.endsWith('/product-visuals/dns')))
  for (const route of ['/marketing/assets/scenes', '/marketing/assets/product-visuals']) {
    const own = tree(route)
    assert.deepEqual(own.path, [levelId(route)], route)
    assert.equal(own.activeKey, route)
  }
  for (const route of SCENES) {
    assert.equal(area(route), 'marketing', route)
    const own = tree(route)
    assert.deepEqual(own.path, [levelId('/marketing/assets/scenes')], route)
    assert.equal(own.activeKey, route)
    const full = fullSidebarTree(nav, t, area(route), route)
    assert.deepEqual(full.path, [levelId('/marketing'), levelId('/marketing/assets/scenes')], route)
  }
})

test('a scene page sits under Marketing › Assets › Scenes in its breadcrumb', () => {
  assert.deepEqual(componentCrumbs(t, 'scenes', 'ConsoleTraceScene'), [
    { label: 'areaMarketing', href: '/marketing/website' },
    { label: 'assets', href: '/marketing/assets/product-visuals' },
    { label: 'Scenes', href: '/marketing/assets/scenes' },
    { label: 'ConsoleTraceScene' }
  ])
  assert.deepEqual(componentCrumbs(t, 'action'), [
    { label: 'components', href: '/components' },
    { label: 'Actions' }
  ])
})

test('every breadcrumb links each crumb but the last', () => {
  const trails: [string, Crumb[]][] = [
    ...index.components.map((item): [string, Crumb[]] => [
      item.name,
      componentCrumbs(t, item.category, item.title)
    ]),
    ...WEBSITE_INDEXES.map((view): [string, Crumb[]] => [
      view,
      websiteIndexCrumbs(t, t[WEBSITE_INDEX_LABEL[view]])
    ]),
    ...AREA_PAGES.map((page): [string, Crumb[]] => [page.path, areaPageCrumbs(t, page, 'Title')]),
    ['assets', assetCrumbs(t, null)],
    ...ASSET_KINDS.map((kind): [string, Crumb[]] => [kind, assetCrumbs(t, kind)]),
    ...VISUAL_CATEGORIES.map(({ id, title }): [string, Crumb[]] => [
      id,
      assetCrumbs(t, 'product-visuals', title)
    ])
  ]
  for (const [name, trail] of trails)
    for (const crumb of trail.slice(0, -1)) assert.ok(crumb.href, `${name}: ${crumb.label}`)
})

test('no breadcrumb links to the page it sits on', () => {
  const trails: [string, Crumb[]][] = [
    ...WEBSITE_INDEXES.map((view): [string, Crumb[]] => [
      websiteIndexPath(view),
      websiteIndexCrumbs(t, t[WEBSITE_INDEX_LABEL[view]])
    ]),
    ...AREA_PAGES.map((page): [string, Crumb[]] => [page.path, areaPageCrumbs(t, page, 'Title')]),
    ...ASSET_KINDS.map((kind): [string, Crumb[]] => [assetKindPath(kind), assetCrumbs(t, kind)])
  ]
  for (const [path, trail] of trails)
    for (const crumb of trail) assert.notEqual(crumb.href, path, `${path}: ${crumb.label}`)
  assert.deepEqual(
    assetCrumbs(t, 'product-visuals').map((crumb) => crumb.label),
    ['areaMarketing', 'Product visuals']
  )
})

test('no area page shows a breadcrumb that holds only its own title', () => {
  for (const page of AREA_PAGES)
    assert.notEqual(areaPageCrumbs(t, page, 'Title').length, 1, page.path)
  const start = AREA_PAGES.find((page) => page.path === '/product-ui')
  assert.ok(start)
  assert.deepEqual(areaPageCrumbs(t, start, 'Get started'), [])
})

test('the Marketing sections read Website, Assets and Azion Kit', () => {
  assert.equal(messages.marketingWebsite, 'Website')
  assert.equal(messages.marketingTemplates, 'Azion Kit')
  assert.equal(messages.buildingWebsite, 'Building a website')
})

test('every Website page reads Marketing › Website › its title', () => {
  const rules = AREA_PAGES.find((page) => page.path === '/marketing/website/rules')
  assert.ok(rules)
  assert.deepEqual(
    areaPageCrumbs(t, rules, 'Website rules').map((crumb) => crumb.label),
    ['areaMarketing', 'marketingWebsite', 'Website rules']
  )
  assert.deepEqual(
    websiteIndexCrumbs(t, 'Website sections').map((crumb) => crumb.label),
    ['areaMarketing', 'marketingWebsite', 'Website sections']
  )
})
