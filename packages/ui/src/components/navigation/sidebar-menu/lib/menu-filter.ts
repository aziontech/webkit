import type { SidebarMenuGroupNode, SidebarMenuNode } from '../injection-key'

const fold = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase()

const levelGroupsOf = (node: SidebarMenuNode): SidebarMenuGroupNode[] =>
  node.groups ?? [{ items: node.children ?? [] }]

export function sidebarMenuLevelGroups(
  groups: SidebarMenuGroupNode[],
  path: string[],
  depth: number = path.length
): SidebarMenuGroupNode[] | null {
  let level = groups
  for (const id of path.slice(0, depth)) {
    const node = level.flatMap((group) => group.items).find((item) => item.id === id)
    if (!node || node.type !== 'drill') return null
    level = levelGroupsOf(node)
  }
  return level
}

export function findSidebarMenuNode(
  groups: SidebarMenuGroupNode[],
  id: string | undefined
): SidebarMenuNode | undefined {
  if (id === undefined) return undefined
  for (const node of groups.flatMap((group) => group.items)) {
    if (node.id === id) return node
    const found = findSidebarMenuNode([...(node.groups ?? []), { items: node.children ?? [] }], id)
    if (found) return found
  }
  return undefined
}

export function countSidebarMenuRows(groups: SidebarMenuGroupNode[]): number {
  return groups.reduce((total, group) => total + group.items.length, 0)
}

const filterNode = (node: SidebarMenuNode, query: string): SidebarMenuNode | null => {
  if (fold(node.label).includes(query)) return node
  if (node.type === 'drill' || !node.children?.length) return null
  const children = node.children
    .map((child) => filterNode(child, query))
    .filter((child): child is SidebarMenuNode => child !== null)
  return children.length ? { ...node, children } : null
}

export function filterSidebarMenuGroups(
  groups: SidebarMenuGroupNode[],
  query: string
): SidebarMenuGroupNode[] {
  const folded = fold(query.trim())
  if (!folded) return groups
  return groups
    .map((group) => ({
      ...group,
      items: group.items
        .map((item) => filterNode(item, folded))
        .filter((item): item is SidebarMenuNode => item !== null)
    }))
    .filter((group) => group.items.length > 0)
}

export function searchSidebarMenuTree(
  groups: SidebarMenuGroupNode[],
  query: string
): SidebarMenuGroupNode[] {
  const folded = fold(query.trim())
  if (!folded) return []
  const places = new Map<string, SidebarMenuNode[]>()
  const visit = (level: SidebarMenuGroupNode[], trail: string[]) => {
    for (const group of level) {
      const place = (group.label ? [...trail, group.label] : trail).join(' / ')
      const walk = (node: SidebarMenuNode) => {
        if (node.type === 'drill') {
          visit(levelGroupsOf(node), [...trail, node.label])
        } else if (node.children?.length) {
          node.children.forEach(walk)
        } else if (fold(node.label).includes(folded)) {
          const rows = places.get(place) ?? []
          rows.push(node)
          places.set(place, rows)
        }
      }
      group.items.forEach(walk)
    }
  }
  visit(groups, [])
  return [...places].map(([label, items]) => (label ? { label, items } : { items }))
}
