import {
  computed,
  type MaybeRefOrGetter,
  onScopeDispose,
  readonly,
  type Ref,
  shallowRef,
  toValue,
  watch
} from 'vue'

import {
  GENERATIVE_LIMITS,
  type GenerativeCatalog,
  loadGenerativeCatalog
} from '../../../../utils/generative'
import { type GenerativeViewPlan, planGenerativeView } from '../lib/plan'

export type GenerativeViewCatalogLoad = 'ready' | 'loading' | 'error'

export interface UseGenerativeViewPlanReturn {
  plan: Readonly<Ref<GenerativeViewPlan>>
  catalogLoad: Readonly<Ref<GenerativeViewCatalogLoad>>
}

// A node sits two levels below its parent (node, children array); props and action args hold JSON
// the engine reads to 32 levels. Watching deeper would only walk a hostile tree the engine rejects.
const WATCH_DEPTH = GENERATIVE_LIMITS.depth * 2 + 36

export function useGenerativeViewPlan(
  tree: MaybeRefOrGetter<unknown>,
  catalog: MaybeRefOrGetter<GenerativeCatalog | undefined>,
  streaming: MaybeRefOrGetter<boolean>
): UseGenerativeViewPlanReturn {
  const shipped = shallowRef<GenerativeCatalog | null>(null)
  const catalogLoad = shallowRef<GenerativeViewCatalogLoad>('ready')
  const plan = shallowRef<GenerativeViewPlan>({ result: 'empty', items: [] })
  let frame = 0
  let disposed = false

  function compute(): void {
    frame = 0
    plan.value = planGenerativeView(
      toValue(tree),
      toValue(catalog) ?? shipped.value,
      toValue(streaming),
      catalogLoad.value === 'error'
    )
  }

  function schedule(): void {
    if (!toValue(streaming) || typeof requestAnimationFrame !== 'function') {
      if (frame) cancelAnimationFrame(frame)
      compute()
    } else if (!frame) frame = requestAnimationFrame(compute)
  }

  function settle(next: GenerativeViewCatalogLoad, loaded: GenerativeCatalog | null): void {
    if (disposed) return
    shipped.value = loaded
    catalogLoad.value = next
    compute()
  }

  function load(): void {
    if (toValue(catalog) || shipped.value || catalogLoad.value === 'loading') return
    catalogLoad.value = 'loading'
    loadGenerativeCatalog().then(
      (loaded) => settle('ready', loaded),
      () => settle('error', null)
    )
  }

  function refresh(): void {
    load()
    schedule()
  }

  watch(
    () => toValue(tree),
    () => {
      if (catalogLoad.value === 'error') catalogLoad.value = 'ready'
      refresh()
    },
    { deep: WATCH_DEPTH }
  )
  watch(() => [toValue(catalog), toValue(streaming)], refresh)

  load()
  compute()

  onScopeDispose(() => {
    disposed = true
    if (frame) cancelAnimationFrame(frame)
  })

  return { plan: computed(() => plan.value), catalogLoad: readonly(catalogLoad) }
}
