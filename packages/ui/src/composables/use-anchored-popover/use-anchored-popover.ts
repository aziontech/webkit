import { computed, type Ref, toValue, useId } from 'vue'

import {
  type Align,
  type Side,
  usePlacement,
  type UsePlacementOptions,
  type UsePlacementReturn
} from '../use-placement'
import { DEFAULT_AUTO_SIDES } from '../use-placement/lib/compute-placement'
import { useTopLayerPanel } from './composables/use-top-layer-panel'
import { toAnchorName } from './lib/anchor-name'
import { resolvePadding } from './lib/measure'
import { nativePanelStyle } from './lib/native-style'
import { candidatePlacements, toLogicalAlign, toLogicalSide } from './lib/placement-css'

export type UseAnchoredPopoverOptions = UsePlacementOptions

export interface UseAnchoredPopoverReturn extends UsePlacementReturn {
  /** True while the panel is shown in the top layer and placed by CSS anchor positioning. */
  native: Readonly<Ref<boolean>>
}

export function useAnchoredPopover(options: UseAnchoredPopoverOptions): UseAnchoredPopoverReturn {
  const topLayer = useTopLayerPanel({ ...options, anchorName: toAnchorName(String(useId())) })
  const { native, direction, measured } = topLayer
  const fallback = usePlacement({
    ...options,
    isOpen: () => toValue(options.isOpen) && !native.value
  })

  const candidates = computed(() =>
    candidatePlacements(
      toValue(options.side),
      toValue(options.align ?? 'center'),
      options.autoSides?.length ? options.autoSides : DEFAULT_AUTO_SIDES,
      options.flip ?? true,
      direction.value
    )
  )

  const panelStyle = computed<Record<string, string>>(() => {
    if (!native.value) return fallback.panelStyle.value
    const limits = topLayer.limits.value
    return nativePanelStyle({
      candidates: candidates.value,
      geometry: {
        sideOffset: toValue(options.sideOffset ?? 4),
        alignOffset: toValue(options.alignOffset ?? 0),
        padding: resolvePadding(options.collisionPadding)
      },
      anchorName: topLayer.anchorName,
      measured: measured.value,
      limits: limits?.panel === toValue(options.panelRef) ? limits : null,
      matchTriggerWidth: options.matchTriggerWidth ?? false,
      space: topLayer.space.value,
      box: topLayer.box.value
    })
  })

  const resolvedSide = computed<Side>(() =>
    native.value && measured.value
      ? toLogicalSide(measured.value.side, direction.value)
      : fallback.resolvedSide.value
  )
  const resolvedAlign = computed<Align>(() =>
    native.value && measured.value
      ? toLogicalAlign(measured.value, direction.value)
      : fallback.resolvedAlign.value
  )

  return {
    resolvedSide,
    resolvedAlign,
    panelStyle,
    anchored: computed(() => (native.value ? topLayer.placed.value : fallback.anchored.value)),
    native,
    updatePosition: () => (native.value ? topLayer.refresh() : fallback.updatePosition())
  }
}
