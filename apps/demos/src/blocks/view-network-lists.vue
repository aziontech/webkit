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
  import ListState from '@aziontech/ui/list-state'
  import PageHeader from '@aziontech/ui/page-header'
  import TableCellId from '@aziontech/ui/table-cell-id'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import TableCellTags from '@aziontech/ui/table-cell-tags'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import { useCollection } from '@aziontech/ui/use-collection'
  import { computed, ref, watch } from 'vue'

  import {
    entryNounOf,
    networkListColumns,
    networkListProperties,
    type NetworkListRow,
    networkListRowOf
  } from './view-network-lists.network-list-table'
  import { NETWORK_LISTS_COPY, type NetworkListsCopy } from './view-network-lists.network-lists-copy'
  import { sampleNetworkLists } from './view-network-lists.sample'
  import DeleteNetworkListDialog from './view-network-lists-delete-network-list-dialog.vue'
  import NetworkListRowActions from './view-network-lists-network-list-row-actions.vue'
  import NetworkListsEmpty from './view-network-lists-network-lists-empty.vue'

  /** What a list matches: IP addresses and CIDR ranges, autonomous system numbers, or ISO country codes. */
  export type NetworkListType = 'ip-cidr' | 'asn' | 'countries'

  /** One network list, a row of the table. */
  export interface NetworkList {
    /** Stable key, shown in the ID column and used in the list's link. */
    id: string
    /** Display name, unique in the account, linked to the list's page. */
    name: string
    /** What the entries are. */
    type: NetworkListType
    /** The addresses, ASNs or country codes the list holds. */
    entries: string[]
    /** Whether rules that use the list match it. */
    active: boolean
    /** When it last changed. */
    modifiedAt: Date
    /** Who changed it last. */
    modifiedBy: string
  }

  /** The page copy; any key replaces the English default. */
  export type ViewNetworkListsLabels = Partial<NetworkListsCopy>

  export interface ViewNetworkListsProps {
    /** The lists; filtered, sorted and paged in the browser. Left out, the sample renders. */
    networkLists?: NetworkList[]
    /** A request is in flight: with no rows it is the first load, with rows a refresh. */
    loading?: boolean
    /** Why the lists could not load; a danger alert with Try again replaces the table. */
    error?: string
    /** Search text the filter starts with, shown as a free-text token. */
    defaultText?: string
    /** The delete request is in flight: the dialog stays open and Delete spins; when it ends with no `deleteError`, the dialog closes. */
    deleting?: boolean
    /** Why the delete was refused, shown in the dialog in place of the warning. */
    deleteError?: string
    /** Why creating a list is unavailable; set, Create network list stays focusable, disabled, with this text as its reason. */
    createDisabledReason?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: ViewNetworkListsLabels
  }

  const props = withDefaults(defineProps<ViewNetworkListsProps>(), {
    networkLists: undefined,
    loading: false,
    error: '',
    defaultText: '',
    deleting: false,
    deleteError: '',
    createDisabledReason: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    create: [event: MouseEvent]
    delete: [event: Event, list: NetworkList]
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    'row-action': [event: Event, payload: { value: DropdownMenuItemValue; list: NetworkList }]
  }>()

  const copy = computed<NetworkListsCopy>(() => ({ ...NETWORK_LISTS_COPY, ...props.labels }))

  const sampleRows = ref<NetworkList[]>(sampleNetworkLists)
  const sampleMode = computed(() => props.networkLists === undefined)
  const items = computed<NetworkListRow[]>(() =>
    (props.networkLists ?? (props.loading || props.error ? [] : sampleRows.value)).map((list) =>
      networkListRowOf(copy.value, list)
    )
  )

  const columns = computed(() => networkListColumns(copy.value))
  const properties = computed(() =>
    networkListProperties(
      copy.value,
      items.value.map((item) => item.modifiedBy)
    )
  )

  const {
    paginationProps,
    tableProps,
    propertyFilterProps,
    preferencesProps,
    status,
    filtersActive,
    clearFilters
  } = useCollection({
    items,
    columns,
    filtering: { fields: ['name', 'id', 'typeLabel', 'statusLabel', 'modifiedBy'] },
    propertyFiltering: {
      properties,
      defaultQuery: {
        tokens: props.defaultText ? [{ operator: ':', value: props.defaultText }] : [],
        operation: 'and'
      }
    },
    sorting: { defaultState: [{ id: 'modifiedAt', desc: true }] },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: { storageKey: 'network-lists-table' }
  })

  const firstLoad = computed(() => props.loading && items.value.length === 0)
  const blocked = computed(() => firstLoad.value || props.error !== '')
  const empty = computed<boolean>(
    () => !props.loading && (status.value === 'empty' || status.value === 'no-match')
  )

  const tableEl = ref<TableExposed<NetworkListRow> | null>(null)
  const exportCsv = () => tableEl.value?.exportCsv({ filename: 'network-lists.csv' })

  const pending = ref<NetworkList | null>(null)
  const deleteOpen = ref(false)
  watch(
    () => props.deleting,
    (now, before) => {
      if (before && !now && !props.deleteError) deleteOpen.value = false
    }
  )

  const onRowAction = (event: Event, value: DropdownMenuItemValue, row: NetworkList) => {
    if (value !== 'delete') {
      emit('row-action', event, { value, list: row })
      return
    }
    pending.value = row
    deleteOpen.value = true
  }

  const onRowOpen = (event: MouseEvent | KeyboardEvent, row: NetworkList) => {
    if (event instanceof KeyboardEvent) emit('row-action', event, { value: 'view', list: row })
  }

  const confirmDelete = (event: Event) => {
    const list = pending.value
    if (!list || props.deleting) return
    emit('delete', event, list)
    if (!sampleMode.value) return
    sampleRows.value = sampleRows.value.filter((item) => item.id !== list.id)
    deleteOpen.value = false
  }
</script>

<template>
  <div
    data-block="view/view-network-lists"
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
            href="https://www.azion.com/en/documentation/platform/firewall/network-shield/network-lists/"
            target="_blank"
          />
          <Button
            v-if="error || loading || status !== 'empty'"
            :label="copy.createNetworkList"
            icon="az az-plus"
            variant="primary"
            size="medium"
            :disabled="Boolean(createDisabledReason)"
            :disabled-reason="createDisabledReason"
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
          :label="copy.filterNetworkLists"
          :loading="loading"
          :disabled="blocked"
          @refresh="(event: MouseEvent) => emit('refresh', event)"
          @download="exportCsv"
        />
        <Alert
          v-if="error"
          severity="danger"
          :label="error"
          :action-label="copy.retry"
          @action="(event: MouseEvent) => emit('retry', event)"
        />
        <NetworkListsEmpty
          v-else-if="status === 'empty' && !loading"
          class="flex-1"
          key="lists-empty"
          :create-disabled-reason="createDisabledReason"
          :labels="labels"
          @create="(event: MouseEvent) => emit('create', event)"
        />
        <Card
          v-else
          key="lists-table"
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
              @row-remove="(event, row) => onRowAction(event, 'delete', row)"
            >
              <template #cell-name="{ row }">
                <TableCellLink
                  :label="row.name"
                  :to="`/network-lists/${row.id}`"
                  :destination="copy.listDestination"
                />
              </template>
              <template #cell-statusLabel="{ row }">
                <TableCellStatus
                  :label="row.statusLabel"
                  :severity="row.active ? 'success' : 'neutral'"
                />
              </template>
              <template #cell-id="{ value }">
                <TableCellId
                  :value="value"
                  :resource="copy.resourceNoun"
                />
              </template>
              <template #cell-entries="{ row }">
                <TableCellTags
                  :items="row.entries"
                  :noun="entryNounOf(copy, row.type)"
                />
              </template>
              <template #cell-modifiedAt="{ row }">
                <TableCellTime
                  :value="row.modifiedAt"
                  :author="row.modifiedBy"
                />
              </template>
              <template #cell-actions="{ row }">
                <NetworkListRowActions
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
    </div>
    <DeleteNetworkListDialog
      v-model:open="deleteOpen"
      :list="pending"
      :deleting="deleting"
      :error="deleteError"
      :labels="labels"
      @confirm="confirmDelete"
    />
  </div>
</template>
