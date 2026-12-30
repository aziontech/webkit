import type { DockedPanelSide, DockedPanelSizes } from '@aziontech/ui/docked-panel'
import { computed, type ComputedRef, type Ref } from 'vue'

import type { EventsPanelDock } from './view-events-explorer-events-panel.vue'

const startHeight = 440
const chartRoom = 124
const chartMinHeight = 520
const minHeight = 300
const minHeightWithChart = 440

const lengthOf = (value: unknown) =>
  typeof value === 'number' && Number.isFinite(value) ? value : undefined

/** What decides the height of the Events panel. */
export interface EventsPanelSizeOptions {
  /** Where the reader keeps the panel. */
  dock: Ref<EventsPanelDock>
  /** The reader's choice for the chart; undefined until they make one. */
  chartOpen: Ref<boolean | undefined>
  /** The panel covers the console. */
  fullScreen: Readonly<Ref<boolean>>
  /** Largest length the console leaves for the panel; null while it is a drawer. */
  maxSize: () => number | null
  /** Height that shows two whole rows of the log, measured; 0 while unknown. */
  rowsHeight: Readonly<Ref<number>>
}

/** The height of the panel, with and without the chart. */
export interface UseEventsPanelSizeReturn {
  /** Where the panel sits: at the bottom unless the reader moved it. */
  side: ComputedRef<DockedPanelSide>
  /** Lengths for the `DockedPanel`; the height follows the chart. */
  sizes: ComputedRef<DockedPanelSizes>
  /** The least height at the bottom, with and without the chart: two whole rows always show. */
  minSizes: ComputedRef<DockedPanelSizes>
  /** Whether the chart shows; undefined leaves it to the explorer. */
  chartShown: ComputedRef<boolean | undefined>
  /** Keeps the length the reader sets, apart for each side and for the chart. */
  resize: (next: DockedPanelSizes) => void
}

export function useEventsPanelSize(options: EventsPanelSizeOptions): UseEventsPanelSizeReturn {
  const { dock, chartOpen, fullScreen, maxSize, rowsHeight } = options

  const side = computed<DockedPanelSide>(() => (dock.value.side === 'end' ? 'end' : 'bottom'))
  const atBottom = computed(() => side.value === 'bottom')
  const withChart = computed(() => chartOpen.value ?? (maxSize() ?? 0) >= chartMinHeight)

  const minSizes = computed<DockedPanelSizes>(() => ({
    bottom: Math.max(withChart.value ? minHeightWithChart : minHeight, rowsHeight.value)
  }))

  const chartHeight = computed(() => lengthOf(dock.value.chartHeight))
  const plainHeight = computed(
    () =>
      lengthOf(dock.value.sizes?.bottom) ??
      (chartHeight.value === undefined ? startHeight : chartHeight.value - chartRoom)
  )

  const sizes = computed<DockedPanelSizes>(() => ({
    ...dock.value.sizes,
    bottom: withChart.value
      ? (chartHeight.value ?? plainHeight.value + chartRoom)
      : plainHeight.value
  }))

  const chartShown = computed(() =>
    atBottom.value && !fullScreen.value && maxSize() !== null ? withChart.value : chartOpen.value
  )

  const resize = ({ end, bottom }: DockedPanelSizes) => {
    const kept = dock.value.sizes
    if (!atBottom.value) dock.value = { ...dock.value, sizes: { ...kept, end } }
    else if (withChart.value) dock.value = { ...dock.value, chartHeight: bottom }
    else dock.value = { ...dock.value, sizes: { ...kept, bottom } }
  }

  return { side, sizes, minSizes, chartShown, resize }
}
