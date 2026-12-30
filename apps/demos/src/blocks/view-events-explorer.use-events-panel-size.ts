import type { DockedPanelSizes } from '@aziontech/ui/docked-panel'
import { computed, type ComputedRef, type Ref } from 'vue'

import type { EventsPanelDock } from './view-events-explorer-events-panel.vue'

const startHeight = 440
const chartRoom = 124
const chartMinHeight = 520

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
}

/** The height of the panel, with and without the chart. */
export interface UseEventsPanelSizeReturn {
  /** Lengths for the `DockedPanel`; the height follows the chart. */
  sizes: ComputedRef<DockedPanelSizes>
  /** Whether the chart shows; undefined leaves it to the explorer. */
  chartShown: ComputedRef<boolean | undefined>
  /** Keeps the length the reader sets, apart for each side and for the chart. */
  resize: (next: DockedPanelSizes) => void
}

export function useEventsPanelSize(options: EventsPanelSizeOptions): UseEventsPanelSizeReturn {
  const { dock, chartOpen, fullScreen, maxSize } = options

  const atBottom = computed(() => (dock.value.side ?? 'bottom') === 'bottom')
  const withChart = computed(() => chartOpen.value ?? (maxSize() ?? 0) >= chartMinHeight)

  const plainHeight = computed(() => {
    const { sizes, chartHeight } = dock.value
    return sizes?.bottom ?? (chartHeight ? chartHeight - chartRoom : startHeight)
  })

  const sizes = computed<DockedPanelSizes>(() => ({
    ...dock.value.sizes,
    bottom: withChart.value
      ? (dock.value.chartHeight ?? plainHeight.value + chartRoom)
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

  return { sizes, chartShown, resize }
}
