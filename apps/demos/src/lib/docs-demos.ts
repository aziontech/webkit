import index from '@aziontech/ui/catalog/demos.json'
import type { RouteLocationNormalizedLoaded } from 'vue-router'

const DOCS_DEMOS_PAGE = '/product-ui/demos'

export const servedByDocs = import.meta.env.BASE_URL !== '/'

export function flowOf(route: RouteLocationNormalizedLoaded): string | undefined {
  const path = route.matched.at(-1)?.path
  return index.routes.find((entry) => entry.path === path)?.flow
}

export const docsDemosHref = (flow?: string) =>
  flow ? `${DOCS_DEMOS_PAGE}#flow-${flow}` : DOCS_DEMOS_PAGE
