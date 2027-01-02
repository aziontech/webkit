import { type MaybeRefOrGetter, toValue, watch } from 'vue'

import type { PopoverSide } from '../injection-key'

export interface UsePopoverSidesReturn {
  side: () => PopoverSide | 'auto'
  autoSides: PopoverSide[]
}

const sidesFor = (side: PopoverSide | 'auto'): PopoverSide[] => {
  if (side === 'start') return ['start', 'end', 'bottom', 'top']
  if (side === 'end') return ['end', 'start', 'bottom', 'top']
  return ['bottom', 'top']
}

export function usePopoverSides(
  requested: MaybeRefOrGetter<PopoverSide | 'auto'>
): UsePopoverSidesReturn {
  const autoSides = sidesFor(toValue(requested))
  watch(
    () => toValue(requested),
    (next) => autoSides.splice(0, autoSides.length, ...sidesFor(next))
  )
  return {
    side: () => {
      const next = toValue(requested)
      return next === 'start' || next === 'end' ? 'auto' : next
    },
    autoSides
  }
}
