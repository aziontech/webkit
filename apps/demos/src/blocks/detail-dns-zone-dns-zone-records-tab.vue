<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CollectionPreferences from '@aziontech/ui/collection-preferences'
  import type { DropdownMenuItemValue, TableColumn, TableExposed } from '@aziontech/ui/data-table'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import PageHeader from '@aziontech/ui/page-header'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import TableCellId from '@aziontech/ui/table-cell-id'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Tooltip from '@aziontech/ui/tooltip'
  import type { UseCollectionReturn } from '@aziontech/ui/use-collection'
  import { computed, ref } from 'vue'

  import { dnsZonePolicyLabel as policyLabel } from './detail-dns-zone.dns-zone-policy'
  import type { DnsZoneDetailRecord, DnsZoneDetailZone } from './detail-dns-zone.vue'

  export interface DnsZoneRecordsTabProps {
    /** The zone the records belong to. */
    zone: DnsZoneDetailZone
    /** The records collection: filters, preferences and table state. */
    collection: UseCollectionReturn<DnsZoneDetailRecord, TableColumn>
    /** The records request is in flight. */
    loading: boolean
    /** Why the records failed to load. */
    error: string
    /** Shows Import zone file in the Records heading. */
    importable: boolean
    /** The controls are locked while nothing can be filtered. */
    blocked: boolean
  }

  const props = defineProps<DnsZoneRecordsTabProps>()

  const emit = defineEmits<{
    create: [event: MouseEvent]
    import: [event: MouseEvent]
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    'row-action': [
      event: Event,
      payload: { value: DropdownMenuItemValue; record: DnsZoneDetailRecord }
    ]
  }>()

  const {
    tableProps,
    paginationProps,
    propertyFilterProps,
    preferencesProps,
    status,
    matchingItems,
    clearFilters,
    loading: fetching
  } = props.collection

  const onRowAction = (event: Event, value: DropdownMenuItemValue, record: DnsZoneDetailRecord) =>
    emit('row-action', event, { value, record })

  const tableEl = ref<TableExposed<DnsZoneDetailRecord> | null>(null)

  const empty = computed<boolean>(
    () => !props.loading && (status.value === 'empty' || status.value === 'no-match')
  )
</script>

<template>
  <section class="flex min-h-0 flex-1 flex-col">
    <div class="layout-column layout-boundary flex min-w-0 flex-1 flex-col">
      <PageHeader
        title="Records"
        description="The authoritative records this zone answers with."
        size="small"
      >
        <template #actions>
          <Button
            label="Documentation"
            aria-label="Documentation (opens in a new tab)"
            icon="az az-book"
            variant="outline"
            size="medium"
            href="https://example.com/docs/records"
            target="_blank"
          />
          <Button
            v-if="importable"
            label="Import zone file"
            icon="az az-file-import"
            variant="outline"
            size="medium"
            @click="(event: MouseEvent) => emit('import', event)"
          />
          <Button
            label="Add record"
            icon="az az-plus"
            variant="outline"
            size="medium"
            @click="(event: MouseEvent) => emit('create', event)"
          />
        </template>
      </PageHeader>
      <section class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-section-gap)">
        <section class="flex min-w-0 flex-1 flex-col gap-(--layout-group-gap)">
          <header class="flex items-start gap-(--layout-group-gap)">
            <div class="flex min-w-0 grow">
              <PropertyFilter
                v-bind="propertyFilterProps"
                placeholder="Filter records"
                aria-label="Filter records"
                :disabled="blocked"
              />
            </div>
            <div class="flex shrink-0 items-center gap-(--spacing-xs)">
              <Tooltip
                content="Refresh"
                class="shrink-0"
              >
                <IconButton
                  icon="az az-refresh"
                  variant="outline"
                  size="medium"
                  :loading="loading"
                  aria-label="Refresh"
                  @click="(event: MouseEvent) => emit('refresh', event)"
                />
              </Tooltip>
              <Tooltip
                content="Download CSV"
                class="shrink-0"
              >
                <IconButton
                  icon="az az-download"
                  variant="outline"
                  size="medium"
                  :disabled="blocked || !matchingItems.length"
                  aria-label="Download CSV"
                  @click="tableEl?.exportCsv({ filename: 'records.csv' })"
                />
              </Tooltip>
              <CollectionPreferences
                v-bind="preferencesProps"
                title="Table preferences"
                :disabled="blocked"
              />
            </div>
          </header>
          <Alert
            v-if="error"
            severity="danger"
            :label="error"
            action-label="Retry"
            @action="(event: MouseEvent) => emit('retry', event)"
          />
          <section
            v-else
            :data-empty="empty || undefined"
            class="flex min-h-0 flex-col data-[empty]:flex-1"
          >
            <Card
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
                >
                  <template #cell-name="{ value }">
                    <span class="min-w-0 truncate">{{ value }}</span>
                  </template>
                  <template #cell-id="{ value }">
                    <TableCellId
                      :value="value"
                      resource="record"
                    />
                  </template>
                  <template #cell-type="{ value }">
                    <span class="min-w-0 truncate">{{ value }}</span>
                  </template>
                  <template #cell-value="{ value }">
                    <TableCellLink
                      :label="value"
                      copyable
                      @click.stop
                    />
                  </template>
                  <template #cell-policy="{ value }">
                    <span class="min-w-0 truncate">{{ policyLabel(value) }}</span>
                  </template>
                  <template #cell-weight="{ value }">
                    <span class="min-w-0 truncate">{{ value ?? '' }}</span>
                  </template>
                  <template #cell-description="{ value }">
                    <span class="min-w-0 truncate">{{ value }}</span>
                  </template>
                  <template #cell-actions="{ row }">
                    <TableCellActions
                      :name="row.name"
                      @select="(event, value) => onRowAction(event, value, row)"
                    >
                      <DropdownMenuGroup>
                        <DropdownMenuItem
                          value="edit"
                          label="Edit"
                        >
                          <template #leading
                            ><i
                              class="az az-pencil"
                              aria-hidden="true"
                          /></template>
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                      <DropdownMenuGroup>
                        <DropdownMenuItem
                          value="delete"
                          label="Delete"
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
                      key="empty-state-1"
                      v-if="status === 'no-match'"
                      size="medium"
                      icon="az az-filter-off"
                      title="No matching records"
                      description="No record matches these filters."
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
                    <EmptyState
                      key="empty-state-2"
                      v-else
                      size="medium"
                      icon="az az-list"
                      title="No records yet"
                      :description="`Add a record, or import a zone file, so this zone starts answering for ${zone.domain}.`"
                    >
                      <template #actions>
                        <div class="flex flex-wrap items-center justify-center gap-(--spacing-xs)">
                          <Button
                            label="Add record"
                            icon="az az-plus"
                            variant="secondary"
                            size="small"
                            @click="(event: MouseEvent) => emit('create', event)"
                          />
                          <Button
                            label="Import zone file"
                            icon="az az-upload"
                            variant="outline"
                            size="small"
                            @click="(event: MouseEvent) => emit('import', event)"
                          />
                        </div>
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
  </section>
</template>
