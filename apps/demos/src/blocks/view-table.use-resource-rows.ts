import { computed, type ComputedRef, type Ref, watch } from 'vue'

import { useSample } from './view-table.use-sample'

export interface UseResourceRowsOptions<TRow> {
  /** The rows on screen, reset each time rows arrive. */
  items: Ref<TRow[]>
  /** The rows the app passed; left out, the sample rows stand in. */
  resources: () => TRow[] | undefined
  /** The app loads or failed the rows itself, so no sample stands in. */
  controlled: () => boolean
  /** A request of the app is in flight. */
  loading: () => boolean
}

export interface UseResourceRowsReturn<TRow> {
  /** The rows as they arrived. */
  source: ComputedRef<TRow[]>
  /** The rows are on their way. */
  waiting: ComputedRef<boolean>
}

export function useResourceRows<TRow>(
  options: UseResourceRowsOptions<TRow>
): UseResourceRowsReturn<TRow> {
  const { sample, pending } = useSample(
    () => !options.resources() && !options.controlled() && !options.loading()
  )
  const waiting = computed(() => options.loading() || pending.value)
  const source = computed<TRow[]>(
    () => options.resources() ?? ((sample.value?.sampleResources ?? []) as TRow[])
  )
  watch(
    source,
    (next) => {
      options.items.value = [...next]
    },
    { immediate: true }
  )
  return { source, waiting }
}
