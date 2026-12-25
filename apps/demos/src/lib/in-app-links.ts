import { leavingLink } from '@aziontech/ui/utils/leave-link'
import { onBeforeUnmount, onMounted } from 'vue'
import { type Router, useRouter } from 'vue-router'

export function useInAppLinks() {
  const router = useRouter()
  const follow = (event: MouseEvent) => {
    const link = leavingLink(event)
    if (!link || event.defaultPrevented) return
    const url = new URL(link.href, globalThis.location.href)
    if (url.origin !== globalThis.location.origin) return
    event.preventDefault()
    const base = import.meta.env.BASE_URL.replace(/\/$/, '')
    const path =
      base && url.pathname.startsWith(`${base}/`) ? url.pathname.slice(base.length) : url.pathname
    router.push(`${path}${url.search}${url.hash}`)
  }
  const followStopped = (event: MouseEvent) => {
    if (event.cancelBubble) follow(event)
  }
  const watchLink = (event: MouseEvent) =>
    leavingLink(event)?.addEventListener('click', followStopped, { once: true })
  onMounted(() => {
    document.addEventListener('click', watchLink, true)
    document.addEventListener('click', follow)
  })
  onBeforeUnmount(() => {
    document.removeEventListener('click', watchLink, true)
    document.removeEventListener('click', follow)
  })
}

function inBase(anchor: Element, base: string) {
  if (!(anchor instanceof HTMLAnchorElement)) return
  const href = anchor.getAttribute('href')
  if (!href?.startsWith('/') || href.startsWith('//')) return
  if (href === base || href.startsWith(`${base}/`)) return
  anchor.setAttribute('href', `${base}${href}`)
}

export function keepLinksInBase(root: HTMLElement = document.body) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  if (!base) return
  const scan = (node: Node) => {
    if (!(node instanceof Element)) return
    inBase(node, base)
    for (const anchor of node.querySelectorAll('a[href]')) inBase(anchor, base)
  }
  scan(root)
  new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'attributes') inBase(record.target as Element, base)
      else record.addedNodes.forEach(scan)
    }
  }).observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['href'] })
}

export function acceptBasePaths(router: Router) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  if (!base) return
  router.beforeEach((to) =>
    to.path === base || to.path.startsWith(`${base}/`)
      ? { path: to.path.slice(base.length) || '/', query: to.query, hash: to.hash }
      : undefined
  )
}
