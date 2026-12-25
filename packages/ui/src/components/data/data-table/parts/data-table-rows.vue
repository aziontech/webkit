<script setup lang="ts">
  import { computed } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import IconButton from '../../../action/icon-button/icon-button.vue'
  import SlotOutlet from '../../table/parts/slot-outlet'
  import TableBody from '../../table/table-body/table-body.vue'
  import TableCell from '../../table/table-cell/table-cell.vue'
  import TableRow from '../../table/table-row/table-row.vue'
  import { useDataTableContext } from '../composables/use-data-table-context'
  import type { DataTableRow } from '../injection-key'
  import { principalIndexOf } from '../lib/column-meta'
  import { EXPAND_TOGGLE_CLASS, STACKED_CELL_CLASS } from '../lib/data-table-classes'
  import DataTableRowCheckbox from './data-table-row-checkbox.vue'

  defineOptions({ name: 'DataTableRows' })

  const DATA_ROW_CLASS =
    'relative transition-opacity duration-fast-02 ease-productive-entrance ' +
    'motion-reduce:transition-none after:pointer-events-none after:absolute after:inset-0 after:z-20 ' +
    'data-[dragging]:opacity-60 data-[dragging]:after:outline-dashed data-[dragging]:after:outline-2 data-[dragging]:after:-outline-offset-2 data-[dragging]:after:outline-(--accent) ' +
    'data-[drop=before]:after:shadow-[inset_0_2px_0_var(--accent)] data-[drop=after]:after:shadow-[inset_0_-2px_0_var(--accent)] ' +
    'data-[live-boundary]:shadow-[inset_0_2px_0_var(--success)] ' +
    'outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-solid focus-visible:after:outline-(--ring-color)'
  const STRIPE_CLASS =
    '[--table-row-bg:var(--bg-surface-overlay)] dark:[--table-row-bg:var(--bg-surface-raised)]'

  const { view } = useDataTableContext()
  const { locale } = useTranslate()
  const {
    testId,
    slots,
    hasSlot,
    t,
    props,
    treeActive,
    rowTotal,
    renderedRows,
    columnViews,
    viewOf,
    windowed,
    windowStart,
    virtualActive,
    virtualSpacers,
    lazyActive,
    lazyGap,
    setLazySentinelEl,
    trackRow,
    selectionFrozen,
    selectionStyle,
    stackedLabelOf,
    stackedRowClass,
    bodyTransition,
    onBodyEntered,
    onRowClick,
    rowFocusActive,
    treeTabStop,
    treePlacement,
    toggleTreeRow,
    onTreeFocusin,
    onTreeKeydown,
    liveBoundaryId,
    reorder
  } = view
  const {
    active: reorderActive,
    locked: reorderLocked,
    frozen: reorderFrozen,
    hintId: reorderHintId,
    dragId,
    orderedCount,
    dropOf,
    canMove,
    labelOf,
    onKeydown: onHandleKeydown,
    onPointerdown: onHandlePointerdown,
    onPointermove: onHandlePointermove,
    onPointerup: onHandlePointerup,
    onPointercancel: onHandlePointercancel
  } = reorder

  type DataTableCell = ReturnType<DataTableRow['getVisibleCells']>[number]

  interface RowEntry {
    row: DataTableRow
    canSelect: boolean
    canExpand: boolean
    expanded: boolean
    cells: { id: string; column: DataTableCell['column']; value: unknown }[]
  }

  const rowEntries = computed<RowEntry[]>(() =>
    renderedRows.value.map((row) => ({
      row,
      canSelect: row.getCanSelect(),
      canExpand: row.getCanExpand(),
      expanded: row.getIsExpanded(),
      cells: row
        .getVisibleCells()
        .map((cell) => ({ id: cell.id, column: cell.column, value: cell.getValue() }))
    }))
  )

  const isDivided = (id: string): boolean => !view.stacked.value && viewOf(id).divided
  const leadDivided = computed<boolean>(
    () => !view.stacked.value && [...columnViews.value.values()].some((column) => column.divided)
  )

  const isBlankLine = ({ column, value }: RowEntry['cells'][number]): boolean => {
    if (viewOf(column.id).stackedLabel !== 'hidden') return false
    const readsField = 'accessorKey' in column.columnDef && Boolean(column.columnDef.accessorKey)
    return value === '' || value === null || (value === undefined && readsField)
  }

  const rowNameOf = (record: Record<string, unknown>, id: string): string => {
    const column = props.columns[principalIndexOf(props.columns)]
    const key = column?.accessorKey ?? column?.id
    const value = key ? record[key] : undefined
    return value === undefined || value === null || value === '' ? id : String(value)
  }
