<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CopyText from '@aziontech/ui/copy-text'
  import DataTable, { type TableColumn, type TableExposed } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import EmptyState from '@aziontech/ui/empty-state'
  import ListState from '@aziontech/ui/list-state'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import { type FilteringProperty, useCollection } from '@aziontech/ui/use-collection'
  import { computed, ref } from 'vue'

  import { REVOCATION_LISTS_COPY, type RevocationListsCopy } from './view-revocation-lists.revocation-lists-copy'
  import { reasonLabel } from './view-revocation-lists.revocation-status'
  import type { RevokedCertificate } from './view-revocation-lists.vue'
  import RevocationListControls from './view-revocation-lists-revocation-list-controls.vue'

  export interface RevokedCertificatesTableProps {
    /** The certificates the list revokes. */
    certificates: RevokedCertificate[]
    /** The list's name, used for the download file name. */
    listName: string
    /** The list is loading: skeleton rows, the filter disabled. */
    loading?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<RevocationListsCopy>
  }

  const props = withDefaults(defineProps<RevokedCertificatesTableProps>(), {
    loading: false,
    labels: () => ({})
  })

  const copy = computed<RevocationListsCopy>(() => ({ ...REVOCATION_LISTS_COPY, ...props.labels }))

  type RevokedRow = RevokedCertificate & { reasonLabel: string }

  const items = computed<RevokedRow[]>(() =>
    props.certificates.map((certificate) => ({
      ...certificate,
      reasonLabel: reasonLabel(copy.value, certificate.reason)
    }))
  )

  const properties = computed<FilteringProperty[]>(() => [
    { key: 'serialNumber', label: copy.value.serialNumber },
    {
      key: 'reasonLabel',
      label: copy.value.reason,
      options: [...new Set(items.value.map((row) => row.reasonLabel))].sort().map((value) => ({
        value
      }))
    }
  ])

  const columns = computed<TableColumn[]>(() => [
    {
      accessorKey: 'serialNumber',
      header: copy.value.serialNumber,
      principal: true,
      hideable: false
    },
    { accessorKey: 'revokedAt', header: copy.value.columnRevokedAt, sortable: true, minWidth: 120 },
    { accessorKey: 'reasonLabel', header: copy.value.reason, sortable: true, grow: 2 }
  ])

  const {
    paginationProps,
    tableProps,
    propertyFilterProps,
    status,
    matchingItems,
    filtersActive,
    clearFilters
  } = useCollection({
    items,
    itemKey: 'serialNumber',
    columns,
    filtering: { fields: ['serialNumber', 'reasonLabel'] },
    propertyFiltering: { properties },
    sorting: { defaultState: [{ id: 'revokedAt', desc: true }] },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] }
  })

  const tableEl = ref<TableExposed<RevokedRow> | null>(null)
  const exportCsv = () => tableEl.value?.exportCsv({ filename: `${props.listName}-revoked.csv` })
</script>

<template>
  <section class="flex min-w-0 flex-col gap-(--layout-group-gap)">
    <RevocationListControls
      v-if="loading || certificates.length"
      :property-filter-props="propertyFilterProps"
      :label="copy.filterRevokedCertificates"
      :labels="labels"
      :refreshable="false"
      :disabled="loading"
      :download-disabled="loading || !matchingItems.length"
      @download="exportCsv"
    />
    <Card
      v-if="!loading && status === 'empty'"
      key="revoked-empty"
      :padded="false"
    >
      <template #default>
        <EmptyState
          size="medium"
          icon="az az-shield-check"
          :title="copy.revokedEmptyTitle"
          :description="copy.revokedEmptyDescription"
        />
      </template>
    </Card>
    <Card
      v-else
      key="revoked-table"
      :padded="false"
    >
      <template #default>
        <DataTable
          ref="tableEl"
          v-bind="tableProps"
          :loading="loading"
          sortable
          :bordered="false"
          :aria-label="copy.revokedCertificates"
        >
          <template #cell-serialNumber="{ value }">
            <CopyText
              :value="value"
              :aria-label="copy.copySerialNumber(value)"
              size="small"
            />
          </template>
          <template #cell-revokedAt="{ value }">
            <TableCellTime :value="value" />
          </template>
          <template #empty>
            <ListState
              size="medium"
              :count="tableProps.data.length"
              :filtered="filtersActive"
              :no-match="copy.noMatchingCertificatesTitle"
              :no-match-description="copy.noMatchingCertificatesDescription"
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
</template>
