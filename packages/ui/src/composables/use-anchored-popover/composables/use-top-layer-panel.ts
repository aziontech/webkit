import {
  computed,
  type ComputedRef,
  getCurrentInstance,
  type MaybeRefOrGetter,
  onMounted,
  onScopeDispose,
  readonly,
  type Ref,
  ref,
  shallowRef,
  toValue,
  watch
} from 'vue'

import { type Direction, resolveDirection } from '../../use-direction'
import { createAnchorNameHolder } from '../lib/anchor-name'
import { type OpeningBox, type PanelLimits, readPanelLimits } from '../lib/measure'
import type { PhysicalPlacement } from '../lib/placement-css'
import { hasTransformedAncestor, supportsAnchoredPopover } from '../lib/support'
import { isInTopLayer, showInTopLayer } from '../lib/top-layer'
import { useMeasuredPlacement } from './use-measured-placement'

export interface UseTopLayerPanelOptions {
  triggerRef: MaybeRefOrGetter<globalThis.HTMLElement | null>
  panelRef: MaybeRefOrGetter<globalThis.HTMLElement | null>
  isOpen: MaybeRefOrGetter<boolean>
  /** The dashed name the trigger carries as its anchor-name. */
  anchorName: string
  /** Text direction that resolves `start`/`end`; read from the trigger when omitted. */
  dir?: MaybeRefOrGetter<Direction | undefined>
  /** Called when a scroll moves the trigger. */
  onDismiss?: () => void
}

export interface UseTopLayerPanelReturn {
  /** The dashed name the trigger carries as its anchor-name. */
  anchorName: string
  /** True while the panel is shown in the top layer and placed by CSS anchor positioning. */
  native: Readonly<Ref<boolean>>
  /** Text direction the placement resolved against. */
  direction: Readonly<Ref<Direction>>
  /** The panel's own size limits, read when it was shown. */
  limits: ComputedRef<PanelLimits | null>
  /** Where the panel landed; null until measured. */
  measured: ComputedRef<PhysicalPlacement | null>
  /** True once the panel was measured in place. */
  placed: Readonly<Ref<boolean>>
  /** Free space beside the anchor for a placement, as it was when the panel opened. */
  space: ComputedRef<((placement: PhysicalPlacement) => number) | null>
  /** The trigger and the viewport, as last measured. */
  box: ComputedRef<OpeningBox | null>
  /** Names the trigger again, shows the panel if it left the top layer, and measures again. */
  refresh: () => void
}

export function useTopLayerPanel(options: UseTopLayerPanelOptions): UseTopLayerPanelReturn {
  const { triggerRef, panelRef, isOpen } = options
  const native = ref(false)
  const direction = ref<Direction>('ltr')
  const limits = shallowRef<PanelLimits | null>(null)
  const holder = createAnchorNameHolder(options.anchorName)
  const tracking = useMeasuredPlacement({ ...options, active: native })

  function present(): void {
    const panel = toValue(panelRef)
    const trigger = toValue(triggerRef)
    if (!native.value || !toValue(isOpen) || !panel) return
    direction.value = toValue(options.dir) ?? resolveDirection(trigger)
    if (limits.value?.panel !== panel) limits.value = readPanelLimits(panel)
    holder.hold(trigger)
    showInTopLayer(panel)
    tracking.start()
  }

  const detect = (): void => {
    if (!toValue(isOpen)) return
    native.value = supportsAnchoredPopover() && !hasTransformedAncestor(toValue(triggerRef))
  }

  watch(() => toValue(isOpen), detect, { flush: 'sync' })
  watch(
    () => [toValue(panelRef), toValue(isOpen), native.value] as const,
    ([panel, open, on], previous) => {
      const unchanged = previous?.[0] === panel && previous[1] && previous[2]
      if (panel && open && on && !unchanged) present()
    },
    { flush: 'sync' }
  )
  watch(
    () => toValue(triggerRef),
    (trigger) => {
      if (native.value && toValue(isOpen)) holder.hold(trigger)
    }
  )

  if (getCurrentInstance()) onMounted(detect)
  onScopeDispose(holder.release)

  function refresh(): void {
    holder.hold(toValue(triggerRef))
    const panel = toValue(panelRef)
    if (panel && toValue(isOpen) && !isInTopLayer(panel)) showInTopLayer(panel)
    tracking.refresh()
  }

  return {
    anchorName: options.anchorName,
    native: readonly(native),
    direction: readonly(direction),
    limits: computed(() => limits.value),
    measured: tracking.measured,
    placed: tracking.placed,
    space: tracking.space,
    box: tracking.box,
    refresh
  }
}
