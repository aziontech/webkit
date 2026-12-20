<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CollectionControls from '@aziontech/ui/collection-controls'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import DataTable, {
    type DropdownMenuItemValue,
    type TableColumn,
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
    type CollectionFetchParams,
    type CollectionFetchResult,
    type FilteringProperty,
    useCollection
  } from '@aziontech/ui/use-collection'
  import { resourceCode } from '@aziontech/ui/utils/resource-definition'
  import { computed, ref, watch } from 'vue'

  import {
    connectorColumnSizes,
    connectorLabel,
    connectorResourceOf
  } from './view-connectors.connector-resource'
  import { CONNECTORS_COPY, type ConnectorsCopy } from './view-connectors.connectors-copy'
  import { sampleConnectors } from './view-connectors.sample'
  import ConnectorRowActions from './view-connectors-connector-row-actions.vue'

  /** What the connector sends requests to: an HTTP origin, an Object Storage bucket or a Live Ingest endpoint. */
  export type ViewConnectorsType = 'http' | 'storage' | 'live_ingest'

  /** Whether applications can route to the connector. */
  export type ViewConnectorsStatus = 'active' | 'inactive'

  /** One row of the connectors list. */
  export interface ViewConnectorsRecord {
    /** Stable key, shown in the hidden ID column. */
    id: string
    /** Display name, linked to the connector's settings. */
    name: string
    /** The kind of target, an API code read through the definition's labels. */
    type: ViewConnectorsType
    /** Whether applications can route to it, an API code read through the definition's labels. */
    status: ViewConnectorsStatus
    /** The first address, the bucket or the endpoint, shown in the row. */
    target: string
    /** Every target, the first one included; the rest open from the row's more link. */
    targets: string[]
    /** Who changed it last. */
    lastEditor: string
    /** When it changed last. */
    modifiedAt: Date
  }

  /** The page's copy; any key replaces the English default. */
  export type ViewConnectorsLabels = Partial<ConnectorsCopy>

  export interface ViewConnectorsProps {
    /** The connectors to list; filtered, sorted and paged in the browser. Left out, the sample renders. */
    connectors?: ViewConnectorsRecord[]
    /** A request is in flight: with no rows it is the first load, with rows a refresh. */
    loading?: boolean
    /** Why the connectors could not load; a danger alert with Try again replaces the table. */
    error?: string
    /** Search text the filter starts with, shown as a free-text token. */
    defaultText?: string
    /** The delete request is in flight: the dialog stays open and Delete spins. */
    deleting?: boolean
    /** Why the delete was refused, shown in a danger alert in place of the warning. */
    deleteError?: string
    /** Server mode: loads one page for the filter, sort and page, in place of `connectors`. */
    fetch?: (params: CollectionFetchParams) => Promise<CollectionFetchResult<ViewConnectorsRecord>>
    /** Replaces any string of the page's copy, key by key. */
    labels?: ViewConnectorsLabels
  }

  const props = withDefaults(defineProps<ViewConnectorsProps>(), {
    connectors: undefined,
    loading: false,
    error: '',
    defaultText: '',
    deleting: false,
    deleteError: '',
    fetch: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    create: [event: MouseEvent]
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    'row-action': [
      event: Event,
      payload: { value: DropdownMenuItemValue; connector: ViewConnectorsRecord }
    ]
    delete: [event: Event, connector: ViewConnectorsRecord]
  }>()

  const copy = computed<ConnectorsCopy>(() => ({ ...CONNECTORS_COPY, ...props.labels }))
  const definition = computed(() => connectorResourceOf(copy.value))

  const source = computed<ViewConnectorsRecord[]>(
    () => props.connectors ?? (props.fetch || props.loading || props.error ? [] : sampleConnectors)
  )
  const items = ref<ViewConnectorsRecord[]>([])
  watch(source, (next) => (items.value = [...next]), { immediate: true })

  const properties = computed<FilteringProperty[]>(() =>
    definition.value.filters.map((filter) => ({
      key: filter.key,
      label: filter.label,
      options: filter.options?.map((value) => ({
        value,
        label: resourceCode(definition.value, filter.key, value).label
      }))
    }))
  )

  const columns = computed<TableColumn[]>(() => [
    ...definition.value.columns.map((column, index) => ({
      accessorKey: column.key,
      header: column.header,
      sortable: column.sortable ?? false,
      principal: index === 0,
      hideable: index !== 0,
      narrow: column.narrow ? undefined : false,
      ...connectorColumnSizes[column.key]
    })),
    { id: 'actions', type: 'action', hideable: false }
  ])

  const {
    paginationProps,
    tableProps,
    propertyFilterProps,
    preferencesProps,
    status,
    totalCount,
    filtersActive,
    clearFilters,
    refresh,
    error: fetchError,
    loading: fetching
  } = useCollection({
    ...(props.fetch ? { fetch: props.fetch } : { items }),
    columns,
    filtering: { fields: ['name', 'id', 'target', 'type', 'status'] },
    propertyFiltering: {
      properties,
      defaultQuery: {
        tokens: props.defaultText ? [{ operator: ':', value: props.defaultText }] : [],
        operation: 'and'
      }
    },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: {
      storageKey: `${definition.value.id}-table`,
      defaults: {
        columns: definition.value.columns
          .filter((column) => column.hidden)
          .map((column) => ({ id: column.key, visible: false }))
      }
    },
    url: true
  })

  const downloadScope = computed(() => (props.fetch ? 'page' : 'filtered'))

  const failure = computed(() =>
    props.error || fetchError.value ? props.error || copy.value.loadError : ''
  )
  const firstLoad = computed(
    () =>
      (props.loading && items.value.length === 0) ||
      (fetching.value && !tableProps.value.data.length)
  )
  const blocked = computed(() => firstLoad.value || failure.value !== '')
  const empty = computed<boolean>(
    () => !props.loading && (status.value === 'empty' || status.value === 'no-match')
  )

  const reload = (event: MouseEvent, name: 'refresh' | 'retry') => {
    if (props.fetch) void refresh()
    if (name === 'refresh') emit('refresh', event)
    else emit('retry', event)
  }

  const tableEl = ref<TableExposed<ViewConnectorsRecord> | null>(null)
  const exportCsv = () => tableEl.value?.exportCsv({ filename: `${definition.value.id}.csv` })

  const pending = ref<ViewConnectorsRecord | null>(null)
  const deleteOpen = ref(false)

  const askDelete = (row: ViewConnectorsRecord) => {
    pending.value = row
    deleteOpen.value = true
  }

  const onRowOpen = (event: MouseEvent | KeyboardEvent, row: ViewConnectorsRecord) => {
    if (event instanceof KeyboardEvent) emit('row-action', event, { value: 'edit', connector: row })
  }

  const onRowAction = (event: Event, value: DropdownMenuItemValue, row: ViewConnectorsRecord) => {
    if (value === 'delete') askDelete(row)
    else emit('row-action', event, { value, connector: row })
  }

  const confirmDelete = (event: Event) => {
    const connector = pending.value
    if (!connector || props.deleting) return
    emit('delete', event, connector)
    if (props.connectors !== undefined || props.fetch) return
    items.value = items.value.filter((item) => item.id !== connector.id)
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

  const typeIcon = (row: ViewConnectorsRecord) =>
    row.type === 'storage' ? 'az az-object-storage' : row.type === 'http' ? 'az az-server' : ''
</script>

<template>
  <div
    data-block="view/view-connectors"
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
            :href="definition.documentationHref"
            target="_blank"
          />
          <Button
            v-if="failure || loading || status !== 'empty'"
            :label="copy.createConnector"
            icon="az az-plus"
            variant="primary"
            size="medium"
            @click="(event: MouseEvent) => emit('create', event)"
          />
        </template>
      </PageHeader>
      <section
        :data-empty="empty || undefined"
        class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap) data-[empty]:flex-1"
      >
        <CollectionControls
          :property-filter-props="propertyFilterProps"
          :preferences-props="preferencesProps"
          :show-clear="false"
          :label="copy.filterConnectors"
          :loading="loading || fetching"
          :disabled="blocked"
          :download-scope="downloadScope"
          @refresh="(event: MouseEvent) => reload(event, 'refresh')"
          @download="exportCsv"
        />
        <Alert
          v-if="failure"
          severity="danger"
          :label="failure"
          :action-label="copy.retry"
          @action="(event: MouseEvent) => reload(event, 'retry')"
        />
        <Card
          key="empty"
          v-else-if="status === 'empty' && !loading"
          :padded="false"
          class="flex-1"
        >
          <template #default>
            <EmptyState
              class="flex-1"
              size="medium"
              icon="az az-connectors"
              :title="copy.emptyTitle"
              :description="copy.emptyDescription"
            >
              <template #actions>
                <Button
                  :label="copy.createConnector"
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
          key="table"
          v-else
          :padded="false"
          class="flex-1"
        >
          <template #default>
            <DataTable
              ref="tableEl"
              v-bind="tableProps"
              :loading="loading || fetching"
              sortable
              :bordered="false"
              @row-click="onRowOpen"
              @row-remove="(_event, row) => askDelete(row)"
            >
              <template #cell-name="{ row }">
                <TableCellLink
                  :label="row.name"
                  :to="`/${definition.id}/${row.id}`"
                  :destination="copy.title"
                />
              </template>
              <template #cell-type="{ value }">
                {{ connectorLabel(copy, 'type', value) }}
              </template>
              <template #cell-status="{ value }">
                <TableCellStatus
                  :label="connectorLabel(copy, 'status', value)"
                  :severity="resourceCode(definition, 'status', value).severity ?? 'neutral'"
                />
              </template>
              <template #cell-id="{ value }">
                <TableCellId
                  :value="value"
                  :resource="copy.nounLower"
                />
              </template>
              <template #cell-target="{ row }">
                <TableCellLink
                  key="bucket"
                  v-if="row.type === 'storage'"
                  :label="row.target"
                  :to="`/object-storage/${row.target}`"
                  :destination="copy.objectStorageDestination"
                  :icon="typeIcon(row)"
                />
                <TableCellLink
                  key="addresses"
                  v-else
                  :label="row.target"
                  :icon="typeIcon(row)"
                  :more="row.targets.slice(1).map((label) => ({ label }))"
                  :noun="copy.addressNoun"
                  copyable
                />
              </template>
              <template #cell-modifiedAt="{ row }">
                <TableCellTime
                  :value="row.modifiedAt"
                  :author="row.lastEditor"
                />
              </template>
              <template #cell-actions="{ row }">
                <ConnectorRowActions
                  :name="row.name"
                  :actions="definition.rowActions"
                  @select="(event, value) => onRowAction(event, value, row)"
                />
              </template>
              <template #empty>
                <ListState
                  size="medium"
                  :count="totalCount"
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
    </div>
    <ConfirmDialog
      v-model:open="deleteOpen"
      :title="copy.deleteTitle"
      size="medium"
      :confirm-label="copy.deleteConfirm"
      :loading="deleting"
      :confirmation-phrase="pending?.name ?? ''"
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
