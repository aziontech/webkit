import type { SidebarMenuGroupNode, SidebarMenuNode } from '@aziontech/ui/sidebar-menu'

import {
  AREA_SECTIONS,
  type AreaId,
  AREAS,
  assetKindPath,
  DEMOS_PATH,
  type MenuArea,
  OPENS_ITS_PAGE,
  SCENE_PAGES,
  SCENE_USE,
  VISUAL_CATEGORIES,
  visualCategoryPath,
  WEBSITE_INDEXES,
  websiteIndexPath
} from './areas.ts'
import type { Messages } from './i18n.ts'
import {
  areaGroups,
  categoryLabel,
  foundationGroups,
  type Nav,
  type NavGroup,
  type NavItem,
  patternGroups,
  siteCards,
  startGroups
} from './nav-build.ts'

const AREA_ROW_LABEL = {
  brand: 'areaBrand',
  foundations: 'foundations',
  'product-ui': 'areaProductUi',
  marketing: 'areaMarketing',
  ai: 'forAi'
} as const satisfies Record<AreaId, keyof Messages>

export type SidebarTree = {
  label: string
  groups: SidebarMenuGroupNode[]
  activeKey: string
  path: string[]
}

export const levelId = (to: string) => `level:${to}`

const leaf = (t: Messages, item: NavItem): SidebarMenuNode => ({
  id: item.to,
  label: item.label,
  href: item.to,
  ...(item.preview ? { tagValue: t.stabilityPreview } : {})
})

const toGroups = (t: Messages, groups: NavGroup[]): SidebarMenuGroupNode[] =>
  groups.map((group) => ({ label: group.label, items: group.items.map((item) => leaf(t, item)) }))

const withOverview = (
  t: Messages,
  row: NavItem,
  groups: SidebarMenuGroupNode[]
): SidebarMenuGroupNode[] => {
  if (groups.some((group) => group.items.some((node) => node.id === row.to))) return groups
  const overview = { id: row.to, label: t.overview, href: row.to }
  const [only, ...rest] = groups
  if (only && !only.label && !rest.length) return [{ items: [overview, ...only.items] }]
  return [{ items: [overview] }, ...groups]
}

const drill = (t: Messages, row: NavItem, groups: SidebarMenuGroupNode[]): SidebarMenuNode => ({
  id: levelId(row.to),
  label: row.label,
  href: row.to,
  type: 'drill',
  groups: withOverview(t, row, groups)
})

function websiteLevel(
  t: Messages,
  nav: Nav,
  view: (typeof WEBSITE_INDEXES)[number]
): SidebarMenuGroupNode[] {
  const categoryOf = new Map(
    nav.componentGroups().flatMap((group) => group.items.map((item) => [item.to, group.id ?? '']))
  )
  const components = new Map<string, NavItem[]>()
  for (const item of nav.websiteComponents(view)) {
    const key = categoryOf.get(item.to) ?? ''
    components.set(key, [...(components.get(key) ?? []), item])
  }
  const blocks = nav.websiteBlocks(view)
  const parts = [...components.entries()]
  const label = (key: string) =>
    parts.length === 1 ? (blocks.length ? t.components : '') : categoryLabel(key)
  return toGroups(t, [
    ...parts.map(([key, items]) => ({ label: label(key), items })),
    ...(blocks.length ? [{ label: t.blocks, items: blocks }] : [])
  ])
}

const visualsLevel = (t: Messages): SidebarMenuGroupNode[] =>
  toGroups(t, [
    {
      label: '',
      items: VISUAL_CATEGORIES.map(({ id, title }) => ({
        label: title,
        to: visualCategoryPath(id)
      }))
    }
  ])

const sceneTitle = (name: string) =>
  name
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join('')

const scenesLevel = (t: Messages): SidebarMenuGroupNode[] =>
  toGroups(t, [
    {
      label: '',
      items: Object.keys(SCENE_USE).map((name) => ({
        label: sceneTitle(name),
        to: SCENE_PAGES[name] ?? `${assetKindPath('scenes')}#scene-${name}`
      }))
    }
  ])

function levelsOf(t: Messages, nav: Nav, area: AreaId | ''): Map<string, SidebarMenuGroupNode[]> {
  if (area === 'product-ui')
    return new Map([
      ['/components', toGroups(t, nav.componentGroups('product-ui'))],
      ['/blocks', toGroups(t, nav.blockGroups())],
      ['/patterns', toGroups(t, patternGroups(t.patternGroups))],
      [DEMOS_PATH, toGroups(t, nav.demoGroups(t))]
    ])
  if (area === 'marketing')
    return new Map([
      ...WEBSITE_INDEXES.map(
        (view) => [websiteIndexPath(view), websiteLevel(t, nav, view)] as const
      ),
      [assetKindPath('product-visuals'), visualsLevel(t)] as const,
      [assetKindPath('scenes'), scenesLevel(t)] as const
    ])
  return new Map()
}

