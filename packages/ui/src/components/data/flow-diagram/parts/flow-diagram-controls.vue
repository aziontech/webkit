<script setup lang="ts">
  import { computed, defineAsyncComponent } from 'vue'

  import { useLocale } from '../../../../composables/use-locale/use-locale'
  import { useShortcutsEnabled } from '../../../../composables/use-shortcuts/use-shortcuts-enabled'
  import * as en from '../../../../locales/en'
  import IconButton from '../../../action/icon-button/icon-button.vue'

  defineOptions({ name: 'FlowDiagramControls' })

  const props = defineProps<{
    /** Base data-testid of the diagram. */
    testId: string
    /** The layout on screen. */
    layout: 'horizontal' | 'vertical'
    /** Zoom factor of the graph. */
    zoom: number
    /** Whether a node is selected, so Zoom to the selection can run. */
    selected: boolean
    /** Shows the arrange buttons, because people can move the nodes. */
    movable: boolean
    /** Whether the nodes are locked in place. */
    locked: boolean
    /** Whether moved nodes land on the grid. */
    snapped: boolean
    /** Whether a move can be undone. */
    undoable: boolean
    /** Offers Reset the layout, because a node was moved. */
    resettable: boolean
  }>()

  const emit = defineEmits<{
    /** The Graph and List switch picked a layout. */
    layout: [value: 'horizontal' | 'vertical']
    /** A zoom control asked for a zoom factor. */
    zoom: [next: number]
    /** Fit the diagram was pressed. */
    fit: []
    /** Zoom to the selection was pressed. */
    'focus-selection': []
    /** Undo was pressed. */
    undo: []
    /** Lock was pressed. */
    lock: []
    /** Snap to the grid was pressed. */
    snap: []
    /** Reset the layout was pressed. */
    'reset-layout': []
  }>()

  defineSlots<{
    /** Content at the end of the bar, such as the minimap. */
    default?(): unknown
  }>()

  const ToggleGroup = defineAsyncComponent(
    () => import('../../../action/toggle-group/toggle-group.vue')
  )
  const { t, formatNumber } = useLocale({ flowDiagram: en.flowDiagram })
  const { enabled: shortcuts } = useShortcutsEnabled()

  const ZOOM_FLOOR = 0.2
  const ZOOM_CEILING = 1.5
  const ZOOM_STEP = 0.1

  const graph = computed(() => props.layout === 'horizontal')
  const level = computed(() => formatNumber(props.zoom, { style: 'percent' }))
  const options = computed(() => [
    { value: 'horizontal', label: t('flowDiagram.graph'), icon: 'az az-sitemap' },
    { value: 'vertical', label: t('flowDiagram.list'), icon: 'az az-list' }
  ])

  const onLayout = (value: string | number | undefined): void => {
    if (value === 'horizontal' || value === 'vertical') emit('layout', value)
  }
  const step = (direction: 1 | -1): void =>
    emit('zoom', Math.round((props.zoom + direction * ZOOM_STEP) * 10) / 10)

  const BAR_CLASS =
    'pointer-events-none absolute inset-x-0 bottom-0 z-1 flex flex-wrap items-end gap-(--spacing-2xs) p-(--spacing-sm) ' +
    '*:pointer-events-auto'

  const GROUP_CLASS =
    'inline-flex items-stretch overflow-hidden rounded-(--shape-control) border border-solid border-(--border-default) bg-(--bg-surface) shadow-(--shadow-sm) ' +
    '[&>:first-child]:-ms-px [&>*]:rounded-none! [&>*]:border-0! [&>*]:border-s! [&>*]:border-solid! [&>*]:border-(--border-default)! ' +
    '[&>*]:focus-visible:ring-inset [&>*]:focus-visible:ring-offset-0'

  const LEVEL_CLASS =
    'inline-flex h-8 min-w-(--size-14) items-center justify-center px-(--spacing-xs) text-label-sm text-(--text-default) tabular-nums ' +
    'outline-none transition-colors duration-fast-02 ease-productive-entrance hover:bg-(--bg-hover) motion-reduce:transition-none ' +
    'focus-visible:ring-2 focus-visible:ring-(--ring-color)'
