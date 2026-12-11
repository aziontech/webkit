<script setup lang="ts" generic="TRow extends TableViewRow = TableViewRow">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DataTable, {
    type DropdownMenuItemValue,
    type TableColumn,
    type TableExposed
  } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import TableCellId from '@aziontech/ui/table-cell-id'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import { type FilteringProperty, useCollection } from '@aziontech/ui/use-collection'
  import type { ResourceErrorInput } from '@aziontech/ui/utils/resource-error'
  import { computed, type Ref, ref, watch } from 'vue'

  import {
    defaultColumns,
    defaultProperties,
    hasDomains,
    nounKey,
    resolveNoun,
    tableCopy
  } from './lib/table-view'
  import CollectionControls from './parts/collection-controls.vue'
  import TableViewDeleteDialog from './parts/table-view-delete-dialog.vue'
  import TableViewError from './parts/table-view-error.vue'
  import TableViewRowActions from './parts/table-view-row-actions.vue'
  import { sampleResources } from './sample'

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

  export interface TableViewProps<Row extends TableViewRow = TableViewRow> {
    /** The rows to list; filtered, sorted and paged in the browser. Left out, the sample renders. */
    resources?: Row[]
    /** The page title. */
    title?: string
    /** The one-line description under the title. */
    description?: string
    /** What a row is called, in the buttons, the filter, the empty states and the delete dialog; used as written, so `DNS zone` keeps its acronym. A string is the singular. */
    noun?: TableViewNoun | string
    /** The plural of `noun`; left out, the noun's own plural, or the singular plus `s`. */
    plural?: string
    /** Where the rows live: Create links to `basePath/create`, and a row to `basePath/id` unless `hrefFor` says otherwise. */
    basePath?: string
    /** The page a row's name links to; left out, `basePath/id`. */
    hrefFor?: (row: Row) => string
    /** The collection has never had an item: the `#first-use` slot (render `state/state-first-use` there) replaces the table. Left out, an empty list with no filter counts as first use. */
    firstUse?: boolean
    /** The Documentation link; empty hides it. */
    docsHref?: string
    /** The columns; left out, Name, ID and actions, plus Status, Domains and Last modified when the rows carry them. */
    columns?: TableColumn[]
    /** The filter properties; left out, Name plus Author, Status and Domain when the rows carry them. */
    properties?: FilteringProperty[]
    /** A request is in flight: with no rows it is the first load, with rows a refresh. */
    loading?: boolean
    /** Why the rows could not load: a message or a typed error. A 401 or 403 shows a permission state, a 404 a not-found state, anything else a danger alert with Retry. */
    error?: ResourceErrorInput
    /** Search text the filter starts with, shown as a free-text token. */
    defaultText?: string
    /** The delete request is in flight: the dialog stays open and Delete spins; when it ends with no `deleteError`, the dialog closes. */
    deleting?: boolean
    /** Why the delete was refused, shown in a danger alert in place of the warning; the dialog stays open and the row stays. */
    deleteError?: string
  }

  const props = withDefaults(defineProps<TableViewProps<TRow>>(), {
    resources: undefined,
    title: 'Resources',
    description: 'View and manage your resources.',
    noun: () => ({ singular: 'resource', plural: 'resources' }),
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
    deleteError: ''
  })

  defineSlots<{
    /** What the page shows before the collection has ever had an item; render `state/state-first-use` here. Left empty, a small empty state with Create. */
    'first-use'(): unknown
  }>()

  const emit = defineEmits<{
    create: [event: MouseEvent]
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    'row-action': [event: Event, payload: { value: DropdownMenuItemValue; resource: TRow }]
    delete: [event: Event, resource: TRow]
  }>()

  const source = computed<TRow[]>(
    () => props.resources ?? (props.loading || props.error ? [] : (sampleResources as TRow[]))
  )
  const items = ref([]) as Ref<TRow[]>
  watch(
    source,
    (next) => {
      items.value = [...next]
    },
    { immediate: true }
  )

  const firstLoad = computed(() => props.loading && items.value.length === 0)
  const blocked = computed(() => firstLoad.value || !!props.error)
  const domains = computed(() => hasDomains(source.value))
  const noun = computed(() => resolveNoun(props.noun, props.plural))
  const copy = computed(() => tableCopy(noun.value, domains.value))
  const columns = computed(() => props.columns ?? defaultColumns(source.value))
  const properties = computed(() => props.properties ?? defaultProperties(items.value))
  const rowHref = (row: TRow) => props.hrefFor?.(row) ?? `${props.basePath}/${row.id}`
  const severityOf = (row: TRow): TagSeverity =>
    row.statusSeverity ?? (row.status === 'Live' ? 'success' : 'neutral')

  const {
    paginationProps,
    tableProps,
    propertyFilterProps,
    preferencesProps,
    status,
    matchingItems,
    clearFilters,
    loading: fetching
  } = useCollection({
    items,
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
      storageKey: `${nounKey(noun.value)}-table`,
      defaults: { columns: [{ id: 'id', visible: false }], resizableColumns: false }
    },
    url: true
  })

  const tableEl = ref<TableExposed<TRow> | null>(null)
  const exportCsv = () => tableEl.value?.exportCsv({ filename: `${nounKey(noun.value)}.csv` })
  const emptyList = computed(() => status.value === 'empty' && !props.loading)
  const showFirstUse = computed(() => props.firstUse ?? emptyList.value)
  const showEmpty = computed(() => showFirstUse.value || emptyList.value)
  const empty = computed<boolean>(
    () => !props.loading && (status.value === 'empty' || status.value === 'no-match')
  )

  const pending = ref(null) as Ref<TRow | null>
  const deleteOpen = ref(false)

  const askDelete = (row: TRow) => {
    pending.value = row
    deleteOpen.value = true
  }

  const onRowOpen = (event: MouseEvent | KeyboardEvent, row: TRow) => {
    if (event instanceof KeyboardEvent) emit('row-action', event, { value: 'view', resource: row })
  }

  const onRowAction = (event: Event, value: DropdownMenuItemValue, row: TRow) => {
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
    if (props.resources !== undefined) return
    items.value = items.value.filter((item) => item.id !== resource.id)
    deleteOpen.value = false
  }

  watch(
    () => props.deleting,
    (now, before) => {
      if (before && !now && !props.deleteError) deleteOpen.value = false
    }
  )