function areaRoots(t: Messages, area: AreaId | ''): NavGroup[] {
  if (area === 'brand' || area === 'product-ui' || area === 'marketing' || area === 'ai')
    return areaGroups(t, area)
  return area === 'foundations' ? foundationGroups(t) : startGroups(t)
}

function trail(groups: SidebarMenuGroupNode[], id: string): string[] | null {
  for (const group of groups)
    for (const node of group.items) {
      if (node.id === id && !node.groups) return []
      if (!node.groups) continue
      const below = trail(node.groups, id)
      if (below) return [node.id, ...below]
    }
  return null
}

function areaTree(nav: Nav, t: Messages, area: AreaId | ''): SidebarMenuGroupNode[] {
  const levels = levelsOf(t, nav, area)
  return areaRoots(t, area).map((root) => ({
    label: root.label,
    items: root.items.map((row) => {
      const level = levels.get(row.to)
      if (level?.length) return drill(t, row, level)
      return row.to === assetKindPath('illustrations')
        ? { ...leaf(t, row), tagValue: t.deprecated }
        : leaf(t, row)
    })
  }))
}

const ownFirstLabel = (id: AreaId) =>
  id in AREA_SECTIONS && Boolean(AREA_SECTIONS[id as MenuArea][0]?.label)

function areaNode(t: Messages, nav: Nav, id: AreaId, to: string): SidebarMenuNode {
  const groups = areaTree(nav, t, id).map((group, index) =>
    index === 0 && !ownFirstLabel(id) ? { ...group, label: '' } : group
  )
  const row = { label: t[AREA_ROW_LABEL[id]], to }
  if (!OPENS_ITS_PAGE[id]) return drill(t, row, groups)
  return { id: levelId(to), label: row.label, type: 'drill', groups }
}

const drillOnly = (node: SidebarMenuNode): SidebarMenuNode => {
  if (!node.groups) return node
  const { href: _href, ...rest } = node
  return {
    ...rest,
    groups: node.groups.map((group) => ({ ...group, items: group.items.map(drillOnly) }))
  }
}

interface AreaNodes {
  nodes: { id: AreaId; node: SidebarMenuNode; drilled: SidebarMenuNode }[]
  groups: SidebarMenuGroupNode[]
}

const areaNodesCache = new WeakMap<Nav, WeakMap<Messages, AreaNodes>>()

function areaNodes(nav: Nav, t: Messages): AreaNodes {
  const byMessages = areaNodesCache.get(nav) ?? new WeakMap<Messages, AreaNodes>()
  areaNodesCache.set(nav, byMessages)
  const cached = byMessages.get(t)
  if (cached) return cached
  const nodes = AREAS.map((entry) => {
    const node = areaNode(t, nav, entry.id, entry.to)
    return { id: entry.id, node, drilled: drillOnly(node) }
  })
  const groups: SidebarMenuGroupNode[] = [
    {
      items: [
        { id: '/', label: t.homeNav, href: '/' },
        ...nodes.map(({ drilled }) => drilled),
        ...siteCards(t).map(({ title, to }) => leaf(t, { label: title, to }))
      ]
    }
  ]
  const built = { nodes, groups }
  byMessages.set(t, built)
  return built
}

export function fullSidebarTree(
  nav: Nav,
  t: Messages,
  area: AreaId | '',
  route: string
): SidebarTree {
  const { nodes, groups } = areaNodes(nav, t)
  const current = route.replace(/\/+$/, '') || '/'
  const own = nodes.find((entry) => entry.id === area)
  const path = (own && trail([{ items: [own.drilled] }], current)) ?? trail(groups, current)
  return { label: t.homeNav, groups, activeKey: path ? current : '', path: path ?? [] }
}

export function sidebarTree(nav: Nav, t: Messages, area: AreaId | '', route: string): SidebarTree {
  const groups = areaTree(nav, t, area)
  const current = route.replace(/\/+$/, '') || '/'
  const path = trail(groups, current)
  return {
    label: areaRoots(t, area)[0]?.label ?? t.start,
    groups,
    activeKey: path ? current : '',
    path: path ?? []
  }
}
