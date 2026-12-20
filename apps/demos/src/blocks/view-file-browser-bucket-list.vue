<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CollectionControls from '@aziontech/ui/collection-controls'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import type { DropdownMenuItemValue } from '@aziontech/ui/data-table'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import { useCollection } from '@aziontech/ui/use-collection'
  import { computed, ref, watch } from 'vue'

  import { BUCKET_LIST_COPY, type BucketListCopy } from './view-file-browser.bucket-list-copy'
  import { bucketColumnsOf, bucketPropertiesOf, type StorageBucket } from './view-file-browser.buckets'
  import { sampleBuckets } from './view-file-browser.sample'
  import BucketTable from './view-file-browser-bucket-table.vue'

  export interface BucketListProps {
    /** The buckets to list; filtered, sorted and paged in the browser. Left out, the sample renders. */
    buckets?: StorageBucket[]
    /** A request is in flight: with no buckets it is the first load, with buckets a refresh. */
    loading?: boolean
    /** Why the buckets could not load; a danger alert with Try again replaces the table. */
    error?: string
    /** The delete request is in flight: Delete spins and the dialog stays open. */
    deleting?: boolean
    /** Why the delete was refused, shown in the dialog, which stays open. */
    deleteError?: string
    /** The address of this list; each bucket name links to it plus the bucket name. */
    bucketsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<BucketListCopy>
  }

  const props = withDefaults(defineProps<BucketListProps>(), {
    buckets: undefined,
    loading: false,
    error: '',
    deleting: false,
    deleteError: '',
    bucketsHref: '/object-storage',
    labels: () => ({})
  })

  const emit = defineEmits<{
    create: [event: MouseEvent]
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    open: [event: Event, bucket: StorageBucket]
    delete: [event: MouseEvent, bucket: StorageBucket]
  }>()

  const copy = computed<BucketListCopy>(() => ({ ...BUCKET_LIST_COPY, ...props.labels }))

  const removed = ref<string[]>([])
  const items = computed<StorageBucket[]>(() => {
    if (props.buckets) return props.buckets
    if (props.loading || props.error) return []
    return sampleBuckets.filter((bucket) => !removed.value.includes(bucket.name))
  })

  const {
    paginationProps,
    tableProps,
    propertyFilterProps,
    preferencesProps,
    status,
    filtersActive,
    clearFilters,
    loading: fetching
  } = useCollection({
    items,
    columns: () => bucketColumnsOf(copy.value),
    filtering: { fields: ['name', 'region'] },
    propertyFiltering: { properties: () => bucketPropertiesOf(copy.value, items.value) },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: { storageKey: 'bucket-list' },
    url: true
  })

  const firstLoad = computed(() => props.loading && items.value.length === 0)
  const empty = computed(
    () => !props.loading && (status.value === 'empty' || status.value === 'no-match')
  )
  const blocked = computed(() => firstLoad.value || props.error !== '')

  const bucketTableEl = ref<InstanceType<typeof BucketTable> | null>(null)
  const exportCsv = () => bucketTableEl.value?.exportCsv('buckets.csv')

  const pendingDelete = ref<StorageBucket | null>(null)
  const deleteOpen = ref(false)

  const onRowAction = (event: Event, value: DropdownMenuItemValue, row: StorageBucket) => {
    if (value === 'open') emit('open', event, row)
    if (value === 'delete') {
      pendingDelete.value = row
      deleteOpen.value = true
    }
  }

  const confirmDelete = (event: MouseEvent) => {
    const bucket = pendingDelete.value
    if (!bucket || props.deleting) return
    emit('delete', event, bucket)
    if (props.buckets !== undefined) return
    removed.value = [...removed.value, bucket.name]
    deleteOpen.value = false
  }

  watch(items, (next) => {
    const bucket = pendingDelete.value
    if (deleteOpen.value && bucket && !next.some((item) => item.name === bucket.name))
      deleteOpen.value = false
  })

  watch(
    () => props.deleting,
    (now, before) => {
      if (!before || now || props.deleteError) return
      deleteOpen.value = false
    }
  )
</script>

<template>
  <div
    data-block="view/view-file-browser"
    class="layout-boundary flex flex-1 flex-col"
  >
    <div class="layout-column flex min-h-full flex-1 flex-col">
      <PageHeader
        :title="copy.title"
        :description="copy.description"
      >
        <template #actions>
          <Button
            :label="copy.documentation"
            :aria-label="copy.documentationAriaLabel"
            icon="az az-book"
            variant="outline"
            size="medium"
            href="https://example.com/docs/object-storage"
            target="_blank"
          />
          <Button
            v-if="error || loading || status !== 'empty'"
            :label="copy.createBucket"
            icon="az az-plus"
            variant="primary"
            size="medium"
            @click="(event: MouseEvent) => emit('create', event)"
          />
        </template>
      </PageHeader>
      <section class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-section-gap)">
        <section class="flex min-w-0 flex-1 flex-col gap-(--layout-group-gap)">
          <CollectionControls
            :property-filter-props="propertyFilterProps"
            :preferences-props="preferencesProps"
            :show-clear="false"
            :label="copy.filterBuckets"
            :loading="loading || fetching"
            :disabled="blocked"
            @refresh="(event: MouseEvent) => emit('refresh', event)"
            @download="exportCsv"
          />
          <section
            :data-empty="empty || undefined"
            class="flex min-h-0 flex-col data-[empty]:flex-1"
          >
            <Alert
              v-if="error"
              severity="danger"
              :label="error"
              :action-label="copy.retry"
              @action="(event: MouseEvent) => emit('retry', event)"
            />
            <Card
              key="card-1"
              v-else-if="status === 'empty' && !loading"
              :padded="false"
              class="flex-1"
            >
              <template #default>
                <EmptyState
                  size="medium"
                  icon="az az-database"
                  class="flex-1"
                  :title="copy.emptyTitle"
                  :description="copy.emptyDescription"
                >
                  <template #actions>
                    <Button
                      :label="copy.createBucket"
                      icon="az az-plus"
                      variant="primary"
                      size="medium"
                      @click="(event: MouseEvent) => emit('create', event)"
                    />
                  </template>
                </EmptyState>
              </template>
            </Card>
            <Card
              key="card-2"
              v-else
              :padded="false"
              class="flex-1"
            >
              <template #default>
                <BucketTable
                  ref="bucketTableEl"
                  :table-props="tableProps"
                  :pagination-props="paginationProps"
                  :loading="firstLoad || (fetching && items.length === 0)"
                  :buckets-href="bucketsHref"
                  :filtered="filtersActive"
                  :labels="labels"
                  @action="(event, { value, row }) => onRowAction(event, value, row)"
                  @clear-filters="clearFilters"
                />
              </template>
            </Card>
          </section>
        </section>
      </section>
    </div>
    <ConfirmDialog
      v-model:open="deleteOpen"
      :title="copy.deleteTitle"
      size="medium"
      :confirm-label="copy.deleteTitle"
      :loading="deleting"
      :confirmation-phrase="pendingDelete?.name ?? ''"
      @confirm="confirmDelete"
    >
      <div class="flex flex-col gap-(--spacing-md)">
        <Alert
          v-if="deleteError"
          key="delete-error"
          severity="danger"
          :label="deleteError"
        />
        <Alert
          v-else
          key="delete-warning"
          severity="warning"
          :label="copy.deleteWarning"
        />
        <p class="m-0 text-body-sm text-(--text-muted)">
          {{ copy.deleteConsequence }}
        </p>
      </div>
    </ConfirmDialog>
  </div>
</template>
