import { useEventListener } from '@vueuse/core'
import { type Ref, ref } from 'vue'

import { useElementListener } from '../../../../composables/use-element-listener'
import type { CategoryLayout, ChartRange } from '../../lib'

export interface UseChartPointerOptions {
  stageEl: Readonly<Ref<HTMLElement | null>>
  draft: Ref<ChartRange | null>
  activeIndex: Readonly<Ref<number | null>>
  count: Readonly<Ref<number>>
  vertical: Readonly<Ref<boolean>>
  category: () => CategoryLayout
  hasBrush: Readonly<Ref<boolean>>
  setActiveIndex: (index: number | null) => void
  commitRange: (span: ChartRange | null) => void
  pick: (event: MouseEvent, index: number) => void
}

const isTouch = (event: MouseEvent): boolean =>
  event instanceof globalThis.PointerEvent &&
  (event.pointerType === 'touch' || event.pointerType === 'pen')

function indexAt(options: UseChartPointerOptions, event: MouseEvent): number | null {
  const stage = options.stageEl.value
  if (!stage || !options.count.value) return null
  const rect = stage.getBoundingClientRect()
  const offset = options.vertical.value ? event.clientX - rect.left : event.clientY - rect.top
  return options.category().indexAt(offset)
}

function capture(options: UseChartPointerOptions, event: PointerEvent): void {
  try {
    options.stageEl.value?.setPointerCapture?.(event.pointerId)
  } catch {
    return
  }
}

function startBrush(options: UseChartPointerOptions, event: PointerEvent): void {
  if (!options.hasBrush.value || event.button !== 0) return
  const index = indexAt(options, event)
  if (index === null) return
  options.draft.value = [index, index]
  options.setActiveIndex(index)
  capture(options, event)
}

export function useChartPointer(options: UseChartPointerOptions): void {
  const { stageEl, draft, setActiveIndex } = options
  const touchActive = ref(false)
  // A finger starts a span only once it crosses into another category, so a tap reads a point
  // and never selects; a mouse press starts one at once (a click selects its bucket, as Enter
  // does). A span that moved swallows the click that follows it: a drag is not a point-click.
  let touchFrom: number | null = null
  let swallowClick = false

  useElementListener(stageEl, 'pointerdown', (event) => {
    swallowClick = false
    touchFrom = null
    if (isTouch(event)) {
      const index = indexAt(options, event)
      if (index === null) return
      touchActive.value = true
      setActiveIndex(index)
      if (options.hasBrush.value && event.button === 0) touchFrom = index
      return
    }
    startBrush(options, event)
  })
  useElementListener(stageEl, 'pointermove', (event) => {
    const index = indexAt(options, event)
    if (index === null) return
    if (!draft.value && touchFrom !== null && index !== touchFrom) {
      draft.value = [touchFrom, index]
      capture(options, event)
    } else if (draft.value) draft.value = [draft.value[0], index]
    setActiveIndex(index)
  })
  useElementListener(stageEl, 'pointerup', () => {
    touchFrom = null
    if (!draft.value) return
    swallowClick = draft.value[0] !== draft.value[1]
    options.commitRange(draft.value)
  })
  useElementListener(stageEl, 'pointercancel', () => {
    touchFrom = null
    draft.value = null
  })
  useElementListener(stageEl, 'pointerleave', (event) => {
    if (!isTouch(event) && !draft.value) setActiveIndex(null)
  })
  useEventListener(globalThis.document, 'pointerdown', (event: PointerEvent) => {
    if (!touchActive.value || stageEl.value?.contains(event.target as Node)) return
    touchActive.value = false
    if (!draft.value) setActiveIndex(null)
  })
  useElementListener(stageEl, 'click', (event) => {
    if (swallowClick) {
      swallowClick = false
      return
    }
    const index = options.activeIndex.value ?? (isTouch(event) ? indexAt(options, event) : null)
    if (index !== null) options.pick(event, index)
  })
}
