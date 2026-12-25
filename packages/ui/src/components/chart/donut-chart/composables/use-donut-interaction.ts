import { useEventListener } from '@vueuse/core'
import { computed, type Ref } from 'vue'

import { useChartReading } from '../../../../composables/use-chart-reading'
import { logicalArrowKey } from '../../../../composables/use-direction'
import { useElementListener } from '../../../../composables/use-element-listener'
import { STEP_BACKWARD, STEP_FORWARD, stepIndex } from '../../lib'
import type { DonutSlice } from '../lib/donut-slices'

export interface UseDonutInteractionOptions {
  ringEl: Readonly<Ref<HTMLElement | null>>
  activeIndex: Ref<number | null>
  slices: Readonly<Ref<DonutSlice[]>>
  direction: Readonly<Ref<'ltr' | 'rtl'>>
  pick: (event: MouseEvent | KeyboardEvent, slice: DonutSlice) => void
}

export interface UseDonutInteractionReturn {
  driven: Readonly<Ref<boolean>>
  shownIndex: Readonly<Ref<number | null>>
  setActive: (index: number | null) => void
  onPointerleave: (event: PointerEvent) => void
}

export function useDonutInteraction(
  options: UseDonutInteractionOptions
): UseDonutInteractionReturn {
  const { ringEl, slices } = options
  const shownIndex = computed(() => {
    const index = options.activeIndex.value
    return index !== null && slices.value[index] ? index : null
  })
  const { driven, setActive, setActiveByKey, clearActive } = useChartReading({
    focusEl: ringEl,
    model: options.activeIndex,
    hasActive: () => shownIndex.value !== null
  })
  let touched = false

  const pickAt = (event: MouseEvent | KeyboardEvent, index: number | null): void => {
    const slice = index === null ? undefined : slices.value[index]
    if (slice) options.pick(event, slice)
  }

  function onClick(event: MouseEvent): void {
    const mark = event.target instanceof Element ? event.target.closest('[data-series]') : null
    const id = mark?.getAttribute('data-series')
    const index = slices.value.findIndex((slice) => slice.id === id)
    pickAt(event, index === -1 ? shownIndex.value : index)
  }

  function onKeydown(event: KeyboardEvent): void {
    const last = slices.value.length - 1
    if (last < 0) return
    const key = logicalArrowKey(event.key, options.direction.value)
    const target = stepIndex(key, shownIndex.value, last, STEP_FORWARD, STEP_BACKWARD)
    if (target !== undefined) setActiveByKey(target)
    else if (event.key === 'Enter' || event.key === ' ') pickAt(event, shownIndex.value)
    else if (event.key !== 'Escape' || !clearActive()) return
    event.preventDefault()
  }

  function onPressOutside(event: PointerEvent): void {
    if (!touched) return
    if (event.target instanceof Node && ringEl.value?.contains(event.target)) return
    touched = false
    setActive(null)
  }

  function onPointerleave(event: PointerEvent): void {
    touched = event.pointerType === 'touch'
    if (!touched) setActive(null)
  }

  useElementListener(ringEl, 'keydown', onKeydown)
  useElementListener(ringEl, 'click', onClick)
  useEventListener(globalThis.document, 'pointerdown', onPressOutside, { capture: true })

  return { driven, shownIndex, setActive, onPointerleave }
}
