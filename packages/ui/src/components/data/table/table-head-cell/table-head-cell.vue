<script setup lang="ts">
  import { computed, inject, ref, useAttrs, useId } from 'vue'

  import { useElementListener } from '../../../../composables/use-element-listener'
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import {
    nextSortDirection,
    TableRowGroupInjectionKey,
    type TableSortDirection
  } from '../injection-key'
  import TableSortButton from '../table-sort-button/table-sort-button.vue'

  export type TableHeadCellType = 'default' | 'checkbox' | 'action' | 'slot'
  export type TableHeadCellAlign = 'start' | 'center' | 'end'
  export type TableHeadCellGrow = 1 | 2 | 3
  export type TableHeadCellFrozen = 'start' | 'end'
  export type { TableSortDirection }

  defineOptions({
    name: 'TableHeadCell',
    inheritAttrs: false
  })

  export interface TableHeadCellProps {
    /** checkbox = select-all column; action = 40px header matching an action body cell; slot = free-form. */
    type?: TableHeadCellType
    /** Renders the sort button and the sort affordance. */
    sortable?: boolean
    /** Current sort direction; controlled. */
    sortDirection?: TableSortDirection
    /** Text alignment. */
    align?: TableHeadCellAlign
    /** Flex weight; the principal column uses 2 (see `principal`). */
    grow?: TableHeadCellGrow
    /** Marks the principal column — defaults its weight to `grow: 2` when `grow` is not set. */
    principal?: boolean
    /** Pins the column to the start or end edge of the scroll container. */
    frozen?: TableHeadCellFrozen
    /** Renders the grip that asks to move this column; the grip reports the gesture and the table moves the column. */
    movable?: boolean
    /** Draws a line on the header's end edge, for a table that rules its columns; the last header of the row never draws one. */
    divided?: boolean
    /** Renders a drag-to-resize handle on the right edge. */
    resizable?: boolean
    /** Whether this column is currently being resized (drag active). */
    resizing?: boolean
    /** Pointer handler (mousedown/touchstart) that starts the resize drag. */
    resizeHandler?: (event: MouseEvent | globalThis.TouchEvent) => void
  }
  const props = withDefaults(defineProps<TableHeadCellProps>(), {
    type: 'default',
    sortable: false,
    sortDirection: 'none',
    align: 'start',
    grow: undefined,
    principal: false,
    frozen: undefined,
    movable: false,
    divided: false,
    resizable: false,
    resizing: false,
    resizeHandler: undefined
  })

  const emit = defineEmits<{
    sort: [direction: TableSortDirection]
    'move-start': [event: PointerEvent]
    'move-keydown': [event: KeyboardEvent]
  }>()

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({
    tableHeadCell: en.tableHeadCell,
    tableSortButton: en.tableSortButton
  })
  const group = inject(TableRowGroupInjectionKey, { hoverable: false })
  const compact = computed<boolean>(() => group.compact === true)

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'table-head-cell'
  )

  const labelId = useId()
  const sortById = useId()
  const sortStateId = useId()
  const moveById = useId()
  const moveHintId = useId()
  const rootEl = ref<HTMLElement | null>(null)

  const growAttr = computed<number | null>(() =>
    props.type === 'checkbox' || props.type === 'action'
      ? null
      : (props.grow ?? (props.principal ? 2 : 1))
  )

  const ariaSort = computed<TableSortDirection | undefined>(() =>
    props.sortable ? props.sortDirection : undefined
  )

  const sortState = computed<string>(() => {
    if (!props.sortable) return ''
    if (props.sortDirection === 'ascending') return t('tableSortButton.ascending')
    if (props.sortDirection === 'descending') return t('tableSortButton.descending')
    return ''
  })

  const onSort = (direction: TableSortDirection) => {
    emit('sort', direction)
  }

  const toggleSort = () => {
    if (!props.sortable) return
    onSort(nextSortDirection(props.sortDirection))
  }

  useElementListener(rootEl, 'click', toggleSort)

  const gripShown = computed<boolean>(
    () => props.movable && props.type !== 'checkbox' && props.type !== 'action'
  )

  const MOVE_KEYS = ['ArrowLeft', 'ArrowRight', 'Home', 'End']

  const onGripPointerdown = (event: PointerEvent) => {
    if (event.button !== 0 || event.pointerType === 'touch') return
    emit('move-start', event)
  }

  const onGripKeydown = (event: KeyboardEvent) => {
    if (MOVE_KEYS.includes(event.key)) emit('move-keydown', event)
  }

  const ROOT_CLASS =
    'group/head relative flex h-12 min-w-0 items-center gap-(--spacing-xs) px-(--spacing-sm) ' +
    'data-[sortable]:cursor-pointer data-[sortable]:select-none ' +
    'data-[compact]:h-9 pointer-coarse:data-[compact]:h-11 pointer-coarse:data-[sortable]:data-[resizable]:pe-(--spacing-md) ' +
    'data-[sortable]:transition-colors data-[sortable]:duration-moderate-01 data-[sortable]:ease-out motion-reduce:transition-none ' +
    'data-[sortable]:hover:bg-[linear-gradient(var(--bg-hover),var(--bg-hover))] data-[sortable]:hover:text-(--text-default) ' +
    'data-[column-shift]:transition-[translate] data-[column-shift]:duration-moderate-01 data-[column-shift]:ease-productive-entrance ' +
    'data-[sortable]:data-[column-shift]:transition-[translate] data-[sortable]:data-[column-shift]:ease-productive-entrance ' +
    'motion-reduce:data-[column-shift]:transition-none motion-reduce:data-[sortable]:data-[column-shift]:transition-none ' +
    'data-[column-dragging]:z-3 data-[column-dragging]:bg-(--bg-surface-raised) ' +
    'data-[column-dragging]:[--table-drag-glow:color-mix(in_srgb,var(--text-default)_24%,transparent)] ' +
    'data-[column-dragging]:shadow-[inset_1px_0_0_var(--border-default),inset_-1px_0_0_var(--border-default),-8px_0_12px_-8px_var(--table-drag-glow),8px_0_12px_-8px_var(--table-drag-glow)] ' +
    'data-[divided]:not-last:border-e-(length:--border-width-default) data-[divided]:not-last:border-solid data-[divided]:border-(--border-default) ' +
    'text-label-sm text-(--text-muted) ' +
    'data-[align=start]:text-start data-[align=center]:text-center data-[align=end]:text-end data-[align=start]:justify-start data-[align=center]:justify-center ' +
    'data-[align=end]:justify-end data-[align=end]:data-[sortable]:flex-row-reverse data-[align=end]:data-[sortable]:justify-start ' +
    'data-[grow=1]:flex-[1_0_5rem] data-[grow=2]:flex-[2_0_5rem] data-[grow=3]:flex-[3_0_5rem] ' +
    'data-[grow=2]:min-w-(--size-44) data-[grow=3]:min-w-(--size-44) data-[grow=2]:contain-inline-size data-[grow=3]:contain-inline-size ' +
    'data-[principal]:max-w-[max(var(--size-48),50cqi)] ' +
    'data-[type=checkbox]:w-10 data-[type=checkbox]:flex-none data-[type=checkbox]:justify-center data-[type=checkbox]:px-0 data-[type=action]:ms-auto data-[type=action]:w-10 ' +
    'data-[type=action]:flex-none data-[type=action]:justify-center data-[type=action]:px-0 ' +
    'data-[frozen=start]:sticky data-[frozen=start]:start-0 data-[frozen=end]:sticky data-[frozen=end]:end-0 data-[frozen]:z-10 data-[frozen]:bg-[var(--table-row-bg,var(--bg-surface))] ' +
    'data-[frozen]:shadow-[0_var(--border-width-default)_0_0_var(--border-default)] ' +
    'data-[frozen=start]:after:pointer-events-none data-[frozen=start]:after:absolute data-[frozen=start]:after:inset-y-0 data-[frozen=start]:after:-end-6 data-[frozen=start]:after:w-6 ' +
    "data-[frozen=start]:after:content-[''] " +
    'group-data-[overflow-start]/scroll:data-[frozen=start]:after:bg-gradient-to-l ' +
    'rtl:group-data-[overflow-start]/scroll:data-[frozen=start]:after:bg-gradient-to-r ' +
    'data-[frozen=start]:after:from-transparent data-[frozen=start]:after:to-[var(--table-row-bg,var(--bg-surface))]'

  const FROZEN_CUE_CLASS =
    'pointer-events-none absolute inset-y-0 end-full ' +
    'group-data-[overflow-end]/scroll:bg-gradient-to-r rtl:group-data-[overflow-end]/scroll:bg-gradient-to-l ' +
    'from-transparent to-[var(--table-row-bg,var(--bg-surface))] to-[min(1.5rem,100%)]'

  const SORT_CLASS = 'flex h-full shrink-0 items-center justify-center'

  const GRIP_CLASS =
    'relative -ms-(--spacing-2xs) flex h-6 w-4 shrink-0 cursor-grab touch-none items-center justify-center rounded-(--shape-control) ' +
    'bg-transparent text-(--text-muted) transition-colors duration-moderate-01 ease-out motion-reduce:transition-none ' +
    'hover:bg-(--bg-hover) hover:text-(--text-default) active:cursor-grabbing focus-ring pointer-coarse:hidden ' +
    "before:absolute before:inset-y-0 before:-inset-x-1 before:content-[''] " +
    'group-data-[align=end]/head:group-data-[sortable]/head:order-last'

  const RESIZE_CLASS =
    'absolute inset-y-0 end-0 z-20 w-2 shrink-0 cursor-col-resize touch-none select-none ' +
    "before:absolute before:inset-y-0 before:end-0 before:w-[2px] before:bg-transparent before:content-[''] before:transition-colors before:duration-moderate-01 " +
    'before:ease-out motion-reduce:before:transition-none hover:before:bg-(--border-strong) ' +
    'data-[resizing]:before:bg-(--ring-color) ' +
    'group-data-[row-end]/head:hidden group-data-[row-end]/head:group-data-[overflow-start]/scroll:block group-data-[row-end]/head:group-data-[overflow-end]/scroll:block'
