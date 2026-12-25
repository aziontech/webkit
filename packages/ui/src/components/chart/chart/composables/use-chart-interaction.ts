import { computed, readonly, type Ref, ref } from 'vue'

import { useChartReading } from '../../../../composables/use-chart-reading'
import type { CategoryLayout, ChartRange, NormalizedSeries } from '../../lib'
import { useChartKeyboard } from './use-chart-keyboard'
import { useChartPointer } from './use-chart-pointer'

export interface UseChartInteractionOptions {
  stageEl: Readonly<Ref<HTMLElement | null>>
  activeIndex: Ref<number | null>
  range: Ref<ChartRange | null>
  count: Readonly<Ref<number>>
  vertical: Readonly<Ref<boolean>>
  direction: Readonly<Ref<'ltr' | 'rtl'>>
  hasBrush: Readonly<Ref<boolean>>
  category: () => CategoryLayout
  visibleSeries: Readonly<Ref<NormalizedSeries[]>>
  pick: (event: MouseEvent | KeyboardEvent, index: number) => void
}

export interface UseChartInteractionReturn {
  shownIndex: Readonly<Ref<number | null>>
  draft: Readonly<Ref<ChartRange | null>>
  committed: Readonly<Ref<boolean>>
  driven: Readonly<Ref<boolean>>
  focusedSeries: Readonly<Ref<string | null>>
  emphasized: Readonly<Ref<string | null>>
  setActiveIndex: (index: number | null) => void
  setEmphasized: (id: string | null) => void
}

export function useChartInteraction(
  options: UseChartInteractionOptions
): UseChartInteractionReturn {
  const { range } = options
  const shownIndex = computed(() => {
    const index = options.activeIndex.value
    return index !== null && index >= 0 && index < options.count.value ? index : null
  })
  const reading = useChartReading({
    focusEl: options.stageEl,
    model: options.activeIndex,
    hasActive: () => shownIndex.value !== null
  })
  const emphasizedId = ref<string | null>(null)
  const focusedId = ref<string | null>(null)
  const visibleId = (id: string | null): string | null =>
    options.visibleSeries.value.some((entry) => entry.id === id) ? id : null
  const emphasized = computed(() => visibleId(emphasizedId.value))
  const focusedSeries = computed(() => visibleId(focusedId.value))
  const draft = ref<ChartRange | null>(null)
  const committed = ref(false)

  function setActiveIndex(index: number | null): void {
    committed.value = false
    reading.setActive(index)
  }

  function setActiveByKey(index: number | null): void {
    committed.value = false
    reading.setActiveByKey(index)
  }

  function commitRange(span: ChartRange | null): void {
    draft.value = null
    if (!span) return
    range.value = [Math.min(span[0], span[1]), Math.max(span[0], span[1])]
    committed.value = true
  }

  const shared = { ...options, activeIndex: shownIndex, draft, commitRange }
  useChartPointer({ ...shared, setActiveIndex })
  useChartKeyboard({
    ...shared,
    setActiveIndex: setActiveByKey,
    focusedSeries,
    setFocusedSeries: (id) => {
      focusedId.value = id
      emphasizedId.value = id
    }
  })

  return {
    draft: readonly(draft),
    committed: readonly(committed),
    driven: reading.driven,
    shownIndex,
    focusedSeries,
    emphasized,
    setActiveIndex,
    setEmphasized: (id) => {
      emphasizedId.value = id
    }
  }
}
