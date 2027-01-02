import { computed, type MaybeRefOrGetter, toValue, type WritableComputedRef } from 'vue'
import type { RouteLocationNormalized, RouteLocationRaw } from 'vue-router'
import { useRoute, useRouter } from 'vue-router'

const tabRouteName = (name: string, tabs: readonly string[], tab: string) =>
  tab === tabs[0] ? name : `${name}-${tab}`

export function tabQueryRedirect(tabs: readonly string[], siblingTabs: readonly string[] = []) {
  return (to: RouteLocationNormalized): RouteLocationRaw | undefined => {
    const asked = to.query.tab
    if (typeof asked !== 'string') return undefined
    const { tab: _tab, ...query } = to.query
    const base = to.path.replace(/\/$/, '')
    const known = [...tabs.slice(1), ...siblingTabs].includes(asked)
    const path = known ? `${base}/${asked}` : base
    return { path, query, hash: to.hash, replace: true }
  }
}

export function useTabRoute<T extends string>(
  name: MaybeRefOrGetter<string>,
  tabs: readonly T[]
): WritableComputedRef<T> {
  const route = useRoute()
  const router = useRouter()
  return computed<T>({
    get: () => tabs.find((tab) => tab === route.meta.tab) ?? (tabs[0] as T),
    set: (tab) => {
      void router.push({ name: tabRouteName(toValue(name), tabs, tab), params: route.params })
    }
  })
}
