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

import { type MapPath, routeEdges } from '../lib/edge-route'
import type { MapEdge } from '../lib/map-tree'

const ZOOM_STEP = 0.1
const ZOOM_MIN = 0.4
const ZOOM_MAX = 1.5
const FIT_MIN = 0.8

export interface UseArchitectureMapPathsReturn {
  /** The measured connections. */
  paths: ComputedRef<MapPath[]>
  /** Natural size of the map, before zoom. */
  size: ComputedRef<{ width: number; height: number }>
  /** Zoom factor of the map. */
  zoom: ComputedRef<number>
  /** Whether the map is laid out top to bottom, without drawn connections. */
  stacked: ComputedRef<boolean>
  /** Whether the map is larger than its box and scrolls. */
  overflowing: ComputedRef<boolean>
  /** Whether the first measure has landed. */
  ready: ComputedRef<boolean>
  /** Zooms in (1) or out (-1) by one step. */
  zoomBy: (direction: 1 | -1) => void
  /** Zooms so the whole map fits its box. */
  fit: () => void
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

export const useArchitectureMapPaths = (
  viewportEl: Ref<HTMLElement | null>,
  canvasEl: Ref<HTMLElement | null>,
  edges: MaybeRefOrGetter<MapEdge[]>
): UseArchitectureMapPathsReturn => {
  const paths = shallowRef<MapPath[]>([])
  const size = shallowRef({ width: 0, height: 0 })
  const zoom = ref(1)
  const manual = ref(false)
  const fitMin = ref(FIT_MIN)
  const overflowing = ref(false)
  const stacked = ref(false)
  const ready = ref(false)

  const fitTo = (min: number): void => {
    const viewport = viewportEl.value
    if (!viewport || !size.value.width) return
    zoom.value =
      stacked.value || coarsePointer()
        ? 1
        : clamp(Math.min(1, roomOf(viewport) / size.value.width), min)
  }

  const measure = (): void => {
    const canvas = canvasEl.value
    if (!canvas) return
    stacked.value = getComputedStyle(canvas).flexDirection === 'column'
    size.value = { width: canvas.offsetWidth, height: canvas.offsetHeight }
    paths.value = stacked.value ? [] : routeEdges(canvas, toValue(edges))
    if (!manual.value) fitTo(fitMin.value)
    overflowing.value = overflows(viewportEl.value)
    ready.value = true
  }

  let pending = 0
  const schedule = (): void => {
    globalThis.cancelAnimationFrame(pending)
    pending = globalThis.requestAnimationFrame(measure)
  }
  onScopeDispose(() => globalThis.cancelAnimationFrame(pending))
  useResizeObserver([viewportEl, canvasEl], schedule)
  watch(
    () => toValue(edges),
    () => void nextTick(schedule)
  )

  return {
    paths: computed(() => paths.value),
    size: computed(() => size.value),
    zoom: computed(() => zoom.value),
    stacked: computed(() => stacked.value),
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
    }
  }
}
