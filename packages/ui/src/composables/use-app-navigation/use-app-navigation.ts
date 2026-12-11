import {
  computed,
  getCurrentInstance,
  onMounted,
  onScopeDispose,
  readonly,
  type Ref,
  ref
} from 'vue'

import type {
  SidebarMenuGroupNode,
  SidebarMenuNode,
  SidebarMenuSubType
} from '../../components/navigation/sidebar-menu/injection-key'
import { safeHref } from '../../utils/safe-href'

/** One row of a layout's navigation tree. */
export interface AppNavItem {
  /** Stable identity of the row; the active row is matched by it. */
  id: string
  /** Visible row text. */
  label: string
  /** BCP 47 language tag of `label` when it differs from the page language. */
  lang?: string
  /** Leading glyph class. */
  icon?: string
  /** Where the row leads; an in-app path (starting with a slash) is followed with the app's router when one is installed. */
  href?: string
  /** Link target when the row is an anchor. */
  target?: '_self' | '_blank'
  /** Short text in the row's trailing badge (`Preview`). */
  tagValue?: string
  /** Blocks activation of the row. */
  disabled?: boolean
  /** Whether the children expand in place or replace the menu. */
  type?: SidebarMenuSubType
  /** Initial state of an inline row that owns children. */
  defaultOpen?: boolean
  /** Nested rows. */
  children?: AppNavItem[]
  /** Sections of a drilled level; drill only, wins over children. */
  groups?: AppNavGroup[]
}

/** A titled section of the navigation tree. */
export interface AppNavGroup {
  /** Header text; omit for an unlabeled block. */
  label?: string
  /** Rows of the section. */
  items: AppNavItem[]
}

/** A link target. */
export interface AppLinkTarget {
  /** Where the link leads; an in-app path is followed with the app's router. */
  href?: string
}

interface AppRouteRecord {
  components?: Record<string, unknown> | null
}

interface AppRouter {
  push: (to: string) => unknown
  currentRoute: Ref<{ path: string; matched?: AppRouteRecord[] }>
}

export interface UseAppNavigationReturn {
  currentPath: Readonly<Ref<string>>
  currentPage: Readonly<Ref<string>>
  hrefOf: (link: AppLinkTarget) => string | undefined
  follow: (event: Event, link: AppLinkTarget) => void
}

const isRouter = (value: unknown): value is AppRouter =>
  typeof value === 'object' && value !== null && 'push' in value && 'currentRoute' in value

const isAnchorClick = (event: Event): boolean =>
  event.type === 'click' &&
  event.target instanceof globalThis.Element &&
  Boolean(event.target.closest('a[href]'))

const opensNewTab = (event: Event): boolean =>
  event instanceof globalThis.MouseEvent &&
  (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)

export function useAppNavigation(): UseAppNavigationReturn {
  const instance = getCurrentInstance()
  const candidate: unknown = instance?.appContext.config.globalProperties['$router']
  const router = isRouter(candidate) ? candidate : null
  const locationPath = ref('')

  const readLocation = () => {
    locationPath.value = globalThis.location?.pathname ?? ''
  }

  if (!router && instance) {
    onMounted(() => {
      readLocation()
      globalThis.addEventListener('popstate', readLocation)
    })
    onScopeDispose(() => globalThis.removeEventListener?.('popstate', readLocation))
  }

  const currentPath = computed(() => (router ? router.currentRoute.value.path : locationPath.value))

  const pageOf = (path: string, views: Record<string, unknown> | null | undefined) => ({
    path,
    page: views?.['default'] ?? null,
    overlay: Object.keys(views ?? {}).length > 1
  })
  let shown = pageOf('', null)
  const currentPage = computed(() => {
    const route = router?.currentRoute.value
    const next = pageOf(currentPath.value, route?.matched?.at(-1)?.components)
    const samePage =
      next.page !== null && next.page === shown.page && (next.overlay || shown.overlay)
    if (!samePage) shown = next
    else shown = { ...next, path: shown.path }
    return shown.path
  })

  const hrefOf = (link: AppLinkTarget): string | undefined => safeHref(link.href) ?? undefined

  const inApp = (href: string) => href.startsWith('/') && !href.startsWith('//')

  const follow = (event: Event, link: AppLinkTarget) => {
    const onAnchor = isAnchorClick(event)
    if (onAnchor && opensNewTab(event)) return
    const href = hrefOf(link)
    if (!href) return
    if (router && inApp(href)) {
      event.preventDefault()
      void router.push(href)
      return
    }
    if (onAnchor) return
    globalThis.location?.assign(href)
  }

  return { currentPath: readonly(currentPath), currentPage: readonly(currentPage), hrefOf, follow }
}

