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

import {
  extentOf,
  type MapBox,
  mapBoxesOf,
  type MapExtent,
  type MapPath,
  routeEdges
} from '../lib/edge-route'
import type { MapEdge } from '../lib/map-tree'

const ZOOM_MIN = 0.2
const ZOOM_MAX = 1.5
const FIT_MIN = 0.8
const WIDE_ROW = 64

export interface UseFlowDiagramPathsReturn {
  /** The measured connections. */
  paths: ComputedRef<MapPath[]>
  /** Natural size of the map, before zoom. */
  size: ComputedRef<{ width: number; height: number }>
  /** Where each node, lane and frame sits on the map, before zoom. */
  boxes: ComputedRef<MapBox[]>
  /** Size of the map with the nodes people moved, before zoom. */
  extent: ComputedRef<MapExtent>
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
  /** Sets the zoom factor, kept between 20% and 150%. */
  zoomTo: (next: number) => void
  /** Zooms so the whole map fits its box. */
  fit: () => void
  /** Measures the connections again on the next frame. */
  refresh: () => void
}

const clamp = (value: number, min: number): number => Math.min(ZOOM_MAX, Math.max(min, value))

const paddingOf = (el: Element | null, block: boolean): number => {
  if (!el) return 0
  const style = getComputedStyle(el)
  return block
    ? Number.parseFloat(style.paddingBlockStart) + Number.parseFloat(style.paddingBlockEnd)
    : Number.parseFloat(style.paddingInlineStart) + Number.parseFloat(style.paddingInlineEnd)
}

const roomOf = (viewport: HTMLElement, block = false): number =>
  (block ? viewport.clientHeight : viewport.clientWidth) -
  paddingOf(viewport, block) -
  paddingOf(viewport.firstElementChild, block)

const overflows = (
  viewport: HTMLElement | null,
  extent: { width: number; height: number },
  zoom: number
): boolean =>
  Boolean(
    viewport &&
    (extent.width * zoom > roomOf(viewport) + 1 ||
      extent.height * zoom > roomOf(viewport, true) + 1)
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

interface Layout {
  paths: MapPath[]
  size: { width: number; height: number }
  extent: MapExtent
  boxes: MapBox[]
}

const EMPTY: Layout = {
  paths: [],
  size: { width: 0, height: 0 },
  extent: { x: 0, y: 0, width: 0, height: 0, shiftX: 0, shiftY: 0 },
  boxes: []
}

const layoutOf = (
  canvas: HTMLElement,
  edges: MapEdge[],
  stacked: boolean,
  held: MapExtent | null
): Layout => {
  const size = { width: canvas.offsetWidth, height: canvas.offsetHeight }
  if (stacked) return { paths: [], size, extent: { ...EMPTY.extent, ...size }, boxes: [] }
  return {
    paths: routeEdges(canvas, edges),
    size,
    extent: extentOf(canvas, held),
    boxes: mapBoxesOf(canvas)
  }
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
  const layout = shallowRef<Layout>(EMPTY)
  const zoom = ref(1)
  const manual = ref(false)
  const fitMin = ref(FIT_MIN)
  const overflowing = ref(false)
  const { row, stacked, probe } = useRowFit(rootEl, viewportEl, orientation)
  const ready = ref(false)

  const fitTo = (min: number): void => {
    const next = fitZoom(viewportEl.value, layout.value.extent.width, stacked.value, min)
    if (next !== null) zoom.value = next
  }

  const measure = (): void => {
    const canvas = canvasEl.value
    if (!canvas) return
    probe(canvas)
    const held = toValue(moving) ? layout.value.extent : null
    layout.value = layoutOf(canvas, toValue(edges), stacked.value, held)
    if (!manual.value && !held) fitTo(fitMin.value)
    overflowing.value = overflows(viewportEl.value, layout.value.extent, zoom.value)
    ready.value = true
  }

  const schedule = useFrame(measure)
  useResizeObserver([viewportEl, canvasEl], schedule)
  watch(
    () => [toValue(edges), toValue(orientation)],
    () => void nextTick(schedule)
  )
  watch(zoom, () => void nextTick(schedule))

  return {
    paths: computed(() => layout.value.paths),
    size: computed(() => layout.value.size),
    extent: computed(() => layout.value.extent),
    boxes: computed(() => layout.value.boxes),
    zoom: computed(() => zoom.value),
    stacked,
    row,
    overflowing: computed(() => overflowing.value),
    ready: computed(() => ready.value),
    zoomTo: (next) => {
      manual.value = true
      zoom.value = clamp(Math.round(next * 100) / 100, ZOOM_MIN)
    },
    fit: () => {
      manual.value = false
      fitMin.value = ZOOM_MIN
      fitTo(ZOOM_MIN)
    },
    refresh: schedule
  }
}
