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
  import TableCellTags from '@aziontech/ui/table-cell-tags'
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
    codeLabel,
    customPageColumnFields,
    customPageResourceOf,
    type CustomPageRow,
    customPageRowsOf,
    customPageStatusLabel
  } from './view-custom-pages.custom-page-resource'
  import { CUSTOM_PAGES_COPY, type CustomPagesCopy } from './view-custom-pages.custom-pages-copy'
  import CustomPageRowActions from './view-custom-pages-custom-page-row-actions.vue'

  /** Whether workloads can use the custom page. */
  export type ViewCustomPagesStatus = 'active' | 'inactive'

  /** One row of the custom pages list. */
  export interface ViewCustomPagesRecord {
    /** Stable key, shown in the hidden ID column. */
    id: string
    /** Display name, linked to the custom page's settings. */
    name: string
    /** Whether workloads can use it, an API code read through the definition's labels. */
    status: ViewCustomPagesStatus
    /** The status codes it replaces, in ascending order. */
    codes: string[]
    /** The name of the connector most of its pages are served from. */
    connector: string
    /** The ID of that connector, for the link to it. */
    connectorId: string
    /** Who changed it last. */
    lastEditor: string
    /** When it changed last. */
    modifiedAt: Date
  }

  /** The page's copy; any key replaces the English default. */
  export type ViewCustomPagesLabels = Partial<CustomPagesCopy>

  export interface ViewCustomPagesProps {
    /** The custom pages to list; filtered, sorted and paged in the browser. Left out, the empty state shows. */
    customPages?: ViewCustomPagesRecord[]
    /** A request is in flight: with no rows it is the first load, with rows a refresh. */
    loading?: boolean
    /** Why the custom pages could not load; a danger alert with Try again replaces the table. */
    error?: string
    /** Search text the filter starts with, shown as a free-text token. */
    defaultText?: string
    /** The delete request is in flight: the dialog stays open and Delete spins. */
    deleting?: boolean
    /** Why the delete was refused, shown in a danger alert in place of the warning. */
    deleteError?: string
    /** Server mode: loads one page for the filter, sort and page, in place of `customPages`. */
    fetch?: (params: CollectionFetchParams) => Promise<CollectionFetchResult<ViewCustomPagesRecord>>
    /** Builds the address of the Events page filtered to one custom page; left out, the row menu has no View in Events. */
    eventsHref?: (customPage: ViewCustomPagesRecord) => string
    /** Copy that replaces the English defaults, key by key. */
    labels?: ViewCustomPagesLabels
  }

  const props = withDefaults(defineProps<ViewCustomPagesProps>(), {
    customPages: undefined,
    loading: false,
    error: '',
    defaultText: '',
    deleting: false,
    deleteError: '',
    fetch: undefined,
    eventsHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    create: [event: MouseEvent]
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    'row-action': [
      event: Event,
      payload: { value: DropdownMenuItemValue; customPage: ViewCustomPagesRecord }
    ]
    delete: [event: Event, customPage: ViewCustomPagesRecord]
  }>()

  const copy = computed<CustomPagesCopy>(() => ({ ...CUSTOM_PAGES_COPY, ...props.labels }))
  const definition = computed(() => customPageResourceOf(copy.value))

  const source = computed<ViewCustomPagesRecord[]>(() => props.customPages ?? [])
  const items = ref<ViewCustomPagesRecord[]>([])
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
      id: column.key,
      accessorKey: customPageColumnFields[column.key] ?? column.key,
      header: column.header,
      sortable: column.sortable ?? false,
      principal: index === 0,
      minWidth: column.key === 'connector' ? 144 : undefined,
      hideable: index !== 0,
      narrow: column.narrow ? undefined : false
    })),
    { id: 'actions', type: 'action', hideable: false }
  ])

  const rows = computed(() => customPageRowsOf(copy.value, items.value))
  const fetchRows = async (
    params: CollectionFetchParams
  ): Promise<CollectionFetchResult<CustomPageRow>> => {
    const result = await props.fetch!(params)
    return { ...result, items: customPageRowsOf(copy.value, result.items) }
  }

  const {
    paginationProps,
    tableProps,
    propertyFilterProps,
    preferencesProps,
    status,
    filtersActive,
    clearFilters,
    refresh,
    error: fetchError,
    loading: fetching
  } = useCollection({
    ...(props.fetch ? { fetch: fetchRows } : { items: rows }),
    columns,
    filtering: { fields: ['name', 'id', 'connector', 'statusLabel'] },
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

  const tableEl = ref<TableExposed<CustomPageRow> | null>(null)
  const exportCsv = () => tableEl.value?.exportCsv({ filename: `${definition.value.id}.csv` })

  const pending = ref<ViewCustomPagesRecord | null>(null)
  const deleteOpen = ref(false)

  const askDelete = (row: CustomPageRow) => {
    pending.value = row.record
    deleteOpen.value = true
  }

  const onRowOpen = (event: MouseEvent | KeyboardEvent, row: CustomPageRow) => {
    if (event instanceof KeyboardEvent)
      emit('row-action', event, { value: 'edit', customPage: row.record })
  }

  const onRowAction = (event: Event, value: DropdownMenuItemValue, row: CustomPageRow) => {
    if (value === 'delete') askDelete(row)
    else emit('row-action', event, { value, customPage: row.record })
  }

  const confirmDelete = (event: Event) => {
    const customPage = pending.value
    if (!customPage || props.deleting) return
    emit('delete', event, customPage)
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
    data-block="view/view-custom-pages"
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
            :label="copy.createCustomPage"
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
          :label="copy.filterCustomPages"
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
              icon="az az-custom-pages"
              :title="copy.emptyTitle"
              :description="copy.emptyDescription"
            >
              <template #actions>
                <Button
                  :label="copy.createCustomPage"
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
              :loading="firstLoad"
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
              <template #cell-status="{ row }">
                <TableCellStatus
                  :label="customPageStatusLabel(copy, row.status)"
                  :severity="resourceCode(definition, 'status', row.status).severity ?? 'neutral'"
                />
              </template>
              <template #cell-id="{ value }">
                <TableCellId
                  :value="value"
                  :resource="copy.nounLower"
                />
              </template>
              <template #cell-codes="{ row }">
                <TableCellTags
                  :items="row.codes.map((code) => codeLabel(copy, code))"
                  :noun="copy.codesNoun"
                />
              </template>
              <template #cell-connector="{ row }">
                <TableCellLink
                  :label="row.connector"
                  :to="`/connectors/${row.connectorId}`"
                  :destination="copy.connectorsDestination"
                  icon="az az-connectors"
                />
              </template>
              <template #cell-modifiedAt="{ row }">
                <TableCellTime
                  :value="row.modifiedAt"
                  :author="row.lastEditor"
                />
              </template>
              <template #cell-actions="{ row }">
                <CustomPageRowActions
                  :name="row.name"
                  :actions="definition.rowActions"
                  :events-href="eventsHref?.(row)"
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