export const navLeaves = (items: AppNavItem[]): AppNavItem[] =>
  items.flatMap((item) => {
    if (item.groups) return navLeaves(item.groups.flatMap((group) => group.items))
    if (item.children) return navLeaves(item.children)
    return [item]
  })

export const navTrail = (groups: AppNavGroup[], id: string): AppNavItem[] => {
  const walk = (items: AppNavItem[], trail: AppNavItem[]): AppNavItem[] | null => {
    for (const item of items) {
      if (item.id === id) return [...trail, item]
      const nested = item.groups ? item.groups.flatMap((group) => group.items) : item.children
      if (nested) {
        const found = walk(nested, [...trail, item])
        if (found) return found
      }
    }
    return null
  }
  return (
    walk(
      groups.flatMap((group) => group.items),
      []
    ) ?? []
  )
}

const pathOf = (href: string): string | null => {
  if (!href.startsWith('/') || href.startsWith('//')) return null
  const end = href.search(/[?#]/)
  const path = end === -1 ? href : href.slice(0, end)
  return path.length > 1 ? path.replace(/\/+$/, '') : path
}

export const matchActiveId = (
  groups: AppNavGroup[],
  currentPath: string,
  hrefOf: (link: AppLinkTarget) => string | undefined
): string => {
  const here = pathOf(currentPath)
  if (!here) return ''
  const leaves = navLeaves(groups.flatMap((group) => group.items)).flatMap((item) => {
    const href = hrefOf(item)
    const path = href ? pathOf(href) : null
    return path ? [{ item, path }] : []
  })
  const isAppRoot = (path: string) =>
    path === '/' ||
    (leaves.length > 2 &&
      leaves.every((leaf) => leaf.path === path || leaf.path.startsWith(`${path}/`)))
  let best = ''
  let bestLength = -1
  for (const { item, path } of leaves) {
    const exact = path === here
    const prefix = !isAppRoot(path) && here.startsWith(`${path}/`)
    if (!exact && !prefix) continue
    const score = exact ? path.length + 1 : path.length
    if (score > bestLength) {
      best = item.id
      bestLength = score
    }
  }
  return best
}

export const toMenuGroups = (
  groups: AppNavGroup[],
  hrefOf: (link: AppLinkTarget) => string | undefined
): SidebarMenuGroupNode[] => {
  const toNode = (item: AppNavItem): SidebarMenuNode => {
    const node: SidebarMenuNode = { id: item.id, label: item.label }
    if (item.icon) node.icon = item.icon
    if (item.lang) node.lang = item.lang
    if (item.target) node.target = item.target
    if (item.tagValue) node.tagValue = item.tagValue
    if (item.disabled) node.disabled = item.disabled
    if (item.type) node.type = item.type
    if (item.defaultOpen) node.defaultOpen = item.defaultOpen
    if (item.groups) {
      node.groups = item.groups.map((group) => ({
        label: group.label,
        items: group.items.map(toNode)
      }))
    } else if (item.children) {
      node.children = item.children.map(toNode)
    } else {
      const href = hrefOf(item)
      if (href) node.href = href
    }
    return node
  }
  return groups.map((group) => ({ label: group.label, items: group.items.map(toNode) }))
}

export interface NavPaletteGroup {
  key: string
  heading: string
  items: AppNavItem[]
}

export const navPaletteGroups = (groups: AppNavGroup[]): NavPaletteGroup[] =>
  groups.flatMap((group, groupIndex) => {
    const blocks: NavPaletteGroup[] = []
    let run: AppNavItem[] = []
    const flush = () => {
      const items = navLeaves(run).filter((item) => !item.disabled && item.href)
      if (items.length) {
        blocks.push({
          key: `group-${groupIndex}-${blocks.length}`,
          heading: group.label ?? '',
          items
        })
      }
      run = []
    }
    for (const item of group.items) {
      if (item.groups || item.children) {
        flush()
        const items = navLeaves([item]).filter((leaf) => !leaf.disabled && leaf.href)
        if (items.length) blocks.push({ key: `item-${item.id}`, heading: item.label, items })
      } else run.push(item)
    }
    flush()
    return blocks
  })