</script>

<template>
  <th
    ref="rootEl"
    data-slot="table-head-cell"
    v-bind="$attrs"
    :data-testid="testId"
    :data-type="type"
    :data-sortable="sortable || null"
    :data-sort="sortable ? sortDirection : null"
    :data-align="align"
    :data-grow="growAttr"
    :data-frozen="frozen ?? null"
    :data-resizable="resizable || null"
    :data-movable="gripShown || null"
    :data-divided="divided || null"
    :data-principal="(growAttr !== null && principal) || null"
    :data-compact="compact || null"
    :aria-sort="ariaSort"
    :class="ROOT_CLASS"
  >
    <span
      v-if="frozen === 'end'"
      aria-hidden="true"
      data-slot="table-frozen-cue"
      :class="FROZEN_CUE_CLASS"
    />
    <slot v-if="type === 'checkbox'" />
    <slot v-else-if="type === 'action'">
      <span class="sr-only">{{ t('tableHeadCell.actions') }}</span>
    </slot>
    <template v-else>
      <button
        v-if="gripShown"
        type="button"
        data-column-grip
        :data-testid="`${testId}__grip`"
        :aria-labelledby="`${moveById} ${labelId}`"
        :aria-describedby="moveHintId"
        :class="GRIP_CLASS"
        @click.stop
        @pointerdown="onGripPointerdown"
        @keydown="onGripKeydown"
      >
        <i
          aria-hidden="true"
          class="az az-grip-vertical"
        />
      </button>
      <span
        v-if="gripShown"
        :id="moveById"
        hidden
        >{{ t('tableHeadCell.move') }}</span
      >
      <span
        v-if="gripShown"
        :id="moveHintId"
        hidden
        >{{ t('tableHeadCell.moveHint') }}</span
      >
      <span
        :id="labelId"
        class="min-w-0 flex-1 truncate text-[length:inherit] group-data-[align=end]/head:flex-initial"
        ><slot
      /></span>
      <span
        v-if="sortable"
        :id="sortById"
        hidden
        >{{ t('tableHeadCell.sortBy') }}</span
      >
      <span
        v-if="sortState"
        :id="sortStateId"
        hidden
        >{{ sortState }}</span
      >
      <span
        v-if="sortable"
        :class="SORT_CLASS"
        @click.stop
        @keydown.stop
      >
        <TableSortButton
          :sort-direction="sortDirection"
          :aria-labelledby="`${sortById} ${labelId}`"
          :aria-describedby="sortState ? sortStateId : undefined"
          @sort="onSort"
        />
      </span>
    </template>
    <span
      v-if="resizable"
      aria-hidden="true"
      :data-resizing="resizing || null"
      :class="RESIZE_CLASS"
      @mousedown.stop="resizeHandler"
      @touchstart.stop="resizeHandler"
      @click.stop
    />
  </th>
</template>
