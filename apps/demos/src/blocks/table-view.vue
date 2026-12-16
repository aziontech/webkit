<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CollectionControls from '@aziontech/ui/collection-controls'
  import DataTable, {
    type DropdownMenuItemValue,
    type TableExposed
  } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import EmptyState from '@aziontech/ui/empty-state'
  import ListState from '@aziontech/ui/list-state'
  import PageHeader from '@aziontech/ui/page-header'
  import TableCellId from '@aziontech/ui/table-cell-id'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import {
    type CollectionExportParams,
    type CollectionFetchParams,
    type CollectionFetchResult,
    useCollection
  } from '@aziontech/ui/use-collection'
  import { computed, ref, watch } from 'vue'

  import { resourceColumnsOf, resourcePropertiesOf } from './table-view.resource-table'
  import { sampleResources } from './table-view.sample'
  import { TABLE_COPY, type TableCopy } from './table-view.table-copy'
  import ResourceDeleteDialog from './table-view-resource-delete-dialog.vue'
  import ResourceRowActions from './table-view-resource-row-actions.vue'

  /** Whether a resource serves traffic. */
  export type TableViewResourceStatus = 'Live' | 'Inactive'

  /** One row of the table. */
  export interface TableViewResource {
    /** Stable key, shown in the hidden ID column. */
    id: string
    /** Display name, linked to the resource page. */
    name: string
    /** The first domain, shown in the row. */
    domain: string
    /** Every domain, the first one included; the rest open from the row's more link. */
    domains: string[]
    /** Whether the resource serves traffic. */
    status: TableViewResourceStatus
    /** Who changed it last. */
    owner: string
    /** When it changed last. */
    modifiedAt: Date
  }

  /** The page's copy; any key replaces the English default. */
  export type TableViewLabels = Partial<TableCopy>

  export interface TableViewProps {
    /** The resources to list; filtered, sorted and paged in the browser. Left out, the sample renders. */
    resources?: TableViewResource[]
    /** A request is in flight: with no rows it is the first load, with rows a refresh. */
    loading?: boolean
    /** Why the resources could not load; a danger alert with Retry replaces the table. */
    error?: string
    /** Search text the filter starts with, shown as a free-text token. */
    defaultText?: string
    /** The delete request is in flight: the dialog stays open and Delete spins; when it ends with no `deleteError`, the dialog closes. */
    deleting?: boolean
    /** Why the delete was refused, shown in a danger alert in place of the warning; the dialog stays open and the row stays. */
    deleteError?: string
    /** Server mode: loads one page for the filter, sort and page, in place of `resources`; a rejected promise shows the error alert. */
    fetch?: (params: CollectionFetchParams) => Promise<CollectionFetchResult<TableViewResource>>
    /** Server mode: loads every resource that matches the filter for Download CSV; left out, Download CSV writes only the loaded page. */
    exportAll?: (params: CollectionExportParams) => Promise<TableViewResource[]>
    /** Server mode: the filter properties the API can filter by; the others leave the filter and a note names them. Left out, every property filters. */
    filterableKeys?: string[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: TableViewLabels
  }

  const props = withDefaults(defineProps<TableViewProps>(), {
    resources: undefined,
    loading: false,
    error: '',
    defaultText: '',
    deleting: false,
    deleteError: '',
    fetch: undefined,
    exportAll: undefined,
    filterableKeys: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    create: [event: MouseEvent]
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    'row-action': [
      event: Event,
      payload: { value: DropdownMenuItemValue; resource: TableViewResource }
    ]
    delete: [event: Event, resource: TableViewResource]
  }>()

  const copy = computed<TableCopy>(() => ({ ...TABLE_COPY, ...props.labels }))

  const source = computed<TableViewResource[]>(
    () => props.resources ?? (props.fetch || props.loading || props.error ? [] : sampleResources)
  )
  const items = ref<TableViewResource[]>([])
  watch(
    source,
    (next) => {
      items.value = [...next]
    },
    { immediate: true }
  )

  const properties = computed(() =>
    resourcePropertiesOf(
      copy.value,
      props.fetch ? undefined : items.value.map((item) => item.owner)
    )
  )
  const columns = computed(() => resourceColumnsOf(copy.value))

  const {
    paginationProps,
    tableProps,
    propertyFilterProps,
    preferencesProps,
    status,
    filtersActive,
    clearFilters,
    exportItems,
    refresh,
    error: fetchError,
    loading: fetching
  } = useCollection({
    ...(props.fetch ? { fetch: props.fetch, exportAll: props.exportAll } : { items }),
    columns,
    filtering: { fields: ['name', 'id', 'domain', 'owner', 'status'] },
    propertyFiltering: {
      properties,
      defaultQuery: {
        tokens: props.defaultText ? [{ operator: ':', value: props.defaultText }] : [],
        operation: 'and'
      }
    },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: {
      storageKey: 'resources-table',
      defaults: { columns: [{ id: 'id', visible: false }] }
    },
    url: true
  })

  const downloadScope = computed(() => (props.fetch && !props.exportAll ? 'page' : 'filtered'))

  const failure = computed(() =>
    props.error || fetchError.value ? props.error || copy.value.loadError : ''
  )
  const firstLoad = computed(
    () =>
      (props.loading && items.value.length === 0) ||
      (fetching.value && !tableProps.value.data.length)
  )
  const blocked = computed(() => firstLoad.value || failure.value !== '')

  const reload = (event: MouseEvent, name: 'refresh' | 'retry') => {
    if (props.fetch) void refresh()
    if (name === 'refresh') emit('refresh', event)
    else emit('retry', event)
  }

  const resourcesTableEl = ref<TableExposed<TableViewResource> | null>(null)
  const exportCsv = async () => {
    const rows = props.fetch && props.exportAll ? await exportItems('filtered') : undefined
    await resourcesTableEl.value?.exportCsv({ filename: 'resources.csv', rows })
  }

  const pending = ref<TableViewResource | null>(null)
  const deleteOpen = ref(false)

  const askDelete = (row: TableViewResource) => {
    pending.value = row
    deleteOpen.value = true
  }

  const onRowOpen = (event: MouseEvent | KeyboardEvent, row: TableViewResource) => {
    if (event instanceof KeyboardEvent) emit('row-action', event, { value: 'view', resource: row })
  }

  const onRowAction = (event: Event, value: DropdownMenuItemValue, row: TableViewResource) => {
    if (value !== 'delete') {
      emit('row-action', event, { value, resource: row })
      return
    }
    askDelete(row)
  }

  const confirmDelete = (event: Event) => {
    const resource = pending.value
    if (!resource || props.deleting) return
    emit('delete', event, resource)
    if (props.resources !== undefined || props.fetch) return
    items.value = items.value.filter((item) => item.id !== resource.id)
    deleteOpen.value = false
  }

  watch(
    () => props.deleting,
    (now, before) => {
      if (!before || now || props.deleteError) return
      deleteOpen.value = false
      if (props.fetch) void refresh()
    }
  )
</script>

<template>
  <div
    data-block="view/view-table"
    class="layout-boundary"
  >
    <div class="layout-column flex min-h-full flex-col">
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
            href="https://example.com/docs/resources"
            target="_blank"
          />
          <Button
            v-if="failure || loading || status !== 'empty'"
            :label="copy.createResource"
            icon="az az-plus"
            variant="primary"
            size="medium"
            @click="(event: MouseEvent) => emit('create', event)"
          />
        </template>
      </PageHeader>
      <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap)">
        <section class="flex min-w-0 flex-col gap-(--layout-group-gap)">
          <CollectionControls
            :property-filter-props="propertyFilterProps"
            :preferences-props="preferencesProps"
            :show-clear="false"
            :label="copy.filterResources"
            :loading="loading || fetching"
            :disabled="blocked"
            :download-scope="downloadScope"
            :filterable-keys="filterableKeys"
            @refresh="(event: MouseEvent) => reload(event, 'refresh')"
            @download="exportCsv"
          />
          <section class="flex min-h-0 flex-col">
            <Alert
              v-if="failure"
              severity="danger"
              :label="failure"
              :action-label="copy.retry"
              @action="(event: MouseEvent) => reload(event, 'retry')"
            />
            <Card
              key="card-1"
              v-else-if="status === 'empty' && !loading"
              :padded="false"
            >
              <template #default>
                <EmptyState
                  size="medium"
                  icon="az az-box"
                  :title="copy.emptyTitle"
                  :description="copy.emptyDescription"
                >
                  <template #actions>
                    <Button
                      :label="copy.createResource"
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
            >
              <template #default>
                <DataTable
                  ref="resourcesTableEl"
                  v-bind="tableProps"
                  :loading="(loading || fetching) && items.length === 0"
                  sortable
                  :bordered="false"
                  @row-click="onRowOpen"
                  @row-remove="(_event, row) => askDelete(row)"
                >
                  <template #cell-name="{ row }">
                    <TableCellLink
                      :label="row.name"
                      :to="`/resources/${row.id}`"
                      :destination="copy.resourceDestination"
                    />
                  </template>
                  <template #cell-id="{ value }">
                    <TableCellId
                      :value="value"
                      :resource="copy.resourceNoun"
                    />
                  </template>
                  <template #cell-domain="{ row }">
                    <TableCellLink
                      :label="row.domain"
                      :href="`https://${row.domain}`"
                      :more="
                        row.domains.slice(1).map((label) => ({ label, href: `https://${label}` }))
                      "
                      :noun="copy.domainNoun"
                      copyable
                      wrap-lines
                    />
                  </template>
                  <template #cell-status="{ value }">
                    <TableCellStatus
                      :label="value"
                      :severity="value === 'Live' ? 'success' : 'neutral'"
                    />
                  </template>
                  <template #cell-modifiedAt="{ row }">
                    <TableCellTime
                      :value="row.modifiedAt"
                      :author="row.owner"
                    />
                  </template>
                  <template #cell-actions="{ row }">
                    <ResourceRowActions
                      :name="row.name"
                      :labels="labels"
                      @select="(event, value) => onRowAction(event, value, row)"
                    />
                  </template>
                  <template #empty>
                    <ListState
                      size="medium"
                      :count="tableProps.data.length"
                      :filtered="filtersActive"
                      :no-match="copy.noMatchTitle"
                      :no-match-description="copy.noMatchDescription"
                    >
                      <template #no-match-actions>
                        <Button
                          :label="copy.clearFilters"
                          variant="secondary"
                          size="small"
                          @click="clearFilters"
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
            </Card>
          </section>
        </section>
      </section>
    </div>
    <ResourceDeleteDialog
      v-model:open="deleteOpen"
      :name="pending?.name ?? ''"
      :deleting="deleting"
      :delete-error="deleteError"
      :labels="labels"
      @confirm="confirmDelete"
    />
  </div>
</template>
