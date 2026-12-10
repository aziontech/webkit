import { useResizeObserver } from '@vueuse/core'
import {
  computed,
  type ComputedRef,
  type MaybeRefOrGetter,
  nextTick,
  onScopeDispose,
  type Ref,
  ref,
  shallowRef,
  toValue,
  watch
} from 'vue'

import { extentOf, type MapPath, routeEdges } from '../lib/edge-route'
import type { MapEdge } from '../lib/map-tree'

const ZOOM_STEP = 0.1
const ZOOM_MIN = 0.2
const ZOOM_MAX = 1.5
const FIT_MIN = 0.8
const WIDE_ROW = 64

export interface UseFlowDiagramPathsReturn {
  /** The measured connections. */
  paths: ComputedRef<MapPath[]>
  /** Natural size of the map, before zoom. */
  size: ComputedRef<{ width: number; height: number }>
  /** Size of the map with the nodes people moved, before zoom. */
  extent: ComputedRef<{ width: number; height: number }>
  /** Zoom factor of the map. */
  zoom: ComputedRef<number>
  /** Whether the diagram is laid out top to bottom, without drawn connections. */
  stacked: ComputedRef<boolean>
  /** Whether the diagram is laid out as a row of columns. */
  row: ComputedRef<boolean>
  /** Whether the map is larger than its box and scrolls. */
  overflowing: ComputedRef<boolean>
  /** Whether the first measure has landed. */
  ready: ComputedRef<boolean>
  /** Zooms in (1) or out (-1) by one step. */
  zoomBy: (direction: 1 | -1) => void
  /** Zooms so the whole map fits its box. */
  fit: () => void
  /** Measures the connections again on the next frame. */
  refresh: () => void
}

const clamp = (value: number, min: number): number => Math.min(ZOOM_MAX, Math.max(min, value))

const roomOf = (viewport: HTMLElement): number => {
  const style = getComputedStyle(viewport)
  return (
    viewport.clientWidth -
    Number.parseFloat(style.paddingInlineStart) -
    Number.parseFloat(style.paddingInlineEnd)
  )
}

const overflows = (viewport: HTMLElement | null): boolean =>
  Boolean(
    viewport &&
    (viewport.scrollWidth > viewport.clientWidth + 1 ||
      viewport.scrollHeight > viewport.clientHeight + 1)
  )

const coarsePointer = (): boolean => globalThis.matchMedia?.('(pointer: coarse)').matches === true

const fitZoom = (
  viewport: HTMLElement | null,
  width: number,
  stacked: boolean,
  min: number
): number | null => {
  if (!viewport || !width) return null
  return stacked || coarsePointer() ? 1 : clamp(Math.min(1, roomOf(viewport) / width), min)
}

type FlowDiagramLayout = 'horizontal' | 'vertical' | 'responsive'

const fitsRow = (root: HTMLElement, viewport: HTMLElement, canvas: HTMLElement): boolean => {
  root.setAttribute('data-row', '')
  root.removeAttribute('data-stacked')
  const room = roomOf(viewport)
  const rem = Number.parseFloat(getComputedStyle(root).fontSize) || 16
  return canvas.offsetWidth * FIT_MIN <= room + 1 || room >= WIDE_ROW * rem
}

const useRowFit = (
  rootEl: Ref<HTMLElement | null>,
  viewportEl: Ref<HTMLElement | null>,
  orientation: MaybeRefOrGetter<FlowDiagramLayout>
) => {
  const fits = ref(false)
  const row = computed(() => {
    const mode = toValue(orientation)
    return mode === 'horizontal' || (mode === 'responsive' && fits.value)
  })
  const probe = (canvas: HTMLElement): void => {
    const root = rootEl.value
    const viewport = viewportEl.value
    if (!root || !viewport || toValue(orientation) !== 'responsive') return
    fits.value = fitsRow(root, viewport, canvas)
    root.toggleAttribute('data-row', row.value)
    root.toggleAttribute('data-stacked', !row.value)
  }
  return { row, stacked: computed(() => !row.value), probe }
}

const useFrame = (run: () => void): (() => void) => {
  let pending = 0
  onScopeDispose(() => {
    if (pending) globalThis.cancelAnimationFrame(pending)
  })
  return () => {
    globalThis.cancelAnimationFrame(pending)
    pending = globalThis.requestAnimationFrame(run)
  }
}

export const useFlowDiagramPaths = (
  rootEl: Ref<HTMLElement | null>,
  viewportEl: Ref<HTMLElement | null>,
  canvasEl: Ref<HTMLElement | null>,
  edges: MaybeRefOrGetter<MapEdge[]>,
  orientation: MaybeRefOrGetter<FlowDiagramLayout>,
  moving: MaybeRefOrGetter<boolean> = false
): UseFlowDiagramPathsReturn => {
  const paths = shallowRef<MapPath[]>([])
  const size = shallowRef({ width: 0, height: 0 })
  const extent = shallowRef({ width: 0, height: 0 })
  const zoom = ref(1)
  const manual = ref(false)
  const fitMin = ref(FIT_MIN)
  const overflowing = ref(false)
  const { row, stacked, probe } = useRowFit(rootEl, viewportEl, orientation)
  const ready = ref(false)

  const fitTo = (min: number): void => {
    const next = fitZoom(viewportEl.value, extent.value.width, stacked.value, min)
    if (next !== null) zoom.value = next
  }

  const measure = (): void => {
    const canvas = canvasEl.value
    if (!canvas) return
    probe(canvas)
    size.value = { width: canvas.offsetWidth, height: canvas.offsetHeight }
    paths.value = stacked.value ? [] : routeEdges(canvas, toValue(edges))
    extent.value = stacked.value ? size.value : extentOf(canvas)
    if (!manual.value && !toValue(moving)) fitTo(fitMin.value)
    overflowing.value = overflows(viewportEl.value)
    ready.value = true
  }

  const schedule = useFrame(measure)
  useResizeObserver([viewportEl, canvasEl], schedule)
  watch(
    () => [toValue(edges), toValue(orientation)],
    () => void nextTick(schedule)
  )

  return {
    paths: computed(() => paths.value),
    size: computed(() => size.value),
    extent: computed(() => extent.value),
    zoom: computed(() => zoom.value),
    stacked,
    row,
    overflowing: computed(() => overflowing.value),
    ready: computed(() => ready.value),
    zoomBy: (direction) => {
      manual.value = true
      zoom.value = clamp(Math.round((zoom.value + direction * ZOOM_STEP) * 10) / 10, ZOOM_MIN)
    },
    fit: () => {
      manual.value = false
      fitMin.value = ZOOM_MIN
      fitTo(ZOOM_MIN)
    },
    refresh: schedule
  }
}
