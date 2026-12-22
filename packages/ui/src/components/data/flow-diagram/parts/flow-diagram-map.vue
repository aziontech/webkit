<script setup lang="ts">
  import { computed, provide, ref, watch } from 'vue'

  import { useLocale } from '../../../../composables/use-locale/use-locale'
  import { useShortcutsEnabled } from '../../../../composables/use-shortcuts/use-shortcuts-enabled'
  import * as en from '../../../../locales/en'
  import { useFlowDiagramArrange } from '../composables/use-flow-diagram-arrange'
  import { useFlowDiagramPaths } from '../composables/use-flow-diagram-paths'
  import { useFlowDiagramView } from '../composables/use-flow-diagram-view'
  import { useFlowDiagramViewport } from '../composables/use-flow-diagram-viewport'
  import {
    FlowDiagramMapInjectionKey,
    type FlowDiagramRenderGroupActions,
    type FlowDiagramRenderNodeActions
  } from '../injection-key'
  import { mapBoxOf } from '../lib/edge-route'
  import { buildMapTree, isTraced, type MapEdge, stepEdgesOf, traceFrom } from '../lib/map-tree'
  import type {
    FlowDiagramAlign,
    FlowDiagramEdgeData,
    FlowDiagramGroupData,
    FlowDiagramNodeData,
    FlowDiagramNodePosition
  } from '../types'
  import FlowDiagramColumns from './flow-diagram-columns.vue'
  import FlowDiagramControls from './flow-diagram-controls.vue'
  import FlowDiagramEdges from './flow-diagram-edges.vue'
  import FlowDiagramMenu, { type FlowDiagramMenuAction } from './flow-diagram-menu.vue'
  import FlowDiagramMinimap from './flow-diagram-minimap.vue'

  defineOptions({ name: 'FlowDiagramMap' })

  const props = defineProps<{
    /** Nodes of the diagram. */
    nodes: FlowDiagramNodeData[]
    /** Frames around the nodes. */
    groups: FlowDiagramGroupData[]
    /** Connectors between nodes and groups. */
    edges: FlowDiagramEdgeData[]
    /** Ids of the nodes on one path; the rest fades. */
    highlightedKeys: string[]
    /** Shows the layout switch, the zoom buttons and the group toggles. */
    showControls: boolean
    /** Draws the port squares where connectors meet the nodes. */
    showPorts: boolean
    /** Lets people move the nodes of the graph. */
    movable: boolean
    /** Vertical alignment of the first-level columns. */
    align: FlowDiagramAlign
    /** Gives every first-level card one size. */
    uniform: boolean
    /** Base data-testid of the diagram. */
    testId: string
    /** Renders the actions slot for a node. */
    renderActions: FlowDiagramRenderNodeActions | null
    /** Renders the group-actions slot for a group. */
    renderGroupActions: FlowDiagramRenderGroupActions | null
  }>()

  const selectedKey = defineModel<string | null>('selectedKey', { required: true })
  const openKeys = defineModel<string[]>('openKeys')
  const orientation = defineModel<'horizontal' | 'vertical' | 'responsive'>('orientation', {
    required: true
  })
  const positions = defineModel<Record<string, FlowDiagramNodePosition>>('positions', {
    required: true
  })
  const zoomLevel = defineModel<number | null>('zoom', { default: null })

  const { t, formatList } = useLocale({ flowDiagram: en.flowDiagram })

  const chained = computed(() => stepEdgesOf(props.nodes, props.groups, props.edges))

  const titles = computed(
    () =>
      new Map<string, string>([
        ...props.nodes.map((node): [string, string] => [
          node.id,
          node.title || node.eyebrow || node.id
        ]),
        ...props.groups.map((group): [string, string] => [group.id, group.title])
      ])
  )
  const linkText = (edge: MapEdge): string => {
    const name = titles.value.get(edge.to) ?? edge.to
    const over = edge.label ? t('flowDiagram.over', { name, label: edge.label }) : name
    const named = edge.step ? t('flowDiagram.stepLink', { name: over, step: edge.step }) : over
    return edge.severity === 'danger' || edge.severity === 'warning'
      ? t(`flowDiagram.${edge.severity}`, { name: named })
      : named
  }

  const groupIds = computed(() => new Set(props.groups.map((group) => group.id)))
  const isOpen = (id: string): boolean => openKeys.value?.includes(id) ?? groupIds.value.has(id)
  const tree = computed(() => buildMapTree(props.nodes, props.groups, chained.value, isOpen))

  const known = (id: string | null): id is string => Boolean(id && titles.value.has(id))
  const trace = computed<Set<string> | null>(() => {
    if (known(selectedKey.value)) return traceFrom(tree.value, selectedKey.value)
    const keys = props.highlightedKeys.filter(known).map((id) => tree.value.shown(id))
    return keys.length ? new Set(keys) : null
  })
  const onPath = (id: string): boolean => !trace.value || isTraced(tree.value, trace.value, id)

  const rootEl = ref<HTMLElement | null>(null)
  const viewportEl = ref<HTMLElement | null>(null)
  const canvasEl = ref<HTMLElement | null>(null)
  const measured = useFlowDiagramPaths(
    rootEl,
    viewportEl,
    canvasEl,
    () => tree.value.edges,
    () => orientation.value,
    () => arrange.dragged.value !== null
  )
  const { paths, size, extent, boxes, zoom: scale, stacked, row, ready, refresh } = measured
  const zoomTo = (next: number): void => {
    measured.zoomTo(next)
    zoomLevel.value = scale.value
  }
  const fit = (): void => {
    measured.fit()
    zoomLevel.value = null
  }
  if (zoomLevel.value !== null) measured.zoomTo(zoomLevel.value)

  const arrange = useFlowDiagramArrange(positions, (id) =>
    canvasEl.value ? mapBoxOf(canvasEl.value, id) : null
  )
  const { dragged, locked, snapped, canUndo, moved, offsetOf, undo, redo } = arrange
  const movable = computed(() => props.movable && row.value)
  watch([dragged, positions], refresh)
  const toggle = (id: string): void => {
    const open = openKeys.value ?? props.groups.map((group) => group.id)
    openKeys.value = isOpen(id) ? open.filter((entry) => entry !== id) : [...open, id]
  }

  provide(FlowDiagramMapInjectionKey, {
    testId: computed(() => props.testId),
    renderActions: () => props.renderActions,
    renderGroupActions: () => props.renderGroupActions,
    showControls: computed(() => props.showControls),
    selectedKey: computed(() => selectedKey.value),
    isFaded: (id) => !onPath(id),
    isOpen,
    targetsOf: (id) => {
      const links = tree.value.edges.filter((edge) => edge.from === id).map(linkText)
      return links.length
        ? t('flowDiagram.connectsTo', { names: formatList(links, { type: 'unit' }) })
        : ''
    },
    select: ({ id }) => {
      selectedKey.value = selectedKey.value === id ? null : id
    },
    toggle,
    movable: computed(() => movable.value && !locked.value),
    zoom: scale,
    offsetOf: (id) => (movable.value ? offsetOf(id) : null),
    place: arrange.place
  })

  const { view, centreOn, focusOn, reveal, update } = useFlowDiagramView(viewportEl, canvasEl, {
    ...measured,
    zoomTo
  })
  const focusSelection = (): void => {
    if (known(selectedKey.value)) void focusOn(selectedKey.value)
  }
  const { enabled: shortcuts } = useShortcutsEnabled()
  const viewport = useFlowDiagramViewport(viewportEl, canvasEl, selectedKey, {
    measured: { ...measured, zoomTo, fit },
    controls: () => props.showControls,
    focusSelection,
    undoable: () => movable.value && !locked.value && shortcuts.value,
    undo,
    redo
  })
  const { pannable, zoomable, panning, focusable, zoomCentre } = viewport
  watch(zoomLevel, (next) => {
    if (next === null) measured.fit()
    else if (next !== scale.value) zoomCentre(next)
  })
  watch(selectedKey, (id) => {
    if (known(id) && pannable.value) reveal(id)
  })
  watch([ready, scale, extent, boxes], update)

  const menuActions: Record<FlowDiagramMenuAction, (id: string | null) => void> = {
    focus: (id) => id && void focusOn(id),
    details: (id) => id && toggle(id),
    reset: (id) => id && arrange.reset(id),
    fit,
    actual: () => zoomCentre(1),
    lock: arrange.toggleLock,
    snap: arrange.toggleSnap,
    'reset-layout': () => arrange.reset()
  }

  const labelled = computed(() =>
    tree.value.edges.some((edge) => Boolean(edge.label) || Boolean(edge.step))
  )
  const shownLayout = computed(() => (row.value ? 'horizontal' : 'vertical'))

  const frameStyle = computed(() =>
    ready.value && !stacked.value
      ? {
          width: `${extent.value.width * scale.value}px`,
          height: `${extent.value.height * scale.value}px`
        }
      : undefined
  )
  const canvasStyle = computed(() => {
    if (stacked.value) return undefined
    const { shiftX, shiftY } = extent.value
    return {
      scale: scale.value === 1 ? undefined : String(scale.value),
      marginInlineStart: shiftX ? `${shiftX * scale.value}px` : undefined,
      marginBlockStart: shiftY ? `${shiftY * scale.value}px` : undefined
    }
  })

  const VIEWPORT_CLASS =
    'flex w-full overflow-auto overscroll-x-contain p-(--spacing-md) outline-none [scrollbar-color:var(--border-muted)_transparent] [scrollbar-width:thin] ' +
    'min-h-0 flex-1 group-data-[row]/flow-diagram:overflow-hidden data-[pannable]:cursor-grab data-[zoomable]:touch-pan-y data-[pannable]:touch-pan-y ' +
    'data-[panning]:cursor-grabbing data-[panning]:select-none group-data-[controls]/flow-diagram:pb-(--size-16) ' +
    'focus-ring-inset ' +
    'pointer-fine:group-data-[actionable]/flow-diagram:pt-(--size-8)'

  const FRAME_CLASS =
    'm-auto w-full max-w-(--container-xl) shrink-0 group-data-[row]/flow-diagram:w-max group-data-[row]/flow-diagram:max-w-none ' +
    'group-data-[controls]/flow-diagram:group-data-[row]/flow-diagram:box-content group-data-[controls]/flow-diagram:group-data-[row]/flow-diagram:p-(--size-12)'

  const CANVAS_CLASS =
    'relative isolate flex w-full origin-top-left flex-col rtl:origin-top-right ' +
    'group-data-[row]/flow-diagram:w-max ' +
    'group-data-[row]/flow-diagram:flex-row'
