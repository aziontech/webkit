<script setup lang="ts">
  import { computed, defineAsyncComponent, provide, ref, useAttrs, watch } from 'vue'

  import { useAnnouncer } from '../../../composables/use-announcer'
  import { useHasListener } from '../../../composables/use-has-listener'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { cn } from '../../../utils/cn'
  import { useFlowDiagramConnectors } from './composables/use-flow-diagram-connectors'
  import { useFlowDiagramFit } from './composables/use-flow-diagram-fit'
  import FlowDiagramGroup from './flow-diagram-group/flow-diagram-group.vue'
  import FlowDiagramNode from './flow-diagram-node/flow-diagram-node.vue'
  import type { FlowDiagramRenderGroupActions, FlowDiagramRenderNodeActions } from './injection-key'
  import { FlowDiagramInjectionKey, FlowDiagramPendingInjectionKey } from './injection-key'
  import { FlowDiagramMap } from './lib/map-chunk'
  import type {
    FlowDiagramAlign,
    FlowDiagramEdgeData,
    FlowDiagramGroupData,
    FlowDiagramNodeData,
    FlowDiagramNodePosition
  } from './types'

  export type {
    FlowDiagramAlign,
    FlowDiagramBindOption,
    FlowDiagramEdgeData,
    FlowDiagramGroupData,
    FlowDiagramNodeData,
    FlowDiagramNodeField,
    FlowDiagramNodeMetric,
    FlowDiagramNodePosition,
    FlowDiagramNodeType,
    FlowDiagramSeverity
  } from './types'

  defineOptions({
    name: 'FlowDiagram',
    inheritAttrs: false
  })

  /** How the diagram lays its steps out. */
  export type FlowDiagramOrientation = 'horizontal' | 'vertical' | 'responsive'

  export interface FlowDiagramProps {
    /** Nodes of a data-driven diagram: people, devices, services, data; each renders as a card. Leave empty to compose the parts by hand. */
    nodes?: FlowDiagramNodeData[]
    /** Frames around the nodes: clouds, regions, networks, clusters. Nest one in another with its `group`. */
    groups?: FlowDiagramGroupData[]
    /** Connectors between nodes or groups by id; they also decide the columns. Empty joins each step to the next. */
    edges?: FlowDiagramEdgeData[]
    /** Ids of the nodes on one path, such as an attack path or a request path; the rest of the diagram fades. */
    highlightedKeys?: string[]
    /** Shows the Graph and List switch, the zoom buttons and the buttons that open and close groups. */
    showControls?: boolean
    /** Vertical alignment of the steps in a row. */
    align?: FlowDiagramAlign
    /** Gives every step the width and height of the largest one. */
    uniform?: boolean
    /** Shows placeholder steps while the diagram loads. */
    loading?: boolean
    /** Message of a load that failed. When set, a danger state with this message replaces the steps, never the empty state. */
    error?: string
    /** Lets people drag the nodes of the graph to new places, or move them with the arrow keys from their move handle. Keep the places with `v-model:positions`. */
    movable?: boolean
    /** Draws the port squares where connectors meet the steps; turn off for a diagram a reader only views. */
    showPorts?: boolean
    /** Accessible name of the diagram. Empty uses the locale catalog (`Diagram`). */
    ariaLabel?: string
  }

  const props = withDefaults(defineProps<FlowDiagramProps>(), {
    nodes: () => [],
    groups: () => [],
    edges: () => [],
    highlightedKeys: () => [],
    showControls: false,
    align: 'start',
    uniform: false,
    loading: false,
    error: '',
    movable: false,
    showPorts: true,
    ariaLabel: ''
  })

  const emit = defineEmits<{
    /** The Try again action of the failed state was pressed. Listening to it shows the action. */
    retry: [event: MouseEvent]
  }>()

  const openKeys = defineModel<string[]>('openKeys')
  const selectedKey = defineModel<string | null>('selectedKey', { default: null })
  const orientation = defineModel<FlowDiagramOrientation>('orientation', { default: 'responsive' })
  const positions = defineModel<Record<string, FlowDiagramNodePosition>>('positions', {
    default: () => ({})
  })
  const zoom = defineModel<number | null>('zoom', { default: null })

  const slots = defineSlots<{
    /** Hand-composed steps: nodes and groups, in flow order. */
    default?(): unknown
    /** Controls at the end of a data node's title row, such as a button that adds or removes a resource. */
    actions?(props: { node: FlowDiagramNodeData }): unknown
    /** Controls in the header of a group, such as a button that adds a resource inside it. */
    'group-actions'?(props: { group: FlowDiagramGroupData }): unknown
    /** Replaces the empty state shown when there are no nodes. */
    empty?(): unknown
  }>()

  const attrs = useAttrs()
  const hasListener = useHasListener()
  const EmptyState = defineAsyncComponent(
    () => import('../../feedback/empty-state/empty-state.vue')
  )
  const EmptyStateError = defineAsyncComponent(
    () => import('../../feedback/empty-state/parts/empty-state-error.vue')
  )
  const Skeleton = defineAsyncComponent(() => import('../../feedback/skeleton/skeleton.vue'))
  const { t } = useTranslate({ flowDiagram: en.flowDiagram })
  const { announce } = useAnnouncer()
  watch(
    () => props.loading,
    (loading) => loading && announce(t('flowDiagram.loading')),
    { immediate: true }
  )

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'flow-diagram'
  )
  const rootAttrs = computed(() =>
    Object.fromEntries(
      Object.entries(attrs).filter(([key]) => key !== 'data-testid' && key !== 'class')
    )
  )
  const label = computed<string>(() => props.ariaLabel || t('flowDiagram.label'))

  const composed = (): boolean => !props.nodes.length && Boolean(slots.default)
  const failed = (): boolean => !props.loading && Boolean(props.error)
  const empty = (): boolean => !props.loading && !composed() && !props.nodes.length

  const PLACEHOLDER: FlowDiagramNodeData[][] = [
    [{ id: 'a' }],
    [{ id: 'b' }],
    [{ id: 'c' }, { id: 'd', terminal: true }]
  ]
  const scrollEl = ref<HTMLElement | null>(null)
  const containerEl = ref<HTMLElement | null>(null)
  const { paths, labels, viewBox, vertical } = useFlowDiagramConnectors(containerEl, () =>
    props.loading ? [] : props.edges
  )

  const { direction, overflowStart, overflowEnd, overflowBlock, measureEdges } = useFlowDiagramFit(
    scrollEl,
    containerEl,
    () => orientation.value
  )
  const scrollable = computed<boolean>(
    () => overflowStart.value || overflowEnd.value || overflowBlock.value
  )

  provide(FlowDiagramInjectionKey, {
    testId,
    align: computed(() => props.align)
  })
  provide(FlowDiagramPendingInjectionKey, { props, testId, orientation })

  const renderActions: FlowDiagramRenderNodeActions = (node) => slots.actions?.({ node })
  const renderGroupActions: FlowDiagramRenderGroupActions = (group) =>
    slots['group-actions']?.({ group })

  const rootClass = computed(() =>
    cn(
      '@container/flow-diagram flex w-full min-w-0 flex-col text-(--text-default)',
      attrs.class as string
    )
  )

  const VIEWPORT_CLASS =
    'w-full overflow-x-auto overscroll-x-contain p-(--spacing-md) outline-none data-[loading]:min-h-60 [scrollbar-width:thin] [scrollbar-color:var(--border-muted)_transparent] ' +
    'focus-ring-inset ' +
    '[--flow-diagram-fade-direction:to_right] rtl:[--flow-diagram-fade-direction:to_left] ' +
    'data-[overflow-start]:[--flow-diagram-fade-start:transparent] ' +
    'data-[overflow-end]:[--flow-diagram-fade-end:transparent] ' +
    '[&:is([data-overflow-start],[data-overflow-end])]:[mask-image:linear-gradient(var(--flow-diagram-fade-direction),var(--flow-diagram-fade-start,black)_0,black_var(--spacing-2xl),black_calc(100%-var(--spacing-2xl)),var(--flow-diagram-fade-end,black)_100%)]'

  const STATE_CLASS = 'flex min-h-60 flex-col justify-center p-(--spacing-md)'

  const EDGE_PATH_CLASS =
    'animate-flow-dash-settle stroke-(--accent) ' +
    'data-[severity=danger]:stroke-(--danger-mark) data-[severity=warning]:stroke-(--warning-mark) data-[severity=success]:stroke-(--success-mark) ' +
    'data-[severity=info]:stroke-(--info-mark) data-[severity=neutral]:stroke-(--border-strong) ' +
    'motion-reduce:animate-none ' +
    'data-[faded]:animate-none data-[faded]:opacity-50'

  const FRAME_CLASS =
    'relative w-fit min-w-full has-[>[data-direction=column]]:mx-auto has-[>[data-direction=column]]:w-full ' +
    'has-[>[data-direction=column]]:max-w-(--container-xl) has-[>[data-direction=column]]:min-w-0'

  const LIST_CLASS =
    'relative flex w-full gap-(--spacing-xl) ' +
    'data-[direction=column]:flex-col data-[direction=column]:max-w-(--container-xl) data-[direction=row]:w-fit data-[direction=row]:min-w-full data-[direction=row]:data-[align=start]:items-start ' +
    'data-[direction=row]:data-[align=center]:items-center ' +
    'data-[direction=row]:data-[uniform]:grid data-[direction=row]:data-[uniform]:auto-cols-fr data-[direction=row]:data-[uniform]:grid-flow-col ' +
    'data-[direction=row]:data-[uniform]:*:self-stretch ' +
    'data-[stacked]:[&_[data-slot=flow-diagram-port]]:hidden not-data-[show-ports]:[&_[data-slot=flow-diagram-port]]:hidden ' +
    '[&_[data-slot=flow-diagram-node]:not([data-entry])_[data-slot=flow-diagram-port][data-side=end]]:hidden ' +
    '[&_[data-slot=flow-diagram-node]:not([data-exit])_[data-slot=flow-diagram-port][data-side=start]]:hidden'

  const EDGE_LABEL_CLASS =
    'pointer-events-none absolute z-2 -translate-x-1/2 -translate-y-1/2 rounded-(--shape-control) border border-solid border-(--border-default) bg-(--bg-canvas) px-(--spacing-2xs) ' +
    'text-body-xs whitespace-nowrap text-(--text-muted) tabular-nums ' +
    'data-[beside]:translate-x-0 ' +
    'rtl:data-[beside]:-translate-x-full ' +
    'data-[severity=danger]:border-(--danger-border) data-[severity=danger]:text-(--danger-foreground) data-[severity=warning]:border-(--warning-border) ' +
    'data-[severity=warning]:text-(--warning-foreground) data-[severity=success]:border-(--success-border) data-[severity=success]:text-(--success-foreground)'
