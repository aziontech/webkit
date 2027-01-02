import { computed, type ComputedRef, type CSSProperties } from 'vue'

import type { UseFlowDiagramPathsReturn } from './use-flow-diagram-paths'

export interface UseFlowDiagramCanvasStyleReturn {
  /** Room the scaled canvas takes in the viewport. */
  frameStyle: ComputedRef<CSSProperties | undefined>
  /** Scale and shift of the canvas; undefined while the diagram is stacked. */
  canvasStyle: ComputedRef<CSSProperties | undefined>
}

const MIN_TAP_ZOOM = 0.6

export const useFlowDiagramCanvasStyle = ({
  ready,
  stacked,
  extent,
  zoom
}: Pick<
  UseFlowDiagramPathsReturn,
  'ready' | 'stacked' | 'extent' | 'zoom'
>): UseFlowDiagramCanvasStyleReturn => ({
  frameStyle: computed(() =>
    ready.value && !stacked.value
      ? {
          width: `${extent.value.width * zoom.value}px`,
          height: `${extent.value.height * zoom.value}px`
        }
      : undefined
  ),
  canvasStyle: computed(() => {
    if (stacked.value) return undefined
    const { shiftX, shiftY } = extent.value
    return {
      '--flow-diagram-tap-zoom': String(Math.max(zoom.value, MIN_TAP_ZOOM)),
      scale: zoom.value === 1 ? undefined : String(zoom.value),
      marginInlineStart: shiftX ? `${shiftX * zoom.value}px` : undefined,
      marginBlockStart: shiftY ? `${shiftY * zoom.value}px` : undefined
    }
  })
})
