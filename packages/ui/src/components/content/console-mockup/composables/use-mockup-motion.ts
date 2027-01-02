import { computed, type ComputedRef, inject } from 'vue'

import { useMediaQuery } from '../../../../composables/use-media-query'
import { ConsoleMockupInjectionKey } from '../injection-key'

export interface UseMockupMotionReturn {
  still: ComputedRef<boolean>
  hoverable: ComputedRef<boolean>
}

export function useMockupMotion(): UseMockupMotionReturn {
  const context = inject(ConsoleMockupInjectionKey, null)
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const canHover = useMediaQuery('(hover: hover)', true)

  const still = computed(() => reduced.value || context?.motion.value === 'still')
  const hoverable = computed(
    () => canHover.value || (context !== null && context.motion.value !== 'hover')
  )

  return { still, hoverable }
}
