<script setup lang="ts">
  import { computed, defineAsyncComponent, provide, ref, useAttrs } from 'vue'

  import { useHasListener } from '../../../composables/use-has-listener'
  import { useLocale } from '../../../composables/use-locale/use-locale'
  import * as en from '../../../locales/en'
  import { cn } from '../../../utils/cn'
  import IconButton from '../../action/icon-button/icon-button.vue'
  import { useArchitectureMapPaths } from './composables/use-architecture-map-paths'
  import { ArchitectureMapInjectionKey } from './injection-key'
  import { buildMapTree, isTraced, type MapEdge, traceFrom } from './lib/map-tree'
  import ArchitectureMapColumns from './parts/architecture-map-columns.vue'
  import type { ArchitectureMapEdge, ArchitectureMapGroup, ArchitectureMapNode } from './types'

  export type {
    ArchitectureMapEdge,
    ArchitectureMapGroup,
    ArchitectureMapNode,
    ArchitectureMapSeverity,
    ArchitectureMapType
  } from './types'

  defineOptions({ name: 'ArchitectureMap', inheritAttrs: false })

  /** How the map is drawn: a graph with lines, a list, or a graph that turns into a list when its box is narrow. */
  export type ArchitectureMapLayout = 'auto' | 'graph' | 'list'

  export interface ArchitectureMapProps {
    /** The people, devices, services and data on the map. */
    nodes?: ArchitectureMapNode[]
    /** The clouds, regions, networks and clusters that frame the nodes. */
    groups?: ArchitectureMapGroup[]
    /** The connections between nodes or groups; they also decide the columns. */
    edges?: ArchitectureMapEdge[]
    /** Ids of the nodes on one path, such as an attack path; the rest of the map fades. */
    highlightedKeys?: string[]
    /** Shows the zoom controls and the buttons that open and close groups; turn off for a figure on a page. */
    showControls?: boolean
    /** Shows a placeholder while the map loads. */
    loading?: boolean
    /** Message of a load that failed; a danger state with this message replaces the map. */
    error?: string
    /** Accessible name of the map. Empty uses the locale catalog (`Architecture map`). */
    ariaLabel?: string
  }

  const props = withDefaults(defineProps<ArchitectureMapProps>(), {
    nodes: () => [],
    groups: () => [],
    edges: () => [],
    highlightedKeys: () => [],
    showControls: true,
    loading: false,
    error: '',
    ariaLabel: ''
  })

  const emit = defineEmits<{
    /** The Try again action of the failed state was pressed. Listening to it shows the action. */
    retry: [event: MouseEvent]
  }>()

  const selectedKey = defineModel<string | null>('selectedKey', { default: null })
  const openKeys = defineModel<string[]>('openKeys')
  const layout = defineModel<ArchitectureMapLayout>('layout', { default: 'auto' })

  const slots = defineSlots<{
    /** Replaces the empty state shown when there are no nodes. */
    empty(): unknown
    /** Controls at the end of a node or of a group header, such as a button that adds a resource below it. */
    actions?(props: { item: ArchitectureMapNode | ArchitectureMapGroup }): unknown
  }>()

  const EmptyState = defineAsyncComponent(
    () => import('../../feedback/empty-state/empty-state.vue')
  )
  const EmptyStateError = defineAsyncComponent(
    () => import('../../feedback/empty-state/parts/empty-state-error.vue')
  )
  const ToggleGroup = defineAsyncComponent(
    () => import('../../action/toggle-group/toggle-group.vue')
  )
  const Skeleton = defineAsyncComponent(() => import('../../feedback/skeleton/skeleton.vue'))

  const attrs = useAttrs()
  const hasListener = useHasListener()
  const { t, formatList } = useLocale({ architectureMap: en.architectureMap })

  const testId = computed(() => String(attrs['data-testid'] ?? 'architecture-map'))
  const label = computed(() => props.ariaLabel || t('architectureMap.label'))

  const titles = computed(
    () => new Map([...props.nodes, ...props.groups].map((entry) => [entry.id, entry.title]))
  )
  const linkText = (edge: MapEdge): string => {
    const name = titles.value.get(edge.to) ?? edge.to
    const over = edge.label ? t('architectureMap.over', { name, label: edge.label }) : name
    const named = edge.step ? t('architectureMap.stepLink', { name: over, step: edge.step }) : over
    return edge.severity === 'danger' || edge.severity === 'warning'
      ? t(`architectureMap.${edge.severity}`, { name: named })
      : named
  }

  const isOpen = (id: string): boolean => openKeys.value?.includes(id) ?? true
  const tree = computed(() => buildMapTree(props.nodes, props.groups, props.edges, isOpen))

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

  const renderActions = (item: ArchitectureMapNode | ArchitectureMapGroup): unknown =>
    slots.actions?.({ item })

  provide(ArchitectureMapInjectionKey, {
    testId,
    renderActions: () => (slots.actions ? renderActions : null),
    showControls: computed(() => props.showControls),
    selectedKey: computed(() => selectedKey.value),
    isFaded: (id) => !onPath(id),
    targetsOf: (id) => {
      const links = tree.value.edges.filter((edge) => edge.from === id).map(linkText)
      return links.length
        ? t('architectureMap.connectsTo', { names: formatList(links, { type: 'unit' }) })
        : ''
    },
    select: ({ id }) => {
      selectedKey.value = selectedKey.value === id ? null : id
    },
    preview: (id) => {
      previewKey.value = id
    },
    toggle: ({ id }) => {
      const open = openKeys.value ?? props.groups.map((group) => group.id)
      openKeys.value = isOpen(id) ? open.filter((entry) => entry !== id) : [...open, id]
    }
  })

  const viewportEl = ref<HTMLElement | null>(null)
  const canvasEl = ref<HTMLElement | null>(null)
  const { paths, size, zoom, stacked, overflowing, ready, zoomBy, fit } = useArchitectureMapPaths(
    viewportEl,
    canvasEl,
    () => tree.value.edges
  )

  const shownLayout = computed(() =>
    layout.value === 'auto' ? (stacked.value ? 'list' : 'graph') : layout.value
  )
  const layoutOptions = computed(() => [
    { value: 'graph', label: t('architectureMap.graph'), icon: 'az az-sitemap' },
    { value: 'list', label: t('architectureMap.list'), icon: 'az az-list' }
  ])
  const onLayout = (value: string | number | undefined): void => {
    if (value === 'graph' || value === 'list') layout.value = value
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
    const byKey = new Map(
      drawn.value.flatMap((path) => path.ends.map((end) => [end.key, { ...end, ...path, ...end }]))
    )
    return [...byKey.values()]
  })

  const frameStyle = computed(() =>
    ready.value && !stacked.value
      ? {
          width: `${size.value.width * zoom.value}px`,
          height: `${size.value.height * zoom.value}px`
        }
      : undefined
  )
  const canvasStyle = computed(() =>
    stacked.value || zoom.value === 1 ? undefined : { scale: String(zoom.value) }
  )

  const VIEWPORT_CLASS =
    'flex w-full overflow-auto overscroll-x-contain p-(--spacing-md) outline-none [scrollbar-color:var(--border-muted)_transparent] [scrollbar-width:thin] ' +
    'focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-inset'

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

  const LABEL_CLASS =
    'pointer-events-none absolute z-2 flex -translate-1/2 items-center overflow-hidden rounded-(--shape-control) border border-solid border-(--border-default) ' +
    'bg-(--bg-canvas) text-body-xs whitespace-nowrap text-(--text-muted) data-[faded]:opacity-25'

  const STEP_CLASS =
    'flex size-(--size-5) items-center justify-center bg-(--primary) text-label-sm text-(--primary-foreground) tabular-nums'

  const FRAME_CLASS =
    'm-auto w-full shrink-0 @xl/architecture-map:group-data-[layout=auto]/architecture-map:w-max group-data-[layout=graph]/architecture-map:w-max'

  const CANVAS_CLASS =
    'relative isolate flex w-full origin-top-left flex-col rtl:origin-top-right ' +
    '@xl/architecture-map:group-data-[layout=auto]/architecture-map:w-max group-data-[layout=graph]/architecture-map:w-max ' +
    '@xl/architecture-map:group-data-[layout=auto]/architecture-map:flex-row group-data-[layout=graph]/architecture-map:flex-row'
