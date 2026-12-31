<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DataTable, {
    type DropdownMenuItemValue,
    type TableColumn,
    type TableExposed
  } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import type { DropdownMenuItemData } from '@aziontech/ui/dropdown-menu'
  import FileSize from '@aziontech/ui/file-size'
  import ListState from '@aziontech/ui/list-state'
  import ResourceActions from '@aziontech/ui/resource-actions'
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
      /** A search or filter narrows the rows, so an empty table reads as no match. */
      filtered?: boolean
      /** Builds the address of the Events page filtered to one bucket; left out, the row menu has no View in Events. */
      eventsHref?: (bucket: StorageBucket) => string
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<BucketListCopy>
    }>(),
    { filtered: false, eventsHref: undefined, labels: () => ({}) }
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

  const rowActions = computed<DropdownMenuItemData[]>(() => [
    { value: 'open', label: copy.value.open, icon: 'az az-folder-open' },
    { value: 'delete', label: copy.value.delete, icon: 'az az-trash', severity: 'danger' }
  ])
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
      <ResourceActions
        :name="row.name"
        :items="rowActions"
        :events-href="eventsHref?.(row)"
        @select="(event, value) => emit('action', event, { value, row })"
      />
    </template>
    <template #empty>
      <ListState
        size="medium"
        :count="tableProps.data.length"
        :filtered="filtered"
        :no-match="copy.noMatchTitle"
        :no-match-description="copy.noMatchDescription"
      >
        <template #no-match-actions>
          <Button
            :label="copy.clearFilters"
            variant="secondary"
            size="small"
            @click="(event: MouseEvent) => emit('clear-filters', event)"
          />
        </template>
      </ListState>
    </template>
    <template #pagination>
      <DataTablePagination
        v-bind="paginationProps"
        manual
      />
    </template>
  </DataTable>
</template>
