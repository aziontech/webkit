import type { SidebarMenuGroupNode, SidebarMenuNode } from '../injection-key'

/** Deepest level a sidebar holds: the root rows, then one drill or inline level. */
export const SIDEBAR_MENU_MAX_LEVELS = 2

/** A shape the navigation-levels rule forbids, found in a data-driven tree. */
export type SidebarMenuShapeProblem =
  | {
      /** A group lists the children of a row that sits in another group of the same level. */
      kind: 'misplaced-children'
      /** Label of the group that holds the children. */
      group: string
      /** Label of the row they belong under. */
      parent: string
      /** Destination of that row; every row of the group routes under it. */
      parentHref: string
    }
  | {
      /** A row owns children on the last level, so the tree has a third level. */
      kind: 'too-deep'
      /** Label of that row. */
      row: string
      /** Level the row sits on, counting the root rows as 1. */
      level: number
    }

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

/** Finds the shapes a sidebar must not take: a third level, and children listed as a sibling group. */
export function sidebarMenuShapeProblems(
  groups: SidebarMenuGroupNode[],
  maxLevels: number = SIDEBAR_MENU_MAX_LEVELS
): SidebarMenuShapeProblem[] {
  const walk = (
    level: SidebarMenuGroupNode[],
    depth: number,
    landing: string
  ): SidebarMenuShapeProblem[] => [
    ...misplacedChildren(level, landing),
    ...level.flatMap((group) =>
      group.items.flatMap((node) => {
        const children = levelOf(node)
        if (!children.length) return []
        if (depth >= maxLevels)
          return [{ kind: 'too-deep' as const, row: node.label, level: depth }]
        return walk(children, depth + 1, routeOf(node.href))
      })
    )
  ]
  return walk(groups, 1, '')
}

/** One sentence per problem, for a development warning or a test failure. */
export function describeSidebarMenuShapeProblem(problem: SidebarMenuShapeProblem): string {
  if (problem.kind === 'misplaced-children')
    return (
      `the group "${problem.group}" lists the children of "${problem.parent}" (${problem.parentHref}), ` +
      `a row of another group: put them in that row's drill level`
    )
  return `"${problem.row}" owns children on level ${problem.level}, which makes a third level`
}