</script>

<template>
  <div
    v-bind="$attrs"
    role="group"
    :aria-label="label"
    :aria-busy="loading || undefined"
    :data-testid="testId"
    :data-loading="loading || null"
    data-plain-ground
    data-slot="architecture-map"
    :data-layout="layout"
    :class="
      cn(
        'group/architecture-map @container/architecture-map relative w-full min-w-0',
        typeof attrs['class'] === 'string' ? attrs['class'] : ''
      )
    "
  >
    <div
      v-if="loading"
      class="p-(--spacing-md)"
    >
      <span
        role="status"
        class="sr-only"
        >{{ t('architectureMap.loading') }}</span
      >
      <Skeleton height="var(--size-80)" />
    </div>
    <div
      v-else-if="error"
      class="flex min-h-60 flex-col justify-center p-(--spacing-md)"
    >
      <EmptyStateError
        :title="t('architectureMap.errorTitle')"
        :description="error"
        :retry-label="hasListener('retry') ? t('architectureMap.retry') : ''"
        :test-id="testId"
        @retry="emit('retry', $event)"
      />
    </div>
    <div
      v-else-if="!nodes.length"
      class="flex min-h-60 flex-col justify-center p-(--spacing-md)"
    >
      <slot name="empty">
        <EmptyState
          size="small"
          icon="az az-sitemap"
          :title="t('architectureMap.emptyTitle')"
        />
      </slot>
    </div>
    <template v-else>
      <div
        ref="viewportEl"
        :tabindex="overflowing ? 0 : undefined"
        :role="overflowing ? 'region' : undefined"
        :aria-label="overflowing ? t('architectureMap.viewport') : undefined"
        @pointerleave="previewKey = null"
        :data-testid="`${testId}__viewport`"
        :class="VIEWPORT_CLASS"
      >
        <div
          :style="frameStyle"
          :class="FRAME_CLASS"
        >
          <div
            ref="canvasEl"
            :style="canvasStyle"
            :data-ready="ready || null"
            :class="CANVAS_CLASS"
          >
            <ArchitectureMapColumns :columns="tree.columns" />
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
                :class="EDGE_CLASS"
              />
            </svg>
            <span
              v-for="port in ports"
              :key="port.key"
              aria-hidden="true"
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
                :data-faded="path.faded || null"
                :data-testid="`${testId}__label`"
                :style="{ left: `${path.x}px`, top: `${path.y}px` }"
                :class="LABEL_CLASS"
              >
                <span
                  v-if="path.step"
                  :class="STEP_CLASS"
                  >{{ path.step }}</span
                >
                <span
                  v-if="path.label"
                  class="px-(--spacing-2xs)"
                  >{{ path.label }}</span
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
          :aria-label="t('architectureMap.layout')"
          class="me-auto"
          @update:model-value="onLayout"
        />
        <template v-if="!stacked">
          <IconButton
            icon="az az-zoom-out"
            variant="outline"
            size="large"
            :aria-label="t('architectureMap.zoomOut')"
            @click="zoomBy(-1)"
          />
          <IconButton
            icon="az az-zoom-in"
            variant="outline"
            size="large"
            :aria-label="t('architectureMap.zoomIn')"
            @click="zoomBy(1)"
          />
          <IconButton
            icon="az az-maximize"
            variant="outline"
            size="large"
            :aria-label="t('architectureMap.fit')"
            @click="fit"
          />
        </template>
      </div>
    </template>
  </div>
</template>
