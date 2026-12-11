<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import DataTable, {
    type DropdownMenuItemValue,
    type TableColumn,
    type TableExposed
  } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import { toast } from '@aziontech/ui/toast'
  import {
    type FilteringProperty,
    routerAdapter,
    useCollection
  } from '@aziontech/ui/use-collection'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, ref, watch } from 'vue'
  import { useRouter } from 'vue-router'

  import CollectionControls from '../blocks/table-view-collection-controls.vue'
  import { avatarOf } from '../lib/people'
  import {
    removeStorageBucket,
    type StorageBucketRecord,
    storageBuckets
  } from '../lib/storage-buckets'
  import { tablePreferences } from '../lib/table-preferences'

  const router = useRouter()
  const { formatFileSize, formatNumber } = useLocale()

  const loading = ref(false)
  let refreshTimer: ReturnType<typeof setTimeout> | undefined

  const refresh = () => {
    if (loading.value) return
    loading.value = true
    clearTimeout(refreshTimer)
    refreshTimer = setTimeout(() => {
      loading.value = false
    }, 700)
  }

  const properties = computed<FilteringProperty[]>(() => [
    { key: 'name', label: 'Name' },
    {
      key: 'access',
      label: 'Edge access',
      options: [{ value: 'Read and write' }, { value: 'Read only' }, { value: 'Restricted' }]
    },
    { key: 'modifiedAt', label: 'Last modified', type: 'date' }
  ])

  const columns: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', sortable: true, principal: true, hideable: false },
    { accessorKey: 'access', header: 'Edge access', sortable: true, minWidth: 144 },
    {
      accessorKey: 'objects',
      header: 'Objects',
      sortable: true,
      align: 'end',
      minWidth: 96,
      narrow: false
    },
    {
      accessorKey: 'bytes',
      header: 'Size',
      sortable: true,
      align: 'end',
      minWidth: 96,
      narrow: false
    },
    {
      accessorKey: 'modifiedAt',
      header: 'Last modified',
      sortable: true,
      minWidth: 144,
      narrow: false
    },
    { id: 'actions', type: 'action', hideable: false }
  ]

  const {
    paginationProps,
    tableProps,
    propertyFilterProps,
    preferencesProps,
    status,
    matchingItems,
    clearFilters,
    loading: fetching
  } = useCollection<StorageBucketRecord>({
    items: storageBuckets,
    columns,
    filtering: { fields: ['name', 'access'] },
    propertyFiltering: { properties },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: tablePreferences('object-storage-table'),
    url: { adapter: routerAdapter(router) }
  })

  const empty = computed(() => status.value === 'empty' && !loading.value)
  const noRows = computed(
    () => !loading.value && (status.value === 'empty' || status.value === 'no-match')
  )

  const tableEl = ref<TableExposed<StorageBucketRecord> | null>(null)
  const exportCsv = () => tableEl.value?.exportCsv({ filename: 'buckets.csv' })

  const createBucket = () => router.push('/app/create')

  const bucketPath = (name: string) => `/app/storage/${name}`

  const pending = ref<StorageBucketRecord | null>(null)
  const deleteOpen = ref(false)
  const deleting = ref(false)

  const askDelete = (row: StorageBucketRecord) => {
    pending.value = row
    deleteOpen.value = true
  }

  watch(deleteOpen, (open) => {
    if (!open && !deleting.value) pending.value = null
  })

  const confirmDelete = () => {
    const row = pending.value
    if (!row || deleting.value) return
    deleting.value = true
    setTimeout(() => {
      removeStorageBucket(row.name)
      deleting.value = false
      deleteOpen.value = false
      pending.value = null
      toast.success(`Bucket ${row.name} deleted.`, { closable: true })
    }, 600)
  }

  const onRowOpen = (event: MouseEvent | KeyboardEvent, row: StorageBucketRecord) => {
    if (event.target instanceof Element && event.target.closest('a, button')) return
    void router.push(bucketPath(row.name))
  }

  const onRowAction = (_event: Event, value: DropdownMenuItemValue, row: StorageBucketRecord) => {
    if (value === 'copy') {
      void globalThis.navigator?.clipboard?.writeText(row.name)
      toast.success(`${row.name} copied.`)
    }
    if (value === 'delete') askDelete(row)
  }
</script>

