import type { SidebarMenuGroupNode, SidebarMenuNode } from '@aziontech/ui/sidebar-menu'

import {
  type AreaId,
  ASSET_KINDS,
  ASSET_LIBRARY,
  assetKindPath,
  pathLang,
  VISUAL_CATEGORIES,
  visualCategoryPath,
  WEBSITE_INDEXES,
  websiteIndexPath
} from './areas.ts'
import type { Messages } from './i18n.ts'
import {
  areaCard,
  areaGroups,
  categoryLabel,
  foundationGroups,
  type Nav,
  type NavGroup,
  type NavItem,
  patternGroups,
  startGroups
} from './nav-build.ts'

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

/** The asset library: one row per kind, the product visual categories, then the scene components with their own pages. */
function assetLevel(t: Messages, nav: Nav): SidebarMenuGroupNode[] {
  const scenes = nav.componentGroups().find((group) => group.id === 'scenes')?.items ?? []
  const kinds = ASSET_KINDS.map((kind) => {
    const row = leaf(t, { label: areaCard(t, assetKindPath(kind)).title, to: assetKindPath(kind) })
    return kind === 'illustrations' ? { ...row, tagValue: t.deprecated } : row
  })
  return [
    { items: kinds },
    ...toGroups(t, [
      {
        label: areaCard(t, assetKindPath('product-visuals')).title,
        items: VISUAL_CATEGORIES.map(({ id, title }) => ({
          label: title,
          to: visualCategoryPath(id)
        }))
      },
      ...(scenes.length ? [{ label: categoryLabel('scenes'), items: scenes }] : [])
    ])
  ]
}

function levelsOf(t: Messages, nav: Nav, area: AreaId | ''): Map<string, SidebarMenuGroupNode[]> {
  if (area === 'product-ui')
    return new Map([
      ['/components', toGroups(t, nav.componentGroups('product-ui'))],
      ['/blocks', toGroups(t, nav.blockGroups())],
      ['/patterns', toGroups(t, patternGroups(t.patternGroups))]
    ])
  if (area === 'marketing')
    return new Map([
      ...WEBSITE_INDEXES.map(
        (view) => [websiteIndexPath(view), websiteLevel(t, nav, view)] as const
      ),
      [ASSET_LIBRARY, assetLevel(t, nav)] as const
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

const withLang = (groups: SidebarMenuGroupNode[], locale: string): SidebarMenuGroupNode[] =>
  groups.map((group) => ({
    ...group,
    items: group.items.map((node) => {
      const lang = pathLang(node.href ?? '', locale)
      return {
        ...node,
        ...(lang ? { lang } : {}),
        ...(node.groups ? { groups: withLang(node.groups, locale) } : {})
      }
    })
  }))

export function sidebarTree(
  nav: Nav,
  t: Messages,
  area: AreaId | '',
  route: string,
  locale = 'en'
): SidebarTree {
  const roots = areaRoots(t, area)
  const levels = levelsOf(t, nav, area)
  const groups: SidebarMenuGroupNode[] = roots.map((root) => ({
    label: root.label,
    items: root.items.map((row) => {
      const level = levels.get(row.to)
      return level ? drill(t, row, level) : leaf(t, row)
    })
  }))
  const current = route.replace(/\/+$/, '') || '/'
  const path = trail(groups, current)
  return {
    label: roots[0]?.label ?? t.start,
    groups: withLang(groups, locale),
    activeKey: path ? current : '',
    path: path ?? []
  }
}

export type OpenLevel = { groups: SidebarMenuGroupNode[]; home: string | null }

export function openLevel(tree: SidebarTree): OpenLevel {
  const rows = tree.groups.flatMap((group) => group.items)
  const level = rows.find((node) => node.id === tree.path[0])
  if (!level?.groups) return { groups: tree.groups, home: null }
  return { groups: level.groups, home: rows[0]?.href ?? '/' }
}