</script>

<template>
  <div
    data-slot="flow-diagram-controls"
    :data-testid="`${testId}__controls`"
    :class="BAR_CLASS"
  >
    <ToggleGroup
      :model-value="layout"
      :options="options"
      :aria-label="t('flowDiagram.layout')"
      size="medium"
      class="shadow-(--shadow-sm)"
      @update:model-value="onLayout"
    />
    <template v-if="graph">
      <span
        role="group"
        :aria-label="t('flowDiagram.zoom')"
        data-slot="flow-diagram-zoom"
        :data-testid="`${testId}__zoom`"
        :class="GROUP_CLASS"
      >
        <IconButton
          icon="az az-zoom-out"
          variant="ghost"
          size="medium"
          :aria-label="t('flowDiagram.zoomOut')"
          :disabled="zoom <= ZOOM_FLOOR"
          @click="step(-1)"
        />
        <button
          type="button"
          :aria-label="t('flowDiagram.resetZoom', { level })"
          :data-testid="`${testId}__zoom-level`"
          :class="LEVEL_CLASS"
          @click="emit('zoom', 1)"
        >
          {{ level }}
        </button>
        <IconButton
          icon="az az-zoom-in"
          variant="ghost"
          size="medium"
          :aria-label="t('flowDiagram.zoomIn')"
          :disabled="zoom >= ZOOM_CEILING"
          @click="step(1)"
        />
        <IconButton
          icon="az az-maximize"
          variant="ghost"
          size="medium"
          :aria-label="t('flowDiagram.fit')"
          :aria-keyshortcuts="shortcuts ? 'Shift+1' : undefined"
          @click="emit('fit')"
        />
        <IconButton
          icon="az az-bullseye"
          variant="ghost"
          size="medium"
          :aria-label="t('flowDiagram.focusSelection')"
          :aria-keyshortcuts="shortcuts ? 'Shift+2' : undefined"
          :disabled="!selected"
          :data-testid="`${testId}__focus`"
          @click="emit('focus-selection')"
        />
      </span>
      <span
        v-if="movable"
        role="group"
        :aria-label="t('flowDiagram.arrange')"
        data-slot="flow-diagram-arrange"
        :data-testid="`${testId}__arrange`"
        :class="GROUP_CLASS"
      >
        <IconButton
          icon="az az-undo"
          variant="ghost"
          size="medium"
          :aria-label="t('flowDiagram.undo')"
          :aria-keyshortcuts="shortcuts ? 'Control+Z Meta+Z' : undefined"
          :disabled="!undoable"
          :data-testid="`${testId}__undo`"
          @click="emit('undo')"
        />
        <IconButton
          icon="az az-layout-grid"
          variant="ghost"
          size="medium"
          :aria-label="t('flowDiagram.snap')"
          :aria-pressed="snapped ? 'true' : 'false'"
          :data-testid="`${testId}__snap`"
          @click="emit('snap')"
        />
        <IconButton
          icon="az az-refresh"
          variant="ghost"
          size="medium"
          :aria-label="t('flowDiagram.resetLayout')"
          :disabled="!resettable"
          :data-testid="`${testId}__reset`"
          @click="emit('reset-layout')"
        />
        <IconButton
          :icon="locked ? 'az az-lock' : 'az az-lock-open'"
          variant="ghost"
          size="medium"
          :aria-label="t('flowDiagram.lock')"
          :aria-pressed="locked ? 'true' : 'false'"
          :data-testid="`${testId}__lock`"
          @click="emit('lock')"
        />
      </span>
    </template>
    <div class="ms-auto empty:hidden">
      <slot />
    </div>
  </div>
</template>
