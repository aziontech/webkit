<script setup lang="ts">
  import Checkbox from '../../../input/checkbox/checkbox.vue'
  import SlotOutlet from '../../table/parts/slot-outlet'
  import TableHeadCell from '../../table/table-head-cell/table-head-cell.vue'
  import TableHeader from '../../table/table-header/table-header.vue'
  import TableRow from '../../table/table-row/table-row.vue'
  import { useDataTableContext } from '../composables/use-data-table-context'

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
    selectionFrozen,
    selectionStyle,
    reorder
  } = view
  const { active: reorderActive, frozen: reorderFrozen } = reorder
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
        data-slot="reorder-cell"
      >
        <span class="sr-only">{{ t('dataTable.reorderColumn') }}</span>
      </TableHeadCell>
      <TableHeadCell
        v-if="props.selectable"
        key="select"
        type="checkbox"
        :frozen="selectionFrozen ? 'start' : undefined"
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
        :resizable="isResizable(header)"
        :resizing="resizingColumnId === header.column.id"
        :resize-handler="(event) => startResize(header, event)"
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
        <span
          v-else-if="viewOf(header.column.id).type === 'action'"
          class="sr-only"
          >{{ t('dataTable.actionsColumn') }}</span
        >
      </TableHeadCell>
    </TableRow>
  </TableHeader>
</template>
