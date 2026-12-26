<script setup lang="ts">
  import DataTable, { type TableColumn } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import EmptyState from '@aziontech/ui/empty-state'

  import { requestsCell, transferredCell } from './dashboard-analytics.analytics-report'

  export interface ExpandedTableProps {
    /** The rows; each has an id and a requests count. */
    rows: object[]
    /** The table columns. */
    columns: TableColumn[]
    /** Writes the requests count of a row. */
    formatCount: (value: number) => string
    /** Writes the data transferred by a row, in bytes; unset prints the value as it is. */
    formatBytes?: (value: number) => string
    /** The rows are loading. */
    loading?: boolean
    /** Title of the empty state. */
    emptyTitle: string
    /** Description of the empty state. */
    emptyDescription: string
  }

  withDefaults(defineProps<ExpandedTableProps>(), { formatBytes: undefined, loading: false })
</script>

<template>
  <DataTable
    :data="rows"
    :columns="columns"
    row-key="id"
    sortable
    density="compact"
    bordered
    :loading="loading"
  >
    <template #empty>
      <EmptyState
        size="small"
        icon="az az-chart-line"
        :title="emptyTitle"
        :description="emptyDescription"
      />
    </template>

    <template #cell-requests="{ row }">
      <span class="tabular-nums"><bdi>{{ requestsCell(row, formatCount) }}</bdi></span>
    </template>
    <template #cell-dataTransferred="{ row }">
      <bdi class="tabular-nums">{{ transferredCell(row, formatBytes) }}</bdi>
    </template>
    <template #pagination>
      <DataTablePagination :page-size="10" />
    </template>
  </DataTable>
</template>
