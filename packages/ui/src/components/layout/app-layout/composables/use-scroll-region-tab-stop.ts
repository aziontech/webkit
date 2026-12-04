import { computed, type ComputedRef, type Ref } from 'vue'

import { useHoldsTabbable } from '../../../../composables/use-holds-tabbable'
import { useScrollOverflow } from '../../scroll-area/composables/use-scroll-overflow'

/**
 * The library's scroll-region rule (R1-F1-8, R2-A-9, as in `ScrollArea`): a panel body is a tab
 * stop only while it overflows and holds nothing `Tab` reaches, so a body that fits or holds links
 * and fields adds no empty stop in front of them (A7-R3-17).
 */
export function useScrollRegionTabStop(
  element: Ref<globalThis.HTMLElement | null>
): ComputedRef<0 | undefined> {
  const { overflowing } = useScrollOverflow({ target: element, vertical: true, horizontal: true })
  const holdsTabbable = useHoldsTabbable(element)
  return computed(() => (overflowing.value && !holdsTabbable.value ? 0 : undefined))
}
