import type { SidebarMenuGroupNode, SidebarMenuNode } from '../injection-key'

const SIDEBAR_MENU_MAX_LEVELS = 2

/** A group that lists the children of a row sitting in another group of the same level. */
export interface SidebarMenuMisplacedChildren {
  /** Kind of problem. */
  kind: 'misplaced-children'
  /** Label of the group that holds the children. */
  group: string
  /** Label of the row they belong under. */
  parent: string
  /** Destination of that row; every row of the group routes under it. */
  parentHref: string
}

/** A row that owns children on the last level, so the tree has a third level. */
export interface SidebarMenuTooDeep {
  /** Kind of problem. */
  kind: 'too-deep'
  /** Label of that row. */
  row: string
  /** Level the row sits on, counting the root rows as 1. */
  level: number
}

/** A shape the navigation-levels rule forbids, found in a data-driven tree. */
export type SidebarMenuShapeProblem = SidebarMenuMisplacedChildren | SidebarMenuTooDeep

const ORIGIN = /^[a-z][a-z0-9+.-]*:\/\/[^/]+/i

const routeOf = (href: string | undefined): string => {
  if (!href || href.startsWith('#')) return ''
  const path = href.replace(ORIGIN, '').split(/[?#]/)[0] ?? ''
  if (!path.startsWith('/')) return ''
  return path.length > 1 ? path.replace(/\/+$/, '') : path
}

const isUnder = (route: string, parent: string): boolean =>
  parent !== '/' && route.startsWith(`${parent}/`)

const levelOf = (node: SidebarMenuNode): SidebarMenuGroupNode[] => {
  if (node.type === 'drill' && node.groups?.length) return node.groups
  return node.children?.length ? [{ items: node.children }] : []
}

const routesIn = (node: SidebarMenuNode): string[] => [
  routeOf(node.href),
  ...levelOf(node).flatMap((group) => group.items.flatMap(routesIn))
]

const tooDeep = (node: SidebarMenuNode, level: number): SidebarMenuTooDeep => ({
  kind: 'too-deep',
  row: node.label,
  level
})

const misplacedChildren = (
  groups: SidebarMenuGroupNode[],
  landing: string
): SidebarMenuShapeProblem[] => {
  const problems: SidebarMenuShapeProblem[] = []
  groups.forEach((group, index) => {
    const routes = group.items.map((item) => routeOf(item.href)).filter(Boolean)
    if (!routes.length || routes.length !== group.items.length) return
    for (const [at, other] of groups.entries()) {
      if (at === index) continue
      const parent = other.items.find((item) => {
        const route = routeOf(item.href)
        if (route === '' || route === landing) return false
        if (other.items.some((sibling) => routesIn(sibling).some((at) => isUnder(at, route))))
          return false
        return routes.every((child) => isUnder(child, route))
      })
      if (!parent) continue
      problems.push({
        kind: 'misplaced-children',
        group: group.label ?? '',
        parent: parent.label,
        parentHref: routeOf(parent.href)
      })
      return
    }
  })
  return problems
}

export function sidebarMenuShapeProblems(
  groups: SidebarMenuGroupNode[],
  maxLevels: number = SIDEBAR_MENU_MAX_LEVELS
): SidebarMenuShapeProblem[] {
  const walk = (
    level: SidebarMenuGroupNode[],
    depth: number,
    landing: string
  ): SidebarMenuShapeProblem[] => [
    ...(depth < maxLevels ? misplacedChildren(level, landing) : []),
    ...level.flatMap((group) =>
      group.items.flatMap((node) => {
        const children = levelOf(node)
        if (!children.length) return []
        if (depth >= maxLevels) return [tooDeep(node, depth)]
        return walk(children, depth + 1, routeOf(node.href))
      })
    )
  ]
  return walk(groups, 1, '')
}

export function describeSidebarMenuShapeProblem(problem: SidebarMenuShapeProblem): string {
  if (problem.kind === 'misplaced-children')
    return (
      `the group "${problem.group}" lists the children of "${problem.parent}" (${problem.parentHref}), ` +
      `a row of another group: put them in that row's drill level`
    )
  return `"${problem.row}" owns children on level ${problem.level}, which makes a third level`
}