<template>
  <div class="layout-boundary flex flex-1 flex-col">
    <div class="layout-column flex min-h-full min-w-0 flex-1 flex-col">
      <PageHeader
        size="medium"
        title="Object Storage"
        description="The buckets that hold your files, served from the edge to your applications."
      >
        <template #actions>
          <Button
            label="Documentation"
            aria-label="Documentation (opens in a new tab)"
            icon="az az-book"
            variant="outline"
            size="medium"
            href="https://www.azion.com/en/documentation/"
            target="_blank"
          />
          <Button
            v-if="!empty"
            label="Create Bucket"
            icon="az az-plus"
            variant="primary"
            size="medium"
            @click="createBucket"
          />
        </template>
      </PageHeader>

      <section class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-section-gap)">
        <section class="flex min-w-0 flex-1 flex-col gap-(--layout-group-gap)">
          <CollectionControls
            :property-filter-props="propertyFilterProps"
            :preferences-props="preferencesProps"
            label="Filter buckets"
            :loading="loading"
            :disabled="empty"
            :download-disabled="empty || !matchingItems.length"
            @refresh="refresh"
            @download="exportCsv"
          />

          <section
            :data-empty="noRows || undefined"
            class="flex min-h-0 flex-col data-[empty]:flex-1"
          >
            <Card
              v-if="empty"
              key="object-storage-empty"
              :padded="false"
              class="flex-1"
            >
              <template #default>
                <EmptyState
                  class="flex-1"
                  size="medium"
                  icon="az az-object-storage"
                  title="No buckets yet"
                  description="A bucket holds the files your applications serve. Create one, then upload files to it."
                >
                  <template #actions>
                    <Button
                      label="Create Bucket"
                      icon="az az-plus"
                      variant="primary"
                      size="medium"
                      @click="createBucket"
                    />
                  </template>
                </EmptyState>
              </template>
            </Card>

            <Card
              v-else
              key="object-storage-table"
              :padded="false"
              class="flex-1"
            >
              <template #default>
                <DataTable
                  ref="tableEl"
                  v-bind="tableProps"
                  :loading="fetching || loading"
                  sortable
                  :bordered="false"
                  aria-label="Buckets"
                  @row-click="onRowOpen"
                  @row-remove="(_event, row) => askDelete(row)"
                >
                  <template #cell-name="{ row }">
                    <TableCellLink
                      :label="row.name"
                      :to="bucketPath(row.name)"
                      destination="Object Storage"
                      icon="az az-object-storage"
                    />
                  </template>
                  <template #cell-objects="{ row }">
                    <span class="tabular-nums">{{ formatNumber(row.objects) }}</span>
                  </template>
                  <template #cell-bytes="{ row }">
                    <span
                      dir="ltr"
                      class="tabular-nums"
                      >{{ formatFileSize(row.bytes) }}</span
                    >
                  </template>
                  <template #cell-modifiedAt="{ row }">
                    <TableCellTime
                      :value="row.modifiedAt"
                      :author="row.owner"
                      :avatar-src="avatarOf(row.owner)"
                    />
                  </template>
                  <template #header-actions>
                    <span class="sr-only">Actions</span>
                  </template>
                  <template #cell-actions="{ row }">
                    <TableCellActions
                      :name="row.name"
                      @select="(event, value) => onRowAction(event, value, row)"
                    >
                      <DropdownMenuGroup>
                        <DropdownMenuItem
                          value="copy"
                          label="Copy name"
                        >
                          <template #leading>
                            <i
                              class="az az-copy"
                              aria-hidden="true"
                            />
                          </template>
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                      <DropdownMenuGroup>
                        <DropdownMenuItem
                          value="delete"
                          label="Delete"
                          severity="danger"
                        >
                          <template #leading>
                            <i
                              class="az az-trash"
                              aria-hidden="true"
                            />
                          </template>
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                    </TableCellActions>
                  </template>
                  <template #empty>
                    <EmptyState
                      size="medium"
                      icon="az az-filter-off"
                      title="No matching buckets"
                      description="No bucket matches these filters."
                    >
                      <template #actions>
                        <Button
                          label="Clear filters"
                          variant="outline"
                          size="small"
                          @click="clearFilters"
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
            </Card>
          </section>
        </section>
      </section>
    </div>

    <ConfirmDialog
      v-model:open="deleteOpen"
      title="Delete bucket"
      confirm-label="Delete bucket"
      cancel-label="Cancel"
      :loading="deleting"
      :confirmation-phrase="pending?.name ?? ''"
      @confirm="confirmDelete"
    >
      <div class="flex flex-col gap-(--spacing-md)">
        <Alert
          severity="warning"
          label="Once confirmed, this action can't be reversed."
        />
        <p class="m-0 text-body-sm text-(--text-muted)">
          Every file in {{ pending?.name }} is removed, and applications that read from it stop
          serving those files.
        </p>
      </div>
    </ConfirmDialog>
  </div>
</template>