</script>

<template>
  <Transition
    :enter-active-class="bodyTransition.active"
    :enter-from-class="bodyTransition.from"
    :enter-to-class="bodyTransition.to"
    @after-enter="onBodyEntered"
    @enter-cancelled="onBodyEntered"
  >
    <TableBody
      v-if="!props.loading && !props.error && rowTotal > 0"
      key="rows"
      :style="virtualSpacers ? { overflowAnchor: 'none' } : undefined"
    >
      <tr
        v-if="virtualSpacers?.before"
        inert
        data-slot="data-table-spacer"
        class="block shrink-0"
        :style="{ height: `${virtualSpacers.before}px` }"
      />
      <TableRow
        v-for="({ row, canSelect, canExpand, expanded, cells }, index) in rowEntries"
        :key="row.id"
        :ref="virtualActive ? (el) => trackRow(el, row.id) : undefined"
        v-memo="[
          row.getIsSelected(),
          row.original,
          columnViews,
          props.striped,
          props.stackable,
          windowed,
          virtualActive,
          windowStart + index,
          reorderActive,
          reorderLocked,
          dragId === row.id,
          dropOf(row.id),
          orderedCount,
          treeActive,
          rowFocusActive,
          expanded,
          canSelect,
          canExpand,
          cells.length,
          row.id === treeTabStop,
          treePlacement.get(row.id),
          row.id === liveBoundaryId,
          locale
        ]"
        :selected="row.getIsSelected()"
        :aria-rowindex="windowed ? windowStart + index + 2 : undefined"
        :aria-level="treeActive ? row.depth + 1 : undefined"
        :aria-setsize="treePlacement.get(row.id)?.setsize"
        :aria-posinset="treePlacement.get(row.id)?.posinset"
        :aria-expanded="treeActive && canExpand ? expanded : undefined"
        :tabindex="rowFocusActive ? (row.id === treeTabStop ? 0 : -1) : undefined"
        :data-tree-row="treeActive ? row.id : undefined"
        :data-focus-row="rowFocusActive ? row.id : undefined"
        :data-depth="treeActive ? row.depth : undefined"
        :data-reorder-row="reorderActive ? row.id : undefined"
        :data-dragging="dragId === row.id || undefined"
        :data-drop="dropOf(row.id)"
        :data-live-boundary="row.id === liveBoundaryId || undefined"
        :class="[
          stackedRowClass,
          props.striped && (windowStart + index) % 2 === 1 ? STRIPE_CLASS : undefined,
          DATA_ROW_CLASS
        ]"
        @click="onRowClick($event, row)"
        @keydown="onTreeKeydown($event, row)"
        @focusin="rowFocusActive && onTreeFocusin(row)"
      >
        <TableCell
          v-if="reorderActive"
          key="reorder"
          type="checkbox"
          :frozen="reorderFrozen ? 'start' : undefined"
          :divided="leadDivided"
          data-slot="reorder-cell"
          :class="props.stackable ? STACKED_CELL_CLASS : undefined"
        >
          <IconButton
            icon="az az-menu"
            variant="outline"
            size="small"
            :aria-label="labelOf(row.id, windowStart + index)"
            :aria-describedby="reorderHintId"
            :disabled="reorderLocked || !canMove(row.id)"
            :data-reorder-handle="row.id"
            :data-testid="`${testId}__reorder-handle`"
            class="cursor-grab touch-none active:cursor-grabbing"
            @click.stop
            @keydown="(event: KeyboardEvent) => onHandleKeydown(event, row.id)"
            @pointerdown="(event: PointerEvent) => onHandlePointerdown(event, row.id)"
            @pointermove="onHandlePointermove"
            @pointerup="onHandlePointerup"
            @pointercancel="onHandlePointercancel"
          />
        </TableCell>
        <TableCell
          v-if="props.selectable"
          key="select"
          type="checkbox"
          :frozen="selectionFrozen ? 'start' : undefined"
          :divided="leadDivided"
          :style="selectionStyle"
          :class="props.stackable ? STACKED_CELL_CLASS : undefined"
        >
          <DataTableRowCheckbox
            v-if="canSelect"
            :row="row"
            :label="t('table.selectRow', { row: rowNameOf(row.original, row.id) })"
          />
        </TableCell>
        <TableCell
          v-for="cell in cells"
          :key="cell.id"
          :style="viewOf(cell.column.id).style"
          :grow="viewOf(cell.column.id).grow"
          :principal="viewOf(cell.column.id).principal"
          :align="viewOf(cell.column.id).align"
          :frozen="viewOf(cell.column.id).frozen"
          :type="viewOf(cell.column.id).type"
          :divided="isDivided(cell.column.id)"
          :data-blank="isBlankLine(cell) || null"
          :class="viewOf(cell.column.id).cellClass"
        >
          <span
            v-if="
              viewOf(cell.column.id).stackedField &&
              viewOf(cell.column.id).stackedLabel !== 'hidden'
            "
            aria-hidden="true"
            :data-testid="`${testId}__stacked-label`"
            :data-above="viewOf(cell.column.id).stackedLabel === 'above' || null"
            class="hidden w-2/5 shrink-0 truncate text-label-sm text-(--text-muted) @max-lg/table:block data-above:w-full data-above:whitespace-normal data-above:text-body-xs"
            >{{ stackedLabelOf(cell.column) }}</span
          >
          <span
            v-if="treeActive && viewOf(cell.column.id).principal"
            aria-hidden="true"
            data-slot="tree-gutter"
            class="flex shrink-0 justify-end"
            :style="{ inlineSize: `calc(var(--spacing-md) * ${row.depth} + var(--size-7))` }"
          >
            <span
              v-if="canExpand"
              aria-hidden="true"
              :data-testid="`${testId}__expand-toggle`"
              :class="EXPAND_TOGGLE_CLASS"
              @click.stop="toggleTreeRow(row)"
            >
              <i
                class="text-body-xs"
                :class="expanded ? 'az az-chevron-down' : 'az az-chevron-right rtl:-scale-x-100'"
              />
            </span>
          </span>
          <SlotOutlet
            v-if="hasSlot('cell-' + cell.column.id)"
            :slots="slots"
            :name="'cell-' + cell.column.id"
            :scope="{ row: row.original, value: cell.value }"
          />
          <span
            v-else
            dir="auto"
            class="min-w-0 flex-1 truncate [text-align:-webkit-match-parent] [text-align:match-parent]"
            >{{ cell.value }}</span
          >
        </TableCell>
      </TableRow>
      <tr
        v-if="virtualSpacers?.after"
        inert
        data-slot="data-table-spacer"
        class="block shrink-0"
        :style="{ height: `${virtualSpacers.after}px` }"
      />
      <tr
        v-if="lazyActive"
        :ref="setLazySentinelEl"
        inert
        :data-testid="`${testId}__lazy-rows`"
        class="block"
        :style="{ height: `${lazyGap}px` }"
      />
    </TableBody>
  </Transition>
</template>
