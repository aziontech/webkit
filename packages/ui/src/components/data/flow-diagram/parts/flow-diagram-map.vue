<script setup lang="ts">
  import { computed, defineAsyncComponent, provide, ref, shallowRef, watch } from 'vue'

  import { useLocale } from '../../../../composables/use-locale/use-locale'
  import * as en from '../../../../locales/en'
  import IconButton from '../../../action/icon-button/icon-button.vue'
  import { useFlowDiagramPaths } from '../composables/use-flow-diagram-paths'
  import {
    FlowDiagramMapInjectionKey,
    type FlowDiagramRenderGroupActions,
    type FlowDiagramRenderNodeActions
  } from '../injection-key'
  import { buildMapTree, isTraced, type MapEdge, traceFrom } from '../lib/map-tree'
  import type {
    FlowDiagramAlign,
    FlowDiagramEdgeData,
    FlowDiagramGroupData,
    FlowDiagramNodeData,
    FlowDiagramNodePosition
  } from '../types'
  import FlowDiagramColumns from './flow-diagram-columns.vue'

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

  const ToggleGroup = defineAsyncComponent(
    () => import('../../../action/toggle-group/toggle-group.vue')
  )
  const { t, formatList } = useLocale({ flowDiagram: en.flowDiagram })

  const chained = computed<FlowDiagramEdgeData[]>(() => {
    if (props.edges.length || props.groups.length) return props.edges
    return props.nodes.slice(1).flatMap((node, index) => {
      const from = props.nodes[index]
      return from.terminal ? [] : [{ from: from.id, to: node.id }]
    })
  })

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

  const previewKey = ref<string | null>(null)
  const known = (id: string | null): id is string => Boolean(id && titles.value.has(id))
  const focusKey = computed(() =>
    known(previewKey.value) ? previewKey.value : known(selectedKey.value) ? selectedKey.value : null
  )
  const trace = computed<Set<string> | null>(() => {
    if (focusKey.value) return traceFrom(tree.value, focusKey.value)
    const keys = props.highlightedKeys.filter(known).map((id) => tree.value.shown(id))
    return keys.length ? new Set(keys) : null
  })
  const onPath = (id: string): boolean => !trace.value || isTraced(tree.value, trace.value, id)

  const dragged = shallowRef<{ id: string; position: FlowDiagramNodePosition } | null>(null)
  const rootEl = ref<HTMLElement | null>(null)
  const viewportEl = ref<HTMLElement | null>(null)
  const canvasEl = ref<HTMLElement | null>(null)
  const { paths, size, extent, zoom, stacked, row, overflowing, ready, zoomBy, fit, refresh } =
    useFlowDiagramPaths(
      rootEl,
      viewportEl,
      canvasEl,
      () => tree.value.edges,
      () => orientation.value,
      () => dragged.value !== null
    )

  const offsetOf = (id: string): FlowDiagramNodePosition | null =>
    dragged.value?.id === id ? dragged.value.position : (positions.value[id] ?? null)
  const place = (id: string, position: FlowDiagramNodePosition | null, commit: boolean): void => {
    dragged.value = position && !commit ? { id, position } : null
    if (position && commit) positions.value = { ...positions.value, [id]: position }
  }
  const moved = computed(() => Object.keys(positions.value).length > 0)
  watch([dragged, positions], refresh)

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
    preview: (id) => {
      previewKey.value = id
    },
    toggle: (id) => {
      const open = openKeys.value ?? props.groups.map((group) => group.id)
      openKeys.value = isOpen(id) ? open.filter((entry) => entry !== id) : [...open, id]
    },
    movable: computed(() => props.movable && row.value),
    zoom,
    offsetOf,
    place
  })

  const labelled = computed(() =>
    tree.value.edges.some((edge) => Boolean(edge.label) || Boolean(edge.step))
  )
  const shownLayout = computed(() => (row.value ? 'horizontal' : 'vertical'))
  const layoutOptions = computed(() => [
    { value: 'horizontal', label: t('flowDiagram.graph'), icon: 'az az-sitemap' },
    { value: 'vertical', label: t('flowDiagram.list'), icon: 'az az-list' }
  ])
  const onLayout = (value: string | number | undefined): void => {
    if (value === 'horizontal' || value === 'vertical') orientation.value = value
  }

  const drawn = computed(() =>
    paths.value
      .map((path) => {
        const active = Boolean(trace.value) && onPath(path.from) && onPath(path.to)
        return { ...path, active, faded: Boolean(trace.value) && !active }
      })
      .sort((a, b) => Number(a.active) - Number(b.active))
  )
  const ports = computed(() => {
    if (!props.showPorts) return []
    const byKey = new Map(
      drawn.value.flatMap((path) => path.ends.map((end) => [end.key, { ...end, ...path, ...end }]))
    )
    return [...byKey.values()]
  })

  const frameStyle = computed(() =>
    ready.value && !stacked.value
      ? {
          width: `${extent.value.width * zoom.value}px`,
          height: `${extent.value.height * zoom.value}px`
        }
      : undefined
  )
  const canvasStyle = computed(() =>
    stacked.value || zoom.value === 1 ? undefined : { scale: String(zoom.value) }
  )

  const VIEWPORT_CLASS =
    'flex w-full overflow-auto overscroll-x-contain p-(--spacing-md) outline-none [scrollbar-color:var(--border-muted)_transparent] [scrollbar-width:thin] ' +
    'focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-inset ' +
    'pointer-fine:group-data-[actionable]/flow-diagram:pt-(--size-8)'

  const EDGE_CLASS =
    'stroke-(--border-input) transition-opacity duration-fast-02 motion-reduce:transition-none ' +
    'data-[severity=danger]:stroke-(--danger-mark) data-[severity=warning]:stroke-(--warning-mark) ' +
    'data-[severity=success]:stroke-(--success-mark) data-[severity=info]:stroke-(--info-mark) ' +
    'data-[active]:not-data-[severity]:stroke-(--accent) data-[active]:[stroke-width:2] data-[faded]:opacity-25'

  const PORT_CLASS =
    'pointer-events-none absolute z-2 size-(--size-2) -translate-1/2 rounded-(--radius-sm) bg-(--border-input) ' +
    'data-[severity=danger]:bg-(--danger-mark) data-[severity=warning]:bg-(--warning-mark) ' +
    'data-[severity=success]:bg-(--success-mark) data-[severity=info]:bg-(--info-mark) ' +
    'data-[active]:not-data-[severity]:bg-(--accent) data-[faded]:opacity-25'

  // A label is text on the canvas: faded by colour, never by opacity (AM-3), and its severity
  // text is the on-surface text token, not the `-foreground` made for the status fill.
  const LABEL_CLASS =
    'group/edge-label pointer-events-none absolute z-2 flex -translate-1/2 items-center overflow-hidden rounded-(--shape-control) border border-solid border-(--border-default) ' +
    'bg-(--bg-canvas) text-body-xs whitespace-nowrap text-(--text-muted) tabular-nums data-[faded]:border-(--border-muted) ' +
    'not-data-[faded]:data-[severity=danger]:border-(--danger-border) not-data-[faded]:data-[severity=danger]:text-(--text-danger) ' +
    'not-data-[faded]:data-[severity=warning]:border-(--warning-border) not-data-[faded]:data-[severity=warning]:text-(--text-default)'

  const STEP_CLASS =
    'flex size-(--size-5) items-center justify-center bg-(--primary) text-label-sm text-(--primary-foreground) tabular-nums ' +
    'group-data-[faded]/edge-label:bg-(--bg-surface-raised) group-data-[faded]/edge-label:text-(--text-muted)'

  const FRAME_CLASS =
    'm-auto w-full max-w-(--container-xl) shrink-0 group-data-[row]/flow-diagram:w-max group-data-[row]/flow-diagram:max-w-none'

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
    class="group/flow-diagram w-full"
  >
    <div
      ref="viewportEl"
      :tabindex="overflowing || !ready ? 0 : undefined"
      :role="overflowing ? 'region' : undefined"
      :aria-label="overflowing ? t('flowDiagram.viewport') : undefined"
      :data-testid="`${testId}__viewport`"
      :class="VIEWPORT_CLASS"
      @pointerleave="previewKey = null"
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
          <svg
            v-if="drawn.length"
            :viewBox="`0 0 ${size.width} ${size.height}`"
            fill="none"
            aria-hidden="true"
            class="pointer-events-none absolute inset-0 size-full overflow-visible"
          >
            <path
              v-for="path in drawn"
              :key="path.key"
              :d="path.d"
              :data-severity="path.severity"
              :data-active="path.active || null"
              :data-faded="path.faded || null"
              :stroke-dasharray="path.dashed ? '4 4' : undefined"
              :data-testid="`${testId}__edge`"
              :class="EDGE_CLASS"
            />
          </svg>
          <span
            v-for="port in ports"
            :key="port.key"
            aria-hidden="true"
            data-slot="flow-diagram-port"
            :data-severity="port.severity"
            :data-active="port.active || null"
            :data-faded="port.faded || null"
            :style="{ left: `${port.x}px`, top: `${port.y}px` }"
            :class="PORT_CLASS"
          />
          <template
            v-for="path in drawn"
            :key="`${path.key}:label`"
          >
            <span
              v-if="path.label || path.step"
              aria-hidden="true"
              :data-severity="path.severity"
              :data-faded="path.faded || null"
              :data-testid="`${testId}__edge-label`"
              :style="{ left: `${path.x}px`, top: `${path.y}px` }"
              :class="LABEL_CLASS"
            >
              <span
                v-if="path.step"
                :class="STEP_CLASS"
                >{{ path.step }}</span
              >
              <bdi
                v-if="path.label"
                class="px-(--spacing-2xs)"
                >{{ path.label }}</bdi
              >
            </span>
          </template>
        </div>
      </div>
    </div>
    <div
      v-if="showControls"
      :data-testid="`${testId}__controls`"
      class="flex flex-wrap items-center justify-end gap-(--spacing-2xs) px-(--spacing-md) pb-(--spacing-md)"
    >
      <ToggleGroup
        :model-value="shownLayout"
        :options="layoutOptions"
        :aria-label="t('flowDiagram.layout')"
        class="me-auto"
        @update:model-value="onLayout"
      />
      <template v-if="!stacked">
        <IconButton
          icon="az az-zoom-out"
          variant="outline"
          size="large"
          :aria-label="t('flowDiagram.zoomOut')"
          @click="zoomBy(-1)"
        />
        <IconButton
          icon="az az-zoom-in"
          variant="outline"
          size="large"
          :aria-label="t('flowDiagram.zoomIn')"
          @click="zoomBy(1)"
        />
        <IconButton
          icon="az az-maximize"
          variant="outline"
          size="large"
          :aria-label="t('flowDiagram.fit')"
          @click="fit"
        />
        <IconButton
          v-if="movable && moved"
          icon="az az-undo"
          variant="outline"
          size="large"
          :aria-label="t('flowDiagram.resetLayout')"
          :data-testid="`${testId}__reset`"
          @click="positions = {}"
        />
      </template>
    </div>
  </div>
</template>
