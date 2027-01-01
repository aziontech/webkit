<script setup lang="ts" generic="TRow extends TableViewRow = TableViewRow">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CollectionControls from '@aziontech/ui/collection-controls'
  import DataTable, {
    type DropdownMenuItemValue,
    type TableColumn,
    type TableExposed
  } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import DataTableSkeleton from '@aziontech/ui/data-table-skeleton'
  import ListState from '@aziontech/ui/list-state'
  import PageHeader from '@aziontech/ui/page-header'
  import TableCellId from '@aziontech/ui/table-cell-id'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import {
    type CollectionExportParams,
    type CollectionFetchParams,
    type CollectionFetchResult,
    type FilteringProperty,
    useCollection
  } from '@aziontech/ui/use-collection'
  import { type ResourceErrorInput, resourceErrorKind } from '@aziontech/ui/utils/resource-error'
  import { computed, ref } from 'vue'

  import {
    columnGroupsOf,
    fetchFailureOf,
    hasDomains,
    moreDomains,
    nounKey,
    resolveNoun,
    resourceColumnsOf,
    resourcePropertiesOf,
    severityOf
  } from './view-table.resource-table'
  import { TABLE_COPY, type TableCopy } from './view-table.table-copy'
  import { useRowDelete } from './view-table.use-row-delete'
  import ResourceDeleteDialog from './view-table-resource-delete-dialog.vue'
  import ResourceRowActions from './view-table-resource-row-actions.vue'
  import TableViewError from './view-table-table-view-error.vue'
  import TableViewState from './view-table-table-view-state.vue'

  /** One row: an id and a name; the other fields show only when the rows carry them. */
  export interface TableViewRow {
    /** Stable key, shown in the hidden ID column and in the row's href. */
    id: string
    /** Display name, linked to the row's page. */
    name: string
    /** The status the Status column shows. */
    status?: string
    /** The color of the status; `success` for Live and `neutral` otherwise when left out. */
    statusSeverity?: TagSeverity
    /** Who changed it last. */
    owner?: string
    /** When it changed last: a Date or an ISO 8601 string. */
    modifiedAt?: Date | string
    /** The first domain; the Domains column shows only when a row has one. */
    domain?: string
    /** Every domain, the first one included; the rest open from the row's more link. */
    domains?: string[]
  }

  /** Whether a resource serves traffic. */
  export type TableViewResourceStatus = 'Live' | 'Inactive'

  /** One row of the sample resource list. */
  export interface TableViewResource extends TableViewRow {
    /** The first domain, shown in the row. */
    domain: string
    /** Every domain, the first one included. */
    domains: string[]
    /** Whether the resource serves traffic. */
    status: TableViewResourceStatus
    /** Who changed it last. */
    owner: string
    /** When it changed last. */
    modifiedAt: Date
  }

  /** What a row is called, e.g. `{ singular: 'WAF rule', plural: 'WAF rules' }`; written as it reads mid-sentence, acronyms kept. */
  export interface TableViewNoun {
    /** One row, as it reads mid-sentence (`firewall`, `WAF rule`). */
    singular: string
    /** Several rows, as it reads mid-sentence (`firewalls`, `WAF rules`). */
    plural: string
  }

  /** The page's copy; any key replaces the English default. */
  export type TableViewLabels = Partial<TableCopy>

  export interface TableViewProps<Row extends TableViewRow = TableViewRow> {
    /** The rows to list; filtered, sorted and paged in the browser. Left out, the list is empty. */
    resources?: Row[]
    /** The page title; also the not-found title and the link destination. Empty, the catalog's `title`. */
    title?: string
    /** The one-line description under the title. Empty, the catalog's `description`. */
    description?: string
    /**
     * What a row is called, in the buttons, the filter, the empty states and the delete dialog: a noun object, or the singular
     * as a string with `plural`; used as written, so `DNS zone` keeps its acronym. Left out, the catalog's `noun`.
     */
    noun?: TableViewNoun | string
    /** The plural of `noun`; left out, the noun object's own plural, or the singular plus `s` when `noun` is a string. */
    plural?: string
    /** Where the rows live: Create links to `basePath/create`, and a row to `basePath/id` unless `hrefFor` says otherwise. */
    basePath?: string
    /** The page a row's name links to; left out, `basePath/id`. */
    hrefFor?: (row: Row) => string
    /** The collection has never had an item: the `#first-use` slot (render `state/state-first-use` there) replaces the table. Left out, an empty list with no filter counts as first use. */
    firstUse?: boolean
    /** The Documentation link; empty hides it. */
    docsHref?: string
    /** The columns; left out, Name, ID and actions, plus Status, Domains and Last modified when the rows carry them; a first load shows all of them. */
    columns?: TableColumn[]
    /** The filter properties; left out, Name plus Author, Status and Domain when the rows carry them. */
    properties?: FilteringProperty[]
    /** A request is in flight: with no rows it is the first load, with rows a refresh. */
    loading?: boolean
    /** Why the rows could not load: a message or a typed error. A 401 or 403 shows a permission state, a 404 a not-found state, anything else the failed state of the list with Try again. */
    error?: ResourceErrorInput
    /** Search text the filter starts with, shown as a free-text token. */
    defaultText?: string
    /** The delete request is in flight: the dialog stays open and Delete spins; when it ends with no `deleteError`, the dialog closes. */
    deleting?: boolean
    /** Why the delete was refused, shown in a danger alert in place of the warning; the dialog stays open and the row stays. */
    deleteError?: string
    /** Server mode: loads one page for the filter, sort and page, in place of `resources`; a rejection that carries a `status` is read like `error`, any other shows the failed state. */
    fetch?: (params: CollectionFetchParams) => Promise<CollectionFetchResult<Row>>
    /** Server mode: loads every row that matches the filter for Download CSV; left out, Download CSV writes only the loaded page. */
    exportAll?: (params: CollectionExportParams) => Promise<Row[]>
    /** Server mode: the filter properties the API can filter by; the others leave the filter and a note names them. Left out, every property filters. */
    filterableKeys?: string[]
    /** Builds the address of the Events page filtered to one resource; left out, the row menu has no View logs. */
    logsHref?: (row: TableViewRow) => string
    /** Builds the address of the Metrics page filtered to one resource; left out, the row menu has no View metrics. */
    metricsHref?: (row: TableViewRow) => string
    /** Copy that replaces the English defaults, key by key. */
    labels?: TableViewLabels
  }

  const props = withDefaults(defineProps<TableViewProps<TRow>>(), {
    resources: undefined,
    title: '',
    description: '',
    noun: undefined,
    plural: '',
    basePath: '/resources',
    hrefFor: undefined,
    firstUse: undefined,
    docsHref: '',
    columns: undefined,
    properties: undefined,
    loading: false,
    error: undefined,
    defaultText: '',
    deleting: false,
    deleteError: '',
    fetch: undefined,
    exportAll: undefined,
    filterableKeys: undefined,
    logsHref: undefined,
    metricsHref: undefined,
    labels: () => ({})
  })

  defineSlots<{
    /** What the page shows before the collection has ever had an item; render `state/state-first-use` here. Left empty, a medium empty state with Create. */
    'first-use'(): unknown
  }>()

  const emit = defineEmits<{
    create: [event: MouseEvent]
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    'row-action': [event: Event, payload: { value: DropdownMenuItemValue; resource: TRow }]
    delete: [event: Event, resource: TRow]
  }>()

  const copy = computed<TableCopy>(() => ({ ...TABLE_COPY, ...props.labels }))
  const pageTitle = computed(() => props.title || copy.value.title)
  const noun = computed(() => resolveNoun(props.noun ?? copy.value.noun, props.plural))

  const items = computed<TRow[]>(() => [...(props.resources ?? [])])

  const shape = computed(() =>
    props.fetch || (props.loading && !items.value.length) ? undefined : items.value
  )
  const domains = computed(() => hasDomains(shape.value))
  const columns = computed(() => props.columns ?? resourceColumnsOf(copy.value, shape.value))
  const columnGroups = computed(() => columnGroupsOf(copy.value, columns.value))
  const properties = computed(
    () =>
      props.properties ?? resourcePropertiesOf(copy.value, props.fetch ? undefined : items.value)
  )
  const rowHref = (row: TRow) => props.hrefFor?.(row) ?? `${props.basePath}/${row.id}`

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
      storageKey: `${nounKey(noun.value.plural)}-table`,
      defaults: { columns: [{ id: 'id', visible: false }], resizableColumns: false }
    },
    url: true
  })

  const downloadScope = computed(() => (props.fetch && !props.exportAll ? 'page' : 'filtered'))

  const failure = computed<ResourceErrorInput>(
    () => props.error || fetchFailureOf(fetchError.value, copy.value.loadError)
  )
  const reachable = computed(() => !failure.value || resourceErrorKind(failure.value) === 'generic')
  const firstLoad = computed(
    () =>
      (props.loading && items.value.length === 0) ||
      (fetching.value && !tableProps.value.data.length)
  )
  const blocked = computed(() => firstLoad.value || !!failure.value)
  const emptyList = computed(() => status.value === 'empty' && !props.loading)
  const showFirstUse = computed(() => props.firstUse ?? emptyList.value)
  const showEmpty = computed(() => showFirstUse.value || emptyList.value)
  const noMatch = computed(() => status.value === 'no-match' && !props.loading)

  const reload = (event: MouseEvent, name: 'refresh' | 'retry') => {
    if (props.fetch) void refresh()
    if (name === 'refresh') emit('refresh', event)
    else emit('retry', event)
  }

  const resourcesTableEl = ref<TableExposed<TRow> | null>(null)
  const exportCsv = async () => {
    const rows = props.fetch && props.exportAll ? await exportItems('filtered') : undefined
    await resourcesTableEl.value?.exportCsv({ filename: `${nounKey(noun.value.plural)}.csv`, rows })
  }

  const {
    pending,
    open: deleteOpen,
    ask: askDelete,
    confirm: confirmDelete
  } = useRowDelete<TRow>({
    deleting: () => props.deleting,
    deleteError: () => props.deleteError,
    onDelete: (event, row) => emit('delete', event, row),
    onDeleted: () => {
      if (props.fetch) void refresh()
    }
  })

  const onRowOpen = (event: MouseEvent | KeyboardEvent, row: TRow) => {
    if (event instanceof KeyboardEvent) emit('row-action', event, { value: 'view', resource: row })
  }

  const onRowAction = (event: Event, value: DropdownMenuItemValue, row: TRow) => {
    if (value === 'delete') askDelete(row)
    else emit('row-action', event, { value, resource: row })
  }
