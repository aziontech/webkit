import type { Ref } from 'vue'

import { useDrivenModel, type UseDrivenModelReturn } from '../use-driven-model'
import { useElementListener } from '../use-element-listener'

export interface UseChartReadingOptions<T> {
  focusEl: Readonly<Ref<HTMLElement | null>>
  model: Ref<T | null>
  hasActive: () => boolean
}

export interface UseChartReadingReturn<T> {
  driven: UseDrivenModelReturn<T>['driven']
  setActive: (next: T | null) => void
  setActiveByKey: (next: T | null) => void
  clearActive: () => boolean
}

export function useChartReading<T extends string | number>(
  options: UseChartReadingOptions<T>
): UseChartReadingReturn<T> {
  const { focusEl, hasActive } = options
  const { driven, setValue } = useDrivenModel(options.model)
  let keyed = false

  function setActive(next: T | null): void {
    keyed = false
    setValue(next)
  }

  function setActiveByKey(next: T | null): void {
    setValue(next)
    keyed = true
  }

  function clearActive(): boolean {
    if (!hasActive()) return false
    setActive(null)
    return true
  }

  useElementListener(focusEl, 'focusout', (event) => {
    if (event.relatedTarget instanceof Node && focusEl.value?.contains(event.relatedTarget)) return
    if (keyed && driven.value) setValue(null)
    keyed = false
  })

  return { driven, setActive, setActiveByKey, clearActive }
}
