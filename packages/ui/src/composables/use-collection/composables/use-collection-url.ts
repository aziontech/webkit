import {
  type ComputedRef,
  getCurrentInstance,
  hasInjectionContext,
  inject,
  onScopeDispose,
  ssrContextKey,
  watch
} from 'vue'

import { basePreferences, resolveUrl } from '../lib/config'
import { emptyQuery } from '../lib/property-filter'
import type { CollectionState } from '../lib/state'
import type { CollectionColumn, UseCollectionOptions } from '../lib/types'
import { readsOnlyInBrowser, readUrlState, writeUrlState } from '../lib/url'
import { whenMounted } from '../lib/when-mounted'

const sameParams = (params: URLSearchParams): string =>
  [...params]
    .map(([key, value]) => `${key}=${value}`)
    .sort()
    .join('&')

const sharesServerHtml = (): boolean =>
  getCurrentInstance()?.vnode.el != null ||
  (hasInjectionContext() && inject(ssrContextKey, null) !== null)

export function useCollectionUrl<T extends object, C extends CollectionColumn>(
  options: UseCollectionOptions<T, C>,
  s: CollectionState<T>,
  pageSize: ComputedRef<number>,
  loadStored: (fromUrl: number | undefined) => void
): void {
  const { paginated, filteringText, query, sorting, page, storedPreferences } = s
  const url = resolveUrl(options.url as UseCollectionOptions<object>['url'])
  if (!url) return whenMounted(() => loadStored(undefined))
  const read = () => readUrlState(url.adapter.read(), url.prefix)
  let applyingUrl = false
  let written: string | null = null
  const applyUrl = (): void => {
    const state = read()
    applyingUrl = true
    filteringText.value = state.filteringText ?? options.filtering?.defaultText ?? ''
    s.debouncedText.value = filteringText.value
    query.value = state.query ?? options.propertyFiltering?.defaultQuery ?? emptyQuery()
    sorting.value = state.sorting ?? options.sorting?.defaultState ?? []
    if (state.pageSize !== undefined)
      storedPreferences.value = { ...storedPreferences.value, pageSize: state.pageSize }
    page.value = state.page ?? 1
    applyingUrl = false
    written = sameParams(url.adapter.read())
  }
  const applyOnMount = sharesServerHtml() && readsOnlyInBrowser(url.adapter)
  if (!applyOnMount) applyUrl()
  whenMounted(() => {
    if (applyOnMount) applyUrl()
    loadStored(read().pageSize)
  })

  watch(
    [filteringText, query, sorting, page, pageSize],
    () => {
      if (applyingUrl) return
      const next = writeUrlState(
        url.adapter.read(),
        {
          filteringText: filteringText.value,
          query: query.value,
          sorting: sorting.value,
          page: page.value,
          pageSize: paginated ? pageSize.value : 0
        },
        { pageSize: paginated ? basePreferences(options).pageSize : 0 },
        url.prefix
      )
      written = sameParams(next)
      url.adapter.write(next)
    },
    { deep: true }
  )
  const onUrlChange = (): void => {
    if (written !== null && sameParams(url.adapter.read()) === written) return
    applyUrl()
  }
  const stop = url.adapter.subscribe?.(onUrlChange)
  if (stop) onScopeDispose(stop)
}
