import { computed, type ComputedRef, type Ref } from 'vue'

import { useHoldsTabbable } from '../../../../composables/use-holds-tabbable'
import { useScrollOverflow } from '../../scroll-area/composables/use-scroll-overflow'

export function useScrollRegionTabStop(
  element: Ref<globalThis.HTMLElement | null>
): ComputedRef<0 | undefined> {
  const { overflowing } = useScrollOverflow({ target: element, vertical: true, horizontal: true })
  const holdsTabbable = useHoldsTabbable(element)
  return computed(() => (overflowing.value && !holdsTabbable.value ? 0 : undefined))
}
