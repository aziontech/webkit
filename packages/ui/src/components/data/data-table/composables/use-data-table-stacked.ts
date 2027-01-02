import { computed, type ComputedRef, type Ref, ref, watch } from 'vue'

import { useDataTableWidth } from './use-data-table-width'

const STACK_FALLBACK_WIDTH = 552

export function useDataTableStacked(
  stackable: () => boolean,
  rootEl: Ref<HTMLElement | null>
): ComputedRef<boolean> {
  const stackWidth = ref<number>(STACK_FALLBACK_WIDTH)
  const width = useDataTableWidth(rootEl)
  watch(
    () => stackable() && width.value > 0,
    (measured) => {
      if (!rootEl.value || !measured) return
      const style = globalThis.getComputedStyle(rootEl.value)
      const token = Number.parseFloat(style.getPropertyValue('--container-lg'))
      if (Number.isFinite(token) && token > 0) stackWidth.value = token
    },
    { flush: 'sync' }
  )
  return computed(() => stackable() && width.value > 0 && width.value < stackWidth.value)
}
