import {
  computed,
  type MaybeRefOrGetter,
  onScopeDispose,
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

const WATCH_DEPTH = GENERATIVE_LIMITS.depth * 2 + 36

export function useGenerativeViewPlan(
  tree: MaybeRefOrGetter<unknown>,
  catalog: MaybeRefOrGetter<GenerativeCatalog | undefined>,
  streaming: MaybeRefOrGetter<boolean>
): UseGenerativeViewPlanReturn {
  const shipped = shallowRef<GenerativeCatalog | null>(null)
  const load = shallowRef<GenerativeViewCatalogLoad>('ready')
  const catalogLoad = computed<GenerativeViewCatalogLoad>(() =>
    toValue(catalog) ? 'ready' : load.value
  )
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

  function settle(loaded: GenerativeCatalog | null): void {
    if (disposed) return
    shipped.value = loaded
    load.value = loaded ? 'ready' : 'error'
    compute()
  }

  function loadShipped(): void {
    if (toValue(catalog) || shipped.value || load.value === 'loading') return
    load.value = 'loading'
    loadGenerativeCatalog().then(settle, () => settle(null))
  }

  function refresh(): void {
    loadShipped()
    schedule()
  }

  watch(
    () => toValue(tree),
    () => {
      if (load.value === 'error') load.value = 'ready'
      refresh()
    },
    { deep: WATCH_DEPTH }
  )
  watch(() => [toValue(catalog), toValue(streaming)], refresh)

  loadShipped()
  compute()

  onScopeDispose(() => {
    disposed = true
    if (frame) cancelAnimationFrame(frame)
  })

  return { plan: computed(() => plan.value), catalogLoad }
}
