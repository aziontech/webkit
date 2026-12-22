import { computed, type ComputedRef, type Ref, type ShallowRef, watch } from 'vue'

import type { NetworkMapCity, NetworkMapView } from '../lib/cities'
import { type NetworkMapScene, paintNetworkMap } from '../lib/paint'
import { energyAt, entryView, MOVE_MS, TURN_MS, viewAt } from '../lib/view'
import type { NetworkMapProps } from '../network-map.vue'
import { NETWORK_MAP_ANCHOR } from '../network-map-data'
import { useCanvasSurface } from './use-canvas-surface'
import { useInView } from './use-in-view'
import { MOTION_MS, useMotionClock } from './use-motion-clock'

type DrawnProps = Readonly<
  Required<
    Pick<
      NetworkMapProps,
      'projection' | 'density' | 'labels' | 'animated' | 'duration' | 'opacity' | 'position'
    > &
      Pick<NetworkMapProps, 'scale' | 'offsetX' | 'offsetY'>
  >
>

interface NetworkMapCanvasOptions {
  props: DrawnProps
  boxEl: Readonly<ShallowRef<HTMLElement | null>>
  canvasEl: Readonly<ShallowRef<HTMLCanvasElement | null>>
  target: ComputedRef<NetworkMapView>
  litCities: ComputedRef<NetworkMapCity[]>
  pairs: ComputedRef<[NetworkMapCity, NetworkMapCity][]>
}

function useScene({
  props,
  litCities,
  pairs
}: NetworkMapCanvasOptions): ComputedRef<NetworkMapScene> {
  return computed<NetworkMapScene>(() => {
    const [anchorX, anchorY] = NETWORK_MAP_ANCHOR[props.position]
    const hubs = litCities.value.filter((city) => city.tier !== 'city')
    return {
      flat: props.projection === 'map',
      frame: {
        scale: props.scale > 0 ? props.scale : 1,
        offsetX: props.offsetX,
        offsetY: props.offsetY,
        anchorX,
        anchorY
      },
      opacity: Math.min(1, Math.max(0, props.opacity)),
      edges: props.density === 'high',
      cities: litCities.value,
      named: props.labels === 'all' ? litCities.value : props.labels === 'hubs' ? hubs : [],
      pairs: pairs.value
    }
  })
}

export interface UseNetworkMapCanvasReturn {
  moving: Readonly<Ref<boolean>>
}

export function useNetworkMapCanvas(options: NetworkMapCanvasOptions): UseNetworkMapCanvasReturn {
  const { props, boxEl, canvasEl, target } = options
  const scene = useScene(options)
  const entry = () => entryView(target.value, props.projection === 'globe', props.duration)
  const reduceAtStart = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? true
  let view: NetworkMapView = props.animated && !reduceAtStart ? entry() : { ...target.value }
  let from = view
  let span = TURN_MS
  let played = false

  const draw = (time = 0, energy = 0) => {
    const current = surface.current()
    if (current) paintNetworkMap(current, scene.value, view, { time, energy })
  }
  const settle = () => {
    view = { ...target.value }
    draw()
  }
  const clock = useMotionClock(
    canvasEl,
    (time) => {
      view = viewAt(from, target.value, time, span)
      draw(time, energyAt(time, MOTION_MS))
    },
    settle
  )
  const surface = useCanvasSurface(boxEl, canvasEl, () => !clock.moving.value && draw())
  const play = (start: NetworkMapView, duration: number) => {
    const allowed = props.animated && !sight.prefersReducedMotion()
    from = { ...start }
    span = duration
    if (allowed && clock.start()) played = true
    else settle()
  }
  const sight = useInView(boxEl, () => !played && props.animated && play(entry(), TURN_MS))
  sight.onReducedMotion(() => sight.prefersReducedMotion() && (clock.stop(), settle()))

  watch(
    [
      () => props.projection,
      () => target.value.longitude,
      () => target.value.latitude,
      () => target.value.zoom
    ],
    () => (sight.isVisible() ? play(view, MOVE_MS) : settle())
  )
  watch(
    () => props.animated,
    (animated) =>
      animated && sight.isVisible() ? play(entry(), TURN_MS) : (clock.stop(), settle())
  )
  watch(scene, () => !clock.moving.value && draw())

  return { moving: clock.moving }
}
