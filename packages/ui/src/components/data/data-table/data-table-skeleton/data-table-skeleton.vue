<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import Skeleton from '../../../feedback/skeleton/skeleton.vue'
  import TableBody from '../../table/table-body/table-body.vue'
  import TableCell from '../../table/table-cell/table-cell.vue'
  import TableRow from '../../table/table-row/table-row.vue'
  import { useDataTableContext } from '../composables/use-data-table-context'
  import { STACKED_CELL_CLASS } from '../lib/data-table-classes'

  defineOptions({ name: 'DataTableSkeleton', inheritAttrs: false })

  export interface DataTableSkeletonProps {
    /** Skeleton rows of a first load, while the table holds no row yet. 0 draws the page size capped at 10. */
    rows?: number
    /** On a phone, draws a line per column hidden there in the principal cell. Turn it off when the loaded cell does not repeat them. */
    showSummary?: boolean
  }

  const props = withDefaults(defineProps<DataTableSkeletonProps>(), {
    rows: 0,
    showSummary: true
  })

  const attrs = useAttrs()
  const { view } = useDataTableContext()
  const {
    testId: tableTestId,
    props: tableProps,
    headers,
    skeletonRowCountOf,
    viewOf,
    selectionFrozen,
    selectionStyle,
    narrowSummaryLines,
    stackedRowClass
  } = view
  const { active: reorderActive, frozen: reorderFrozen } = view.reorder

  const testId = computed<string>(() => {
    const given = attrs['data-testid']
    return typeof given === 'string' ? given : 'data-table-skeleton'
  })
  const rowCount = computed<number>(() => skeletonRowCountOf(props.rows))
</script>

<template>
  <TableBody
    key="skeleton"
    data-slot="data-table-skeleton"
    v-bind="$attrs"
    :data-testid="testId"
  >
    <TableRow
      v-for="n in rowCount"
      :key="'sk-' + n"
      :class="stackedRowClass"
    >
      <TableCell
        v-if="reorderActive"
        key="reorder"
        type="checkbox"
        :frozen="reorderFrozen ? 'start' : undefined"
        :class="tableProps.stackable ? STACKED_CELL_CLASS : undefined"
      />
      <TableCell
        v-if="tableProps.selectable"
        key="select"
        type="checkbox"
        :frozen="selectionFrozen ? 'start' : undefined"
        :style="selectionStyle"
        :class="tableProps.stackable ? STACKED_CELL_CLASS : undefined"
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
          v-if="viewOf(header.column.id).principal && showSummary && narrowSummaryLines > 0"
          class="flex w-full min-w-0 flex-col gap-(--spacing-2xs)"
        >
          <Skeleton height="0.875rem" />
          <div
            :data-testid="`${tableTestId}__loading-summary`"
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
