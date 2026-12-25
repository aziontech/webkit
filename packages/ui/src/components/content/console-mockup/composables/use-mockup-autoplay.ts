import {
  computed,
  type ComputedRef,
  type MaybeRefOrGetter,
  onScopeDispose,
  ref,
  toValue,
  watch
} from 'vue'

import { useMediaQuery } from '../../../../composables/use-media-query'
import type { ConsoleMockupMotion } from '../console-mockup.vue'

const AUTOPLAY_ON = 4800
const AUTOPLAY_OFF = 1600

export interface MockupAutoplayProps {
  motion: ConsoleMockupMotion
  active: boolean
  hovered: boolean
}

export interface UseMockupAutoplayReturn {
  motion: ComputedRef<ConsoleMockupMotion>
  hovered: ComputedRef<boolean>
}

function useOnScreen(target: MaybeRefOrGetter<Element | null>, onChange: (on: boolean) => void) {
  let observer: globalThis.IntersectionObserver | null = null
  watch(
    () => toValue(target),
    (element) => {
      observer?.disconnect()
      if (!element || typeof globalThis.IntersectionObserver !== 'function') return
      observer = new globalThis.IntersectionObserver(
        ([entry]) => onChange(Boolean(entry?.isIntersecting)),
        { threshold: 0.25 }
      )
      observer.observe(element)
    },
    { immediate: true }
  )
  onScopeDispose(() => observer?.disconnect())
}

export function useMockupAutoplay(
  target: MaybeRefOrGetter<Element | null>,
  props: MockupAutoplayProps
): UseMockupAutoplayReturn {
  const canHover = useMediaQuery('(hover: hover)', true)
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')

  const motion = computed<ConsoleMockupMotion>(() => {
    if (reduced.value || props.motion === 'still') return 'still'
    return props.motion === 'hover' && canHover.value ? 'hover' : 'play'
  })

  const pulse = ref(false)
  const onScreen = ref(false)
  let timer: ReturnType<typeof globalThis.setTimeout> | null = null

  const halt = () => {
    if (timer) globalThis.clearTimeout(timer)
    timer = null
  }

  const beat = () => {
    pulse.value = !pulse.value
    timer = globalThis.setTimeout(beat, pulse.value ? AUTOPLAY_ON : AUTOPLAY_OFF)
  }

  const sync = () => {
    halt()
    pulse.value = false
    if (motion.value === 'play' && props.active && onScreen.value)
      timer = globalThis.setTimeout(beat, 200)
  }

  watch(() => motion.value === 'play' && props.active, sync)
  useOnScreen(target, (on) => {
    onScreen.value = on
    sync()
  })
  onScopeDispose(halt)

  const hovered = computed(
    () => ({ still: true, play: pulse.value, hover: props.hovered })[motion.value]
  )

  return { motion, hovered }
}
