<script setup lang="ts">
  import { computed, inject, provide, readonly, ref, useAttrs, useId } from 'vue'

  import { useElementListener } from '../../../composables/use-element-listener'
  import { DashboardGridItemInjectionKey } from '../../layout/dashboard-grid/injection-key'
  import {
    ChartCardInjectionKey,
    type ChartCardMeasure,
    type ChartCardMoveDirection
  } from './injection-key'

  defineOptions({ name: 'ChartCard', inheritAttrs: false })

  export interface ChartCardProps {
    /** Shows the drag handle and lets the card be dragged to a new position. */
    draggable?: boolean
    /** Shows the resize handle. */
    resizable?: boolean
    /** Fewest grid columns the card may span. */
    minSpan?: number
    /** Most grid columns the card may span. */
    maxSpan?: number
    /** Smallest height in pixels the resize handle allows. */
    minHeight?: number
    /** Largest height in pixels the resize handle allows. */
    maxHeight?: number
    /** Accessible name of the card when it has no title. */
    ariaLabel?: string
  }

  const props = withDefaults(defineProps<ChartCardProps>(), {
    draggable: false,
    resizable: false,
    minSpan: 3,
    maxSpan: 12,
    minHeight: 240,
    maxHeight: 960,
    ariaLabel: ''
  })

  const emit = defineEmits<{
    move: [
      event: globalThis.MouseEvent | globalThis.KeyboardEvent,
      direction: ChartCardMoveDirection
    ]
    'drag-start': [event: globalThis.DragEvent]
    'drag-end': [event: globalThis.DragEvent]
    'resize-start': [event: globalThis.PointerEvent]
    'resize-end': [event: globalThis.MouseEvent | globalThis.KeyboardEvent]
  }>()

  const span = defineModel<number>('span', { default: 6 })
  const height = defineModel<number | undefined>('height', { default: undefined })

  defineSlots<{
    /** The parts: Header, Description, Content, Footer, ResizeHandle. */
    default(): unknown
  }>()

  const attrs = useAttrs()
  const boardItem = inject(DashboardGridItemInjectionKey, null)
  const uid = useId()
  const rootEl = ref<globalThis.HTMLElement | null>(null)
  const armed = ref(false)
  const dragging = ref(false)
  const resizing = ref(false)
  const titles = ref(0)
  const descriptions = ref(0)

  const DEFAULT_COLUMNS = 12

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'chart-card')
  const titleId = `${uid}-title`
  const descriptionId = `${uid}-description`

  const hasTitle = computed(() => titles.value > 0)
  const hasDescription = computed(() => descriptions.value > 0)
  const labelledBy = computed(() => (!props.ariaLabel && hasTitle.value ? titleId : undefined))
  const describedBy = computed(() => (hasDescription.value ? descriptionId : undefined))
  const canDrag = computed(() => props.draggable || (boardItem?.editing.value ?? false))
  const canResize = computed(() => props.resizable || (boardItem?.editing.value ?? false))
  const sizeVars = computed(() =>
    boardItem
      ? { '--chart-card-height': '100%' }
      : {
          '--chart-card-span': `${span.value}`,
          ...(height.value === undefined ? {} : { '--chart-card-height': `${height.value}px` })
        }
  )

  const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), high)

  function register(counter: typeof titles) {
    counter.value += 1
    return () => {
      counter.value -= 1
    }
  }

  function measure(): ChartCardMeasure {
    const root = rootEl.value
    const grid = root?.parentElement
    if (!root || !grid)
      return { height: root?.offsetHeight ?? 0, columns: DEFAULT_COLUMNS, columnWidth: 0 }
    const style = globalThis.getComputedStyle(grid)
    const columns = style.gridTemplateColumns.split(' ').filter(Boolean).length || DEFAULT_COLUMNS
    const gap = Number.parseFloat(style.columnGap) || 0
    return {
      height: root.offsetHeight,
      columns,
      columnWidth: (grid.clientWidth + gap) / columns
    }
  }

  function setSpan(next: number) {
    const value = clamp(Math.round(next), props.minSpan, props.maxSpan)
    if (value !== span.value) span.value = value
  }

  function setHeight(next: number | undefined) {
    const value =
      next === undefined ? undefined : clamp(Math.round(next), props.minHeight, props.maxHeight)
    if (value !== height.value) height.value = value
  }

  function onDragstart(event: globalThis.DragEvent) {
    if (!armed.value) return
    dragging.value = true
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move'
    boardItem?.dragStart(event)
    emit('drag-start', event)
  }

  function onDragend(event: globalThis.DragEvent) {
    if (!dragging.value) return
    dragging.value = false
    armed.value = false
    boardItem?.dragEnd(event)
    emit('drag-end', event)
  }

  useElementListener(rootEl, 'dragstart', onDragstart)
  useElementListener(rootEl, 'dragend', onDragend)

  provide(ChartCardInjectionKey, {
    testId: testId.value,
    titleId,
    descriptionId,
    hasTitle,
    hasDescription,
    draggable: canDrag,
    resizable: canResize,
    span: boardItem?.span ?? readonly(span),
    height: boardItem?.height ?? readonly(height),
    minSpan: boardItem?.minSpan ?? computed(() => props.minSpan),
    maxSpan: boardItem?.maxSpan ?? computed(() => props.maxSpan),
    minHeight: boardItem?.minHeight ?? computed(() => props.minHeight),
    maxHeight: boardItem?.maxHeight ?? computed(() => props.maxHeight),
    registerTitle: () => register(titles),
    registerDescription: () => register(descriptions),
    armDrag: () => {
      if (canDrag.value) armed.value = true
    },
    disarmDrag: () => {
      if (!dragging.value) armed.value = false
    },
    move: (event, direction) => {
      boardItem?.move(event, direction)
      emit('move', event, direction)
    },
    canMove: (direction) => {
      if (boardItem) return boardItem.canMove(direction)
      const card = rootEl.value
      const back = direction === 'up' || direction === 'left'
      return Boolean(back ? card?.previousElementSibling : card?.nextElementSibling)
    },
    measure: boardItem?.measure ?? measure,
    setSpan: boardItem?.setSpan ?? setSpan,
    setHeight: boardItem?.setHeight ?? setHeight,
    startResize: (event) => {
      resizing.value = true
      boardItem?.startResize()
      emit('resize-start', event)
    },
    endResize: (event) => {
      resizing.value = false
      boardItem?.endResize(event)
      emit('resize-end', event)
    }
  })

  const ROOT_CLASS =
    '@container/chart-card relative flex min-w-0 flex-col overflow-clip rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface) ' +
    '[grid-column:span_min(var(--chart-card-span),var(--chart-grid-columns,12))] [height:var(--chart-card-height,auto)] transition-opacity duration-fast-02 ease-productive-entrance ' +
    'max-md:[height:auto] max-md:[min-height:var(--chart-card-height,auto)] pointer-coarse:[height:auto] pointer-coarse:[min-height:var(--chart-card-height,auto)] ' +
    'motion-reduce:transition-none ' +
    'data-[dragging]:opacity-50'
</script>

<template>
  <div
    ref="rootEl"
    v-bind="$attrs"
    role="group"
    data-slot="chart-card"
    :data-testid="testId"
    :draggable="armed ? 'true' : undefined"
    :data-draggable="canDrag || null"
    :data-resizable="canResize || null"
    :data-dragging="dragging || null"
    :data-resizing="resizing || null"
    :aria-label="ariaLabel || undefined"
    :aria-labelledby="labelledBy"
    :aria-describedby="describedBy"
    :style="sizeVars"
    :class="ROOT_CLASS"
  >
    <slot />
  </div>
</template>
