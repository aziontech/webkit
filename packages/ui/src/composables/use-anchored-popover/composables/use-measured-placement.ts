import {
  computed,
  type ComputedRef,
  type MaybeRefOrGetter,
  onScopeDispose,
  readonly,
  type Ref,
  ref,
  shallowRef,
  toValue,
  watch
} from 'vue'

import { triggerMoved } from '../../use-placement/lib/trigger-moved'
import {
  measurePlacement,
  type OpeningBox,
  readBox,
  samePlacement,
  spaceBeside
} from '../lib/measure'
import type { PhysicalPlacement } from '../lib/placement-css'
import { isInTopLayer } from '../lib/top-layer'
import { useViewportFollow } from './use-viewport-follow'

export interface UseMeasuredPlacementOptions {
  triggerRef: MaybeRefOrGetter<globalThis.HTMLElement | null>
  panelRef: MaybeRefOrGetter<globalThis.HTMLElement | null>
  isOpen: MaybeRefOrGetter<boolean>
  /** Measures only while the panel is placed by CSS anchor positioning. */
  active: MaybeRefOrGetter<boolean>
  /** Called when a scroll moves the trigger; when omitted the panel follows it. */
  onDismiss?: () => void
}

export interface UseMeasuredPlacementReturn {
  /** Where the panel landed after the browser tried its placements; null until measured. */
  measured: ComputedRef<PhysicalPlacement | null>
  /** True once the panel was measured in place. */
  placed: Readonly<Ref<boolean>>
  /** Free space beside the anchor for a placement, as it was when the panel opened. */
  space: ComputedRef<((placement: PhysicalPlacement) => number) | null>
  /** The trigger and the viewport, as last measured. */
  box: ComputedRef<OpeningBox | null>
  /** Starts following the trigger once the panel is shown. */
  start: () => void
  /** Measures again on the next frame. */
  refresh: () => void
}

export function useMeasuredPlacement(
  options: UseMeasuredPlacementOptions
): UseMeasuredPlacementReturn {
  const { triggerRef, panelRef, isOpen, onDismiss } = options
  const measured = shallowRef<PhysicalPlacement | null>(null)
  const placed = ref(false)
  const opening = shallowRef<OpeningBox | null>(null)
  const box = shallowRef<OpeningBox | null>(null)
  let frame = 0

  function measure(): void {
    frame = 0
    const trigger = toValue(triggerRef)
    const panel = toValue(panelRef)
    if (!toValue(options.active) || !trigger || !panel || !isInTopLayer(panel)) return
    box.value = readBox(trigger, box.value)
    const next = measurePlacement(box.value.anchor, panel.getBoundingClientRect())
    if (!samePlacement(measured.value, next)) measured.value = next
    placed.value = true
  }

  function refresh(): void {
    if (frame) return
    frame = globalThis.requestAnimationFrame?.(measure) ?? 0
  }

  function onScroll(event: globalThis.Event): void {
    if (!toValue(options.active) || !toValue(isOpen)) return
    const target = event.target instanceof globalThis.Node ? event.target : null
    if (target && toValue(panelRef)?.contains(target)) return
    if (onDismiss && triggerMoved(toValue(triggerRef), opening.value?.anchor ?? null, target))
      onDismiss()
    else refresh()
  }

  const follow = useViewportFollow(refresh, onScroll)

  watch(
    () => toValue(isOpen),
    (open) => {
      if (open) measured.value = null
      else {
        placed.value = false
        opening.value = null
        follow(false)
      }
    },
    { flush: 'sync' }
  )

  onScopeDispose(() => frame && globalThis.cancelAnimationFrame?.(frame))

  function start(): void {
    const trigger = toValue(triggerRef)
    opening.value = box.value = trigger && readBox(trigger, null)
    follow(true)
    refresh()
  }

  return {
    measured: computed(() => measured.value),
    placed: readonly(placed),
    space: computed(() => spaceBeside(opening.value)),
    box: computed(() => box.value),
    start,
    refresh
  }
}
