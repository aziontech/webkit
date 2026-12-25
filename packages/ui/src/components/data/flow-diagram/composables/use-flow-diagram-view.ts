import { useEventListener } from '@vueuse/core'
import { computed, type ComputedRef, nextTick, onScopeDispose, type Ref, shallowRef } from 'vue'

import type { MapBox } from '../lib/edge-route'
import type { UseFlowDiagramPathsReturn } from './use-flow-diagram-paths'

export interface FlowDiagramMapRect {
  x: number
  y: number
  width: number
  height: number
}

export interface UseFlowDiagramViewReturn {
  /** The part of the map the box shows, before zoom. */
  view: ComputedRef<FlowDiagramMapRect>
  /** Scrolls so a point of the map sits at the centre of the box. */
  centreOn: (x: number, y: number, smooth?: boolean) => void
  /** Zooms to at least 100% and centres a node. */
  focusOn: (id: string) => Promise<void>
  /** Centres a node when it sits outside the box. */
  reveal: (id: string) => void
  /** Measures the shown part again on the next frame. */
  update: () => void
}

const reducedMotion = (): boolean =>
  globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true

const outside = (box: MapBox, view: FlowDiagramMapRect): boolean =>
  box.x + box.width < view.x ||
  box.x > view.x + view.width ||
  box.y + box.height < view.y ||
  box.y > view.y + view.height

const rectOf = (viewport: HTMLElement, canvas: HTMLElement, zoom: number): FlowDiagramMapRect => {
  const box = viewport.getBoundingClientRect()
  const map = canvas.getBoundingClientRect()
  return {
    x: (box.left - map.left) / zoom,
    y: (box.top - map.top) / zoom,
    width: box.width / zoom,
    height: box.height / zoom
  }
}

export const useFlowDiagramView = (
  viewportEl: Ref<HTMLElement | null>,
  canvasEl: Ref<HTMLElement | null>,
  measured: Pick<UseFlowDiagramPathsReturn, 'zoom' | 'zoomTo' | 'boxes'>
): UseFlowDiagramViewReturn => {
  const view = shallowRef<FlowDiagramMapRect>({ x: 0, y: 0, width: 0, height: 0 })
  let frame = 0

  const read = (): void => {
    if (viewportEl.value && canvasEl.value)
      view.value = rectOf(viewportEl.value, canvasEl.value, measured.zoom.value || 1)
  }
  const update = (): void => {
    globalThis.cancelAnimationFrame(frame)
    frame = globalThis.requestAnimationFrame(read)
  }
  useEventListener(viewportEl, 'scroll', update, { passive: true })
  onScopeDispose(() => {
    if (frame) globalThis.cancelAnimationFrame(frame)
  })

  const centreOn = (x: number, y: number, smooth = false): void => {
    const viewport = viewportEl.value
    if (!viewport) return
    read()
    const zoom = measured.zoom.value || 1
    const { x: left, y: top, width, height } = view.value
    viewport.scrollBy({
      left: (x - (left + width / 2)) * zoom,
      top: (y - (top + height / 2)) * zoom,
      behavior: smooth && !reducedMotion() ? 'smooth' : 'auto'
    })
  }
  const boxOf = (id: string): MapBox | undefined =>
    measured.boxes.value.find((box) => box.id === id)

  return {
    view: computed(() => view.value),
    centreOn,
    focusOn: async (id) => {
      const box = boxOf(id)
      if (!box) return
      if (measured.zoom.value < 1) {
        measured.zoomTo(1)
        await nextTick()
      }
      centreOn(box.x + box.width / 2, box.y + box.height / 2, true)
    },
    reveal: (id) => {
      const box = boxOf(id)
      read()
      if (box && outside(box, view.value))
        centreOn(box.x + box.width / 2, box.y + box.height / 2, true)
    },
    update
  }
}
