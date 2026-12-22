<script setup lang="ts">
  import { computed, ref } from 'vue'

  import type { FlowDiagramMapRect } from '../composables/use-flow-diagram-view'
  import type { MapBox, MapExtent } from '../lib/edge-route'

  defineOptions({ name: 'FlowDiagramMinimap' })

  const props = defineProps<{
    /** Where each node and frame sits on the map, before zoom. */
    boxes: MapBox[]
    /** Size of the map, before zoom. */
    extent: MapExtent
    /** The part of the map the box shows. */
    view: FlowDiagramMapRect
    /** Id of the selected node. */
    selectedKey: string | null
    /** Base data-testid of the diagram. */
    testId: string
  }>()

  const emit = defineEmits<{
    /** A point of the map was picked to centre the box on. */
    centre: [x: number, y: number]
  }>()

  const svgEl = ref<SVGSVGElement | null>(null)
  const pointer = ref<number | null>(null)

  const viewBox = computed(() => {
    const { x, y, width, height } = props.extent
    return `${x} ${y} ${width} ${height}`
  })
  const frames = computed(() => props.boxes.filter((box) => box.frame))
  const nodes = computed(() => props.boxes.filter((box) => !box.frame))

  const pick = (event: PointerEvent): void => {
    const svg = svgEl.value
    const matrix = svg?.getScreenCTM()
    if (!svg || !matrix) return
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse())
    emit('centre', point.x, point.y)
  }
  const onPointerdown = (event: PointerEvent): void => {
    if (event.button !== 0) return
    event.preventDefault()
    pointer.value = event.pointerId
    if (event.isTrusted && event.currentTarget instanceof Element)
      event.currentTarget.setPointerCapture(event.pointerId)
    pick(event)
  }
  const onPointermove = (event: PointerEvent): void => {
    if (pointer.value === event.pointerId) pick(event)
  }
  const onPointerup = (event: PointerEvent): void => {
    if (pointer.value === event.pointerId) pointer.value = null
  }

  const ROOT_CLASS =
    'hidden cursor-pointer touch-none rounded-(--shape-control) border border-solid border-(--border-default) bg-(--bg-surface) p-(--spacing-2xs) ' +
    'shadow-(--shadow-sm) select-none @2xl/flow-diagram:block'
</script>

<template>
  <div
    aria-hidden="true"
    data-slot="flow-diagram-minimap"
    :data-testid="`${testId}__minimap`"
    :class="ROOT_CLASS"
    @pointerdown="onPointerdown"
    @pointermove="onPointermove"
    @pointerup="onPointerup"
    @pointercancel="onPointerup"
  >
    <svg
      ref="svgEl"
      :viewBox="viewBox"
      preserveAspectRatio="xMidYMid meet"
      class="block h-(--size-24) w-(--size-40) overflow-hidden"
    >
      <rect
        v-for="box in frames"
        :key="box.id"
        :x="box.x"
        :y="box.y"
        :width="box.width"
        :height="box.height"
        vector-effect="non-scaling-stroke"
        class="fill-none stroke-(--border-default)"
      />
      <rect
        v-for="box in nodes"
        :key="box.id"
        :x="box.x"
        :y="box.y"
        :width="box.width"
        :height="box.height"
        :data-selected="box.id === selectedKey || null"
        class="fill-(--border-input) data-[selected]:fill-(--accent)"
      />
      <rect
        :x="view.x"
        :y="view.y"
        :width="view.width"
        :height="view.height"
        vector-effect="non-scaling-stroke"
        :data-testid="`${testId}__minimap-view`"
        class="fill-(--accent)/10 stroke-(--accent)"
      />
    </svg>
  </div>
</template>
