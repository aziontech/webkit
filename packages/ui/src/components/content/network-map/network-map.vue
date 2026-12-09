<script setup lang="ts">
  import { computed, useAttrs, useTemplateRef } from 'vue'

  import { useNetworkMapCanvas } from './composables/use-network-map-canvas'
  import {
    NETWORK_MAP_CITIES,
    NETWORK_MAP_FLAT_WORLD,
    NETWORK_MAP_VIEWS,
    type NetworkMapCity,
    type NetworkMapView
  } from './lib/cities'
  import { routePairs } from './lib/geometry'

  defineOptions({ name: 'NetworkMap', inheritAttrs: false })

  export type { NetworkMapCity, NetworkMapCityTier, NetworkMapView } from './lib/cities'

  /** How the world is drawn: a turning sphere, or the same dots laid flat. */
  export type NetworkMapProjection = 'map' | 'globe'

  /** A named part of the world the view turns and zooms to. */
  export type NetworkMapRegion = keyof typeof NETWORK_MAP_VIEWS

  /** How much of the network is lit; `none` draws the landmass alone. */
  export type NetworkMapDensity = 'none' | 'low' | 'medium' | 'high'

  /** Which cities are named on the drawing. */
  export type NetworkMapLabels = 'none' | 'hubs' | 'all'

  /** Where the drawing parks in the space the box leaves over. */
  export type NetworkMapPosition =
    | 'center'
    | 'top'
    | 'bottom'
    | 'left'
    | 'right'
    | 'top-left'
    | 'top-right'
    | 'bottom-left'
    | 'bottom-right'

  /** Axis the drawing fades out along, so it meets content without a hard edge. */
  export type NetworkMapFade = 'none' | 'top' | 'bottom' | 'left' | 'right' | 'edges' | 'vignette'

  export interface NetworkMapProps {
    /** `map` lays the world flat; `globe` draws it as a sphere that turns into place. */
    projection?: NetworkMapProjection
    /** A named region, or any `{ longitude, latitude, zoom }`, that the view centers and zooms to. */
    region?: NetworkMapRegion | NetworkMapView
    /** How much of the network is lit: `low` the hubs, `medium` adds the cities, `high` adds the field of edge locations; `none` draws the landmass alone. */
    density?: NetworkMapDensity
    /** Cities drawn on top of the built-in ones; a city with a built-in name replaces it. */
    cities?: NetworkMapCity[]
    /** Draws only the cities given in `cities`, without the built-in list. */
    replaceCities?: boolean
    /** Names drawn next to the cities: `hubs` names the hubs, `all` every city that fits. */
    labels?: NetworkMapLabels
    /** Draws traffic: an arc from each hub to its two nearest hubs, with packets crossing them while `animated`. */
    traffic?: boolean
    /**
     * Plays the motion once when the drawing comes into view: the globe turns into place, the hubs
     * pulse and packets cross the arcs, all settling within five seconds. Static when false or under
     * reduced motion.
     */
    animated?: boolean
    /** Pace of the globe's turn into place: the seconds one full turn would take at its average speed. */
    duration?: number
    /** Opacity of the landmass dots, from 0 to 1; the network stays at full strength. */
    opacity?: number
    /** Where the drawing parks in the space the box leaves over. */
    position?: NetworkMapPosition
    /** Size relative to the box; 1 fits it, below 1 shrinks it toward its position, above 1 lets it overflow. */
    scale?: number
    /** Horizontal shift as a fraction of the drawing's width; negative moves it left, positive right. */
    offsetX?: number
    /** Vertical shift as a fraction of the drawing's height; negative moves it up, positive down. */
    offsetY?: number
    /** Fades the drawing out along an axis so it meets content without a hard edge. */
    fade?: NetworkMapFade
  }

  const props = withDefaults(defineProps<NetworkMapProps>(), {
    projection: 'map',
    region: 'world',
    density: 'medium',
    cities: () => [],
    replaceCities: false,
    labels: 'none',
    traffic: false,
    animated: false,
    duration: 60,
    opacity: 0.4,
    position: 'center',
    scale: 0.85,
    offsetX: 0,
    offsetY: 0,
    fade: 'none'
  })

  const attrs = useAttrs()
  const boxEl = useTemplateRef<HTMLElement>('boxEl')
  const canvasEl = useTemplateRef<HTMLCanvasElement>('canvasEl')

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'network-map')
  const regionName = computed(() => (typeof props.region === 'string' ? props.region : 'custom'))

  const allCities = computed<NetworkMapCity[]>(() => {
    const own = props.replaceCities ? [] : NETWORK_MAP_CITIES
    const extra = new Map(props.cities.map((city) => [city.name, city]))
    return [...own.filter((city) => !extra.has(city.name)), ...props.cities]
  })
  const litCities = computed(() => {
    if (props.density === 'none') return []
    if (props.density === 'low') return allCities.value.filter((city) => city.tier !== 'city')
    return allCities.value
  })
  const pairs = computed(() => (props.traffic ? routePairs(litCities.value, 2) : []))

  const target = computed<NetworkMapView>(() => {
    if (props.projection === 'map' && props.region === 'world') return NETWORK_MAP_FLAT_WORLD
    return typeof props.region === 'string' ? NETWORK_MAP_VIEWS[props.region] : props.region
  })

  const { moving } = useNetworkMapCanvas({ props, boxEl, canvasEl, target, litCities, pairs })

  const ROOT_CLASS =
    'pointer-events-none absolute inset-0 z-0 overflow-hidden text-label-sm text-(--text-default) dark:text-(--text-muted) ' +
    'data-[fade=bottom]:[mask-image:linear-gradient(to_bottom,black_0,black_var(--network-map-fade-start,16%),transparent_var(--network-map-fade-end,55%))] ' +
    'data-[fade=top]:[mask-image:linear-gradient(to_top,black_0,black_var(--network-map-fade-start,16%),transparent_var(--network-map-fade-end,55%))] ' +
    'data-[fade=left]:[mask-image:linear-gradient(to_left,black_0,black_var(--network-map-fade-start,50%),transparent_var(--network-map-fade-end,80%))] ' +
    'data-[fade=right]:[mask-image:linear-gradient(to_right,black_0,black_var(--network-map-fade-start,50%),transparent_var(--network-map-fade-end,80%))] ' +
    'data-[fade=edges]:[mask-image:linear-gradient(to_right,transparent_0,black_var(--network-map-fade-start,12%),black_calc(100%-var(--network-map-fade-start,12%)),transparent_100%)] ' +
    'data-[fade=vignette]:[mask-image:radial-gradient(closest-side,black_var(--network-map-fade-start,40%),transparent_var(--network-map-fade-end,100%))] ' +
    'data-[fade=bottom]:[mask-mode:alpha] data-[fade=top]:[mask-mode:alpha] data-[fade=left]:[mask-mode:alpha] data-[fade=right]:[mask-mode:alpha] data-[fade=edges]:[mask-mode:alpha] ' +
    'data-[fade=vignette]:[mask-mode:alpha]'
</script>

<template>
  <div
    ref="boxEl"
    data-slot="network-map"
    v-bind="$attrs"
    :data-testid="testId"
    :data-projection="projection"
    :data-region="regionName"
    :data-density="density"
    :data-fade="fade"
    :data-moving="moving || null"
    aria-hidden="true"
    :class="ROOT_CLASS"
  >
    <canvas
      ref="canvasEl"
      :data-testid="`${testId}__canvas`"
      class="absolute inset-0 size-full text-(--primary)"
    />
  </div>
</template>
