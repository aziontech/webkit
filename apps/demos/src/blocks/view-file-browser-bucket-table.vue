<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DataTable, {
    type DropdownMenuItemValue,
    type TableColumn,
    type TableExposed
  } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import EmptyState from '@aziontech/ui/empty-state'
  import FileSize from '@aziontech/ui/file-size'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import type {
    CollectionPaginationProps,
    CollectionTableProps
  } from '@aziontech/ui/use-collection'
  import { computed, ref } from 'vue'

  import { BUCKET_LIST_COPY, type BucketListCopy } from './view-file-browser.bucket-list-copy'
  import type { StorageBucket } from './view-file-browser.buckets'

  const props = withDefaults(
    defineProps<{
      tableProps: CollectionTableProps<StorageBucket, TableColumn>
      paginationProps: CollectionPaginationProps
      loading: boolean
      /** The address of the bucket list; each bucket name links to it plus the name. */
      bucketsHref: string
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<BucketListCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    action: [event: Event, payload: { value: DropdownMenuItemValue; row: StorageBucket }]
    'clear-filters': [event: MouseEvent]
  }>()

  const copy = computed<BucketListCopy>(() => ({ ...BUCKET_LIST_COPY, ...props.labels }))

  const bucketTo = (bucket: StorageBucket) =>
    `${props.bucketsHref.replace(/\/$/, '')}/${encodeURIComponent(bucket.name)}`

  const tableEl = ref<TableExposed<StorageBucket> | null>(null)

  defineExpose({
    exportCsv: (filename: string) => tableEl.value?.exportCsv({ filename })
  })
</script>

<template>
  <DataTable
    ref="tableEl"
    v-bind="tableProps"
    :loading="loading"
    sortable
    :bordered="false"
  >
    <template #cell-name="{ row }">
      <TableCellLink
        :label="row.name"
        :to="bucketTo(row)"
        :destination="copy.bucketDestination"
        icon="az az-database"
      />
    </template>
    <template #cell-bytes="{ row }">
      <span class="tabular-nums text-(--text-muted)">
        <FileSize :bytes="row.bytes" />
      </span>
    </template>
    <template #cell-createdAt="{ value }">
      <TableCellTime :value="value" />
    </template>
    <template #cell-actions="{ row }">
      <TableCellActions
        :name="row.name"
        @select="(event, value) => emit('action', event, { value, row })"
      >
        <DropdownMenuGroup>
          <DropdownMenuItem
            value="open"
            :label="copy.open"
          >
            <template #leading
              ><i
                class="az az-folder-open"
                aria-hidden="true"
            /></template>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuGroup>
          <DropdownMenuItem
            value="delete"
            :label="copy.delete"
            severity="danger"
          >
            <template #leading
              ><i
                class="az az-trash"
                aria-hidden="true"
            /></template>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </TableCellActions>
    </template>
    <template #empty>
      <EmptyState
        size="medium"
        icon="az az-filter-off"
        :title="copy.noMatchTitle"
        :description="copy.noMatchDescription"
      >
        <template #actions>
          <Button
            :label="copy.clearFilters"
            variant="outline"
            size="small"
            @click="(event: MouseEvent) => emit('clear-filters', event)"
          />
        </template>
      </EmptyState>
    </template>
    <template #pagination>
      <DataTablePagination
        v-bind="paginationProps"
        manual
      />
    </template>
  </DataTable>
</template>
