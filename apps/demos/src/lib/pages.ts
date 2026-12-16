import { useAnnouncer } from '@aziontech/ui/use-announcer'
import { nextTick } from 'vue'
import type { RouteLocationNormalized, Router, RouteRecordRaw } from 'vue-router'

type PageTitle = string | ((route: RouteLocationNormalized) => string | Promise<string>)

type PageCrumb = { label: string; href?: string }

type PageBreadcrumbs = PageCrumb[] | ((route: RouteLocationNormalized) => PageCrumb[])

declare module 'vue-router' {
  interface RouteMeta {
    title?: PageTitle
    indexTitle?: string
    shell?: 'focused' | 'copilot'
    home?: boolean
    example?: string
    activeKey?: string
    breadcrumbs?: PageBreadcrumbs
    tab?: string
  }
}

const SITE = 'Azion'

const { announce, prepare } = useAnnouncer()

const notFound: RouteRecordRaw = {
  path: '/:path(.*)*',
  name: 'not-found',
  component: () => import('../pages/not-found-page.vue'),
  meta: { title: 'Page not found' }
}

function joinPath(parent: string, child: string): string {
  if (child.startsWith('/')) return child
  return `${parent.replace(/\/$/, '')}/${child}`
}

function homePath(routes: RouteRecordRaw[], parent = ''): string | undefined {
  for (const route of routes) {
    const path = joinPath(parent, route.path)
    if (route.meta?.home) return path
    const nested = route.children ? homePath(route.children, path) : undefined
    if (nested) return nested
  }
  return undefined
}

export function withHome(routes: RouteRecordRaw[]): RouteRecordRaw[] {
  const home = homePath(routes)
  const hasRoot = routes.some((route) => route.path === '/')
  const root: RouteRecordRaw[] = !hasRoot && home ? [{ path: '/', redirect: home }] : []
  return [...routes, ...root, notFound]
}

async function pageTitle(route: RouteLocationNormalized): Promise<string> {
  const { title } = route.meta
  const text = typeof title === 'function' ? await title(route) : (title ?? '')
  return [text, SITE].filter(Boolean).join(' - ')
}

function pageOf(route: RouteLocationNormalized) {
  return route.matched.at(-1)?.components
}

function sameTabbedPage(to: RouteLocationNormalized, from: RouteLocationNormalized): boolean {
  if (to.meta.tab === undefined || from.meta.tab === undefined) return false
  return (
    to.matched.at(-2) === from.matched.at(-2) &&
    JSON.stringify(to.params) === JSON.stringify(from.params)
  )
}

function samePage(to: RouteLocationNormalized, from: RouteLocationNormalized): boolean {
  if (sameTabbedPage(to, from)) return true
  const next = pageOf(to)?.default
  return next !== undefined && next === pageOf(from)?.default
}

function pageTookFocus(): boolean {
  const active = document.activeElement
  return (
    active instanceof HTMLElement && active !== document.body && Boolean(active.closest('main'))
  )
}

function focusElement(target: HTMLElement | null): boolean {
  if (!target) return false
  if (!target.hasAttribute('tabindex')) {
    target.setAttribute('tabindex', '-1')
    target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true })
  }
  target.focus({ preventScroll: true })
  return true
}

function focusPage(): boolean {
  return focusElement(
    document.querySelector<HTMLElement>('main h1') ??
      document.querySelector<HTMLElement>('h1') ??
      document.querySelector<HTMLElement>('main')
  )
}

export function focusLink(href: string) {
  globalThis.requestAnimationFrame(() => {
    const base = import.meta.env.BASE_URL.replace(/\/$/, '')
    const link = href
      ? document.querySelector<HTMLElement>(`main a[href="${href}"], main a[href="${base}${href}"]`)
      : null
    if (link) link.focus({ preventScroll: false })
    else focusPage()
  })
}

export function watchPages(router: Router) {
  prepare()
  router.afterEach(async (to, from, failure) => {
    if (failure) return
    document.title = await pageTitle(to)
    if (from.matched.length === 0 || samePage(to, from) || pageOf(to)?.dialog) return
    await nextTick()
    globalThis.requestAnimationFrame(() => {
      if (pageTookFocus() || !focusPage()) announce(document.title)
    })
  })
}
