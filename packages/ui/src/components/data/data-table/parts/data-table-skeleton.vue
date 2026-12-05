<script setup lang="ts">
  import Skeleton from '../../../feedback/skeleton/skeleton.vue'
  import TableBody from '../../table/table-body/table-body.vue'
  import TableCell from '../../table/table-cell/table-cell.vue'
  import TableRow from '../../table/table-row/table-row.vue'
  import { useDataTableContext } from '../composables/use-data-table-context'
  import { STACKED_CELL_CLASS, STACKED_ROW_CLASS } from '../lib/data-table-classes'

  defineOptions({ name: 'DataTableSkeleton' })

  const { view } = useDataTableContext()
  const {
    testId,
    props,
    headers,
    skeletonRowCount,
    viewOf,
    selectionFrozen,
    selectionStyle,
    narrowSummaryLines
  } = view
  const { active: reorderActive, frozen: reorderFrozen } = view.reorder
</script>

<template>
  <TableBody key="skeleton">
    <TableRow
      v-for="n in skeletonRowCount"
      :key="'sk-' + n"
      :class="props.stackable ? STACKED_ROW_CLASS : undefined"
    >
      <TableCell
        v-if="reorderActive"
        key="reorder"
        type="checkbox"
        :frozen="reorderFrozen ? 'start' : undefined"
        :class="props.stackable ? STACKED_CELL_CLASS : undefined"
      />
      <TableCell
        v-if="props.selectable"
        key="select"
        type="checkbox"
        :frozen="selectionFrozen ? 'start' : undefined"
        :style="selectionStyle"
        :class="props.stackable ? STACKED_CELL_CLASS : undefined"
      >
        <Skeleton
          variant="rectangle"
          width="16px"
          height="16px"
        />
      </TableCell>
      <TableCell
        v-for="header in headers"
        :key="header.id"
        :style="viewOf(header.column.id).style"
        :grow="viewOf(header.column.id).grow"
        :principal="viewOf(header.column.id).principal"
        :align="viewOf(header.column.id).align"
        :frozen="viewOf(header.column.id).frozen"
        :type="viewOf(header.column.id).type"
        :class="viewOf(header.column.id).cellClass"
      >
        <div
          v-if="viewOf(header.column.id).principal && narrowSummaryLines > 0"
          class="flex w-full min-w-0 flex-col gap-(--spacing-2xs)"
        >
          <Skeleton height="0.875rem" />
          <div
            :data-testid="`${testId}__loading-summary`"
            class="hidden min-w-0 flex-col gap-(--spacing-2xs) @max-sm/table:flex"
          >
            <Skeleton
              v-for="line in narrowSummaryLines"
              :key="'summary-' + line"
              :width="line === 1 ? '60%' : '40%'"
              :height="line === 1 ? '1.25rem' : '1rem'"
            />
          </div>
        </div>
        <Skeleton
          v-else-if="viewOf(header.column.id).type !== 'action'"
          height="0.875rem"
        />
      </TableCell>
    </TableRow>
  </TableBody>
</template>