</script>

<template>
  <div
    data-slot="flow-diagram"
    v-bind="rootAttrs"
    role="group"
    :aria-label="label"
    :aria-busy="loading || undefined"
    :data-testid="testId"
    data-plain-ground
    :data-loading="loading || null"
    :data-error="failed() || null"
    :class="rootClass"
  >
    <div
      v-if="failed()"
      :data-testid="`${testId}__error`"
      :class="STATE_CLASS"
    >
      <EmptyStateError
        :title="t('flowDiagram.errorTitle')"
        :description="error"
        :retry-label="hasListener('retry') ? t('flowDiagram.retry') : ''"
        :test-id="testId"
        @retry="emit('retry', $event)"
      />
    </div>
    <div
      v-else-if="empty()"
      :data-testid="`${testId}__empty`"
      :class="STATE_CLASS"
    >
      <slot name="empty">
        <EmptyState
          size="small"
          icon="az az-sitemap"
          :title="t('flowDiagram.emptyTitle')"
        />
      </slot>
    </div>
    <FlowDiagramMap
      v-else-if="!loading && nodes.length"
      v-model:selected-key="selectedKey"
      v-model:open-keys="openKeys"
      v-model:orientation="orientation"
      v-model:positions="positions"
      v-model:zoom="zoom"
      :nodes="nodes"
      :groups="groups"
      :edges="edges"
      :highlighted-keys="highlightedKeys"
      :show-controls="showControls"
      :show-ports="showPorts"
      :movable="movable"
      :align="align"
      :uniform="uniform"
      :test-id="testId"
      :render-actions="$slots['actions'] ? renderActions : null"
      :render-group-actions="$slots['group-actions'] ? renderGroupActions : null"
    />
    <div
      v-else
      ref="scrollEl"
      :tabindex="scrollable ? 0 : undefined"
      :data-overflow-start="overflowStart || null"
      :data-overflow-end="overflowEnd || null"
      :data-loading="loading || null"
      :data-testid="`${testId}__viewport`"
      @scroll.passive="measureEdges"
      :class="VIEWPORT_CLASS"
    >
      <div :class="FRAME_CLASS">
        <svg
          v-if="paths.length"
          :viewBox="viewBox"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
          class="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        >
          <path
            v-for="(path, index) in paths"
            :key="index"
            :d="path.d"
            stroke-width="1"
            stroke-dasharray="4 4"
            :data-faded="path.faded || null"
            :data-severity="path.severity"
            :class="EDGE_PATH_CLASS"
          />
        </svg>
        <ul
          ref="containerEl"
          :aria-hidden="loading || undefined"
          :data-orientation="orientation"
          :data-direction="direction"
          :data-align="align"
          :data-uniform="uniform || null"
          :data-stacked="vertical || null"
          :data-show-ports="showPorts || null"
          :data-testid="`${testId}__list`"
          :class="LIST_CLASS"
        >
          <slot v-if="composed()" />
          <template v-else>
            <FlowDiagramGroup
              v-for="(column, index) in PLACEHOLDER"
              :key="index"
              :data-testid="`${testId}__column`"
              class="min-w-(--size-56) flex-1"
            >
              <FlowDiagramNode
                v-for="node in column"
                :key="node.id"
                :terminal="node.terminal"
                class="w-full"
              >
                <span class="flex w-full flex-col gap-(--spacing-sm) py-(--spacing-2xs)">
                  <Skeleton
                    height="var(--size-3)"
                    width="50%"
                  />
                  <Skeleton
                    height="var(--size-4)"
                    width="80%"
                  />
                </span>
              </FlowDiagramNode>
            </FlowDiagramGroup>
          </template>
        </ul>
        <span
          v-for="(mark, index) in labels"
          :key="`label-${index}`"
          aria-hidden="true"
          :data-severity="mark.severity"
          :data-beside="mark.beside || null"
          :data-testid="`${testId}__edge-label`"
          dir="auto"
          :style="{ left: `${mark.x}px`, top: `${mark.y}px` }"
          :class="EDGE_LABEL_CLASS"
          >{{ mark.text }}</span
        >
      </div>
    </div>
  </div>
</template>
