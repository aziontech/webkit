import { computed, type ComputedRef, onMounted, onScopeDispose, type Ref, ref, watch } from 'vue'

const logMinWidth = 480
const documentMinWidth = 348
const fieldsPanelWidth = 268
const chartMinHeight = 420
const paneMinHeight = 480

/** The panes of the explorer and the widths that fold them. */
export interface UseEventsExplorerLayoutReturn {
  /** The fields panel fits beside the log. */
  showFieldsPanel: ComputedRef<boolean>
  /** The document fits beside the log. */
  isWide: ComputedRef<boolean>
  /** The log has room for its events only: the other fields fold into each row. */
  isNarrow: ComputedRef<boolean>
  /** The page is a phone or as low as one: the whole explorer scrolls as one page, with no scroll area inside. */
  isPage: ComputedRef<boolean>
  /** The explorer is too low for the chart: the numbers take one line. */
  isShort: ComputedRef<boolean>
}

/** The panel widths the layout reads and clamps. */
export interface EventsExplorerPanes {
  /** The fields panel is open. */
  fieldsOpen: Ref<boolean>
  /** Width of the fields panel. */
  fieldsWidth: Ref<number>
  /** Width of the document pane. */
  documentWidth: Ref<number>
  /** The whole explorer; its own height never follows its content. */
  rootEl: Ref<HTMLElement | null>
  /** The element whose width decides the layout. */
  explorerEl: Ref<HTMLElement | null>
  /** The explorer sits in a panel: the fields panel gives its room to an open document. */
  contained: () => boolean
  /** An event is open. */
  documentOpen: () => boolean
}

export const defaultFieldsWidth = fieldsPanelWidth

export function useEventsExplorerLayout(panes: EventsExplorerPanes): UseEventsExplorerLayoutReturn {
  const { fieldsOpen, fieldsWidth, documentWidth, rootEl, explorerEl, contained, documentOpen } =
    panes
  const explorerWidth = ref(0)
  const explorerHeight = ref(0)
  const rootHeight = ref(0)
  let explorerObserver: ResizeObserver | null = null

  const holds = (width: number) => explorerWidth.value === 0 || explorerWidth.value >= width

  const showFieldsPanel = computed(() =>
    holds(fieldsPanelWidth + logMinWidth + (contained() && documentOpen() ? documentMinWidth : 0))
  )

  const isWide = computed(() =>
    holds((contained() ? 0 : fieldsPanelWidth) + logMinWidth + documentMinWidth)
  )

  const isNarrow = computed(() => !holds(logMinWidth))

  const isLow = computed(() => rootHeight.value > 0 && rootHeight.value < paneMinHeight)

  const isPage = computed(() => !contained() && (isNarrow.value || isLow.value))

  const isShort = computed(
    () => !isPage.value && explorerHeight.value > 0 && explorerHeight.value < chartMinHeight
  )

  onMounted(() => {
    if (!explorerEl.value) return
    explorerWidth.value = explorerEl.value.offsetWidth
    explorerHeight.value = explorerEl.value.offsetHeight
    rootHeight.value = rootEl.value?.offsetHeight ?? 0
    explorerObserver = new ResizeObserver((entries) => {
      for (const { target, contentRect } of entries) {
        if (!contentRect.width) continue
        if (target === rootEl.value) {
          rootHeight.value = contentRect.height
          continue
        }
        explorerWidth.value = contentRect.width
        explorerHeight.value = contentRect.height
      }
    })
    explorerObserver.observe(explorerEl.value)
    if (rootEl.value) explorerObserver.observe(rootEl.value)
  })

  const documentMaxWidth = computed(() => {
    if (explorerWidth.value === 0) return Infinity
    const fieldsUsed = showFieldsPanel.value && fieldsOpen.value ? fieldsWidth.value : 0
    return Math.max(documentMinWidth, explorerWidth.value - fieldsUsed - logMinWidth)
  })

  watch(
    [documentMaxWidth, documentWidth],
    ([max, width]) => {
      if (width > max) documentWidth.value = max
    },
    { flush: 'sync' }
  )

  onScopeDispose(() => {
    explorerObserver?.disconnect()
  })

  return { showFieldsPanel, isWide, isNarrow, isPage, isShort }
}
