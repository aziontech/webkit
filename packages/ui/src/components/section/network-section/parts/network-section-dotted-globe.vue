<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, useAttrs, useTemplateRef, watch } from 'vue'

  import { type GlobeHub, hubDots, landDots, nodeDots, RAD } from '../lib/globe-points'
  import { createProjector, type GlobeProjection } from '../lib/globe-projection'

  defineOptions({ name: 'NetworkSectionDottedGlobe', inheritAttrs: false })

  export interface NetworkSectionDottedGlobeProps {
    /** Longitude, in degrees, the globe faces on its first frame. */
    longitude?: number
    /** Latitude, in degrees, at the center of the view; tips the north pole toward the viewer. */
    tilt?: number
    /** Degrees the axis turns in the plane of the screen; negative leans the north pole toward the start. */
    roll?: number
    /** Seconds one full turn of the globe takes. */
    duration?: number
    /** Turns the globe and pulses its hubs; false holds the current frame. */
    animated?: boolean
    /** Globe radius, in pixels, from the width and height of the drawing area. */
    radius?: (width: number, height: number) => number
    /** Vertical position of the globe center, in pixels, from the drawing height and the radius. */
    centerY?: (height: number, radius: number) => number
  }

  const props = withDefaults(defineProps<NetworkSectionDottedGlobeProps>(), {
    longitude: -20,
    tilt: 16,
    roll: -12,
    duration: 40,
    animated: true,
    radius: (width: number, height: number) => Math.min(width * 0.42, height * 0.75),
    centerY: (height: number, radius: number) => height * 0.08 + radius
  })

  const attrs = useAttrs()
  const testId = computed(() =>
    typeof attrs['data-testid'] === 'string' ? attrs['data-testid'] : 'network-section-dotted-globe'
  )
  const boxEl = useTemplateRef<HTMLElement>('boxEl')
  const canvasEl = useTemplateRef<HTMLCanvasElement>('canvasEl')

  let context: CanvasRenderingContext2D | null = null
  let width = 0
  let height = 0
  let elapsed = 0
  let lastFrame: number | null = null
  let frame = 0
  let visible = false
  let reducedMotion = false
  let resizeObserver: ResizeObserver | null = null
  let intersectionObserver: IntersectionObserver | null = null
  let motionQuery: MediaQueryList | null = null
  let themeObserver: MutationObserver | null = null

  function drawHubs(
    target: CanvasRenderingContext2D,
    project: (point: GlobeHub) => boolean,
    projected: GlobeProjection,
    dot: number,
    now: number | null
  ) {
    for (const hub of hubDots()) {
      if (!project(hub)) continue
      const pulse = now === null ? 0.5 : (Math.sin(now / 600 + hub.longitude) + 1) / 2
      target.globalAlpha = (0.15 + pulse * 0.2) * projected.depth
      target.beginPath()
      target.arc(projected.x, projected.y, dot * 4.5, 0, Math.PI * 2)
      target.fill()
      target.globalAlpha = 0.6 + projected.depth * 0.4
      target.beginPath()
      target.arc(projected.x, projected.y, dot * 1.6, 0, Math.PI * 2)
      target.fill()
    }
  }

  function render(now: number) {
    const box = boxEl.value
    const surface = canvasEl.value
    if (!box || !surface || !context || !width || !height) return

    const r = props.radius(width, height)
    const dot = Math.max(1, r / 260)
    const { project, projected } = createProjector({
      lambdaCenter: (props.longitude + (elapsed / 1000 / props.duration) * 360) * RAD,
      tilt: props.tilt * RAD,
      roll: props.roll * RAD,
      radius: r,
      cx: width / 2,
      cy: props.centerY(height, r)
    })

    context.clearRect(0, 0, width, height)
    context.fillStyle = getComputedStyle(box).color

    for (const point of landDots()) {
      if (!project(point)) continue
      context.globalAlpha = 0.12 + projected.depth * 0.38
      context.fillRect(projected.x - dot / 2, projected.y - dot / 2, dot, dot)
    }

    context.fillStyle = getComputedStyle(surface).color
    const node = dot * 1.4

    for (const point of nodeDots()) {
      if (!project(point)) continue
      context.globalAlpha = 0.3 + projected.depth * 0.6
      context.fillRect(projected.x - node / 2, projected.y - node / 2, node, node)
    }

    drawHubs(context, project, projected, dot, reducedMotion || !props.animated ? null : now)

    context.globalAlpha = 1
  }

  function tick(now: number) {
    if (lastFrame !== null) elapsed += now - lastFrame
    lastFrame = now
    render(now)
    frame = requestAnimationFrame(tick)
  }

  function sync() {
    const running = visible && !reducedMotion && props.animated
    if (running && !frame) {
      lastFrame = null
      frame = requestAnimationFrame(tick)
      return
    }
    if (!running) {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
      render(performance.now())
    }
  }

  function resize() {
    const box = boxEl.value
    const surface = canvasEl.value
    if (!box || !surface) return
    const ratio = window.devicePixelRatio || 1
    width = box.clientWidth
    height = box.clientHeight
    surface.width = Math.round(width * ratio)
    surface.height = Math.round(height * ratio)
    surface.style.width = `${width}px`
    surface.style.height = `${height}px`
    context = surface.getContext('2d')
    context?.setTransform(ratio, 0, 0, ratio, 0, 0)
    render(performance.now())
  }

  function onMotionChange(event: MediaQueryListEvent) {
    reducedMotion = event.matches
    sync()
  }

  watch(() => props.animated, sync)

  onMounted(() => {
    const box = boxEl.value
    if (!box) return
    motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    reducedMotion = motionQuery.matches
    motionQuery.addEventListener('change', onMotionChange)
    resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(box)
    intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry?.isIntersecting ?? false
        sync()
      },
      { rootMargin: '200px' }
    )
    intersectionObserver.observe(box)
    themeObserver = new MutationObserver(() => {
      if (!frame) render(performance.now())
    })
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class']
    })
    resize()
  })

  onBeforeUnmount(() => {
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    resizeObserver?.disconnect()
    intersectionObserver?.disconnect()
    themeObserver?.disconnect()
    motionQuery?.removeEventListener('change', onMotionChange)
  })
</script>

<template>
  <div
    v-bind="$attrs"
    ref="boxEl"
    :data-testid="testId"
    data-slot="network-section-dotted-globe"
    aria-hidden="true"
    class="relative size-full text-(--text-default)"
  >
    <canvas
      ref="canvasEl"
      class="absolute inset-0 text-(--primary)"
    />
  </div>
</template>