</script>

<template>
  <div class="layout-boundary flex flex-1 flex-col">
    <div class="layout-column flex min-h-full flex-1 flex-col">
      <PageHeader
        :title="title"
        :description="description"
      >
        <template #actions>
          <Button
            v-if="docsHref"
            label="Documentation"
            aria-label="Documentation (opens in a new tab)"
            icon="az az-book"
            variant="outline"
            size="medium"
            :href="docsHref"
            target="_blank"
          />
          <Button
            key="button-2"
            v-if="error || loading || status !== 'empty'"
            :label="copy.create"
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
            :label="copy.filter"
            :loading="loading"
            :disabled="blocked"
            :download-disabled="blocked || !matchingItems.length"
            @refresh="(event: MouseEvent) => emit('refresh', event)"
            @download="exportCsv"
          />
          <section
            :data-empty="empty || undefined"
            class="flex min-h-0 flex-col data-[empty]:flex-1"
          >
            <TableViewError
              v-if="error"
              :error="error"
              :permission-title="copy.permissionTitle"
              :permission-description="copy.permissionDescription"
              :not-found-title="copy.notFoundTitle"
              :not-found-description="copy.notFoundDescription"
              @retry="(event: MouseEvent) => emit('retry', event)"
            />
            <slot
              v-else-if="showFirstUse && $slots['first-use']"
              name="first-use"
            />
            <Card
              key="card-1"
              v-else-if="showEmpty"
              :padded="false"
              class="flex-1"
            >
              <template #default>
                <EmptyState
                  size="medium"
                  class="flex-1"
                  icon="az az-box"
                  :title="copy.emptyTitle"
                  :description="copy.emptyDescription"
                >
                  <template #actions>
                    <Button
                      :label="copy.create"
                      icon="az az-plus"
                      variant="primary"
                      size="medium"
                      :href="`${basePath}/create`"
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
                      :to="rowHref(row)"
                      :destination="copy.destination"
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
                      :more="
                        (row.domains ?? [])
                          .slice(1)
                          .map((label) => ({ label, href: `https://${label}` }))
                      "
                      :noun="{ one: 'domain', other: 'domains' }"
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
                    <TableViewRowActions
                      :name="row.name"
                      @select="(event, value) => onRowAction(event, value, row)"
                    />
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
    <TableViewDeleteDialog
      v-model:open="deleteOpen"
      :title="copy.deleteTitle"
      :body="copy.deleteBody"
      :phrase="pending?.name ?? ''"
      :deleting="deleting"
      :error="deleteError"
      @confirm="confirmDelete"
    />
  </div>
</template>
