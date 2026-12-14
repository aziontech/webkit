import { getCurrentInstance, getCurrentScope, onScopeDispose } from 'vue'

import { inAppPath } from '../../utils/safe-href'

/** A router that can open an in-app path; vue-router's `Router` fits. */
export interface RouterLinksRouter {
  /** Opens the path. */
  push(to: string): unknown
}

/** What `useRouterLinks` returns. */
export interface UseRouterLinksReturn {
  /** Stops following links through the router. */
  stop: () => void
}

const isRouter = (value: unknown): value is RouterLinksRouter =>
  typeof value === 'object' && value !== null && 'push' in value && typeof value.push === 'function'

const inAppHref = (anchor: HTMLAnchorElement): string | null => {
  const raw = anchor.getAttribute('href')
  if (inAppPath(raw) === null) return null
  if (anchor.hasAttribute('download') || anchor.dataset['native'] !== undefined) return null
  const target = anchor.getAttribute('target')
  return target && target !== '_self' ? null : raw
}

const followable = (event: MouseEvent) =>
  !event.defaultPrevented &&
  event.button === 0 &&
  !event.metaKey &&
  !event.ctrlKey &&
  !event.shiftKey &&
  !event.altKey

export function useRouterLinks(router?: RouterLinksRouter): UseRouterLinksReturn {
  const candidate: unknown =
    router ?? getCurrentInstance()?.appContext.config.globalProperties['$router']
  const doc = globalThis.document
  if (!isRouter(candidate) || !doc) return { stop: () => undefined }

  const onClick = (event: MouseEvent) => {
    if (!followable(event) || !(event.target instanceof Element)) return
    const anchor = event.target.closest('a')
    const href = anchor ? inAppHref(anchor) : null
    if (!href) return
    event.preventDefault()
    void candidate.push(href)
  }

  doc.addEventListener('click', onClick)
  const stop = () => doc.removeEventListener('click', onClick)
  if (getCurrentScope()) onScopeDispose(stop)
  return { stop }
}