</script>

<template>
  <div
    ref="rootEl"
    data-slot="flow-diagram-map"
    :data-orientation="orientation"
    :data-row="row || null"
    :data-labelled="labelled || null"
    :data-align="align"
    :data-uniform="uniform || null"
    :data-stacked="stacked || null"
    :data-actionable="renderActions ? '' : null"
    :data-controls="showControls || null"
    class="group/flow-diagram relative flex min-h-0 w-full flex-1 flex-col"
  >
    <FlowDiagramMenu
      :disabled="!showControls || !row"
      :nodes="nodes"
      :groups="groups"
      :open-for="isOpen"
      :moved-for="(id) => Boolean(positions[id])"
      :movable="movable"
      :locked="locked"
      :snapped="snapped"
      :moved="moved"
      :test-id="testId"
      @action="(action, id) => menuActions[action](id)"
    >
      <div
        ref="viewportEl"
        :tabindex="focusable || !ready ? 0 : undefined"
        :role="focusable ? 'region' : undefined"
        :aria-label="focusable ? t('flowDiagram.viewport') : undefined"
        :data-testid="`${testId}__viewport`"
        :class="VIEWPORT_CLASS"
        :data-pannable="pannable || null"
        :data-zoomable="zoomable || null"
        :data-panning="panning || null"
        @pointerdown="viewport.onPointerdown"
        @pointermove="viewport.onPointermove"
        @pointerup="viewport.onPointerup"
        @pointercancel="viewport.onPointerup"
        @wheel="viewport.onWheel"
        @click="viewport.onClick"
        @keydown="viewport.onKeydown"
      >
        <div
          :style="frameStyle"
          :class="FRAME_CLASS"
        >
          <div
            ref="canvasEl"
            :style="canvasStyle"
            :data-ready="ready || null"
            :data-testid="`${testId}__list`"
            :class="CANVAS_CLASS"
          >
            <FlowDiagramColumns :columns="tree.columns" />
            <FlowDiagramEdges
              :paths="paths"
              :size="size"
              :tracing="Boolean(trace)"
              :traced="onPath"
              :show-ports="showPorts"
              :test-id="testId"
            />
          </div>
        </div>
      </div>
    </FlowDiagramMenu>
    <FlowDiagramControls
      v-if="showControls"
      :test-id="testId"
      :layout="shownLayout"
      :zoom="scale"
      :selected="known(selectedKey)"
      :movable="movable"
      :locked="locked"
      :snapped="snapped"
      :undoable="canUndo && !locked"
      :resettable="moved && !locked"
      @layout="(value) => (orientation = value)"
      @zoom="zoomCentre"
      @fit="fit"
      @focus-selection="focusSelection"
      @undo="undo"
      @lock="arrange.toggleLock"
      @snap="arrange.toggleSnap"
      @reset-layout="arrange.reset()"
    >
      <FlowDiagramMinimap
        v-if="pannable"
        :boxes="boxes"
        :extent="extent"
        :view="view"
        :selected-key="selectedKey"
        :test-id="testId"
        @centre="(x, y) => centreOn(x, y)"
      />
    </FlowDiagramControls>
  </div>
</template>
