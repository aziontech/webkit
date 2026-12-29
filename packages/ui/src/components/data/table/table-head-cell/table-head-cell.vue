<script setup lang="ts">
  import { computed, inject, ref, useAttrs, useId } from 'vue'

  import { useElementListener } from '../../../../composables/use-element-listener'
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import {
    nextSortDirection,
    type TableHeadCellMoveDirection,
    TableRowGroupInjectionKey,
    type TableSortDirection
  } from '../injection-key'
  import { LazyTableHeadCellGrip } from '../lib/lazy-head-cell-grip'
  import TableResizeHandle from '../parts/table-resize-handle.vue'
  import TableSortButton from '../table-sort-button/table-sort-button.vue'

  defineOptions({
    name: 'TableHeadCell',
    inheritAttrs: false
  })

  export type TableHeadCellType = 'default' | 'checkbox' | 'action' | 'slot'
  export type TableHeadCellAlign = 'start' | 'center' | 'end'
  export type TableHeadCellGrow = 1 | 2 | 3
  export type TableHeadCellFrozen = 'start' | 'end'
  export type { TableHeadCellMoveDirection, TableSortDirection }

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
    /** Sides the column can still move to; the grip's menu shows the other side disabled. */
    moveDirections?: TableHeadCellMoveDirection[]
    /** Draws a line on the header's end edge, for a table that rules its columns; the last header of the row never draws one. */
    divided?: boolean
    /** Renders a handle on the end edge: a drag sets the width, a click opens a menu that steps it. */
    resizable?: boolean
    /** Whether this column is currently being resized (drag active). */
    resizing?: boolean
    /** Starts the resize drag on mousedown or touchstart; called with a `step` in pixels when the width menu asks for a wider (positive) or narrower (negative) column. */
    resizeHandler?: (
      event: MouseEvent | globalThis.TouchEvent | KeyboardEvent,
      step?: number
    ) => void
    /** Puts the width button in the Tab order; DataTable gives it to one column, and the arrow keys reach the others. */
    resizeStop?: boolean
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
    moveDirections: () => ['start', 'end'],
    divided: false,
    resizable: false,
    resizing: false,
    resizeHandler: undefined,
    resizeStop: true
  })

  const emit = defineEmits<{
    sort: [direction: TableSortDirection]
    'move-start': [event: PointerEvent]
    'move-keydown': [event: KeyboardEvent]
    'move-step': [event: MouseEvent | KeyboardEvent, direction: TableHeadCellMoveDirection]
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
  const rootEl = ref<HTMLElement | null>(null)

  const growAttr = computed<number | null>(() =>
    props.type === 'checkbox' || props.type === 'action'
      ? null
      : (props.grow ?? (props.principal ? 2 : 1))
  )

  const labelledBy = computed<string | undefined>(() => {
    const own = attrs['aria-labelledby']
    if (typeof own === 'string') return own
    const unnamed = props.type === 'checkbox' || props.type === 'action'
    return attrs['aria-label'] || unnamed ? undefined : labelId
  })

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

  const ROOT_CLASS =
    'group/head relative flex h-(--height-cell-md) min-w-0 items-center gap-(--spacing-xs) px-(--spacing-sm) ' +
    'data-[sortable]:cursor-pointer data-[sortable]:select-none ' +
    'data-[compact]:h-(--height-cell-sm) pointer-coarse:has-data-[slot=table-resize-menu]:gap-(--spacing-md) pointer-coarse:data-[resizable]:pe-(--spacing-md) ' +
    'data-[sortable]:not-data-[column-shift]:transition-colors data-[sortable]:duration-moderate-01 data-[sortable]:ease-out motion-reduce:transition-none ' +
    'data-[sortable]:hover:bg-[linear-gradient(var(--bg-hover),var(--bg-hover))] data-[sortable]:hover:text-(--text-default) ' +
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
    :aria-labelledby="labelledBy"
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
      <span
        v-if="gripShown"
        class="relative z-30 -ms-(--spacing-2xs) flex h-6 w-4 shrink-0 pointer-coarse:hidden group-data-[align=end]/head:group-data-[sortable]/head:order-last"
      >
        <LazyTableHeadCellGrip
          :test-id="testId"
          :label-id="labelId"
          :directions="moveDirections"
          @move-step="
            (event: MouseEvent | KeyboardEvent, direction: TableHeadCellMoveDirection) =>
              emit('move-step', event, direction)
          "
          @move-start="(event: PointerEvent) => emit('move-start', event)"
          @move-keydown="(event: KeyboardEvent) => emit('move-keydown', event)"
        />
      </span>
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
    <TableResizeHandle
      v-if="resizable"
      :test-id="testId"
      :label-id="labelId"
      :resizing="resizing"
      :resize-handler="resizeHandler"
      :tab-stop="resizeStop"
    />
  </th>
</template>
