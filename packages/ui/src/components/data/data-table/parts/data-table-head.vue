<script setup lang="ts">
  import { computed, ref } from 'vue'

  import Checkbox from '../../../input/checkbox/checkbox.vue'
  import SlotOutlet from '../../table/parts/slot-outlet'
  import TableHeadCell from '../../table/table-head-cell/table-head-cell.vue'
  import TableHeader from '../../table/table-header/table-header.vue'
  import TableRow from '../../table/table-row/table-row.vue'
  import { useDataTableColumnMove } from '../composables/use-data-table-column-move'
  import { useDataTableContext } from '../composables/use-data-table-context'
  import { narrowColumnIdsOf } from '../lib/column-view-classes'

  defineOptions({ name: 'DataTableHead' })

  const { view } = useDataTableContext()
  const {
    slots,
    hasSlot,
    t,
    props,
    headers,
    pageSelection,
    toggleAllPageRows,
    viewOf,
    sortDirectionOf,
    isResizable,
    resizingColumnId,
    startResize,
    stepResize,
    selectionFrozen,
    selectionStyle,
    reorder
  } = view
  const { active: reorderActive, frozen: reorderFrozen } = reorder
  const { isMovable, onMoveStart, onMoveKeydown, onMoveStep, moveDirectionsOf } =
    useDataTableColumnMove({
      table: view.table,
      headers,
      columns: () => props.columns,
      stacked: view.stacked,
      root: () => view.root.value,
      t,
      emit: view.emitColumnMove
    })
  const onResize = (
    header: (typeof headers.value)[number],
    event: MouseEvent | TouchEvent | KeyboardEvent,
    step?: number
  ): void => {
    if (step !== undefined) stepResize(header.column, event, step)
    else if (!('key' in event)) startResize(header.column, event)
  }
  const isDivided = (id: string): boolean => !view.stacked.value && viewOf(id).divided
  const leadDivided = computed<boolean>(() =>
    headers.value.some((header) => isDivided(header.column.id))
  )
  const scrollingIds = computed<string[]>(() =>
    headers.value
      .map((header) => header.column.id)
      .filter((id) => viewOf(id).type !== 'action' && !viewOf(id).frozen)
  )
  const rowEndId = computed<string | undefined>(() => scrollingIds.value.at(-1))
  const narrowRowEndId = computed<string | undefined>(() => {
    const shown = narrowColumnIdsOf(headers.value)
    return scrollingIds.value.filter((id) => shown.has(id)).at(-1)
  })
  const resizeFocusId = ref<string>()
  const resizeStopId = computed<string | undefined>(() => {
    const ids = headers.value.filter(isResizable).map((header) => header.column.id)
    const inner = ids.filter((id) => id !== rowEndId.value)
    return inner.find((id) => id === resizeFocusId.value) ?? inner[0] ?? ids[0]
  })
  const onHeadFocusin = (event: FocusEvent, id: string): void => {
    if (event.target instanceof Element && event.target.matches('[data-slot="table-resize-menu"]'))
      resizeFocusId.value = id
  }
</script>

<template>
  <TableHeader
    frozen
    :density="props.density"
    :class="props.stackable ? '@max-lg/table:sr-only!' : undefined"
  >
    <TableRow>
      <TableHeadCell
        v-if="reorderActive"
        key="reorder"
        type="checkbox"
        :frozen="reorderFrozen ? 'start' : undefined"
        :divided="leadDivided"
        data-slot="reorder-cell"
      >
        <span class="sr-only">{{ t('dataTable.reorderColumn') }}</span>
      </TableHeadCell>
      <TableHeadCell
        v-if="props.selectable"
        key="select"
        type="checkbox"
        :frozen="selectionFrozen ? 'start' : undefined"
        :divided="leadDivided"
        :style="selectionStyle"
      >
        <Checkbox
          :class="props.stackable ? '@max-lg/table:hidden' : undefined"
          :model-value="pageSelection === 'all'"
          :indeterminate="pageSelection === 'some'"
          :aria-label="t('table.selectAll')"
          @update:model-value="(v) => toggleAllPageRows(!!v)"
        />
      </TableHeadCell>
      <TableHeadCell
        v-for="header in headers"
        :key="header.id"
        :type="viewOf(header.column.id).type"
        :grow="viewOf(header.column.id).grow"
        :principal="viewOf(header.column.id).principal"
        :align="viewOf(header.column.id).align"
        :frozen="viewOf(header.column.id).frozen"
        :style="viewOf(header.column.id).style"
        :class="viewOf(header.column.id).cellClass"
        :sortable="header.column.getCanSort()"
        :sort-direction="sortDirectionOf(header)"
        :movable="isMovable(header)"
        :move-directions="isMovable(header) ? moveDirectionsOf(header) : undefined"
        :divided="isDivided(header.column.id)"
        :data-column-id="header.column.id"
        :resizable="isResizable(header) && !view.stacked.value"
        :resizing="resizingColumnId === header.column.id"
        :resize-stop="resizeStopId === header.column.id"
        :data-row-end="rowEndId === header.column.id || undefined"
        :data-narrow-row-end="narrowRowEndId === header.column.id || undefined"
        :resize-handler="(event, step) => onResize(header, event, step)"
        @focusin="(event: FocusEvent) => onHeadFocusin(event, header.column.id)"
        @move-start="(event) => onMoveStart(header, event)"
        @move-step="(event, direction) => onMoveStep(header, event, direction)"
        @move-keydown="(event) => onMoveKeydown(header, event)"
        @sort="
          (direction) =>
            direction === 'none'
              ? header.column.clearSorting()
              : header.column.toggleSorting(direction === 'descending')
        "
      >
        <SlotOutlet
          v-if="hasSlot('header-' + header.column.id)"
          :slots="slots"
          :name="'header-' + header.column.id"
          :scope="{ column: header.column }"
        />
        <template v-else-if="header.column.columnDef.header">{{
          header.column.columnDef.header
        }}</template>
      </TableHeadCell>
    </TableRow>
  </TableHeader>
</template>