</script>

<template>
  <div
    data-block="view/view-table"
    class="layout-boundary flex flex-1 flex-col"
  >
    <div class="layout-column flex min-h-full flex-1 flex-col">
      <PageHeader
        :title="pageTitle"
        :description="description || copy.description"
      >
        <template #actions>
          <Button
            v-if="docsHref"
            key="documentation"
            :label="copy.documentation"
            :aria-label="copy.documentationAriaLabel"
            icon="az az-book"
            variant="outline"
            size="medium"
            :href="docsHref"
            target="_blank"
          />
          <Button
            v-if="failure || loading || status !== 'empty'"
            key="create"
            :label="copy.create(noun)"
            icon="az az-plus"
            variant="primary"
            size="medium"
            :href="`${basePath}/create`"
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
            :label="copy.filter(noun)"
            :loading="loading || fetching"
            :disabled="blocked"
            :download-scope="downloadScope"
            :filterable-keys="filterableKeys"
            preferences-type="menus"
            :column-groups="columnGroups"
            @refresh="(event: MouseEvent) => reload(event, 'refresh')"
            @download="exportCsv"
          />
          <section
            :data-empty="emptyList || noMatch || (!!failure && !fetching) || undefined"
            class="flex min-h-0 flex-col data-[empty]:flex-1"
          >
            <TableViewError
              v-if="!reachable"
              :error="failure"
              :noun="noun"
              :title="pageTitle"
              :labels="labels"
            />
            <slot
              v-else-if="!failure && showFirstUse && $slots['first-use']"
              name="first-use"
            />
            <Card
              v-else
              :padded="false"
              class="flex-1"
            >
              <TableViewState
                :error="failure"
                :empty="showEmpty"
                :noun="noun"
                :domains="domains"
                :create-href="`${basePath}/create`"
                :labels="labels"
                @create="(event: MouseEvent) => emit('create', event)"
                @retry="(event: MouseEvent) => reload(event, 'retry')"
              />
              <DataTable
                v-if="!failure && !showEmpty"
                ref="resourcesTableEl"
                v-bind="tableProps"
                :loading="(loading || fetching) && items.length === 0"
                sortable
                :bordered="false"
                @row-click="onRowOpen"
                @row-remove="(_event, row) => askDelete(row)"
              >
                <template #loading>
                  <DataTableSkeleton :show-summary="false" />
                </template>
                <template #cell-name="{ row }">
                  <TableCellLink
                    :label="row.name"
                    :to="rowHref(row)"
                    :destination="pageTitle"
                  />
                </template>
                <template #cell-id="{ value }">
                  <TableCellId
                    :value="value"
                    :resource="noun.singular"
                  />
                </template>
                <template #cell-domain="{ row }">
                  <TableCellLink
                    :label="row.domain ?? ''"
                    :href="`https://${row.domain}`"
                    :more="moreDomains(row)"
                    :noun="copy.domainNoun"
                    copyable
                  />
                </template>
                <template #cell-status="{ row }">
                  <TableCellStatus
                    :label="row.status ?? ''"
                    :severity="severityOf(row)"
                  />
                </template>
                <template #cell-modifiedAt="{ row }">
                  <TableCellTime
                    :value="row.modifiedAt ?? ''"
                    :author="row.owner"
                  />
                </template>
                <template #cell-actions="{ row }">
                  <ResourceRowActions
                    :name="row.name"
                    :logs-href="logsHref?.(row)"
                    :metrics-href="metricsHref?.(row)"
                    :labels="labels"
                    @select="(event, value) => onRowAction(event, value, row)"
                  />
                </template>
                <template #empty>
                  <ListState
                    size="medium"
                    :count="tableProps.data.length"
                    :filtered="filtersActive"
                    :no-match="copy.noMatchTitle(noun)"
                    :no-match-description="copy.noMatchDescription(noun)"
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
            </Card>
          </section>
        </section>
      </section>
    </div>
    <ResourceDeleteDialog
      v-model:open="deleteOpen"
      :name="pending?.name ?? ''"
      :noun="noun"
      :domains="domains"
      :deleting="deleting"
      :delete-error="deleteError"
      :labels="labels"
      @confirm="confirmDelete"
    />
  </div>
</template>
