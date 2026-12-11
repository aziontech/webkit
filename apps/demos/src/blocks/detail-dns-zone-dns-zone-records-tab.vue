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
  import TableCellCategory from '@aziontech/ui/table-cell-category'
  import TableCellId from '@aziontech/ui/table-cell-id'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Tooltip from '@aziontech/ui/tooltip'
  import type { UseCollectionReturn } from '@aziontech/ui/use-collection'
  import { computed, ref } from 'vue'

  import { DNS_ZONE_COPY, type DnsZoneCopy } from './detail-dns-zone.dns-zone-copy'
  import { dnsZonePolicyLabel } from './detail-dns-zone.dns-zone-policy'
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
    /** Why Add record is unavailable; set, the buttons stay focusable, disabled, with this text. */
    createDisabledReason?: string
    /** Why editing a record is unavailable; set, the row menu Edit is disabled with this text. */
    editDisabledReason?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DnsZoneCopy>
  }

  const props = withDefaults(defineProps<DnsZoneRecordsTabProps>(), {
    createDisabledReason: '',
    editDisabledReason: '',
    labels: () => ({})
  })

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

  const copy = computed<DnsZoneCopy>(() => ({ ...DNS_ZONE_COPY, ...props.labels }))
  const policyLabel = (value: string) => dnsZonePolicyLabel(copy.value, value)

  const onRowAction = (event: Event, value: DropdownMenuItemValue, record: DnsZoneDetailRecord) =>
    emit('row-action', event, { value, record })

  const tableEl = ref<TableExposed<DnsZoneDetailRecord> | null>(null)
</script>

<template>
  <section class="min-h-0 flex-1">
    <div class="layout-column layout-boundary flex min-w-0 flex-col">
      <PageHeader
        :title="copy.recordsTitle"
        :description="copy.recordsDescription"
        size="small"
        :heading-level="2"
      >
        <template #actions>
          <Button
            :label="copy.documentation"
            :aria-label="copy.documentationLabel"
            icon="az az-book"
            variant="outline"
            size="medium"
            href="https://example.com/docs/records"
            target="_blank"
          />
          <Button
            v-if="importable"
            :label="copy.importZoneFile"
            icon="az az-file-import"
            variant="outline"
            size="medium"
            @click="(event: MouseEvent) => emit('import', event)"
          />
          <Button
            :label="copy.addRecord"
            icon="az az-plus"
            variant="outline"
            size="medium"
            :disabled="Boolean(createDisabledReason)"
            :disabled-reason="createDisabledReason"
            @click="(event: MouseEvent) => emit('create', event)"
          />
        </template>
      </PageHeader>
      <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap)">
        <section class="flex min-w-0 flex-col gap-(--layout-group-gap)">
          <header class="flex items-start gap-(--layout-group-gap)">
            <div class="flex min-w-0 grow">
              <PropertyFilter
                v-bind="propertyFilterProps"
                :placeholder="copy.filterRecords"
                :aria-label="copy.filterRecords"
                :disabled="blocked"
              />
            </div>
            <div class="flex shrink-0 items-center gap-(--spacing-xs)">
              <Tooltip
                :content="copy.refresh"
                class="shrink-0"
              >
                <IconButton
                  icon="az az-refresh"
                  variant="outline"
                  size="medium"
                  :loading="loading"
                  :aria-label="copy.refresh"
                  @click="(event: MouseEvent) => emit('refresh', event)"
                />
              </Tooltip>
              <Tooltip
                :content="copy.downloadCsv"
                class="shrink-0"
              >
                <IconButton
                  icon="az az-download"
                  variant="outline"
                  size="medium"
                  :disabled="blocked || !matchingItems.length"
                  :aria-label="copy.downloadCsv"
                  @click="tableEl?.exportCsv({ filename: 'records.csv' })"
                />
              </Tooltip>
              <CollectionPreferences
                v-bind="preferencesProps"
                :title="copy.tablePreferences"
                :disabled="blocked"
              />
            </div>
          </header>
          <Alert
            v-if="error"
            severity="danger"
            :label="error"
            :action-label="copy.retry"
            @action="(event: MouseEvent) => emit('retry', event)"
          />
          <Card
            v-else
            :padded="false"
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
                  <TableCellCategory :label="value" />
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
                        :label="copy.edit"
                        :disabled="Boolean(editDisabledReason)"
                        :disabled-reason="editDisabledReason"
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
                        :label="copy.delete"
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
                    :title="copy.noMatchTitle"
                    :description="copy.noMatchDescription"
                  >
                    <template #actions>
                      <Button
                        :label="copy.clearFilters"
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
                    :title="copy.emptyTitle"
                    :description="copy.emptyDescription(zone.domain)"
                  >
                    <template #actions>
                      <div class="flex flex-wrap items-center justify-center gap-(--spacing-xs)">
                        <Button
                          :label="copy.addRecord"
                          icon="az az-plus"
                          variant="secondary"
                          size="small"
                          :disabled="Boolean(createDisabledReason)"
                          :disabled-reason="createDisabledReason"
                          @click="(event: MouseEvent) => emit('create', event)"
                        />
                        <Button
                          :label="copy.importZoneFile"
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
    </div>
  </section>
</template>
